// The two home pages, each with its own signature.
// HaldenHome: tonight's menu as one wall of photographs printed in the theme's two colors, with a pool of light that
// walks from plate to plate and shows each in its real color (candle.tsx); then the booking sentence "A table for two,
// tonight at 7:30." beside the room that party sits in (sentence.tsx), Chef Mara Quist's quote, the Cedar Room, two
// journal notes, and the address with live hours.
// MorrowHome: the front page of a morning paper, The Morrow Morning, that prints as you watch: the bake of the hour as
// the lead story, the oven's timetable and the three doors today beside it (paper.tsx); inside, Jonas Lind's journal
// note in columns beside the three doors and their pickup times; then the pastry box to fill for pickup (box.tsx), the
// notices (classes, cuppings and the coffee) and the journal's index.
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PastryBox } from "./box"
import { CandleWall } from "./candle"
import { BRANDS, EVENTS, JOURNAL_POSTS, LOCATIONS } from "./data"
import { CartDrawer } from "./order"
import { MorningPaper, PaperInside } from "./paper"
import { HomeBooking } from "./sentence"
import { HaldenHeader, MorrowHeader, SiteFooter, WRAP } from "./shell"
import { formatDate, to } from "./site"
import { OpenStatusInline, Photo } from "./ui"

const LINK = "text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"

export function HaldenHome({ base }: { base: string }) {
  const b = BRANDS.restaurant
  const journalTwo = JOURNAL_POSTS.filter((p) => p.brand === "restaurant").slice(0, 2)
  const harbor = LOCATIONS.find((l) => l.slug === "harbor-point")!

  return (
    <>
      <HaldenHeader base={base} current="home" band />
      <main id="main" className="flex-1">
        <CandleWall
          base={base}
          title={["Coastal", "wood-fire", "cooking."]}
          label="Coastal wood-fire cooking."
          lede="Tonight's menu, printed fresh every afternoon at four. Point at a dish to see it by candlelight."
          actions={
            <>
              <Button className="rc-cw-book" nativeButton={false} render={<Link href={to(base, "reserve")} />}>
                Book a table
              </Button>
              <Link href={to(base, "menu")}>The full menu</Link>
            </>
          }
        />

        <HomeBooking base={base} />

        {/* Chef Mara Quist: a tall portrait paired with one quiet quote */}
        <section aria-label="Chef Mara Quist" className="border-t border-border">
          <div className={cn(WRAP, "grid gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-16")}>
            <div className="aspect-[2/3] max-h-[680px] w-full overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
              <Photo src="halden-chef" alt="Chef Mara Quist standing before the wood-fire hearth" />
            </div>
            <div className="flex flex-col justify-end lg:pb-8">
              <blockquote className="dc-h max-w-[16em] text-[clamp(1.8rem,3.6vw,3.1rem)] leading-[1.12]">“{b.chefQuote}”</blockquote>
              <p className="mt-6 text-[13px] text-muted-foreground">Chef Mara Quist · Harbor Point</p>
              <div className="mt-8">
                <Link href={to(base, "about")} className={LINK}>
                  Our story & team
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Private dining: one full-bleed frame of the Cedar Room */}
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
                <Link href={to(base, "private-dining")} className="text-white underline underline-offset-4 hover:opacity-80">
                  Inquire about private dining
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Two journal stories */}
        <section aria-labelledby="halden-journal-heading" className={cn(WRAP, "py-24 sm:py-32")}>
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
            <h2 id="halden-journal-heading" className="text-[13px] text-muted-foreground">
              Notes from the kitchen
            </h2>
            <Link href={to(base, "journal")} className={LINK}>
              All journal notes
            </Link>
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {journalTwo.map((post) => (
              <article key={post.slug} className="group flex flex-col">
                <Link href={to(base, "journal", post.slug)} className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                  <Photo src={post.photo} alt={post.title} className="transition-transform duration-500 group-hover:scale-[1.03]" />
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

        {/* Address and live hours */}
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
                <Link href={to(base, "contact")} className={LINK}>
                  Hours, directions & contact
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
  const lead = "thirty-six-hours-to-seven-forty"
  const journal = JOURNAL_POSTS.filter((p) => p.brand === "cafe" && p.slug !== lead)
  const events = EVENTS.filter((e) => e.brand === "cafe").slice(0, 2)

  return (
    <>
      <MorrowHeader base={base} current="home" paper />
      <main id="main" className="flex-1">
        <MorningPaper base={base} />
        <PaperInside base={base} />

        <div id="pastry-box" className="scroll-mt-6">
          <PastryBox base={base} />
        </div>

        {/* Notices: the bakehouse's classes and cuppings, and the coffee, as the paper's small ads */}
        <section aria-labelledby="morrow-notices-heading" className="rc-mp3">
          <div className="rc-mp3-h">
            <h2 id="morrow-notices-heading">Notices</h2>
            <Link href={to(base, "events")} className={LINK}>
              Events & classes
            </Link>
          </div>
          <div className="rc-mp3-notices">
            {events.map((e) => (
              <article key={e.slug} className="rc-mp3-notice">
                <p className="rc-mp3-notice-k">
                  {formatDate(e.date)} at {e.time} · {e.location.replace(`${BRANDS.cafe.name} · `, "")}
                </p>
                <h3>{e.title}</h3>
                <p>{e.summary}</p>
                <Link href={to(base, "events")} className="rc-mp-link">
                  Book a place
                  <span className="sr-only">: {e.title}</span>
                </Link>
              </article>
            ))}
            <article className="rc-mp3-notice">
              <p className="rc-mp3-notice-k">Coffee & tea</p>
              <h3>Roasted light, poured clean.</h3>
              <p>
                We pull a washed seasonal espresso alongside single-origin batch filter coffee brewed fresh every thirty minutes. Local pasture milk or oat milk, always in handmade
                stoneware.
              </p>
              <Link href={to(base, "drinks")} className="rc-mp-link">
                The coffee menu
              </Link>
            </article>
          </div>
        </section>

        {/* The journal's index, as the paper's back page */}
        <section aria-labelledby="morrow-journal-heading" className="rc-mp3">
          <div className="rc-mp3-h">
            <h2 id="morrow-journal-heading">From the bakehouse journal</h2>
            <Link href={to(base, "journal")} className={LINK}>
              All notes
            </Link>
          </div>
          <ul className="rc-mp3-index">
            {journal.map((post) => (
              <li key={post.slug}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <div>
                  <h3>
                    <Link href={to(base, "journal", post.slug)}>{post.title}</Link>
                  </h3>
                  <p>{post.summary}</p>
                </div>
                <Link href={to(base, "journal", post.slug)} className={LINK} aria-label={`Read ${post.title}`}>
                  Read
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter base={base} variant="cafe" />
      <CartDrawer base={base} variant="cafe" />
    </>
  )
}
