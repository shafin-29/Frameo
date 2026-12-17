export interface HeroSpotlight {
  id: string
  title: string
  description: string
  gradient: string
  ctaLabel?: string
  href?: string
}

export interface QuickActionMode {
  id: string
  title: string
  description: string
  href: string
  isNew?: boolean
  highlighted?: boolean
}

export interface CameraPreset {
  id: string
  name: string
  gradient: string
  selected?: boolean
}

export interface HistoryGeneration {
  id: string
  status: "in-progress" | "completed"
  model: string
  specs: string[]
  timestamp: string
  progress?: number
  gradient?: string
}

export const HERO_SPOTLIGHTS: HeroSpotlight[] = [
  {
    id: "aurora-2",
    title: "AURORA 2.0 IS HERE",
    description: "Cinematic 1080p video with native audio, from a single prompt",
    gradient:
      "linear-gradient(135deg, #090d28 0%, #24338f 42%, #7e3d8f 76%, #f2a17f 100%)",
    ctaLabel: "Try now",
    href: "/video",
  },
  {
    id: "start-end-frames",
    title: "START AND END FRAMES",
    description:
      "Pin the first and last shot, and let the model direct what happens between",
    gradient:
      "linear-gradient(135deg, #d79658 0%, #a56445 36%, #6a2d33 72%, #291820 100%)",
  },
  {
    id: "camera-presets",
    title: "250+ CAMERA PRESETS",
    description:
      "Dolly zooms, FPV drones and bullet time, applied in one click",
    gradient:
      "linear-gradient(135deg, #d2ebe6 0%, #71a0a7 38%, #3c6976 70%, #1d2f3a 100%)",
  },
]

export const QUICK_ACTION_MODES: QuickActionMode[] = [
  {
    id: "create-video",
    title: "Create Video",
    description: "Turn a prompt or image into video",
    href: "/video",
    isNew: true,
    highlighted: true,
  },
  {
    id: "edit-video",
    title: "Edit Video",
    description: "Restyle, extend or swap elements",
    href: "/video",
  },
  {
    id: "image",
    title: "Image",
    description: "Generate stills to use as frames",
    href: "/",
  },
  {
    id: "audio",
    title: "Audio",
    description: "Add voice, music and sound effects",
    href: "/",
  },
]

export const TRENDING_PRESETS: CameraPreset[] = [
  {
    id: "dolly-zoom",
    name: "DOLLY ZOOM",
    gradient:
      "linear-gradient(180deg, #eec3ab 0%, #9b7361 48%, #211512 100%)",
  },
  {
    id: "neon-city",
    name: "NEON CITY",
    gradient:
      "linear-gradient(145deg, #270e3b 0%, #b7276b 52%, #4a4c78 82%, #111822 100%)",
  },
  {
    id: "fpv-drone",
    name: "FPV DRONE",
    gradient:
      "linear-gradient(180deg, #c1d8ea 0%, #dfd0a3 48%, #5e5b41 80%, #1e1e18 100%)",
  },
  {
    id: "bullet-time",
    name: "BULLET TIME",
    gradient:
      "linear-gradient(140deg, #254a32 0%, #5da176 48%, #294c3a 78%, #101914 100%)",
  },
  {
    id: "360-orbit",
    name: "360 ORBIT",
    gradient:
      "linear-gradient(160deg, #f2a13c 0%, #bd4f2c 48%, #341718 88%, #181010 100%)",
  },
  {
    id: "handheld",
    name: "HANDHELD",
    gradient:
      "linear-gradient(140deg, #3c265a 0%, #8364b7 52%, #503a79 80%, #1c1824 100%)",
  },
]

export const PRESET_MODEL_TABS = [
  { id: "aurora-2", label: "Aurora 2.0", isNew: true },
  { id: "aurora-2-turbo", label: "Aurora 2.0 Turbo", isNew: true },
  { id: "drift-1-5-fast", label: "Drift 1.5 Fast" },
  { id: "drift-1-5", label: "Drift 1.5" },
  { id: "lumen-pro", label: "Lumen Pro" },
]

