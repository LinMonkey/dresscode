"use client"

// The signature motions for both home pages:
// Halden 1: HaldenHeroContent — dynamic "Tonight" (or next open weekday when closed Mondays) +
//           SplitFlapTimes (flips once on page load) + live upcoming-date reservation bar.
// Halden 2: HoverDishList — huge editorial dish names; hovering displays a 420px dish photograph
//           pinned to the right side of the list that glides vertically with the cursor without
//           ever covering the hovered dish name (tap to expand inline on mobile).
// Morrow 1: BakeScheduleHero — R-B1 layout: giant full-width single-line "7:40 Croissants" heading,
//           upcoming bakes line below left, quiet empty space bottom-left, cross-fading bake photo
//           bottom-right (~50% width), and 3 live location lines across the bottom.
// Morrow 2: BreadShelf — sticky horizontal scroll track of 6 real photographed menu items aligned
//           with the left container edge and bleeding to the right edge of the screen; measured
//           travel distance guarantees the final item is fully revealed at the end of the track.
// Morrow 3: LocationsAccordionStrip — 3 storefront photographs that expand on hover/focus to reveal hours.
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import {
  BAKE_SCHEDULE,
  BREAD_SHELF,
  BRANDS,
  HALDEN_HOURS,
  LOCATIONS,
  TONIGHT_SLOTS,
  type MenuItem,
} from "./data"
import { money, nextOpenDaysFromIso, to } from "./site"
import { BARE, TAB, TAB_LIST, WRAP_LABEL } from "./styles"
import { OpenStatusInline, Photo, SizedValue, useInView, useReducedMotion, useTodayIso } from "./ui"

/** The quick reservation bar's selects: white words on the photo, the chevron where the native
 *  arrow sat. */
const HERO_SELECT =
  "h-9 w-[calc-size(fit-content,round(up,size,1px))] cursor-pointer gap-2 rounded-none border-0 bg-transparent py-0 pr-0 pl-1 text-[13px] leading-[normal] font-medium text-white transition-none data-[size=default]:h-9 dark:bg-transparent dark:hover:bg-transparent [&>svg]:text-white"

/** One select of the quick reservation bar. */
function HeroSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(String(v))} items={options}>
      <SelectTrigger aria-label={label} className={HERO_SELECT}>
        <SizedValue labels={options.map((o) => o.label)} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/* Halden Signature 1: Dynamic "Tonight" / next open weekday + one-shot Split-flap + Reserve bar -- */

