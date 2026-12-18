import { VideoSidebar } from "@/components/frameo/video-sidebar"
import { VideoStudioProvider } from "@/components/frameo/video-studio-provider"

export default function VideoStudioLayout({
  children,
}: LayoutProps<"/video">) {
  return (
    <VideoStudioProvider>
      <div className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-5 lg:h-[calc(100dvh-3.5rem)] lg:flex-row lg:overflow-hidden lg:pt-1.5 lg:pb-3.5">
        <VideoSidebar />
        <main className="no-scrollbar flex min-w-0 flex-1 flex-col rounded-2xl border border-border/80 bg-card/45 p-5 lg:min-h-0 lg:overflow-y-auto">
          {children}
        </main>
      </div>
    </VideoStudioProvider>
  )
}
