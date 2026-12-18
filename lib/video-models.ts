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
