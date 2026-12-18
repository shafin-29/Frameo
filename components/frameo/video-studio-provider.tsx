"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { STUDIO_PRESETS, type CameraPreset } from "@/lib/frameo-data"
import {
  getSeedanceModelSpec,
  type GeneratedVideoPayload,
  type SeedanceModelId,
  type VideoAspectRatio,
  type VideoResolutionTier,
} from "@/lib/video-models"

export interface StudioVideoItem {
  id: string
  status: "in-progress" | "completed" | "error"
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

  const controllersRef = React.useRef<Map<string, AbortController>>(new Map())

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

  const cancelGeneration = React.useCallback((id: string) => {
    const controller = controllersRef.current.get(id)
    if (controller) {
      controller.abort()
      controllersRef.current.delete(id)
    }
    setGenerations((prev) => prev.filter((item) => item.id !== id))
  }, [])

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
    const controller = new AbortController()
    controllersRef.current.set(jobId, controller)

    const effectivePrompt =
      selectedPreset.id !== "general"
        ? `${selectedPreset.name.toLowerCase()} camera style. ${trimmedPrompt}`
        : trimmedPrompt

    const pendingItem: StudioVideoItem = {
      id: jobId,
      status: "in-progress",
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
        signal: controller.signal,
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
        | GeneratedVideoPayload
        | { error?: string }

      if (!response.ok || !("dataUrl" in data)) {
        const message =
          "error" in data && typeof data.error === "string"
            ? data.error
            : `Generation failed with status ${response.status}.`
        setGenerations((prev) =>
          prev.map((item) =>
            item.id === jobId
              ? { ...item, status: "error", errorMessage: message }
              : item
          )
        )
        return
      }

      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? {
                ...item,
                status: "completed",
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
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return
      }
      const message =
        error instanceof Error ? error.message : "Network error during generation."
      setGenerations((prev) =>
        prev.map((item) =>
          item.id === jobId
            ? { ...item, status: "error", errorMessage: message }
            : item
        )
      )
    } finally {
      controllersRef.current.delete(jobId)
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
