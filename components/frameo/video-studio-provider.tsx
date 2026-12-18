"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { VideoRunWatcher } from "@/components/frameo/video-run-watcher"
import { STUDIO_PRESETS, type CameraPreset } from "@/lib/frameo-data"
import {
  getSeedanceModelSpec,
  type GeneratedVideoPayload,
  type SeedanceModelId,
  type TriggerVideoGenerationResponse,
  type VideoAspectRatio,
  type VideoResolutionTier,
} from "@/lib/video-models"

export interface StudioVideoItem {
  id: string
  status: "in-progress" | "completed" | "error"
  runId?: string
  publicAccessToken?: string
  runStatus?: string
  stage?: string
  progress?: number
  model: string
  modelLabel: string
  presetName: string
  prompt: string
  duration: number
  aspectRatio: string
  resolution: string
  generateAudio: boolean
  timestamp: string
  videoUrl?: string
  gradient?: string
  errorMessage?: string
  elapsedSeconds?: number
}

const INITIAL_HISTORY: StudioVideoItem[] = [
  {
    id: "sample-sailboat-sunset",
    status: "completed",
    model: "drift-1.5",
    modelLabel: "Drift 1.5",
    presetName: "General",
    prompt:
      "A lone sailboat drifts across a still bay at sunset, the sky fading from apricot to deep indigo. Slow aerial pull-back, soft haze on the horizon.",
    duration: 7,
    aspectRatio: "16:9",
    resolution: "720p",
    generateAudio: false,
    timestamp: "Nov 26, 2026",
    gradient:
      "linear-gradient(180deg, #f0c28f 0%, #db8f76 34%, #8d5c74 68%, #2d2d52 100%)",
  },
]

interface VideoStudioContextValue {
  prompt: string
  setPrompt: (value: string) => void
  model: SeedanceModelId
  setModel: (value: SeedanceModelId) => void
  duration: number
  setDuration: (value: number) => void
  aspectRatio: VideoAspectRatio
  setAspectRatio: (value: VideoAspectRatio) => void
  resolution: VideoResolutionTier
  setResolution: (value: VideoResolutionTier) => void
  generateAudio: boolean
  setGenerateAudio: (value: boolean) => void
  enhancePrompt: boolean
  setEnhancePrompt: (value: boolean) => void
  firstFrameUrl: string
  setFirstFrameUrl: (value: string) => void
  lastFrameUrl: string
  setLastFrameUrl: (value: string) => void
  selectedPreset: CameraPreset
  setSelectedPreset: (preset: CameraPreset) => void
  generations: StudioVideoItem[]
  isGenerating: boolean
  formError: string | null
  clearFormError: () => void
  startGeneration: () => Promise<void>
  cancelGeneration: (id: string) => void
  dismissGeneration: (id: string) => void
  recreateFromItem: (item: StudioVideoItem) => void
}

const VideoStudioContext = React.createContext<VideoStudioContextValue | null>(
  null
)

