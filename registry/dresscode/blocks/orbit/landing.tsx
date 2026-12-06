// The Orbit landing page: all 18 modules a SaaS landing page needs, in order, for a made-up invoicing
// product. The colors, fonts and corners come from the DressCode theme's CSS variables; the props are
// the theme's layout choices (how the headline marks its key words, Pop's ink outlines). The page's one
// colored band is its top: the announcement bar, the navigation and the hero, one invoice getting paid (hero.tsx).
import { Bento, FeatureGrid, FeatureRows, HowItWorks } from "./features"
import { Hero } from "./hero"
import { ClosingCTA, FAQ, Footer, Integrations, Resources } from "./more"
import { AnnouncementBar, Navbar } from "./navbar"
import { ComparePlans, Pricing } from "./pricing"
import { OrbitMotion } from "./motion"
import { PAID_CSS } from "./paid-css"
import { type Mark } from "./shared"
import { Facts, MadeFor, Testimonials } from "./social-proof"
import { UseCases } from "./use-cases"

const EASE = "cubic-bezier(0.2, 0.7, 0.1, 1)"

/** The opening, the statement and the reveals (see motion.tsx); all of it only without reduced motion. */
const ORBIT_MOTION_CSS = `
.orbit-line { display: block }
@media (prefers-reduced-motion: no-preference) {
  .orbit-line { overflow: hidden; padding-block: 0.16em; margin-block: -0.16em }
  .orbit-line > span { display: block; animation: orbit-line 0.95s ${EASE} both }
  .orbit-line + .orbit-line > span { animation-delay: 0.12s }
  .orbit-fade { animation: orbit-fade 0.8s ease-out 0.5s both }
  .orbit-shot { animation: orbit-shot 1.1s ${EASE} 0.6s both }

  @supports (animation-timeline: view()) {
    .orbit-words > span { animation: orbit-word linear both; animation-timeline: view(); animation-range: cover 12% cover 42% }
  }

  [data-orbit-motion] [data-reveal] { transition: opacity 0.8s ${EASE}, transform 0.8s ${EASE}; transition-delay: var(--d, 0ms) }
  [data-orbit-motion] [data-reveal="hidden"] { opacity: 0; transform: translateY(32px) }
}
@keyframes orbit-line { from { transform: translateY(125%) } to { transform: none } }
@keyframes orbit-fade { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
@keyframes orbit-shot { from { opacity: 0; transform: translateY(64px) } to { opacity: 1; transform: none } }
@keyframes orbit-word { from { opacity: 0.16 } to { opacity: 1 } }
`

export type OrbitLayout = {
  /** Where the theme's band went before the hero stood on it. The page's one band is its top now, in every theme;
   *  kept so existing theme files still type-check. */
  bandAt?: "hero" | "feature" | "cta"
  /** How the hero headline marks its key words. */
  mark?: Mark
  /** Was a faint accent glow behind the hero product shot; the hero is the invoice on the table now. Kept so
   *  existing theme files still type-check. */
  glow?: boolean
  /** Ink outlines and hard shadows on buttons and icons. */
  brutal?: boolean
}

export function OrbitLanding({ mark = "none", brutal = false }: OrbitLayout) {
  return (
    <div className={brutal ? "dc-theme dc-brutal" : "dc-theme"}>
      <style href="dc-orbit-motion" precedence="default">
        {ORBIT_MOTION_CSS + PAID_CSS}
      </style>
      <OrbitMotion />
      <AnnouncementBar />
      <Navbar />
      <main>
        <Hero mark={mark} />
        <MadeFor />
        <FeatureGrid />
        <UseCases />
        <FeatureRows />
        <Bento />
        <HowItWorks />
        <Facts />
        <Testimonials />
        <Integrations />
        <Pricing />
        <ComparePlans />
        <FAQ />
        <Resources />
        <ClosingCTA />
      </main>
      <Footer />
    </div>
  )
}
