"use client"

import Link from "next/link"
import {
  AtSignIcon,
  ClockIcon,
  GemIcon,
  ImageIcon,
  PencilIcon,
  RectangleHorizontalIcon,
  SparklesIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react"

import { useVideoStudio } from "@/components/frameo/video-studio-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  getSeedanceModelSpec,
  SEEDANCE_MODELS,
  VIDEO_ASPECT_RATIOS,
  VIDEO_DURATIONS,
  VIDEO_RESOLUTIONS,
  type SeedanceModelId,
  type VideoAspectRatio,
  type VideoResolutionTier,
} from "@/lib/video-models"

const MODEL_SELECT_ITEMS = SEEDANCE_MODELS.map((item) => ({
  label: item.label,
  value: item.id,
}))

const DURATION_SELECT_ITEMS = VIDEO_DURATIONS.map((sec) => ({
  label: `${sec}s`,
  value: String(sec),
}))

const ASPECT_RATIO_SELECT_ITEMS = VIDEO_ASPECT_RATIOS.map((ratio) => ({
  label: ratio.label,
  value: ratio.value,
}))

export function VideoSidebar() {
  const {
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
    isGenerating,
    formError,
    clearFormError,
    startGeneration,
  } = useVideoStudio()

  const modelSpec = getSeedanceModelSpec(model)
  const resolutionItems = VIDEO_RESOLUTIONS.filter((item) =>
    (modelSpec.supportedResolutions as readonly string[]).includes(item.value)
  )
  const hasFrames = firstFrameUrl.trim().length > 0

  const frameSlots = [
    {
      id: "first-frame",
      label: "Start frame",
      value: firstFrameUrl,
      onChange: setFirstFrameUrl,
      description:
        "Paste an image URL (jpg, png, webp) for the opening frame.",
    },
    {
      id: "last-frame",
      label: "End frame",
      value: lastFrameUrl,
      onChange: setLastFrameUrl,
      description:
        "Optional closing keyframe image URL (requires a Start frame).",
    },
  ]

  return (
    <aside className="no-scrollbar flex w-full shrink-0 flex-col gap-2 lg:h-full lg:min-h-0 lg:w-[290px] lg:overflow-y-auto xl:w-[304px] [@media(min-height:840px)]:gap-2.5">
      <Tabs defaultValue="create" className="shrink-0">
        <TabsList
          variant="line"
          className="h-8 gap-4 border-b border-border/60 pb-1"
        >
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
        style={{ backgroundImage: selectedPreset.gradient }}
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
            {selectedPreset.name}
          </span>
          <span className="text-xs text-muted-foreground">
            {modelSpec.label}
          </span>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2.5">
        {frameSlots.map((slot) => {
          const isSet = slot.value.trim().length > 0
          return (
            <Popover key={slot.id}>
              <PopoverTrigger
                className="relative flex h-[72px] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border border-border/80 bg-card/80 px-3 py-2 text-center transition-colors hover:border-foreground/30 [@media(min-height:840px)]:h-24 [@media(min-height:840px)]:gap-1.5 [@media(min-height:840px)]:py-3"
                style={
                  isSet
                    ? {
                        backgroundImage: `linear-gradient(to top, rgba(10,10,10,0.85), rgba(10,10,10,0.35)), url("${slot.value.trim()}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
              >
                <span className="absolute top-1.5 right-2 text-[10px] text-muted-foreground [@media(min-height:840px)]:top-2 [@media(min-height:840px)]:right-2.5">
                  {isSet ? "Set" : "Optional"}
                </span>
                <ImageIcon className="size-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {slot.label}
                </span>
              </PopoverTrigger>

              <PopoverContent align="start" className="w-80">
                <PopoverHeader>
                  <PopoverTitle>{slot.label} URL</PopoverTitle>
                  <PopoverDescription>{slot.description}</PopoverDescription>
                </PopoverHeader>

                <FieldGroup className="gap-2">
                  <Field className="gap-1.5">
                    <FieldLabel htmlFor={slot.id} className="sr-only">
                      {slot.label} URL
                    </FieldLabel>
                    <Input
                      id={slot.id}
                      type="url"
                      placeholder="https://example.com/frame.png"
                      value={slot.value}
                      onChange={(e) => slot.onChange(e.target.value)}
                    />
                  </Field>
                </FieldGroup>

                {isSet && (
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => slot.onChange("")}
                    >
                      <XIcon data-icon="inline-start" />
                      Clear
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
          )
        })}
      </div>

      <Card
        size="sm"
        className="flex flex-col justify-between gap-2 bg-card/80 p-2.5 lg:min-h-[116px] lg:flex-1 [@media(min-height:840px)]:p-3"
      >
        <FieldGroup className="min-h-0 flex-1 gap-1.5">
          <Field
            data-invalid={formError ? true : undefined}
            className="min-h-0 flex-1 gap-1"
          >
            <FieldLabel
              htmlFor="video-prompt"
              className="text-xs font-medium text-muted-foreground"
            >
              Prompt
            </FieldLabel>
            <Textarea
              id="video-prompt"
              rows={3}
              aria-invalid={formError ? true : undefined}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                if (formError) clearFormError()
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault()
                  void startGeneration()
                }
              }}
              placeholder='Describe your video, like "A woman walking through a neon-lit city".'
              className="min-h-12 flex-1 resize-none border-0 bg-transparent p-0 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:ring-0"
            />
            {formError && (
              <FieldError className="text-xs">{formError}</FieldError>
            )}
          </Field>
        </FieldGroup>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant={enhancePrompt ? "secondary" : "ghost"}
            size="xs"
            onClick={() => setEnhancePrompt(!enhancePrompt)}
          >
            <SparklesIcon
              data-icon="inline-start"
              className={enhancePrompt ? "text-primary" : "text-muted-foreground"}
            />
            {enhancePrompt ? "Enhance on" : "Enhance off"}
          </Button>
          <Button
            type="button"
            variant={generateAudio ? "secondary" : "ghost"}
            size="xs"
            onClick={() => setGenerateAudio(!generateAudio)}
          >
            {generateAudio ? (
              <Volume2Icon data-icon="inline-start" className="text-primary" />
            ) : (
              <VolumeXIcon data-icon="inline-start" />
            )}
            {generateAudio ? "Audio on" : "Audio off"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() =>
              setPrompt(
                prompt
                  ? `${prompt.trimEnd()} [Image 1]`
                  : "[Image 1] moves smoothly across the frame"
              )
            }
          >
            <AtSignIcon data-icon="inline-start" />
            Elements
          </Button>
        </div>
      </Card>

      <Card
        size="sm"
        className="shrink-0 flex-col gap-1 bg-card/80 px-3 py-2 [@media(min-height:840px)]:px-3.5 [@media(min-height:840px)]:py-2.5"
      >
        <span className="text-[11px] text-muted-foreground">
          Model
        </span>
        <Select
          items={MODEL_SELECT_ITEMS}
          value={model}
          onValueChange={(value) => {
            if (value) setModel(value as SeedanceModelId)
          }}
        >
          <SelectTrigger className="h-7 w-full border-0 bg-transparent px-0 text-sm font-medium text-foreground shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {MODEL_SELECT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Card>

      <div className="grid shrink-0 grid-cols-3 gap-2">
        <Select
          items={DURATION_SELECT_ITEMS}
          value={String(duration)}
          onValueChange={(value) => {
            if (value) setDuration(Number(value))
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label="Duration"
            className="w-full justify-between border-border/70 bg-secondary text-secondary-foreground"
          >
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-3.5 text-muted-foreground" />
              <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {DURATION_SELECT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={ASPECT_RATIO_SELECT_ITEMS}
          value={aspectRatio}
          disabled={hasFrames}
          onValueChange={(value) => {
            if (value) setAspectRatio(value as VideoAspectRatio)
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label="Aspect ratio"
            className="w-full justify-between border-border/70 bg-secondary text-secondary-foreground"
          >
            <span className="flex items-center gap-1.5">
              <RectangleHorizontalIcon className="size-3.5 text-muted-foreground" />
              {hasFrames ? <span>Auto</span> : <SelectValue />}
            </span>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {ASPECT_RATIO_SELECT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={resolutionItems}
          value={resolution}
          onValueChange={(value) => {
            if (value) setResolution(value as VideoResolutionTier)
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label="Resolution"
            className="w-full justify-between border-border/70 bg-secondary text-secondary-foreground"
          >
            <span className="flex items-center gap-1.5">
              <GemIcon className="size-3.5 text-muted-foreground" />
              <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {resolutionItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        size="lg"
        disabled={isGenerating}
        onClick={() => void startGeneration()}
        className="h-9 w-full shrink-0 font-semibold [@media(min-height:840px)]:h-10"
      >
        {isGenerating ? (
          <>
            <Spinner data-icon="inline-start" />
            Generating...
          </>
        ) : (
          <>
            Generate
            <SparklesIcon data-icon="inline-end" />
            <span>30</span>
          </>
        )}
      </Button>
    </aside>
  )
}
