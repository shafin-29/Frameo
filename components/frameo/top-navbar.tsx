"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { DiscIcon, FolderIcon, SearchIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const NAV_ITEMS = [
  { label: "Explore", href: "/", match: (path: string) => path === "/" },
  {
    label: "Video",
    href: "/video",
    match: (path: string) => path.startsWith("/video"),
  },
  { label: "Image", href: "#", match: () => false },
  { label: "Audio", href: "#", match: () => false },
]

export function TopNavbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 flex h-14 shrink-0 items-center justify-between gap-4 bg-background/95 px-5 backdrop-blur-sm">
      <div className="flex items-center gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background">
            <DiscIcon className="size-4" />
          </span>
          <span>Frameo</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.match(pathname)
            return (
              <Button
                key={item.label}
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                render={<Link href={item.href} />}
                nativeButton={false}
                className={
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }
              >
                {item.label}
              </Button>
            )
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <InputGroup className="hidden w-56 rounded-lg bg-card md:flex">
          <InputGroupAddon align="inline-start">
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search"
            aria-label="Search"
            readOnly
          />
          <InputGroupAddon align="inline-end">
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </InputGroupAddon>
        </InputGroup>

        <Button
          variant="secondary"
          size="sm"
          render={<Link href="/video/history" />}
          nativeButton={false}
        >
          <FolderIcon data-icon="inline-start" className="text-primary" />
          Assets
        </Button>

        <Avatar className="size-8 ring-2 ring-primary">
          <AvatarFallback className="bg-primary/20 text-xs font-semibold text-primary">
            FR
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
