"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AtSignIcon,
  ChevronRightIcon,
  ClockIcon,
  GemIcon,
  ImageIcon,
  PencilIcon,
  RectangleHorizontalIcon,
  SparklesIcon,
  Volume2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

const SAMPLE_HISTORY_PROMPT =
  "A lighthouse keeper climbs a spiral staircase at dusk, storm clouds rolling in over the sea. Slow push-in, warm lantern light."

export function VideoSidebar() {
  const pathname = usePathname()
  const showSamplePrompt =
    pathname.startsWith("/video/history") ||
    pathname.startsWith("/video/detail")

  return (
    <aside className="no-scrollbar flex w-full shrink-0 flex-col gap-2 lg:h-full lg:min-h-0 lg:w-[290px] lg:overflow-y-auto xl:w-[304px] [@media(min-height:840px)]:gap-2.5">
      <Tabs defaultValue="create" className="shrink-0">
        <TabsList variant="line" className="h-8 gap-4 border-b border-border/60 pb-1">
          <TabsTrigger
            value="create"
            className="px-0 text-sm font-medium data-active:after:bg-primary"
          >
            Create Video
          </TabsTrigger>
          <TabsTrigger
            value="edit"
            className="px-0 text-sm font-medium text-muted-foreground data-active:after:bg-primary"
          >
            Edit Video
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div
        className="relative flex h-[88px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-border p-3 [@media(min-height:840px)]:h-28 [@media(min-height:840px)]:p-3.5"
        style={{
          backgroundImage:
            "linear-gradient(145deg, #2a3441 0%, #5c5145 56%, #242124 100%)",
        }}
      >
        <div className="flex justify-end">
          <Button
            variant="secondary"
            size="xs"
            render={<Link href="/video/presets" />}
            nativeButton={false}
          >
            <PencilIcon data-icon="inline-start" />
            Change
          </Button>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-bold tracking-wide text-primary uppercase">
            GENERAL
          </span>
          <span className="text-xs text-muted-foreground">Aurora 2.0</span>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2.5">
        {["Start frame", "End frame"].map((frameLabel) => (
          <Card
            key={frameLabel}
            size="sm"
            className="relative flex h-[72px] flex-col items-center justify-center gap-1 bg-card/80 px-3 py-2 text-center [@media(min-height:840px)]:h-24 [@media(min-height:840px)]:gap-1.5 [@media(min-height:840px)]:py-3"
          >
            <span className="absolute top-1.5 right-2 text-[10px] text-muted-foreground [@media(min-height:840px)]:top-2 [@media(min-height:840px)]:right-2.5">
              Optional
            </span>
            <ImageIcon className="size-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{frameLabel}</span>
          </Card>
        ))}
      </div>

      <Card
        size="sm"
        className="flex flex-col justify-between gap-2 bg-card/80 p-2.5 lg:min-h-[116px] lg:flex-1 [@media(min-height:840px)]:p-3"
      >
        <FieldGroup className="min-h-0 flex-1 gap-1.5">
          <Field className="min-h-0 flex-1 gap-1">
            <FieldLabel
              htmlFor="video-prompt"
              className="text-xs font-medium text-muted-foreground"
            >
              Prompt
            </FieldLabel>
            <Textarea
              id="video-prompt"
              readOnly
              rows={3}
              value={showSamplePrompt ? SAMPLE_HISTORY_PROMPT : ""}
              placeholder='Describe your video, like "A woman walking through a neon-lit city". Add elements using @'
              className="min-h-12 flex-1 resize-none border-0 bg-transparent p-0 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:ring-0"
            />
          </Field>
        </FieldGroup>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Button variant="secondary" size="xs">
            <SparklesIcon data-icon="inline-start" className="text-primary" />
            Enhance on
          </Button>
          <Button variant="secondary" size="xs">
            <Volume2Icon data-icon="inline-start" />
            On
          </Button>
          <Button variant="secondary" size="xs">
            <AtSignIcon data-icon="inline-start" />
            Elements
          </Button>
        </div>
      </Card>

      <Card
        size="sm"
        className="shrink-0 flex-row items-center justify-between bg-card/80 px-3 py-2 [@media(min-height:840px)]:px-3.5 [@media(min-height:840px)]:py-2.5"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] text-muted-foreground">Model</span>
          <span className="text-sm font-medium text-foreground">
            Aurora 2.0
          </span>
        </div>
        <ChevronRightIcon className="size-4 text-muted-foreground" />
      </Card>

      <div className="grid shrink-0 grid-cols-3 gap-2">
        <Button variant="secondary" size="sm" className="justify-center">
          <ClockIcon data-icon="inline-start" />
          8s
        </Button>
        <Button variant="secondary" size="sm" className="justify-center">
          <RectangleHorizontalIcon data-icon="inline-start" />
          16:9
        </Button>
        <Button variant="secondary" size="sm" className="justify-center">
          <GemIcon data-icon="inline-start" />
          1080p
        </Button>
      </div>

      <Button
        size="lg"
        className="h-9 w-full shrink-0 font-semibold [@media(min-height:840px)]:h-10"
        render={<Link href="/video/history" />}
        nativeButton={false}
      >
        Generate
        <SparklesIcon data-icon="inline-end" />
        <span>30</span>
      </Button>
    </aside>
  )
}
