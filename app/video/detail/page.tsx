"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  HeartIcon,
  ImageIcon,
  Maximize2Icon,
  MoreHorizontalIcon,
  PauseIcon,
  RefreshCwIcon,
  ShareIcon,
  Volume2Icon,
  XIcon,
} from "lucide-react"

import { VideoHistoryView } from "@/components/frameo/video-history-view"
import {
  useVideoStudio,
  type StudioVideoItem,
} from "@/components/frameo/video-studio-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { VIDEO_DETAIL_FIXTURE } from "@/lib/frameo-data"

function VideoDetailOverlayContent() {
  const searchParams = useSearchParams()
  const { generations, recreateFromItem } = useVideoStudio()
  const [copied, setCopied] = React.useState(false)

  const requestedId = searchParams.get("id")
  const matchedItem =
    (requestedId
      ? generations.find((item) => item.id === requestedId)
      : undefined) ??
    generations.find((item) => item.status === "completed") ??
    generations[0]

  const activeItem: StudioVideoItem = matchedItem ?? {
    id: VIDEO_DETAIL_FIXTURE.id,
    status: "completed",
    model: "drift-1.5",
    modelLabel: "Drift 1.5",
    presetName: "General",
    prompt: VIDEO_DETAIL_FIXTURE.prompt,
    duration: 7,
    aspectRatio: "16:9",
    resolution: "720p",
    generateAudio: false,
    timestamp: "Nov 26, 2026",
    gradient: VIDEO_DETAIL_FIXTURE.gradient,
  }

  const metadataRows = [
    { label: "Model", value: activeItem.modelLabel },
    { label: "Preset", value: activeItem.presetName },
    { label: "Duration", value: `${activeItem.duration.toFixed(1)}s` },
    {
      label: "Resolution",
      value: `${activeItem.resolution} · ${activeItem.aspectRatio}`,
    },
    { label: "Created", value: activeItem.timestamp },
  ]

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activeItem.prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Video generation details"
      className="fixed inset-0 flex flex-col bg-background/92 backdrop-blur-md lg:flex-row"
    >
      <div className="flex flex-1 items-center justify-center p-4 lg:p-10">
        {activeItem.videoUrl ? (
          <div className="relative flex aspect-[16/9] w-full max-w-4xl items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-background shadow-2xl">
            <video
              src={activeItem.videoUrl}
              controls
              autoPlay
              loop
              playsInline
              className="size-full object-contain"
            />
          </div>
        ) : (
          <div
            className="relative flex aspect-[16/9] w-full max-w-4xl flex-col justify-end overflow-hidden rounded-2xl border border-border/70 shadow-2xl"
            style={{
              backgroundImage:
                activeItem.gradient ?? VIDEO_DETAIL_FIXTURE.gradient,
            }}
          >
            <div className="flex items-center gap-3 bg-gradient-to-t from-background/90 via-background/45 to-transparent px-4 pt-8 pb-3.5">
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Pause video"
                className="text-foreground"
              >
                <PauseIcon className="fill-current" />
              </Button>

              <span className="shrink-0 text-xs font-medium tabular-nums text-foreground">
                {VIDEO_DETAIL_FIXTURE.elapsed}
              </span>

              <Progress
                value={VIDEO_DETAIL_FIXTURE.progress}
                className="flex-1 [&_[data-slot=progress-indicator]]:bg-foreground [&_[data-slot=progress-track]]:bg-foreground/25"
              />

              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Mute audio"
                className="text-foreground"
              >
                <Volume2Icon />
              </Button>

              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Toggle fullscreen"
                className="text-foreground"
              >
                <Maximize2Icon />
              </Button>
            </div>
          </div>
        )}
      </div>

      <aside className="flex w-full shrink-0 flex-col justify-between gap-6 border-t border-border bg-background/95 p-5 lg:w-[340px] lg:border-t-0 lg:border-l xl:w-[360px]">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-9 bg-primary text-primary-foreground">
                <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
                  {activeItem.videoUrl ? "FR" : "MO"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground">
                  {activeItem.videoUrl ? "Frameo Studio" : VIDEO_DETAIL_FIXTURE.author}
                </span>
                <span className="text-xs text-muted-foreground">
                  {VIDEO_DETAIL_FIXTURE.role}
                </span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close video detail"
              render={<Link href="/video/history" />}
              nativeButton={false}
            >
              <XIcon />
            </Button>
          </div>

          <Card size="sm" className="gap-2 bg-card/90 py-3">
            <CardHeader className="flex-row items-center justify-between px-3.5">
              <CardTitle className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                PROMPT
              </CardTitle>
              <Button
                variant="ghost"
                size="xs"
                className="text-xs"
                onClick={() => void handleCopyPrompt()}
              >
                {copied ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </CardHeader>
            <CardContent className="px-3.5 text-sm leading-relaxed text-foreground">
              {activeItem.prompt}
            </CardContent>
          </Card>

          <div className="flex flex-col">
            {metadataRows.map((entry, index) => (
              <div key={entry.label} className="flex flex-col">
                {index > 0 && <Separator />}
                <div className="flex items-center justify-between gap-3 py-3 text-xs">
                  <span className="text-muted-foreground">{entry.label}</span>
                  <span className="font-semibold text-foreground">
                    {entry.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="lg"
              className="font-semibold"
              onClick={() => recreateFromItem(activeItem)}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Recreate
            </Button>
            <Button variant="secondary" size="lg" className="font-medium">
              <ImageIcon data-icon="inline-start" />
              Reference
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {activeItem.videoUrl ? (
              <Button
                variant="secondary"
                size="lg"
                className="flex-1"
                render={
                  <a
                    href={activeItem.videoUrl}
                    download={`frameo-${activeItem.id}.mp4`}
                  />
                }
                nativeButton={false}
              >
                <DownloadIcon data-icon="inline-start" />
                Download
              </Button>
            ) : (
              <Button variant="secondary" size="lg" className="flex-1">
                <DownloadIcon data-icon="inline-start" />
                Download
              </Button>
            )}
            <Button variant="secondary" size="icon-lg" aria-label="Favorite">
              <HeartIcon />
            </Button>
            <Button variant="secondary" size="icon-lg" aria-label="Share">
              <ShareIcon />
            </Button>
            <Button
              variant="secondary"
              size="icon-lg"
              aria-label="More options"
            >
              <MoreHorizontalIcon />
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function VideoDetailPage() {
  return (
    <>
      <VideoHistoryView />
      <React.Suspense fallback={null}>
        <VideoDetailOverlayContent />
      </React.Suspense>
    </>
  )
}