export const STUDIO_PRESETS: CameraPreset[] = [
  {
    id: "general",
    name: "GENERAL",
    selected: true,
    gradient:
      "linear-gradient(145deg, #2a3441 0%, #5c5145 56%, #242124 100%)",
  },
  {
    id: "dolly-zoom",
    name: "DOLLY ZOOM",
    gradient:
      "linear-gradient(180deg, #eec3ab 0%, #9b7361 48%, #211512 100%)",
  },
  {
    id: "neon-city",
    name: "NEON CITY",
    gradient:
      "linear-gradient(145deg, #270e3b 0%, #b7276b 52%, #4a4c78 82%, #111822 100%)",
  },
  {
    id: "crash-zoom",
    name: "CRASH ZOOM",
    gradient:
      "linear-gradient(180deg, #cdd6e2 0%, #6d7c92 50%, #19212a 100%)",
  },
  {
    id: "fpv-drone",
    name: "FPV DRONE",
    gradient:
      "linear-gradient(180deg, #c1d8ea 0%, #dfd0a3 48%, #5e5b41 80%, #1e1e18 100%)",
  },
  {
    id: "in-the-dark",
    name: "IN THE DARK",
    gradient:
      "linear-gradient(145deg, #262933 0%, #3a3f4b 54%, #15171d 100%)",
  },
  {
    id: "bullet-time",
    name: "BULLET TIME",
    gradient:
      "linear-gradient(140deg, #254a32 0%, #5da176 48%, #294c3a 78%, #101914 100%)",
  },
  {
    id: "360-orbit",
    name: "360 ORBIT",
    gradient:
      "linear-gradient(160deg, #f2a13c 0%, #bd4f2c 48%, #341718 88%, #181010 100%)",
  },
  {
    id: "cgi-breakdown",
    name: "CGI BREAKDOWN",
    gradient:
      "linear-gradient(180deg, #e1e6ed 0%, #99a3b3 46%, #2f333a 100%)",
  },
  {
    id: "handheld",
    name: "HANDHELD",
    gradient:
      "linear-gradient(140deg, #3c265a 0%, #8364b7 52%, #503a79 80%, #1c1824 100%)",
  },
  {
    id: "golden-hour",
    name: "GOLDEN HOUR",
    gradient:
      "linear-gradient(145deg, #e8cc9c 0%, #a58b68 55%, #4a3f33 100%)",
  },
  {
    id: "deep-current",
    name: "DEEP CURRENT",
    gradient:
      "linear-gradient(145deg, #1b3650 0%, #44739a 52%, #1d3247 100%)",
  },
  {
    id: "velvet-noir",
    name: "VELVET NOIR",
    gradient:
      "linear-gradient(160deg, #6b1d28 0%, #ab4c4c 50%, #3d181e 100%)",
  },
  {
    id: "silver-mist",
    name: "SILVER MIST",
    gradient:
      "linear-gradient(160deg, #4b4f58 0%, #646a73 48%, #22252b 100%)",
  },
  {
    id: "verdant-haze",
    name: "VERDANT HAZE",
    gradient:
      "linear-gradient(155deg, #d1df99 0%, #93a776 52%, #39442e 100%)",
  },
]

export const HISTORY_GENERATIONS: HistoryGeneration[] = [
  {
    id: "gen-aurora-progress",
    status: "in-progress",
    model: "Aurora 2.0",
    specs: ["1080p", "8.0s", "16:9"],
    timestamp: "Just now",
    progress: 42,
  },
  {
    id: "gen-sailboat-sunset",
    status: "completed",
    model: "Drift 1.5",
    specs: ["720p", "7.0s", "16:9"],
    timestamp: "Nov 26, 2026",
    gradient:
      "linear-gradient(180deg, #f0c28f 0%, #db8f76 34%, #8d5c74 68%, #2d2d52 100%)",
  },
]

export const VIDEO_DETAIL_FIXTURE = {
  id: "gen-sailboat-sunset",
  author: "mayaokafor",
  role: "Author",
  prompt:
    "A lone sailboat drifts across a still bay at sunset, the sky fading from apricot to deep indigo. Slow aerial pull-back, soft haze on the horizon.",
  gradient:
    "linear-gradient(180deg, #f0c28f 0%, #db8f76 34%, #8d5c74 68%, #2d2d52 100%)",
  elapsed: "0:03 / 0:07",
  progress: 43,
  metadata: [
    { label: "Model", value: "Drift 1.5" },
    { label: "Preset", value: "General" },
    { label: "Duration", value: "7.0s" },
    { label: "Resolution", value: "720p · 16:9" },
    { label: "Created", value: "Nov 26, 2026" },
  ],
}
