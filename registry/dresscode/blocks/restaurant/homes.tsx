// The two home pages:
// HaldenHome: full-bleed dusk photograph with giant "Tonight" + split-flap open reservation times,
// thin bottom reservation bar, huge cursor-hover dish list, full-bleed Chef Mara Quist portrait
// with one quiet quote, private dining room, two journal notes, address/hours and footer.
// MorrowHome: giant auto-cycling bake schedule with cross-fading photography and 3 live location
// lines, sticky horizontal bread shelf, expandable 3-storefront locations strip, order-ahead band,
// coffee craft feature, typographic journal notes and footer.
import { ArrowRight } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { BRANDS, JOURNAL_POSTS, LOCATIONS, MENU_ITEMS } from "./data"
import {
  BakeScheduleHero,
  BreadShelf,
  HaldenHeroContent,
  HoverDishList,
  LocationsAccordionStrip,
} from "./home-motion"
import { CartDrawer } from "./order"
import { HaldenHeader, MorrowHeader, SiteFooter, WRAP } from "./shell"
import { formatDate, to } from "./site"
import { OpenStatusInline, Photo } from "./ui"

export function HaldenHome({ base }: { base: string }) {
  const b = BRANDS.restaurant
  const haldenDishes = MENU_ITEMS.filter((m) => m.brand === "restaurant" && m.featured)
  const journalTwo = JOURNAL_POSTS.filter((p) => p.brand === "restaurant").slice(0, 2)
  const harbor = LOCATIONS.find((l) => l.slug === "harbor-point")!

  return (
    <>
      <div className="relative">
        <HaldenHeader base={base} current="home" overlay />
        {/* Hero: full-bleed dusk interior + ONE giant element ("Tonight" + split-flap times) */}
        <section
          aria-labelledby="halden-hero-title"
          className="relative flex min-h-[680px] flex-col justify-end overflow-hidden bg-neutral-950 text-white sm:min-h-[760px]"
        >
          <div className="absolute inset-0">
            <Photo src="halden-room-dusk" alt="Halden dining room at dusk with the wood-fire hearth glowing in the back" priority />
          </div>
          <div
            className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_8_10/0.84)_0%,rgb(8_8_10/0.46)_42%,rgb(8_8_10/0.24)_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <HaldenHeroContent base={base} />
          </div>
        </section>
      </div>

      <main id="main" className="flex-1">
        {/* Menu list: giant dish names with cursor-following real dish photography */}
        <section aria-labelledby="halden-menu-heading" className={cn(WRAP, "py-24 sm:py-32")}>
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="halden-menu-heading" className="text-[13px] text-muted-foreground">
              From the hearth tonight
            </h2>
            <Link
              href={to(base, "menu")}
              className="inline-flex items-center gap-1.5 text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
            >
              Full dinner menu
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <HoverDishList base={base} dishes={haldenDishes} />
        </section>

        {/* Chef Mara Quist: full-bleed portrait paired with a single quiet quote */}
        <section aria-label="Chef Mara Quist" className="border-t border-border">
          <div className={cn(WRAP, "grid gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-16")}>
            <div className="aspect-[2/3] max-h-[680px] w-full overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
              <Photo src="halden-chef" alt="Chef Mara Quist standing before the wood-fire hearth" />
            </div>
            <div className="flex flex-col justify-end lg:pb-8">
              <blockquote className="dc-h max-w-[16em] text-[clamp(1.8rem,3.6vw,3.1rem)] leading-[1.12]">
                “{b.chefQuote}”
              </blockquote>
              <p className="mt-6 text-[13px] text-muted-foreground">Chef Mara Quist · Harbor Point</p>
              <div className="mt-8">
                <Link
                  href={to(base, "about")}
                  className="inline-flex items-center gap-1.5 text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
                >
                  Our story & team
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Private dining: one monumental full-bleed quiet frame */}
        <section aria-labelledby="halden-private-heading" className="border-t border-border">
          <div className="relative min-h-[580px] overflow-hidden bg-neutral-950 text-white sm:min-h-[640px]">
            <div className="absolute inset-0">
              <Photo src="halden-private" alt="The twelve-seat Cedar Room lit with beeswax candles" />
            </div>
            <div
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_8_10/0.82)_0%,rgb(8_8_10/0.28)_55%,rgb(8_8_10/0.14)_100%)]"
              aria-hidden="true"
            />
            <div className={cn(WRAP, "relative z-10 flex min-h-[580px] flex-col justify-end py-14 sm:min-h-[640px] sm:py-20")}>
              <h2 id="halden-private-heading" className="dc-h max-w-[12em] text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.94]">
                One long oak table for twelve.
              </h2>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-[13px]">
                <p className="max-w-[34em] text-white/80">
                  The Cedar Room hosts nine to twelve guests around a single hearth-cooked menu, or reserve the full dining room.
                </p>
                <Link
                  href={to(base, "private-dining")}
                  className="inline-flex items-center gap-1.5 text-white underline underline-offset-4 hover:opacity-80"
                >
                  Inquire about private dining
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Two journal stories: distinct editorial spread (2-up asymmetric) */}
        <section aria-labelledby="halden-journal-heading" className={cn(WRAP, "py-24 sm:py-32")}>
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
            <h2 id="halden-journal-heading" className="text-[13px] text-muted-foreground">
              Notes from the kitchen
            </h2>
            <Link
              href={to(base, "journal")}
              className="text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
            >
              All journal notes →
            </Link>
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {journalTwo.map((post) => (
              <article key={post.slug} className="group flex flex-col">
                <Link
                  href={to(base, "journal", post.slug)}
                  className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted"
                >
                  <Photo
                    src={post.photo}
                    alt={post.title}
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
                <p className="mt-5 text-[12px] text-muted-foreground">
                  {formatDate(post.date)} · {post.readTime}
                </p>
                <h3 className="dc-h mt-2 text-[clamp(1.4rem,2.4vw,2rem)] leading-tight">
                  <Link href={to(base, "journal", post.slug)} className="underline-offset-4 hover:underline">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[38em] text-[14px] leading-relaxed text-muted-foreground">{post.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Address, live hours & reservation closing */}
        <section aria-labelledby="halden-visit-heading" className="border-t border-border">
          <div className={cn(WRAP, "grid gap-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center")}>
            <div>
              <OpenStatusInline hours={harbor.hours} timezone={harbor.timezone} showLabel className="text-muted-foreground" />
              <h2 id="halden-visit-heading" className="dc-h mt-5 text-[clamp(2.2rem,5vw,4.4rem)] leading-[0.96]">
                22 Pierline Avenue, Harbor Point.
              </h2>
              <p className="mt-5 max-w-[34em] text-[14px] leading-relaxed text-muted-foreground">
                Dinner Tuesday through Sunday from 5:30 PM. Ten seats at the stone bar are held every evening for walk-ins.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Button size="lg" className="h-11 px-6 text-[14px]" nativeButton={false} render={<Link href={to(base, "reserve")} />}>
                  Reserve a table
                </Button>
                <Link
                  href={to(base, "contact")}
                  className="text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
                >
                  Hours, directions & contact →
                </Link>
              </div>
            </div>
            <div className="aspect-[2/3] max-h-[520px] w-full overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
              <Photo src="halden-exterior" alt="Halden street-side storefront at twilight" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter base={base} variant="restaurant" />
      <CartDrawer base={base} variant="restaurant" />
    </>
  )
}

export function MorrowHome({ base }: { base: string }) {
  const cafeJournal = JOURNAL_POSTS.filter((p) => p.brand === "cafe")

  return (
    <>
      <MorrowHeader base={base} current="home" />
      <main id="main" className="flex-1">
        {/* Hero: giant Bake Schedule cycling every 4s + cross-fading bake photography + 3 locations */}
        <BakeScheduleHero base={base} />

        {/* Signature 2: Sticky horizontal Bread Shelf */}
        <BreadShelf base={base} />

        {/* Three locations expandable storefront strip */}
        <section aria-labelledby="morrow-locations-heading" className={cn(WRAP, "border-t border-border py-20 sm:py-28")}>
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="morrow-locations-heading" className="dc-h text-[clamp(2rem,4.2vw,3.6rem)] leading-[0.98]">
              Three neighborhood doors
            </h2>
            <Link
              href={to(base, "locations")}
              className="text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
            >
              Hours & addresses →
            </Link>
          </div>
          <LocationsAccordionStrip base={base} />
        </section>

        {/* Order-ahead band (uses the theme's single colored band .dc-band) */}
        <section aria-labelledby="morrow-order-band" className="dc-band">
          <div className={cn(WRAP, "flex flex-col items-start justify-between gap-8 py-16 sm:py-24 lg:flex-row lg:items-end")}>
            <div>
              <h2 id="morrow-order-band" className="dc-h max-w-[13em] text-[clamp(2.4rem,5.5vw,4.8rem)] leading-[0.94]">
                Skip the morning line.
              </h2>
              <p className="mt-4 max-w-[34em] text-[15px] leading-relaxed opacity-85">
                Pick a bakehouse, choose an eight-thirty or nine o&apos;clock slot and walk straight to the counter while the trays are still warm.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Button size="lg" className="h-11 px-6 text-[14px]" nativeButton={false} render={<Link href={to(base, "order")} />}>
                Order for pickup
              </Button>
              <Link href={to(base, "menu")} className="text-[13px] underline underline-offset-4 opacity-90 hover:opacity-100">
                Browse the full menu →
              </Link>
            </div>
          </div>
        </section>

        {/* Coffee craft: quiet asymmetric split */}
        <section aria-labelledby="morrow-coffee-heading" className={cn(WRAP, "py-20 sm:py-28")}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
            <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
              <Photo src="morrow-coffee" alt="Barista pouring steamed milk into a stoneware flat white cup" />
            </div>
            <div>
              <h2 id="morrow-coffee-heading" className="dc-h text-[clamp(2rem,4vw,3.4rem)] leading-[1.0]">
                Roasted light, poured clean.
              </h2>
              <p className="mt-5 max-w-[34em] text-[14px] leading-relaxed text-muted-foreground">
                We pull a washed seasonal espresso alongside single-origin batch filter coffee brewed fresh every thirty minutes. Local pasture milk or oat milk, always in handmade stoneware.
              </p>
              <div className="mt-8 flex flex-wrap gap-6 text-[13px]">
                <Link href={to(base, "drinks")} className="text-foreground underline underline-offset-4 hover:opacity-75">
                  Coffee & tea program →
                </Link>
                <Link href={to(base, "events")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Sunday cuppings & bread classes
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Typographic Journal strip (zero duplicate photos, clean editorial rhythm change) */}
        <section aria-labelledby="morrow-journal-heading" className="border-t border-border">
          <div className={cn(WRAP, "py-20 sm:py-24")}>
            <div className="flex items-baseline justify-between gap-4 pb-6">
              <h2 id="morrow-journal-heading" className="text-[13px] text-muted-foreground">
                From the bakehouse journal
              </h2>
              <Link href={to(base, "journal")} className="text-[13px] underline underline-offset-4 hover:opacity-75">
                All notes →
              </Link>
            </div>
            <ul className="divide-y divide-border border-y border-border">
              {cafeJournal.map((post) => (
                <li key={post.slug} className="grid gap-3 py-7 md:grid-cols-[160px_minmax(0,1fr)_auto] md:items-baseline md:gap-8">
                  <span className="text-[13px] text-muted-foreground">{formatDate(post.date)}</span>
                  <div>
                    <h3 className="dc-h text-[clamp(1.4rem,2.6vw,2.2rem)] leading-tight">
                      <Link href={to(base, "journal", post.slug)} className="underline-offset-4 hover:underline">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 max-w-[42em] text-[14px] text-muted-foreground">{post.summary}</p>
                  </div>
                  <Link
                    href={to(base, "journal", post.slug)}
                    className="text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
                  >
                    Read →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter base={base} variant="cafe" />
      <CartDrawer base={base} variant="cafe" />
    </>
  )
}
