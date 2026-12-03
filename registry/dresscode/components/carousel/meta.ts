import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "carousel",
  title: "Carousel",
  description:
    "shadcn/ui's Carousel on Base UI and Embla in seven real examples: a product gallery with thumbnails, listing photos with dots and a counter, a related-products row, a vertical agenda, looping tips, an announcement bar that plays and pauses, and a free-scrolling day picker.",
  keywords: ["shadcn carousel", "shadcn carousel example", "shadcn carousel autoplay", "shadcn carousel thumbnails", "shadcn carousel dots", "embla carousel react", "shadcn carousel vertical"],
  shadcn: { heading: "Shadcn Carousel", slug: "carousel" },
  variants: [
    { id: "gallery", title: "Product gallery with thumbnails", description: "setApi and a select listener keep the current image in state; the thumbnails scrollTo it and mark it with aria-current.", height: 570 },
    { id: "listing", title: "Dots and a counter", description: "Rental photos with \"3 / 7\" on the picture and a dot per room under it, all driven by the same API.", height: 530 },
    { id: "related", title: "Several slides in view", description: "A related-products row, two to a view on phones and four on desktop, whose arrows move a page at a time.", height: 430 },
    { id: "vertical", title: "Vertical carousel", description: "Tomorrow's meetings three at a time on the y axis, moved by up and down buttons, a swipe or the arrow keys.", height: 390 },
    { id: "loop", title: "Looping tips", description: "Keyboard tips in a help card that wrap from the last to the first, with a \"Tip 2 of 6\" count.", height: 380 },
    { id: "autoplay", title: "Autoplay with pause", description: "An announcement bar that moves every 5 seconds, holds on hover or focus, has a pause button and respects reduced motion.", height: 240 },
    { id: "date-strip", title: "Free-scrolling day picker", description: "dragFree days for a booking, each as wide as its button, with full days disabled and times under the strip.", height: 350 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add https://dresscodeui.com/r/dresscode/carousel.json (shadcn's own npx shadcn@latest add carousel gives the same component). It installs embla-carousel-react, which does the scrolling, and writes components/ui/carousel.tsx: Carousel, CarouselContent, CarouselItem, CarouselPrevious and CarouselNext.",
      "opts takes Embla's options (loop, align, dragFree, slidesToScroll), orientation=\"vertical\" scrolls up and down (give CarouselContent a height), and a basis-* class on CarouselItem sets how many slides show. setApi hands you Embla's API for counters, dots, thumbnails and autoplay; plugins takes Embla plugins if you'd rather install one.",
    ],
    code: `"use client"

import * as React from "react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

export function Photos({ photos }: { photos: { src: string; alt: string }[] }) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <Carousel setApi={setApi} opts={{ loop: true }} aria-label="Photos" className="mx-12 max-w-md">
      <CarouselContent>
        {photos.map((p) => (
          <CarouselItem key={p.src}>
            <img src={p.src} alt={p.alt} className="aspect-[4/3] w-full rounded-xl object-cover" />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <p className="mt-2 text-center text-sm">{current + 1} / {photos.length}</p>
    </Carousel>
  )
}`,
  },
  a11y: [
    "The root is a region with aria-roledescription=\"carousel\" and each slide a group with aria-roledescription=\"slide\"; give the Carousel an aria-label and each slide one like \"3 of 8\".",
    "With focus anywhere inside it, Left and Right (Up and Down when vertical) move the carousel; Previous and Next are buttons labelled \"Previous slide\" and \"Next slide\" that disable at the ends unless it loops.",
    "Dots and thumbnails should be real buttons with a label each and aria-current on the shown one, as in the gallery and listing examples.",
    "Anything that moves by itself needs a pause control, should stop on hover and focus, and should respect prefers-reduced-motion; keep the slides aria-live=\"off\" while it plays, as the autoplay example does.",
  ],
  faq: [
    { q: "What does the shadcn carousel use under the hood?", a: "Embla Carousel, through embla-carousel-react. The component is a thin wrapper: opts are Embla's options, plugins are Embla plugins and setApi gives you the Embla API." },
    { q: "How do I add autoplay to a shadcn carousel?", a: "Either install embla-carousel-autoplay and pass plugins={[Autoplay({ delay: 5000 })]}, or call api.scrollNext() from a setInterval in an effect, as the autoplay example does. Add a pause button and stop on hover and focus either way." },
    { q: "How do I show dots or a slide counter?", a: "Pass setApi, keep api.selectedScrollSnap() in state from a \"select\" listener, and draw the counter or one button per slide that calls api.scrollTo(i). The listing example does both." },
    { q: "How do I show more than one slide at a time?", a: "Put a basis class on CarouselItem: basis-1/2 for two, md:basis-1/3 for three from the md breakpoint. Add opts={{ align: \"start\" }} so the row lines up on the left, and slidesToScroll: \"auto\" to move a page per click." },
    { q: "How do I make a vertical carousel?", a: "Set orientation=\"vertical\" and give CarouselContent a fixed height, such as h-[228px]; each item's basis then divides that height. The arrow keys become Up and Down." },
    { q: "Why do the arrows overflow on mobile?", a: "CarouselPrevious and CarouselNext sit 48px outside the slides by default (-left-12, -right-12). On narrow screens move them inside with left-3 and right-3, or into a header with className=\"static\", as these examples do." },
    { q: "Will the carousel match my theme?", a: "Yes. The arrows are your theme's outline buttons, and the examples color their slides with --muted, --secondary and --accent. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
