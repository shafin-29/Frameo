import Link from "next/link"
import {
  DownloadIcon,
  HeartIcon,
  LayoutGridIcon,
  ListIcon,
  Maximize2Icon,
  PlayIcon,
} from "lucide-react"

import { VideoSubnav } from "@/components/frameo/video-subnav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { HISTORY_GENERATIONS } from "@/lib/frameo-data"

export function VideoHistoryView() {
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
              defaultValue={["list"]}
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

      <div className="flex flex-col gap-5">
        {HISTORY_GENERATIONS.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_180px]"
          >
            {item.status === "in-progress" ? (
              <Card className="relative flex aspect-[16/9] min-h-[300px] flex-col items-center justify-center gap-4 border-border/80 bg-card/70 p-6 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                  <Spinner className="size-6 text-primary" />
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="text-sm font-bold tracking-wider uppercase">
                    GENERATING YOUR VIDEO
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Usually takes 1–2 minutes. You can keep creating.
                  </p>
                </div>

                <div className="flex w-full max-w-xs items-center gap-3">
                  <Progress value={item.progress ?? 42} className="flex-1" />
                  <span className="text-xs font-medium tabular-nums text-foreground">
                    {item.progress ?? 42}%
                  </span>
                </div>

                <Button variant="secondary" size="sm">
                  Cancel
                </Button>
              </Card>
            ) : (
              <Card
                className="group relative flex aspect-[16/9] min-h-[300px] items-center justify-center overflow-hidden border-border/80 p-0"
                style={{ backgroundImage: item.gradient }}
              >
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    aria-label="Favorite video"
                    className="bg-background/70 backdrop-blur-sm"
                  >
                    <HeartIcon />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    aria-label="Download video"
                    className="bg-background/70 backdrop-blur-sm"
                  >
                    <DownloadIcon />
                  </Button>
                </div>

                <Button
                  variant="secondary"
                  size="icon-lg"
                  aria-label="Open video player"
                  render={<Link href="/video/detail" />}
                  nativeButton={false}
                  className="size-12 rounded-full bg-background/75 text-foreground backdrop-blur-sm transition-transform group-hover:scale-105"
                >
                  <PlayIcon className="fill-current" />
                </Button>
              </Card>
            )}

            <div className="flex flex-col justify-between gap-4 py-1">
              <div className="flex flex-col gap-2.5">
                {item.status === "in-progress" && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <span>In progress</span>
                  </div>
                )}

                <span className="text-sm font-semibold text-foreground">
                  {item.model}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  {item.specs.map((spec) => (
                    <Badge key={spec} variant="secondary">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>

              <span className="text-xs text-muted-foreground">
                {item.timestamp}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
