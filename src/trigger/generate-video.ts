import { AbortTaskRunError, logger, metadata, task } from "@trigger.dev/sdk"
import {
  experimental_generateVideo as generateVideo,
  NoVideoGeneratedError,
} from "ai"

import {
  normalizeGenerateVideoRequest,
  type GenerateVideoRequestPayload,
  type GeneratedVideoPayload,
} from "@/lib/video-models"

export const generateVideoTask = task({
  id: "generate-video",
  maxDuration: 660,
  retry: {
    maxAttempts: 2,
    minTimeoutInMs: 2000,
    maxTimeoutInMs: 15000,
    factor: 2,
    randomize: true,
  },
  run: async (
    payload: GenerateVideoRequestPayload,
    { ctx, signal }
  ): Promise<GeneratedVideoPayload> => {
    const normalized = normalizeGenerateVideoRequest(payload)
    if (!normalized.ok) {
      throw new AbortTaskRunError(normalized.error)
    }

    const hasGatewayAuth =
      Boolean(process.env.AI_GATEWAY_API_KEY) ||
      Boolean(process.env.VERCEL_OIDC_TOKEN)
    if (!hasGatewayAuth) {
      throw new AbortTaskRunError(
        "AI_GATEWAY_API_KEY is not configured in the worker environment."
      )
    }

    const input = normalized.data

    metadata
      .set("stage", "initializing")
      .set("progress", 10)
      .set("modelLabel", input.modelLabel)

    logger.info("Starting video generation", {
      runId: ctx.run.id,
      model: input.model,
      duration: input.duration,
      resolution: input.resolution,
      aspectRatio: input.aspectRatio,
      hasFrameImages: input.frameImages.length > 0,
    })

    try {
      metadata.set("stage", "generating").set("progress", 25)

      const result = await generateVideo({
        model: input.model,
        prompt: input.prompt,
        duration: input.duration,
        aspectRatio: input.aspectRatio,
        resolution: input.resolutionDimensions,
        generateAudio: input.generateAudio,
        ...(input.frameImages.length > 0
          ? { frameImages: input.frameImages }
          : {}),
        ...(input.seed !== undefined ? { seed: input.seed } : {}),
        poll: {
          intervalMs: 5000,
          timeoutMs: 600000,
        },
        abortSignal: signal,
      })

      metadata.set("stage", "finalizing").set("progress", 90)

      const video = result.videos[0]
      if (!video) {
        throw new AbortTaskRunError("No video was returned by the model.")
      }

      const mediaType = video.mediaType || "video/mp4"
      const dataUrl = `data:${mediaType};base64,${video.base64}`

      const output: GeneratedVideoPayload = {
        id: ctx.run.id,
        model: input.model,
        modelLabel: input.modelLabel,
        presetName: input.presetName,
        prompt: input.prompt,
        duration: input.duration,
        aspectRatio: input.aspectRatio,
        resolution: input.resolution,
        generateAudio: input.generateAudio,
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        dataUrl,
        mediaType,
        warnings: result.warnings,
      }

      metadata.set("stage", "completed").set("progress", 100)
      logger.info("Completed video generation", {
        runId: ctx.run.id,
        mediaType,
        warningCount: result.warnings.length,
      })

      return output
    } catch (error) {
      if (NoVideoGeneratedError.isInstance(error)) {
        throw new AbortTaskRunError(
          error.message || "Seedance 2.5 failed to generate a valid video."
        )
      }
      throw error
    }
  },
})