export function HaldenHeroContent({ base }: { base: string }) {
  const router = useRouter()
  const reduced = useReducedMotion()
  const { ref, visible } = useInView<HTMLDivElement>()
  const todayIso = useTodayIso(BRANDS.restaurant.timezone)

  const openDays = useMemo(
    () => (todayIso ? nextOpenDaysFromIso(HALDEN_HOURS, todayIso, 6) : []),
    [todayIso],
  )
  const firstOpen = openDays[0] ?? null

  const [guests, setGuests] = useState("2")
  const [chosenDate, setChosenDate] = useState("")
  const [time, setTime] = useState("7:30")

  const effectiveDate = chosenDate && openDays.some((d) => d.iso === chosenDate)
    ? chosenDate
    : (firstOpen?.iso ?? "")

  const heroWord = firstOpen ? (firstOpen.isToday ? "Tonight" : firstOpen.weekday) : "Tonight"
  const openNote = firstOpen
    ? firstOpen.isToday
      ? "Open tonight from 5:30 · 22 Pierline Avenue"
      : `Closed today · Next open ${firstOpen.weekday} from 5:30 · 22 Pierline Avenue`
    : "Open Tuesday–Sunday from 5:30 · 22 Pierline Avenue"

  const slotHref = (slot: string) => {
    const params = new URLSearchParams({ time: slot })
    if (firstOpen) params.set("date", firstOpen.iso)
    return `${to(base, "reserve")}?${params.toString()}`
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams({ guests, time })
    if (effectiveDate) params.set("date", effectiveDate)
    router.push(`${to(base, "reserve")}?${params.toString()}`)
  }

  return (
    <div ref={ref} className="mx-auto w-full max-w-[1280px] px-5 pt-36 pb-8 sm:px-8 sm:pb-10 lg:px-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h1
          id="halden-hero-title"
          className="rc-rise dc-h text-[clamp(3.6rem,11vw,9.2rem)] leading-[0.86] tracking-tight text-white"
        >
          {heroWord}
        </h1>

        {/* Split-flap numerals: flips ONCE on load */}
        <div
          className="flex flex-wrap items-baseline gap-x-3 gap-y-2 pb-1 sm:gap-x-5"
          aria-label={`Open tables for ${heroWord}`}
        >
          {TONIGHT_SLOTS.map((slot, idx) => (
            <span key={slot} className="inline-flex items-baseline gap-x-3 sm:gap-x-5">
              {idx > 0 ? (
                <span aria-hidden="true" className="text-[clamp(1.6rem,3.6vw,3.4rem)] font-light text-white/45">
                  ·
                </span>
              ) : null}
              <Link
                href={slotHref(slot)}
                aria-label={`Reserve a table for ${heroWord} at ${slot} PM`}
                className="group inline-flex items-center gap-[0.06em] rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {slot.split("").map((ch, cIdx) => {
                  const delay = `${idx * 130 + cIdx * 55}ms`
                  return ch === ":" ? (
                    <span
                      key={`${slot}-${cIdx}`}
                      className="dc-num px-0.5 text-[clamp(2rem,4.8vw,4.4rem)] leading-none text-white/75"
                    >
                      :
                    </span>
                  ) : (
                    <span
                      key={`${slot}-${cIdx}`}
                      style={reduced ? undefined : { animationDelay: delay }}
                      className={cn(
                        "dc-num relative inline-grid min-w-[0.72em] place-items-center rounded-[4px] border border-white/15 bg-black/55 px-[0.14em] py-[0.08em] text-[clamp(2rem,4.8vw,4.4rem)] leading-none text-white backdrop-blur-[2px] transition-colors group-hover:border-white/50 group-hover:bg-black/75",
                        !reduced && visible && "rc-flap",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/50"
                      />
                      {ch}
                    </span>
                  )
                })}
              </Link>
            </span>
          ))}
        </div>
      </div>

      {/* Bottom quick reservation strip */}
      <div className="mt-10 sm:mt-14">
        <form
          onSubmit={submit}
          aria-label="Quick reservation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/20 pt-4 text-[13px] text-white/90"
        >
          <Label className={cn(WRAP_LABEL, "inline-flex items-center gap-1.5")}>
            <span className="sr-only">Guests</span>
            <HeroSelect
              label="Party size"
              value={guests}
              onChange={setGuests}
              options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: `${n} ${n === 1 ? "guest" : "guests"}` }))}
            />
          </Label>
          <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
          <Label className={cn(WRAP_LABEL, "inline-flex items-center gap-1.5")}>
            <span className="sr-only">Date</span>
            <HeroSelect
              label="Date"
              value={effectiveDate}
              onChange={setChosenDate}
              options={
                openDays.length === 0
                  ? [{ value: "", label: "Choose evening" }]
                  : openDays.map((day) => ({ value: day.iso, label: day.isToday ? `Tonight · ${day.shortLabel}` : day.shortLabel }))
              }
            />
          </Label>
          <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
          <Label className={cn(WRAP_LABEL, "inline-flex items-center gap-1.5")}>
            <span className="sr-only">Time</span>
            <HeroSelect label="Time" value={time} onChange={setTime} options={TONIGHT_SLOTS.map((s) => ({ value: s, label: `${s} PM` }))} />
          </Label>
          <Button
            type="submit"
            variant="link"
            className={cn(
              BARE,
              "ml-auto inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
            )}
          >
            Find a table
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Button>
        </form>
        <p className="mt-3 text-[12px] text-white/65">{openNote}</p>
      </div>
    </div>
  )
}

/* Halden Signature 2: Huge dish list with 420px right-side photo gliding vertically ------------- */

