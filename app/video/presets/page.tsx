"use client"

import * as React from "react"
import Link from "next/link"
import { SearchIcon, XIcon } from "lucide-react"

import { PresetCard } from "@/components/frameo/preset-card"
import { useVideoStudio } from "@/components/frameo/video-studio-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PRESET_MODEL_TABS, STUDIO_PRESETS } from "@/lib/frameo-data"

export default function VideoPresetsPage() {
  const { selectedPreset, setSelectedPreset } = useVideoStudio()
  const [query, setQuery] = React.useState("")

  const filteredPresets = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return STUDIO_PRESETS
    return STUDIO_PRESETS.filter((preset) =>
      preset.name.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs defaultValue="aurora-2">
          <TabsList variant="line" className="h-9 gap-4">
            {PRESET_MODEL_TABS.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="gap-1.5 px-0 text-sm font-medium data-active:after:bg-primary"
              >
                <span>{tab.label}</span>
                {tab.isNew && (
                  <Badge className="h-4 px-1.5 text-[10px] font-bold tracking-wide uppercase">
                    NEW
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <InputGroup className="w-48 bg-background/60">
            <InputGroupAddon align="inline-start">
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              placeholder="Search presets"
              aria-label="Search presets"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </InputGroup>

          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Close presets"
            render={<Link href="/video" />}
            nativeButton={false}
          >
            <XIcon />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {filteredPresets.map((preset) => (
          <PresetCard
            key={preset.id}
            preset={preset}
            href="/video"
            selected={selectedPreset.id === preset.id}
            onClick={() => setSelectedPreset(preset)}
          />
        ))}
      </div>
    </div>
  )
}