export function VideoStudioProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  const [prompt, setPrompt] = React.useState("")
  const [model, setModelState] = React.useState<SeedanceModelId>(
    "bytedance/seedance-2.5"
  )
  const [duration, setDuration] = React.useState<number>(5)
  const [aspectRatio, setAspectRatio] =
    React.useState<VideoAspectRatio>("16:9")
  const [resolution, setResolution] =
    React.useState<VideoResolutionTier>("720p")
  const [generateAudio, setGenerateAudio] = React.useState(true)
  const [enhancePrompt, setEnhancePrompt] = React.useState(true)
  const [firstFrameUrl, setFirstFrameUrl] = React.useState("")
  const [lastFrameUrl, setLastFrameUrl] = React.useState("")
  const [selectedPreset, setSelectedPreset] = React.useState<CameraPreset>(
    STUDIO_PRESETS[0]
  )
  const [generations, setGenerations] =
    React.useState<StudioVideoItem[]>(INITIAL_HISTORY)
  const [formError, setFormError] = React.useState<string | null>(null)

  const cancelledJobsRef = React.useRef<Set<string>>(new Set())

  const setModel = React.useCallback((nextModel: SeedanceModelId) => {
    setModelState(nextModel)
    const spec = getSeedanceModelSpec(nextModel)
    setResolution((current) =>
      (spec.supportedResolutions as readonly string[]).includes(current)
        ? current
        : "720p"
    )
  }, [])

  const isGenerating = React.useMemo(
    () => generations.some((item) => item.status === "in-progress"),
    [generations]
  )

  // Increment elapsed timer for active jobs so progress bar & timer update live.
  React.useEffect(() => {
    if (!isGenerating) return
    const interval = window.setInterval(() => {
      setGenerations((prev) =>
        prev.map((item) =>
          item.status === "in-progress"
            ? { ...item, elapsedSeconds: (item.elapsedSeconds ?? 0) + 1 }
            : item
        )
      )
    }, 1000)
    return () => window.clearInterval(interval)
  }, [isGenerating])

  const handleRunProgress = React.useCallback(
    (
      jobId: string,
      update: { runStatus: string; stage?: string; progress?: number }
    ) => {
      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId && item.status === "in-progress"
            ? {
                ...item,
                runStatus: update.runStatus,
                stage: update.stage ?? item.stage,
                progress: update.progress ?? item.progress,
              }
            : item
        )
      )
    },
    []
  )

  const handleRunCompleted = React.useCallback(
    (jobId: string, data: GeneratedVideoPayload) => {
      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? {
                ...item,
                status: "completed",
                runStatus: "COMPLETED",
                stage: "completed",
                progress: 100,
                model: data.model,
                modelLabel: data.modelLabel,
                duration: data.duration,
                aspectRatio: data.aspectRatio,
                resolution: data.resolution,
                generateAudio: data.generateAudio,
                timestamp: data.createdAt,
                videoUrl: data.dataUrl,
              }
            : item
        )
      )
    },
    []
  )

  const handleRunFailed = React.useCallback(
    (jobId: string, errorMessage: string) => {
      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? {
                ...item,
                status: "error",
                runStatus: "FAILED",
                errorMessage,
              }
            : item
        )
      )
    },
    []
  )

  const handleRunCancelled = React.useCallback((jobId: string) => {
    setGenerations((prev) => prev.filter((item) => item.id !== jobId))
  }, [])

  const cancelGeneration = React.useCallback(
    (id: string) => {
      cancelledJobsRef.current.add(id)
      const target = generations.find((item) => item.id === id)
      setGenerations((prev) => prev.filter((item) => item.id !== id))

      if (target?.runId) {
        void fetch(`/api/video/runs/${encodeURIComponent(target.runId)}`, {
          method: "DELETE",
        }).catch(() => {
          // Ignore network errors while cancelling UI state.
        })
      }
    },
    [generations]
  )

  const dismissGeneration = React.useCallback((id: string) => {
    setGenerations((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearFormError = React.useCallback(() => {
    setFormError(null)
  }, [])

  const startGeneration = React.useCallback(async () => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      setFormError("Enter a prompt describing the video to generate.")
      return
    }

    setFormError(null)
    const jobId = `job-${Date.now()}`
    const spec = getSeedanceModelSpec(model)

    const effectivePrompt =
      selectedPreset.id !== "general"
        ? `${selectedPreset.name.toLowerCase()} camera style. ${trimmedPrompt}`
        : trimmedPrompt

    const pendingItem: StudioVideoItem = {
      id: jobId,
      status: "in-progress",
      runStatus: "TRIGGERING",
      stage: "enqueuing",
      progress: 5,
      model,
      modelLabel: spec.label,
      presetName: selectedPreset.name,
      prompt: trimmedPrompt,
      duration,
      aspectRatio: firstFrameUrl.trim() ? "adaptive" : aspectRatio,
      resolution,
      generateAudio,
      timestamp: "Just now",
      elapsedSeconds: 0,
    }

    setGenerations((prev) => [pendingItem, ...prev])
    router.push("/video/history")

    try {
      const response = await fetch("/api/video/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: effectivePrompt,
          model,
          duration,
          aspectRatio,
          resolution,
          generateAudio,
          presetName: selectedPreset.name,
          ...(firstFrameUrl.trim()
            ? { firstFrameUrl: firstFrameUrl.trim() }
            : {}),
          ...(lastFrameUrl.trim()
            ? { lastFrameUrl: lastFrameUrl.trim() }
            : {}),
        }),
      })

      const data = (await response.json()) as
        | TriggerVideoGenerationResponse
        | { error?: string }

      if (!response.ok || !("runId" in data) || !data.publicAccessToken) {
        const message =
          "error" in data && typeof data.error === "string"
            ? data.error
            : `Generation failed with status ${response.status}.`
        if (!cancelledJobsRef.current.has(jobId)) {
          setGenerations((prev) =>
            prev.map((item) =>
              item.id === jobId
                ? { ...item, status: "error", errorMessage: message }
                : item
            )
          )
        }
        return
      }

      if (cancelledJobsRef.current.has(jobId)) {
        void fetch(`/api/video/runs/${encodeURIComponent(data.runId)}`, {
          method: "DELETE",
        }).catch(() => {})
        return
      }

      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? {
                ...item,
                runId: data.runId,
                publicAccessToken: data.publicAccessToken,
                runStatus: "QUEUED",
                stage: "queued",
                progress: 8,
                model: data.request.model,
                modelLabel: data.request.modelLabel,
                duration: data.request.duration,
                aspectRatio: data.request.aspectRatio,
                resolution: data.request.resolution,
                generateAudio: data.request.generateAudio,
              }
            : item
        )
      )
    } catch (error) {
      if (cancelledJobsRef.current.has(jobId)) {
        return
      }
      const message =
        error instanceof Error
          ? error.message
          : "Network error while triggering generation."
      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? { ...item, status: "error", errorMessage: message }
            : item
        )
      )
    }
  }, [
    prompt,
    model,
    duration,
    aspectRatio,
    resolution,
    generateAudio,
    firstFrameUrl,
    lastFrameUrl,
    selectedPreset,
    router,
  ])

  const recreateFromItem = React.useCallback(
    (item: StudioVideoItem) => {
      setPrompt(item.prompt)
      if (
        item.model === "bytedance/seedance-2.5" ||
        item.model === "bytedance/seedance-2.5-flash"
      ) {
        setModel(item.model)
      }
      setDuration(item.duration)
      if (
        item.resolution === "480p" ||
        item.resolution === "720p" ||
        item.resolution === "1080p"
      ) {
        setResolution(item.resolution)
      }
      if (
        item.aspectRatio === "16:9" ||
        item.aspectRatio === "9:16" ||
        item.aspectRatio === "1:1" ||
        item.aspectRatio === "4:3" ||
        item.aspectRatio === "3:4" ||
        item.aspectRatio === "21:9"
      ) {
        setAspectRatio(item.aspectRatio)
      }
      setGenerateAudio(item.generateAudio)
      router.push("/video")
    },
    [router, setModel]
  )

  const value = React.useMemo<VideoStudioContextValue>(
    () => ({
      prompt,
      setPrompt,
      model,
      setModel,
      duration,
      setDuration,
      aspectRatio,
      setAspectRatio,
      resolution,
      setResolution,
      generateAudio,
      setGenerateAudio,
      enhancePrompt,
      setEnhancePrompt,
      firstFrameUrl,
      setFirstFrameUrl,
      lastFrameUrl,
      setLastFrameUrl,
      selectedPreset,
      setSelectedPreset,
      generations,
      isGenerating,
      formError,
      clearFormError,
      startGeneration,
      cancelGeneration,
      dismissGeneration,
      recreateFromItem,
    }),
    [
      prompt,
      model,
      setModel,
      duration,
      aspectRatio,
      resolution,
      generateAudio,
      enhancePrompt,
      firstFrameUrl,
      lastFrameUrl,
      selectedPreset,
      generations,
      isGenerating,
      formError,
      clearFormError,
      startGeneration,
      cancelGeneration,
      dismissGeneration,
      recreateFromItem,
    ]
  )

  return (
    <VideoStudioContext.Provider value={value}>
      {generations
        .filter(
          (item): item is StudioVideoItem & {
            runId: string
            publicAccessToken: string
          } =>
            item.status === "in-progress" &&
            Boolean(item.runId && item.publicAccessToken)
        )
        .map((item) => (
          <VideoRunWatcher
            key={item.runId}
            jobId={item.id}
            runId={item.runId}
            publicAccessToken={item.publicAccessToken}
            onProgress={handleRunProgress}
            onCompleted={handleRunCompleted}
            onFailed={handleRunFailed}
            onCancelled={handleRunCancelled}
          />
        ))}
      {children}
    </VideoStudioContext.Provider>
  )
}

export function useVideoStudio() {
  const ctx = React.useContext(VideoStudioContext)
  if (!ctx) {
    throw new Error("useVideoStudio must be used inside VideoStudioProvider.")
  }
  return ctx
}