export function HoverDishList({ base, dishes }: { base: string; dishes: MenuItem[] }) {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<MenuItem | null>(null)
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null)
  const [offsetY, setOffsetY] = useState(0)

  const clampY = (rawY: number) => {
    const h = sectionRef.current?.offsetHeight ?? 600
    const imgHeight = 280
    return Math.min(Math.max(0, h - imgHeight), Math.max(0, rawY - imgHeight / 2))
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect) return
    setOffsetY(clampY(e.clientY - rect.top))
  }

  const handleRowFocus = (dish: MenuItem, el: HTMLElement) => {
    setActive(dish)
    const container = sectionRef.current
    if (!container) return
    const cRect = container.getBoundingClientRect()
    const rRect = el.getBoundingClientRect()
    setOffsetY(clampY(rRect.top - cRect.top + rRect.height / 2))
  }

  return (
    <div
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setActive(null)}
      className="relative"
    >
      <ul className="divide-y divide-border border-y border-border">
        {dishes.map((dish) => {
          const isOpenMobile = expandedSlug === dish.slug
          return (
            <li
              key={dish.slug}
              onMouseEnter={(e) => handleRowFocus(dish, e.currentTarget)}
              onFocus={(e) => handleRowFocus(dish, e.currentTarget)}
              className="group relative"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6 sm:py-7 lg:pr-[468px]">
                <div className="min-w-0">
                  <Link
                    href={to(base, "menu", dish.slug)}
                    className="dc-h block text-[clamp(1.75rem,3.8vw,3.3rem)] leading-[1.04] transition-opacity group-hover:opacity-75 focus-visible:underline focus-visible:outline-none"
                  >
                    {dish.name}
                  </Link>
                  <span className="mt-1 block text-[13px] text-muted-foreground">{dish.ingredients}</span>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {dish.photo ? (
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setExpandedSlug(isOpenMobile ? null : dish.slug)}
                      aria-expanded={isOpenMobile}
                      className={cn(BARE, "cursor-pointer text-[12px] text-muted-foreground underline underline-offset-4 hover:underline lg:hidden")}
                    >
                      {isOpenMobile ? "Hide photo" : "Preview"}
                    </Button>
                  ) : null}
                  <span className="dc-num text-[14px] text-foreground">{money(dish.price)}</span>
                </div>
              </div>
              {isOpenMobile && dish.photo ? (
                <div className="pb-6 lg:hidden">
                  <div className="aspect-[3/2] max-w-sm overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                    <Photo src={dish.photo} alt={dish.name} />
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>

      {/* 420px right-side floating photograph: glides vertically, NEVER covers dish names */}
      <div
        aria-hidden="true"
        style={{
          transform: reduced ? "translate3d(0, 0, 0)" : `translate3d(0, ${Math.round(offsetY)}px, 0)`,
          opacity: active?.photo ? 1 : 0,
        }}
        className={cn(
          "pointer-events-none absolute top-0 right-0 z-20 hidden w-[420px] lg:block",
          reduced
            ? "transition-opacity duration-150"
            : "transition-[transform,opacity] duration-200 ease-out will-change-transform",
        )}
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[var(--dc-radius-card)] border border-border bg-muted">
          {dishes
            .filter((d): d is MenuItem & { photo: string } => Boolean(d.photo))
            .map((d) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={d.photo}
                src={photo(d.photo)}
                alt=""
                loading="eager"
                decoding="async"
                className={cn(
                  "absolute inset-0 size-full object-cover transition-opacity duration-200",
                  active?.slug === d.slug ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
        </div>
      </div>
    </div>
  )
}

/* Morrow Signature 1: Bake Schedule Hero (R-B1 layout) ------------------------------------------ */

export function BakeScheduleHero({ base }: { base: string }) {
  const reduced = useReducedMotion()
  const { ref, visible } = useInView<HTMLElement>()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduced || paused || !visible) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % BAKE_SCHEDULE.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [reduced, paused, visible])

  const current = BAKE_SCHEDULE[index]
  const cafeLocations = LOCATIONS.filter((l) => l.brand === "cafe")

  return (
    <section
      ref={ref}
      aria-label="Daily bake schedule"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="mx-auto w-full max-w-[1280px] px-5 pt-10 pb-10 sm:px-8 sm:pt-14 sm:pb-12 lg:px-10"
    >
      {/* THE ONE GIANT ELEMENT: single full-width line on desktop, wraps cleanly on phone */}
      <div key={current.slug} className={cn(!reduced && "rc-slide-in")}>
        <h1 className="dc-h text-[clamp(3.2rem,10vw,9.6rem)] leading-[0.92] tracking-tight break-words lg:text-[clamp(4rem,9.2vw,9.6rem)]">
          <span className="dc-num mr-[0.22em]">{current.time}</span>
          <span>{current.item}</span>
        </h1>
      </div>

      {/* Lower half: upcoming schedule + quiet breathing room on left; bake photo ~50% on bottom-right */}
      <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-2 lg:items-start lg:gap-12">
        <div className="flex flex-col justify-between">
          <Tabs value={String(index)} onValueChange={(v) => setIndex(Number(v))} className="contents">
            <TabsList aria-label="Oven schedule" className={cn(TAB_LIST, "flex flex-wrap items-center gap-x-2 gap-y-2 text-[14px]")}>
              {BAKE_SCHEDULE.map((slot, i) => (
                <span key={slot.slug} className="inline-flex items-center gap-2">
                  {i > 0 ? (
                    <span aria-hidden="true" className="text-muted-foreground/50">
                      ·
                    </span>
                  ) : null}
                  <TabsTrigger
                    value={String(i)}
                    className={cn(
                      TAB,
                      "pb-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ring)] data-active:border-b data-active:border-foreground data-active:font-medium data-active:text-foreground dark:data-active:border-foreground",
                    )}
                  >
                    <span className="dc-num">{slot.time}</span> {slot.item}
                  </TabsTrigger>
                </span>
              ))}
            </TabsList>
          </Tabs>
          <p className="mt-4 max-w-[28em] text-[13px] leading-relaxed text-muted-foreground">{current.note}</p>
          <div className="mt-6">
            <Link
              href={to(base, "order")}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground underline underline-offset-4 hover:opacity-75"
            >
              Order ahead
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Bottom-right photograph (~50% of content width), cross-fading */}
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
          {BAKE_SCHEDULE.map((slot, i) => (
            <div
              key={slot.slug}
              aria-hidden={i !== index}
              className={cn(
                "absolute inset-0",
                reduced ? "transition-none" : "transition-opacity duration-700 ease-out",
                i === index ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <Photo src={slot.photo} alt={`${slot.item} at ${slot.time}`} priority={i === 0} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom single row: three locations with live status dots */}
      <div className="mt-12 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
        {cafeLocations.map((loc) => (
          <Link
            key={loc.slug}
            href={to(base, "locations")}
            className="flex items-center text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <OpenStatusInline hours={loc.hours} timezone={loc.timezone} name={loc.name} />
          </Link>
        ))}
      </div>
    </section>
  )
}

/* Morrow Signature 2: Sticky Horizontal Bread Shelf (6 real items, bleeds right, exact travel) -- */

export function BreadShelf({ base }: { base: string }) {
  const reduced = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [shiftPx, setShiftPx] = useState(0)

  useEffect(() => {
    if (reduced) return
    let raf = 0
    let maxShift = 0

    const measure = () => {
      const vp = viewportRef.current
      const list = listRef.current
      if (!vp || !list) return
      maxShift = Math.max(0, list.scrollWidth - vp.clientWidth)
    }

    const update = () => {
      raf = 0
      const track = trackRef.current
      if (!track) return
      measure()
      const rect = track.getBoundingClientRect()
      const scrollable = Math.max(1, track.offsetHeight - Math.min(window.innerHeight, 900))
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top))
      const progress = scrolled / scrollable
      setShiftPx(Math.round(progress * maxShift))
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onScroll) : null
    if (ro && viewportRef.current) ro.observe(viewportRef.current)
    if (ro && listRef.current) ro.observe(listRef.current)

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      ro?.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [reduced])

  // Align left with max-w-[1280px] container padding (lg:px-10 = 40px) and bleed all the way to the right edge
  const leftAlignPad = "max(2.5rem, calc((100% - 1280px) / 2 + 2.5rem))"

  return (
    <section aria-labelledby="morrow-shelf" className="border-t border-border">
      {/* Desktop sticky track (fixed pixel height, no viewport units) */}
      <div ref={trackRef} className={cn("hidden lg:block", reduced ? "py-16" : "min-h-[2100px]")}>
        <div className={cn(reduced ? "" : "sticky top-[84px] py-14")}>
          <div className="mx-auto w-full max-w-[1280px] px-10">
            <div className="flex items-baseline justify-between gap-6">
              <h2 id="morrow-shelf" className="dc-h text-[clamp(2rem,3.8vw,3.2rem)] leading-none">
                On the morning rack
              </h2>
              <Link
                href={to(base, "order")}
                className="text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
              >
                Order ahead →
              </Link>
            </div>
          </div>

          {reduced ? (
            <div className="mx-auto mt-10 w-full max-w-[1280px] px-10">
              <ul className="grid grid-cols-3 gap-6">
                {BREAD_SHELF.map((item) => (
                  <li key={item.slug}>
                    <Link href={to(base, "menu", item.slug)} className="group block">
                      <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                        <Photo src={item.photo} alt={item.name} />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-3">
                        <span className="text-[15px] font-medium text-foreground group-hover:underline underline-offset-4">
                          {item.name}
                        </span>
                        <span className="dc-num text-[14px] text-muted-foreground">{money(item.price)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div ref={viewportRef} className="mt-10 w-full overflow-hidden">
              <ul
                ref={listRef}
                style={{
                  paddingLeft: leftAlignPad,
                  paddingRight: leftAlignPad,
                  transform: `translate3d(${-shiftPx}px, 0, 0)`,
                }}
                className="flex w-max gap-6 will-change-transform"
              >
                {BREAD_SHELF.map((item) => (
                  <li key={item.slug} className="w-[360px] shrink-0">
                    <Link href={to(base, "menu", item.slug)} className="group block">
                      {/* Tall 4:5 cards fill the pinned frame, even on a 768px-high laptop screen */}
                      <div className="aspect-[4/5] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                        <Photo
                          src={item.photo}
                          alt={item.name}
                          className="transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-3">
                        <span className="text-[15px] font-medium text-foreground group-hover:underline underline-offset-4">
                          {item.name}
                        </span>
                        <span className="dc-num text-[14px] text-muted-foreground">{money(item.price)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Mobile & tablet static aligned grid */}
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 sm:px-8 lg:hidden">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="dc-h text-[clamp(1.8rem,6vw,2.6rem)] leading-none">On the morning rack</h2>
          <Link href={to(base, "order")} className="text-[13px] underline underline-offset-4">
            Order ahead →
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {BREAD_SHELF.map((item) => (
            <li key={item.slug}>
              <Link href={to(base, "menu", item.slug)} className="block">
                <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                  <Photo src={item.photo} alt={item.name} />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-[15px] font-medium">{item.name}</span>
                  <span className="dc-num text-[14px] text-muted-foreground">{money(item.price)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* Morrow Locations Expandable Storefront Strip -------------------------------------------------- */

export function LocationsAccordionStrip({ base }: { base: string }) {
  const reduced = useReducedMotion()
  const shops = LOCATIONS.filter((l) => l.brand === "cafe")
  const [active, setActive] = useState(shops[0].slug)

  return (
    <div className="grid gap-4 lg:flex lg:h-[520px] lg:gap-4">
      {shops.map((shop) => {
        const open = active === shop.slug
        return (
          <div
            key={shop.slug}
            onMouseEnter={() => setActive(shop.slug)}
            onFocus={() => setActive(shop.slug)}
            className={cn(
              "group relative overflow-hidden rounded-[var(--dc-radius-card)] bg-muted",
              "max-lg:aspect-[4/3]",
              reduced ? "lg:flex-1" : "lg:transition-[flex-grow] lg:duration-500 lg:ease-out",
              !reduced && (open ? "lg:flex-[2.2]" : "lg:flex-[1]"),
            )}
          >
            <Photo src={shop.photo} alt={`${shop.name} storefront in Port Avery`} />
            <div
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_10_10/0.76)_0%,rgb(10_10_10/0.22)_48%,transparent_100%)]"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <div className="flex items-baseline justify-between gap-4">
                <Link
                  href={to(base, "locations")}
                  className="dc-h text-[clamp(1.5rem,2.4vw,2.2rem)] leading-none hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {shop.name}
                </Link>
                <span className="text-[12px] text-white/80">{shop.hours[0].display}</span>
              </div>
              <p
                className={cn(
                  "mt-2 max-w-[34em] text-[13px] leading-relaxed text-white/85",
                  !reduced && "lg:transition-opacity lg:duration-300",
                  !reduced && (open ? "lg:opacity-100" : "lg:opacity-0"),
                )}
              >
                {shop.address} · {shop.seating}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
