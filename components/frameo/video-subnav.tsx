import type * as React from "react"
import Link from "next/link"
import { BookOpenIcon, FolderIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

interface VideoSubnavProps {
  activeTab: "history" | "how-it-works"
  rightSlot?: React.ReactNode
}

export function VideoSubnav({ activeTab, rightSlot }: VideoSubnavProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5">
        <Button
          variant={activeTab === "history" ? "secondary" : "ghost"}
          size="sm"
          render={<Link href="/video/history" />}
          nativeButton={false}
          className={
            activeTab === "history"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }
        >
          <FolderIcon data-icon="inline-start" />
          History
        </Button>
        <Button
          variant={activeTab === "how-it-works" ? "secondary" : "ghost"}
          size="sm"
          render={<Link href="/video" />}
          nativeButton={false}
          className={
            activeTab === "how-it-works"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }
        >
          <BookOpenIcon data-icon="inline-start" />
          How it works
        </Button>
      </div>

      {rightSlot}
    </div>
  )
}
