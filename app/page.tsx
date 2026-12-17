import Link from "next/link"
import {
  AudioLinesIcon,
  ChevronRightIcon,
  ImageIcon,
  ScissorsIcon,
  VideoIcon,
} from "lucide-react"

import { PresetCard } from "@/components/frameo/preset-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  HERO_SPOTLIGHTS,
  QUICK_ACTION_MODES,
  TRENDING_PRESETS,
} from "@/lib/frameo-data"

const MODE_ICONS = {
  "create-video": VideoIcon,
  "edit-video": ScissorsIcon,
  image: ImageIcon,
  audio: AudioLinesIcon,
} as const

export default function ExplorePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-7 px-5 pt-2 pb-8">
      <section aria-label="Featured releases">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HERO_SPOTLIGHTS.map((item) => (
            <div key={item.id} className="flex flex-col gap-3">
              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/70 p-4"
                style={{ backgroundImage: item.gradient }}
              >
                {item.ctaLabel && item.href && (
                  <div className="flex h-full items-end">
                    <Button
                      size="sm"
                      render={<Link href={item.href} />}
                      nativeButton={false}
                      className="font-semibold"
                    >
                      {item.ctaLabel}
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="text-sm font-bold tracking-wide uppercase">
                  {item.title}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Creative tools">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_ACTION_MODES.map((mode) => {
            const Icon =
              MODE_ICONS[mode.id as keyof typeof MODE_ICONS] ?? VideoIcon

            return (
              <Link key={mode.id} href={mode.href} className="group block">
                <Card
                  size="sm"
                  className={
                    mode.highlighted
                      ? "h-full border border-primary/40 bg-card/85 ring-0 transition-colors group-hover:border-primary/70"
                      : "h-full border border-border/80 bg-card/75 ring-0 transition-colors group-hover:border-foreground/25"
                  }
                >
                  <CardContent className="flex flex-col gap-4 py-1">
                    <div className="flex items-center justify-between gap-2">
                      <Icon
                        className={
                          mode.highlighted
                            ? "size-4 text-primary"
                            : "size-4 text-foreground"
                        }
                      />
                      {mode.isNew && (
                        <Badge className="h-4 px-1.5 text-[10px] font-bold tracking-wide uppercase">
                          NEW
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {mode.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {mode.description}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      <section aria-label="Trending presets" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-wider uppercase">
            TRENDING PRESETS
          </h2>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/video/presets" />}
            nativeButton={false}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            View all
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TRENDING_PRESETS.map((preset) => (
            <PresetCard key={preset.id} preset={preset} />
          ))}
        </div>
      </section>
    </main>
  )
}
