"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircleIcon,
  DownloadIcon,
  HeartIcon,
  LayoutGridIcon,
  ListIcon,
  Maximize2Icon,
  PlayIcon,
  XIcon,
} from "lucide-react"

import { VideoSubnav } from "@/components/frameo/video-subnav"
import { useVideoStudio } from "@/components/frameo/video-studio-provider"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function VideoHistoryView() {
  const { generations, cancelGeneration, dismissGeneration } = useVideoStudio()
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("list")

  return (
    <div className="flex flex-1 flex-col gap-4">
      <VideoSubnav
        activeTab="history"
        rightSlot={
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Toggle fullscreen view"
            >
              <Maximize2Icon />
            </Button>

            <div className="w-24">
              <Slider
                defaultValue={[90]}
                max={100}
                step={1}
                aria-label="Thumbnail scale"
              />
            </div>

            <ToggleGroup
              value={[viewMode]}
              onValueChange={(next) => {
                const selected = next[0]
                if (selected === "list" || selected === "grid") {
                  setViewMode(selected)
                }
              }}
              spacing={0}
              variant="outline"
              size="sm"
            >
              <ToggleGroupItem value="list" aria-label="List view">
                <ListIcon data-icon="inline-start" />
                List
              </ToggleGroupItem>
              <ToggleGroupItem value="grid" aria-label="Grid view">
                <LayoutGridIcon data-icon="inline-start" />
                Grid
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        }
      />

      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 gap-5 md:grid-cols-2"
            : "flex flex-col gap-5"
        }
      >
        {generations.map((item) => {
          if (item.status === "error") {
            return (
              <Alert key={item.id} variant="destructive">
                <AlertCircleIcon />
                <AlertTitle>
                  {item.modelLabel} generation failed
                </AlertTitle>
                <AlertDescription>
                  {item.errorMessage ?? "Failed to generate video."}
                </AlertDescription>
                <AlertAction>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Dismiss error"
                    onClick={() => dismissGeneration(item.id)}
                  >
                    <XIcon />
                  </Button>
                </AlertAction>
              </Alert>
            )
          }

          const elapsedProgress = Math.min(
            95,
            Math.max(8, Math.round(((item.elapsedSeconds ?? 0) / 90) * 90) + 8)
          )
          const estimatedProgress =
            item.stage === "generating"
              ? Math.max(item.progress ?? 25, elapsedProgress)
              : Math.max(item.progress ?? 8, elapsedProgress)
          const statusLabel = item.stage ?? item.runStatus?.toLowerCase() ?? "in progress"

          return (
            <div
              key={item.id}
              className={
                viewMode === "grid"
                  ? "flex flex-col gap-3"
                  : "grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_180px]"
              }
            >
              {item.status === "in-progress" ? (
                <Card className="relative flex aspect-[16/9] min-h-[260px] flex-col items-center justify-center gap-4 border-border/80 bg-card/70 p-6 text-center">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                    <Spinner className="size-6 text-primary" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold tracking-wider uppercase">
                      GENERATING YOUR VIDEO
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {item.modelLabel} via Trigger.dev ({statusLabel}) ·{" "}
                      {item.elapsedSeconds ?? 0}s elapsed
                    </p>
                  </div>

                  <div className="flex w-full max-w-xs items-center gap-3">
                    <Progress value={estimatedProgress} className="flex-1" />
                    <span className="text-xs font-medium tabular-nums text-foreground">
                      {estimatedProgress}%
                    </span>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => cancelGeneration(item.id)}
                  >
                    Cancel
                  </Button>
                </Card>
              ) : (
                <Card
                  className="group relative flex aspect-[16/9] min-h-[260px] items-center justify-center overflow-hidden border-border/80 p-0"
                  style={
                    item.videoUrl
                      ? undefined
                      : { backgroundImage: item.gradient }
                  }
                >
                  {item.videoUrl && (
                    <video
                      src={item.videoUrl}
                      controls
                      playsInline
                      className="size-full bg-background object-cover"
                    />
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      aria-label="Favorite video"
                      className="bg-background/70 backdrop-blur-sm"
                    >
                      <HeartIcon />
                    </Button>
                    {item.videoUrl ? (
                      <Button
                        variant="secondary"
                        size="icon-sm"
                        aria-label="Download video"
                        render={
                          <a
                            href={item.videoUrl}
                            download={`frameo-${item.id}.mp4`}
                          />
                        }
                        nativeButton={false}
                        className="bg-background/70 backdrop-blur-sm"
                      >
                        <DownloadIcon />
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="icon-sm"
                        aria-label="Download video"
                        className="bg-background/70 backdrop-blur-sm"
                      >
                        <DownloadIcon />
                      </Button>
                    )}
                  </div>

                  {!item.videoUrl && (
                    <Button
                      variant="secondary"
                      size="icon-lg"
                      aria-label="Open video player"
                      render={<Link href={`/video/detail?id=${item.id}`} />}
                      nativeButton={false}
                      className="size-12 rounded-full bg-background/75 text-foreground backdrop-blur-sm transition-transform group-hover:scale-105"
                    >
                      <PlayIcon className="fill-current" />
                    </Button>
                  )}

                  {item.videoUrl && (
                    <Button
                      variant="secondary"
                      size="xs"
                      render={<Link href={`/video/detail?id=${item.id}`} />}
                      nativeButton={false}
                      className="absolute top-3 left-3 bg-background/75 backdrop-blur-sm"
                    >
                      Details
                    </Button>
                  )}
                </Card>
              )}

              <div className="flex flex-col justify-between gap-4 py-1">
                <div className="flex flex-col gap-2.5">
                  {item.status === "in-progress" && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                      <span className="size-1.5 rounded-full bg-primary" />
                      <span className="capitalize">
                        {item.stage ?? "In progress"}
                      </span>
                    </div>
                  )}

                  <span className="text-sm font-semibold text-foreground">
                    {item.modelLabel}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">{item.resolution}</Badge>
                    <Badge variant="secondary">{item.duration.toFixed(1)}s</Badge>
                    <Badge variant="secondary">{item.aspectRatio}</Badge>
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {item.prompt}
                  </p>
                </div>

                <span className="text-xs text-muted-foreground">
                  {item.timestamp}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
