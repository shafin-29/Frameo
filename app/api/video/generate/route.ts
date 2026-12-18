import { NextResponse } from "next/server"
import {
  experimental_generateVideo as generateVideo,
  NoVideoGeneratedError,
} from "ai"

import {
  getSeedanceModelSpec,
  isValidHttpUrl,
  RESOLUTION_MAP,
  SEEDANCE_MODELS,
  VIDEO_ASPECT_RATIOS,
  type GenerateVideoRequestPayload,
  type SeedanceModelId,
  type VideoAspectRatio,
  type VideoResolutionTier,
} from "@/lib/video-models"

export const maxDuration = 300

function isAllowedModel(value: unknown): value is SeedanceModelId {
  return (
    typeof value === "string" &&
    SEEDANCE_MODELS.some((model) => model.id === value)
  )
}

function isAllowedAspectRatio(value: unknown): value is VideoAspectRatio {
  return (
    typeof value === "string" &&
    VIDEO_ASPECT_RATIOS.some((ratio) => ratio.value === value)
  )
}

function isAllowedResolution(value: unknown): value is VideoResolutionTier {
  return value === "480p" || value === "720p" || value === "1080p"
}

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

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : ""
  if (!prompt) {
    return NextResponse.json(
      { error: "Please enter a prompt describing the video to generate." },
      { status: 400 }
    )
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

  const modelId: SeedanceModelId = isAllowedModel(body.model)
    ? body.model
    : "bytedance/seedance-2.5"
  const modelSpec = getSeedanceModelSpec(modelId)

  const requestedResolution: VideoResolutionTier = isAllowedResolution(
    body.resolution
  )
    ? body.resolution
    : "720p"
  const effectiveResolution: VideoResolutionTier = (
    modelSpec.supportedResolutions as readonly string[]
  ).includes(requestedResolution)
    ? requestedResolution
    : "720p"

  const rawDuration =
    typeof body.duration === "number" ? Math.round(body.duration) : 5
  const duration = Math.min(30, Math.max(4, rawDuration))

  const generateAudio =
    typeof body.generateAudio === "boolean" ? body.generateAudio : true

  const frameImages: Array<{
    image: string
    frameType: "first_frame" | "last_frame"
  }> = []

  const firstFrameUrl =
    typeof body.firstFrameUrl === "string" ? body.firstFrameUrl.trim() : ""
  const lastFrameUrl =
    typeof body.lastFrameUrl === "string" ? body.lastFrameUrl.trim() : ""

  if (firstFrameUrl) {
    if (!isValidHttpUrl(firstFrameUrl)) {
      return NextResponse.json(
        { error: "Start frame must be a valid http(s) image URL." },
        { status: 400 }
      )
    }
    frameImages.push({ image: firstFrameUrl, frameType: "first_frame" })
  }

  if (lastFrameUrl) {
    if (!isValidHttpUrl(lastFrameUrl)) {
      return NextResponse.json(
        { error: "End frame must be a valid http(s) image URL." },
        { status: 400 }
      )
    }
    if (!firstFrameUrl) {
      return NextResponse.json(
        { error: "Provide a Start frame URL when using an End frame URL." },
        { status: 400 }
      )
    }
    frameImages.push({ image: lastFrameUrl, frameType: "last_frame" })
  }

  // Seedance inherits output ratio from input frames and rejects explicit ratios on I2V/FLF.
  const aspectRatio: VideoAspectRatio | "adaptive" =
    frameImages.length > 0
      ? "adaptive"
      : isAllowedAspectRatio(body.aspectRatio)
        ? body.aspectRatio
        : "16:9"

  const seed =
    typeof body.seed === "number" && Number.isInteger(body.seed)
      ? body.seed
      : undefined

  try {
    const result = await generateVideo({
      model: modelId,
      prompt,
      duration,
      aspectRatio,
      resolution: RESOLUTION_MAP[effectiveResolution],
      generateAudio,
      ...(frameImages.length > 0 ? { frameImages } : {}),
      ...(seed !== undefined ? { seed } : {}),
      poll: {
        intervalMs: 5000,
        timeoutMs: 600000,
      },
      abortSignal: req.signal,
    })

    const video = result.videos[0]
    if (!video) {
      return NextResponse.json(
        { error: "No video was returned by the model." },
        { status: 502 }
      )
    }

    const mediaType = video.mediaType || "video/mp4"
    const dataUrl = `data:${mediaType};base64,${video.base64}`

    return NextResponse.json({
      id: crypto.randomUUID(),
      model: modelId,
      modelLabel: modelSpec.label,
      presetName:
        typeof body.presetName === "string" && body.presetName.trim()
          ? body.presetName.trim()
          : "GENERAL",
      prompt,
      duration,
      aspectRatio,
      resolution: effectiveResolution,
      generateAudio,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      dataUrl,
      mediaType,
      warnings: result.warnings,
    })
  } catch (error) {
    if (
      req.signal.aborted ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      return NextResponse.json(
        { error: "Video generation was cancelled." },
        { status: 499 }
      )
    }

    if (NoVideoGeneratedError.isInstance(error)) {
      return NextResponse.json(
        {
          error:
            error.message || "Seedance 2.5 failed to generate a valid video.",
        },
        { status: 502 }
      )
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unexpected error during video generation."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
