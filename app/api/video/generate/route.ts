import { NextResponse } from "next/server"
import { tasks } from "@trigger.dev/sdk"

import type { generateVideoTask } from "@/src/trigger/generate-video"
import {
  normalizeGenerateVideoRequest,
  type GenerateVideoRequestPayload,
  type TriggerVideoGenerationResponse,
} from "@/lib/video-models"

export async function POST(req: Request) {
  let body: GenerateVideoRequestPayload
  try {
    body = (await req.json()) as GenerateVideoRequestPayload
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    )
  }

  const normalized = normalizeGenerateVideoRequest(body)
  if (!normalized.ok) {
    return NextResponse.json({ error: normalized.error }, { status: 400 })
  }

  const hasGatewayAuth =
    Boolean(process.env.AI_GATEWAY_API_KEY) ||
    Boolean(process.env.VERCEL_OIDC_TOKEN)
  if (!hasGatewayAuth) {
    return NextResponse.json(
      {
        error:
          "AI_GATEWAY_API_KEY is not configured. Add it to .env.local and restart the dev server.",
      },
      { status: 500 }
    )
  }

  if (!process.env.TRIGGER_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "TRIGGER_SECRET_KEY is not configured. Add your Trigger.dev Development secret key to .env.local.",
      },
      { status: 500 }
    )
  }

  const input = normalized.data
  const firstFrameUrl = input.frameImages.find(
    (frame) => frame.frameType === "first_frame"
  )?.image
  const lastFrameUrl = input.frameImages.find(
    (frame) => frame.frameType === "last_frame"
  )?.image

  const taskPayload: GenerateVideoRequestPayload = {
    prompt: input.prompt,
    model: input.model,
    duration: input.duration,
    aspectRatio:
      input.aspectRatio === "adaptive" ? body.aspectRatio : input.aspectRatio,
    resolution: input.resolution,
    generateAudio: input.generateAudio,
    presetName: input.presetName,
    ...(firstFrameUrl ? { firstFrameUrl } : {}),
    ...(lastFrameUrl ? { lastFrameUrl } : {}),
    ...(input.seed !== undefined ? { seed: input.seed } : {}),
  }

  try {
    const handle = await tasks.trigger<typeof generateVideoTask>(
      "generate-video",
      taskPayload
    )

    const response: TriggerVideoGenerationResponse = {
      runId: handle.id,
      publicAccessToken: handle.publicAccessToken,
      taskIdentifier: handle.taskIdentifier,
      request: {
        model: input.model,
        modelLabel: input.modelLabel,
        presetName: input.presetName,
        duration: input.duration,
        aspectRatio: input.aspectRatio,
        resolution: input.resolution,
        generateAudio: input.generateAudio,
      },
    }

    return NextResponse.json(response, { status: 202 })
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500
    const rawMessage =
      error instanceof Error
        ? error.message
        : "Failed to enqueue Trigger.dev video generation task."
    const message =
      status === 401
        ? "Trigger.dev rejected TRIGGER_SECRET_KEY (401 Invalid API key). Check the Development key in .env.local."
        : rawMessage

    return NextResponse.json({ error: message }, { status })
  }
}
