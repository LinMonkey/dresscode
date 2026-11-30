// Hero: one giant promise on the page's left line, the sentence and the one action beside its last
// line, then the product itself. When the page opens, the two lines of the headline rise into place,
// the sentence fades in and the product slides up after them (CSS in landing.tsx, so it plays before
// the page is interactive); visitors who ask for less motion get the finished page.
// On a band theme (Sorbet, Hi-Vis) the copy sits on the band, and the photo starts where it ends.
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { Photo } from "./photos"
import { ProductPreview } from "./product-preview"
import { Container, Marked, type Mark } from "./shared"

export function Hero({ mark = "none", band = false }: { mark?: Mark; band?: boolean }) {
  const copy = (
    <Container className="relative z-10 grid gap-x-12 gap-y-8 pt-12 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end lg:pt-24">
      <h1 id="top" className="dc-h text-[clamp(56px,12vw,150px)] leading-[0.92]">
        <span className="orbit-line">
          <span>Get paid</span>
        </span>
        <span className="orbit-line">
          <span>
            <Marked mark={mark}>on time</Marked>.
          </span>
        </span>
      </h1>
      <div className="orbit-fade lg:pb-3">
        <p className="text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">
          Orbit sends the invoice, nudges the late ones in your own words and tells you what is left for the month.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button size="lg" className="h-12 px-6 text-[16px] font-semibold">
            Start free <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
          <a href="#faq" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold underline-offset-4 hover:underline">
            Book a demo
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
        <p className="mt-5 text-[13px] text-muted-foreground">Free for your first three clients. No card needed.</p>
      </div>
    </Container>
  )

  // The product sits on the photograph (a photographer packing up on a rooftop at dusk): on wide
  // screens it floats on the right and leaves the photographer in view; on phones and tablets it
  // overlaps the photo's lower edge. On wide screens the screen is drawn at desktop size and zoomed down.
  const shot = (
    <div className={cn("orbit-shot relative", !band && "mt-12 sm:mt-16 lg:mt-20")}>
      {/* On wide screens the photo is drawn a little wider than the window and moved left, so the
          photographer clears the product. */}
      <div className="relative aspect-[4/5] overflow-hidden md:aspect-[16/9] lg:aspect-auto lg:h-[min(800px,56vw)]">
        <Photo
          name="rooftop"
          narrow="rooftop-tall"
          priority
          className="object-[50%_100%] md:object-[30%_60%] lg:w-[115%] lg:max-w-none lg:-translate-x-[12%]"
        />
      </div>
      <Container className="relative -mt-[10%] md:-mt-[20%] lg:absolute lg:inset-x-0 lg:top-0 lg:mt-0 lg:flex lg:h-full lg:items-center lg:justify-end">
        <ProductPreview className="relative shadow-[0_24px_64px_-24px_rgba(0,0,0,0.5)] lg:-mr-8 lg:w-[1100px] lg:[zoom:0.6] xl:-mr-16 xl:[zoom:0.74]" />
      </Container>
    </div>
  )

  return (
    <section aria-labelledby="top">
      {band ? <div className="dc-band pb-14 sm:pb-20">{copy}</div> : copy}
      {shot}
    </section>
  )
}
