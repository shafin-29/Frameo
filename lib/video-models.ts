export const SEEDANCE_MODELS = [
  {
    id: "bytedance/seedance-2.5",
    label: "Seedance 2.5",
    description: "Joint audio-video, 480p–1080p, 4–30s",
    supportedResolutions: ["480p", "720p", "1080p"] as const,
  },
  {
    id: "bytedance/seedance-2.5-flash",
    label: "Seedance 2.5 Flash",
    description: "Faster & lower cost, 480p–720p, 4–30s",
    supportedResolutions: ["480p", "720p"] as const,
  },
] as const

export type SeedanceModelId = (typeof SEEDANCE_MODELS)[number]["id"]
export type VideoResolutionTier = "480p" | "720p" | "1080p"
export type VideoAspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4" | "21:9"

export const RESOLUTION_MAP: Record<
  VideoResolutionTier,
  `${number}x${number}`
> = {
  "480p": "854x480",
  "720p": "1280x720",
  "1080p": "1920x1080",
}

export const VIDEO_ASPECT_RATIOS: ReadonlyArray<{
  label: string
  value: VideoAspectRatio
}> = [
  { label: "16:9", value: "16:9" },
  { label: "9:16", value: "9:16" },
  { label: "1:1", value: "1:1" },
  { label: "4:3", value: "4:3" },
  { label: "3:4", value: "3:4" },
  { label: "21:9", value: "21:9" },
]

export const VIDEO_DURATIONS = [5, 8, 10, 15, 30] as const

export const VIDEO_RESOLUTIONS: ReadonlyArray<{
  label: string
  value: VideoResolutionTier
}> = [
  { label: "480p", value: "480p" },
  { label: "720p", value: "720p" },
  { label: "1080p", value: "1080p" },
]

export function getSeedanceModelSpec(modelId: string) {
  return (
    SEEDANCE_MODELS.find((m) => m.id === modelId) ?? SEEDANCE_MODELS[0]
  )
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

export interface GenerateVideoRequestPayload {
  prompt: string
  model?: SeedanceModelId
  duration?: number
  aspectRatio?: VideoAspectRatio
  resolution?: VideoResolutionTier
  generateAudio?: boolean
  firstFrameUrl?: string
  lastFrameUrl?: string
  seed?: number
  presetName?: string
}

export interface NormalizedGenerateVideoInput {
  prompt: string
  model: SeedanceModelId
  modelLabel: string
  duration: number
  aspectRatio: VideoAspectRatio | "adaptive"
  resolution: VideoResolutionTier
  resolutionDimensions: `${number}x${number}`
  generateAudio: boolean
  frameImages: Array<{
    image: string
    frameType: "first_frame" | "last_frame"
  }>
  seed?: number
  presetName: string
}

export interface GeneratedVideoPayload {
  id: string
  model: SeedanceModelId
  modelLabel: string
  presetName: string
  prompt: string
  duration: number
  aspectRatio: VideoAspectRatio | "adaptive"
  resolution: VideoResolutionTier
  generateAudio: boolean
  createdAt: string
  dataUrl: string
  mediaType: string
  warnings: Array<{ type: string; message?: string; feature?: string }>
}

export interface TriggerVideoGenerationResponse {
  runId: string
  publicAccessToken: string
  taskIdentifier: string
  request: {
    model: SeedanceModelId
    modelLabel: string
    presetName: string
    duration: number
    aspectRatio: VideoAspectRatio | "adaptive"
    resolution: VideoResolutionTier
    generateAudio: boolean
  }
}

export interface VideoRunMetadata {
  stage?: string
  progress?: number
  modelLabel?: string
}

export interface VideoRunStatusResponse {
  runId: string
  status: string
  isQueued: boolean
  isExecuting: boolean
  isWaiting: boolean
  isCompleted: boolean
  isSuccess: boolean
  isFailed: boolean
  isCancelled: boolean
  metadata?: VideoRunMetadata
  output?: GeneratedVideoPayload
  errorMessage?: string
}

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

export function normalizeGenerateVideoRequest(
  rawBody: unknown
): { ok: true; data: NormalizedGenerateVideoInput } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== "object") {
    return { ok: false, error: "Invalid request payload." }
  }

  const body = rawBody as Partial<GenerateVideoRequestPayload>
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : ""
  if (!prompt) {
    return {
      ok: false,
      error: "Please enter a prompt describing the video to generate.",
    }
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
  const resolution: VideoResolutionTier = (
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
      return {
        ok: false,
        error: "Start frame must be a valid http(s) image URL.",
      }
    }
    frameImages.push({ image: firstFrameUrl, frameType: "first_frame" })
  }

  if (lastFrameUrl) {
    if (!isValidHttpUrl(lastFrameUrl)) {
      return {
        ok: false,
        error: "End frame must be a valid http(s) image URL.",
      }
    }
    if (!firstFrameUrl) {
      return {
        ok: false,
        error: "Provide a Start frame URL when using an End frame URL.",
      }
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

  const presetName =
    typeof body.presetName === "string" && body.presetName.trim()
      ? body.presetName.trim()
      : "GENERAL"

  return {
    ok: true,
    data: {
      prompt,
      model: modelId,
      modelLabel: modelSpec.label,
      duration,
      aspectRatio,
      resolution,
      resolutionDimensions: RESOLUTION_MAP[resolution],
      generateAudio,
      frameImages,
      ...(seed !== undefined ? { seed } : {}),
      presetName,
    },
  }
}
