"use client"

import * as React from "react"
import { useRealtimeRun } from "@trigger.dev/react-hooks"

import type { generateVideoTask } from "@/src/trigger/generate-video"
import type {
  GeneratedVideoPayload,
  VideoRunMetadata,
  VideoRunStatusResponse,
} from "@/lib/video-models"

interface VideoRunWatcherProps {
  jobId: string
  runId: string
  publicAccessToken: string
  onProgress: (
    jobId: string,
    update: { runStatus: string; stage?: string; progress?: number }
  ) => void
  onCompleted: (jobId: string, output: GeneratedVideoPayload) => void
  onFailed: (jobId: string, errorMessage: string) => void
  onCancelled: (jobId: string) => void
}

export function VideoRunWatcher({
  jobId,
  runId,
  publicAccessToken,
  onProgress,
  onCompleted,
  onFailed,
  onCancelled,
}: VideoRunWatcherProps) {
  const settledRef = React.useRef(false)

  const hydrateCompletedRun = React.useCallback(async () => {
    if (settledRef.current) return
    settledRef.current = true

    try {
      const response = await fetch(`/api/video/runs/${encodeURIComponent(runId)}`, {
        cache: "no-store",
      })
      const data = (await response.json()) as
        | VideoRunStatusResponse
        | { error?: string }

      if (!response.ok) {
        const message =
          "error" in data && typeof data.error === "string"
            ? data.error
            : `Failed to fetch video output (${response.status}).`
        onFailed(jobId, message)
        return
      }

      if (!("runId" in data)) {
        onFailed(jobId, "Unexpected run status response.")
        return
      }

      if (data.isCancelled) {
        onCancelled(jobId)
        return
      }

      if (data.isFailed) {
        onFailed(jobId, data.errorMessage ?? "Video generation task failed.")
        return
      }

      if (data.output) {
        onCompleted(jobId, data.output)
        return
      }

      onFailed(jobId, "Task completed without returning a video output.")
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Network error while retrieving generated video."
      onFailed(jobId, message)
    }
  }, [jobId, onCancelled, onCompleted, onFailed, runId])

  const { run, error } = useRealtimeRun<typeof generateVideoTask>(runId, {
    accessToken: publicAccessToken,
    enabled: Boolean(runId && publicAccessToken),
    skipColumns: ["payload", "output"],
    onComplete: (completedRun, completeError) => {
      if (completeError) {
        if (!settledRef.current) {
          settledRef.current = true
          onFailed(jobId, completeError.message)
        }
        return
      }

      if (completedRun.isCancelled) {
        if (!settledRef.current) {
          settledRef.current = true
          onCancelled(jobId)
        }
        return
      }

      if (completedRun.isFailed) {
        if (!settledRef.current) {
          settledRef.current = true
          onFailed(
            jobId,
            completedRun.error?.message ??
              `Run finished with status ${completedRun.status}.`
          )
        }
        return
      }

      if (completedRun.isSuccess) {
        void hydrateCompletedRun()
      }
    },
  })

  React.useEffect(() => {
    if (!run) return
    const meta = run.metadata as VideoRunMetadata | undefined
    onProgress(jobId, {
      runStatus: run.status,
      stage: meta?.stage,
      progress: typeof meta?.progress === "number" ? meta.progress : undefined,
    })

    if (run.isCompleted && !settledRef.current) {
      if (run.isCancelled) {
        settledRef.current = true
        onCancelled(jobId)
      } else if (run.isFailed) {
        settledRef.current = true
        onFailed(
          jobId,
          run.error?.message ?? `Run finished with status ${run.status}.`
        )
      } else if (run.isSuccess) {
        void hydrateCompletedRun()
      }
    }
  }, [hydrateCompletedRun, jobId, onCancelled, onFailed, onProgress, run])

  React.useEffect(() => {
    if (!error || settledRef.current) return
    settledRef.current = true
    onFailed(jobId, error.message)
  }, [error, jobId, onFailed])

  return null
}
