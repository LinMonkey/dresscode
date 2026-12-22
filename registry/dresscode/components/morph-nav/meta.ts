import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "morph-nav",
  title: "Morph Nav",
  description:
    "A sticky navbar for shadcn/ui that changes shape as the page scrolls: the full-width bar narrows into a floating capsule, or folds down to the logo and a menu button. The corners, the edge, the shadow and the padding it ends with come from your theme, and the change runs on CSS scroll-driven animations.",
  keywords: [
    "shadcn floating navbar",
    "navbar shrink on scroll",
    "sticky navbar scroll animation",
    "css scroll driven animation navbar",
    "react floating navbar",
    "tailwind navbar on scroll",
  ],
  seo: { heading: "Morph Nav", title: "Morph Nav: Floating Navbar on Scroll for React and shadcn/ui" },
  variants: [
    {
      id: "landing",
      title: "Landing page",
      description: "Logo, four links, sign in and the main button. Scroll the preview and the bar narrows into a capsule that floats over the page.",
      height: 560,
      layout: "page",
    },
    {
      id: "docs",
      title: "Docs page that tucks away",
      description: 'variant="tuck": once you start reading, the links and buttons fold away and the bar becomes a small block with the logo and a menu button.',
      height: 560,
      layout: "page",
    },
    {
      id: "store",
      title: "Shop with a bag",
      description: "A wordmark, four departments, search, account and a bag with a count, narrowing into a capsule over the products.",
      height: 560,
      layout: "page",
    },
    {
      id: "portfolio",
      title: "Personal site that tucks away",
      description: 'variant="tuck" on a designer\'s site: the name, four links and a call button shrink to the name and a menu, so the work gets the screen.',
      height: 560,
      layout: "page",
    },
  ],
  usage: {
    code: `import { Button } from "@/components/ui/button"
import { MorphNav, MorphNavActions, MorphNavBrand, MorphNavLinks, MorphNavMenu } from "@/components/ui/morph-nav"

export function SiteNav() {
  return (
    <MorphNav>
      <MorphNavBrand>
        <a href="/">Acme</a>
      </MorphNavBrand>
      <MorphNavLinks>
        <a href="/pricing">Pricing</a>
        <a href="/docs">Docs</a>
      </MorphNavLinks>
      <MorphNavActions>
        <Button>Start free</Button>
        <MorphNavMenu>
          <a href="/pricing">Pricing</a>
          <a href="/docs">Docs</a>
        </MorphNavMenu>
      </MorphNavActions>
    </MorphNav>
  )
}`,
    notes: [
      "The install command above writes components/ui/morph-nav.tsx and adds shadcn's Button if you don't have it. Put <MorphNav> at the top of the page, before the content: it sticks to the top of whatever scrolls it, the page or a box with overflow auto, and changes over the first 140 pixels of scroll (range changes that).",
      'Fill it with four parts. MorphNavBrand holds the logo. MorphNavLinks holds the links, shown from 768px up. MorphNavActions holds the buttons on the right. MorphNavMenu goes last inside the actions: it is the menu button and the panel it opens, with whatever you put in it. It shows on phones, and in variant="tuck" once the bar has shrunk. A link in the panel closes it.',
      'variant="capsule" (the default) narrows the bar into a floating capsule with everything still in it. variant="tuck" folds the links and buttons away and leaves the logo and the menu button, for pages people read, like docs and a portfolio. Hide a button on phones with your own class, like max-md:hidden on Sign in.',
      "The shape is read from your theme's variables: the corners from --dc-radius-card (or --radius), the edge from --dc-bw and --dc-card-border (or --border), the shadow from --dc-shadow with a soft lift under it on light pages and a glow in --ring on dark ones, and the surface from --card. Set --morph-nav-height, --morph-nav-height-stuck and --morph-nav-max-width on it to change the heights and the width of the content.",
      "The change is a CSS scroll-driven animation (animation-timeline: scroll()), so nothing runs in JavaScript while you scroll. Where a browser lacks scroll timelines, a scroll listener marks the bar data-stuck halfway through the range and the same end state comes in with a transition.",
    ],
  },
  a11y: [
    "It is a header with a nav of plain links inside, so the order, the focus and the screen reader all follow the markup.",
    "The menu button says whether the menu is open (aria-expanded) and which panel it opens; Escape closes it and puts the focus back on the button, and so does a click outside.",
    "Links and buttons that fold away in the tuck become hidden, so they leave the tab order too; the menu button takes their place.",
    "With reduced motion turned on, there is no in-between: the bar switches to its scrolled shape halfway through the range.",
  ],
  faq: [
    {
      q: "Does it need JavaScript to animate?",
      a: "No. The shape changes with a CSS scroll-driven animation tied to the scroll position, so it costs nothing while you scroll. A little JavaScript measures the parts that fold, tells a dark page from a light one for the glow, runs the menu, and stands in where a browser has no scroll timelines.",
    },
    {
      q: "Does it work with my own shadcn/ui theme?",
      a: "Yes. Without DressCode's variables it falls back to the stock ones: the corners from --radius, the edge from --border, the surface from --card and the glow from --ring. A DressCode theme adds its card radius, its border weight and, in Pop, its flat offset shadow.",
    },
    {
      q: "Can it sit inside a scrolling panel instead of the page?",
      a: "Yes. It follows the nearest box that scrolls it, so inside a panel with overflow auto it sticks to the top of the panel and changes as the panel scrolls. Keep it out of boxes with overflow hidden that don't scroll, since the browser treats those as the scroller too.",
    },
  ],
}

export default meta
