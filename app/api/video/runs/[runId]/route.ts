import { NextResponse } from "next/server"
import { runs } from "@trigger.dev/sdk"

import type { generateVideoTask } from "@/src/trigger/generate-video"
import type {
  GeneratedVideoPayload,
  VideoRunMetadata,
  VideoRunStatusResponse,
} from "@/lib/video-models"

function extractErrorMessage(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined
  if ("message" in error && typeof error.message === "string") {
    return error.message
  }
  return undefined
}

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/video/runs/[runId]">
) {
  const { runId } = await ctx.params
  if (!runId) {
    return NextResponse.json({ error: "Missing runId." }, { status: 400 })
  }

  try {
    const run = await runs.retrieve<typeof generateVideoTask>(runId)

    let output: GeneratedVideoPayload | undefined = run.output
    if (!output && run.isSuccess && run.outputPresignedUrl) {
      const presignedRes = await fetch(run.outputPresignedUrl, {
        cache: "no-store",
      })
      if (!presignedRes.ok) {
        return NextResponse.json(
          { error: "Failed to download offloaded video output." },
          { status: 502 }
        )
      }
      output = (await presignedRes.json()) as GeneratedVideoPayload
    }

    const metadata = run.metadata as VideoRunMetadata | undefined

    const payload: VideoRunStatusResponse = {
      runId: run.id,
      status: run.status,
      isQueued: run.isQueued,
      isExecuting: run.isExecuting,
      isWaiting: run.isWaiting,
      isCompleted: run.isCompleted,
      isSuccess: run.isSuccess,
      isFailed: run.isFailed,
      isCancelled: run.isCancelled,
      metadata,
      output,
      errorMessage:
        extractErrorMessage(run.error) ??
        (run.isFailed ? `Run finished with status ${run.status}.` : undefined),
    }

    return NextResponse.json(payload)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve run status."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/video/runs/[runId]">
) {
  const { runId } = await ctx.params
  if (!runId) {
    return NextResponse.json({ error: "Missing runId." }, { status: 400 })
  }

  try {
    const canceled = await runs.cancel(runId)
    return NextResponse.json({
      id: canceled.id,
      status: "CANCELED",
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to cancel run."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
