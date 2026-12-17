import { ImageIcon, PlayIcon } from "lucide-react"

import { VideoSubnav } from "@/components/frameo/video-subnav"
import { Card } from "@/components/ui/card"

export default function VideoHowItWorksPage() {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <VideoSubnav activeTab="how-it-works" />

      <div className="flex flex-1 flex-col justify-center gap-5 py-2 [@media(min-height:840px)]:gap-7 [@media(min-height:840px)]:py-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-3xl font-extrabold tracking-tight uppercase">
            MAKE VIDEOS IN ONE CLICK
          </h1>
          <p className="text-sm text-muted-foreground">
            250+ presets for camera control, framing, and high-quality VFX – or
            use the general preset for manual control.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="flex flex-col gap-3">
            <Card className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-border/80 bg-background/60 p-5 text-center">
              <div className="flex flex-col items-center gap-2">
                <ImageIcon className="size-5 text-muted-foreground" />
                <span className="text-xs font-bold tracking-wider uppercase">
                  UPLOAD IMAGE
                </span>
                <span className="text-xs text-muted-foreground">
                  or paste from clipboard
                </span>
              </div>

              <div
                aria-hidden="true"
                className="absolute -bottom-8 left-4 h-16 w-28 -rotate-6 rounded-xl border border-primary/70"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #270e3b 0%, #c12d6d 52%, #4e6df5 100%)",
                }}
              />
            </Card>

            <div className="flex flex-col gap-1">
              <h2 className="text-xs font-bold tracking-wider uppercase">
                ADD IMAGE
              </h2>
              <p className="text-xs text-muted-foreground">
                Upload or generate an image to start your animation
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Card className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-border/80 bg-background/60 p-5">
              <div className="flex items-center justify-center gap-2.5">
                <div className="h-28 w-16 rounded-xl border border-border/70 bg-secondary/50 opacity-75" />
                <div
                  className="h-36 w-24 rounded-xl border border-primary/80"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, #b8c9a8 0%, #5e7459 55%, #202820 100%)",
                  }}
                />
                <div className="h-28 w-16 rounded-xl border border-border/70 bg-secondary/50 opacity-75" />
              </div>
            </Card>

            <div className="flex flex-col gap-1">
              <h2 className="text-xs font-bold tracking-wider uppercase">
                CHOOSE PRESET
              </h2>
              <p className="text-xs text-muted-foreground">
                Pick a preset to control your image movement
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Card className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-border/80 bg-background p-4">
              <div
                className="flex size-full items-center justify-center rounded-xl border border-foreground/75"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #270e3b 0%, #cb3754 42%, #f1c359 72%, #202236 100%)",
                }}
              >
                <div className="flex size-10 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur-sm">
                  <PlayIcon className="size-4 fill-current" />
                </div>
              </div>
            </Card>

            <div className="flex flex-col gap-1">
              <h2 className="text-xs font-bold tracking-wider uppercase">
                GET VIDEO
              </h2>
              <p className="text-xs text-muted-foreground">
                Click generate to create your final animated video!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
