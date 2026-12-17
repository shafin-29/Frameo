import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { TopNavbar } from "@/components/frameo/top-navbar"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Frameo",
  description: "AI video, image, and audio creation studio",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <TopNavbar />
        <div className="flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  )
}
