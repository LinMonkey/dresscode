// The Shutter portfolio's home page.
import type { Metadata } from "next"

import { ShutterSite, shutterMetadata } from "@/components/portfolio-shutter/shutter"
import { dresscode } from "@/lib/dresscode-theme"

export const metadata: Metadata = shutterMetadata([])

export default function PortfolioHome() {
  return <ShutterSite path={[]} base="/portfolio" theme={dresscode.theme} brutal={dresscode.layout.brutal} />
}
