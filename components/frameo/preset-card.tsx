import Link from "next/link"
import { cn } from "cn"

import type { CameraPreset } from "@/lib/frameo-data"

interface PresetCardProps {
  preset: CameraPreset
  href?: string
  selected?: boolean
  onClick?: () => void
  className?: string
}

export function PresetCard({
  preset,
  href = "/video/presets",
  selected,
  onClick,
  className,
}: PresetCardProps) {
  const isSelected = selected ?? preset.selected

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-xl border p-4 transition-all",
        isSelected
          ? "border-primary ring-1 ring-primary"
          : "border-border/70 hover:border-foreground/30",
        className
      )}
      style={{ backgroundImage: preset.gradient }}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/85 via-background/15 to-transparent" />
      <span
        className={cn(
          "relative text-xs font-bold tracking-wider uppercase",
          isSelected ? "text-primary" : "text-foreground"
        )}
      >
        {preset.name}
      </span>
    </Link>
  )
}
