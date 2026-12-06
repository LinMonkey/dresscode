// A missing page under /portfolio, in the site's own frame.
import { ShutterSite } from "@/components/portfolio-shutter/shutter"
import { dresscode } from "@/lib/dresscode-theme"

export default function PortfolioNotFound() {
  return <ShutterSite path={["not-found"]} base="/portfolio" theme={dresscode.theme} brutal={dresscode.layout.brutal} />
}
