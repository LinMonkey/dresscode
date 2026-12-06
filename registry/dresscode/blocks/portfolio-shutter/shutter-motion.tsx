"use client"

// The Shutter's moving parts.
// ShutterStrips: the first screen. Six projects are six tall strips in the theme's two colors; the one you
//   point at (or reach with Tab) opens wide and turns to full color, and the rest fold back. Until the
//   visitor takes over, the strips open one after another by themselves.
// WorkBlinds: the work page. The same shutter lying down, with the tag filter above it.
// MenuSheet: the phone menu. Its links stay links; following one closes the sheet.
// Reveal, Opens, FitText: small helpers for parts that come in on scroll, pictures that open in the
//   middle of a touch screen, and the very large name in the footer.
// ThisYear: the year in the footer, read in the browser.
import { Menu } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { ProjectCover } from "../portfolio/covers"
import { PROJECTS, TAGS, type Project, type Tag } from "../portfolio/data"
import { to } from "../portfolio/site"
import { TOGGLE, TOGGLE_ROW } from "../portfolio/ui"

import { photoOf, slitOf, srcSetOf } from "./assets"

/** How long a strip stays open while the shutter runs by itself. */
const STEP_MS = 3400
/** How long after the pointer has left the strips they start opening by themselves again. */
const RESUME_MS = 4000

const two = (n: number) => String(n).padStart(2, "0")
const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The subject's place on one axis, kept near the middle so the photo still covers a strip or a band that is open. */
function focusOf(focus: string | undefined, axis: 0 | 1) {
  const n = parseFloat((focus ?? "").split(" ")[axis] ?? "")
  const edge = axis === 0 ? 36 : 38
  return Math.max(edge, Math.min(100 - edge, Number.isFinite(n) ? n : 50))
}

/** Where a closed strip cuts its photo. A closed strip is narrow, so the cut may sit far from the middle. */
const cutOf = (slit: number) => Math.max(14, Math.min(86, slit))

export function ShutterStrips({ base, projects = PROJECTS }: { base: string; projects?: Project[] }) {
  const root = useRef<HTMLDivElement>(null)
  // -1: all six closed, which is how the page arrives (and stays, without scripts).
  const [open, setOpen] = useState(-1)
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(true)
  const resume = useRef<ReturnType<typeof setTimeout>>(undefined)
  // What the finger found when it came down, so a tap on a closed strip opens it and a second tap follows the link.
  const tap = useRef({ touch: false, wasOpen: false })
  const started = open >= 0

  // The first strip opens once all six have come up (at once when less motion is asked for).
  useEffect(() => {
    const t = setTimeout(() => setOpen((i) => (i < 0 ? 0 : i)), lessMotion() ? 0 : 1000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), {
      threshold: 0.05,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!auto || !seen || !started || lessMotion()) return
    const t = setInterval(() => setOpen((i) => (i + 1) % projects.length), STEP_MS)
    return () => clearInterval(t)
  }, [auto, seen, started, projects.length])

  useEffect(() => () => clearTimeout(resume.current), [])

  const take = (i: number) => {
    clearTimeout(resume.current)
    setAuto(false)
    setOpen(i)
  }
  const leave = () => {
    clearTimeout(resume.current)
    resume.current = setTimeout(() => setAuto(true), RESUME_MS)
  }
  const click = (e: ReactMouseEvent, i: number) => {
    const { touch, wasOpen } = tap.current
    tap.current = { touch: false, wasOpen: false }
    if (touch && !wasOpen) {
      e.preventDefault()
      take(i)
    }
  }

  return (
    <div ref={root} className="sh-strips" onPointerLeave={leave}>
      {projects.map((p, i) => {
        const photo = photoOf(p)
        const isOpen = i === open
        return (
          <Link
            key={p.slug}
            href={to(base, "work", p.slug)}
            className="sh-strip"
            data-open={isOpen}
            aria-label={`${p.title}: ${p.role}, ${p.year}`}
            style={{ "--i": i } as CSSProperties}
            onPointerDown={(e) => {
              tap.current = {
                touch: e.pointerType === "touch",
                wasOpen: isOpen,
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") take(i)
            }}
            onFocus={() => take(i)}
            onClick={(e) => click(e, i)}
          >
            {/* The photo keeps one size and the strip only uncovers it. Two copies: full color underneath,
                the two-color one on top, which fades when the strip is open. */}
            {photo ? (
              <span
                className="sh-strip-photo"
                style={
                  {
                    "--fx": `${focusOf(photo.focus, 0)}%`,
                    "--fy": `${focusOf(photo.focus, 1)}%`,
                    "--sx": `${cutOf(slitOf(photo))}%`,
                  } as CSSProperties
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="sh-strip-img"
                  src={photo.src}
                  srcSet={srcSetOf(photo)}
                  sizes="(max-width: 767px) 100vw, 85vw"
                  alt={photo.alt}
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : undefined}
                  draggable={false}
                  style={{ objectPosition: photo.focus }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="sh-strip-img sh-strip-duo"
                  src={photo.src}
                  srcSet={srcSetOf(photo)}
                  sizes="(max-width: 767px) 100vw, 85vw"
                  alt=""
                  decoding="async"
                  draggable={false}
                  style={{ objectPosition: photo.focus }}
                />
              </span>
            ) : (
              <span className="sh-strip-photo">
                <ProjectCover project={p} />
              </span>
            )}
            <span className="sh-strip-shade" aria-hidden="true" />
            <span className="sh-strip-spine" aria-hidden="true">
              <span className="sh-strip-num">{two(i + 1)}</span>
              <span className="sh-strip-vert">{p.title}</span>
            </span>
            <span className="sh-strip-cap" aria-hidden="true">
              <span className="sh-strip-title">{p.title}</span>
              <span className="sh-strip-meta">
                <span>
                  {p.role} · {p.client} · {p.year}
                </span>
                <span className="sh-strip-go">View project</span>
              </span>
            </span>
          </Link>
        )
      })}
    </div>
  )
}

type Filter = Tag | "All"
const shownFor = (f: Filter) => PROJECTS.filter((p) => f === "All" || p.tags.includes(f))

/** The work page's list: every project a wide band in the two colors, opening under the pointer. */
export function WorkBlinds({ base }: { base: string }) {
  const [filter, setFilter] = useState<Filter>("All")
  const list = useRef<HTMLOListElement>(null)
  const shown = shownFor(filter)

  // Nothing hovers on a touch screen: there the band in the middle of the screen is the open one.
  useEffect(() => {
    const el = list.current
    if (!el || !window.matchMedia("(hover: none)").matches) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.target as HTMLElement).dataset.on = String(e.isIntersecting)
      },
      { rootMargin: "-42% 0px -42% 0px" },
    )
    el.querySelectorAll(".sh-blind").forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [filter])

  return (
    <>
      <ToggleGroup
        value={[filter]}
        onValueChange={(v) => v[0] && setFilter(v[0] as Filter)}
        aria-label="Filter the work"
        className={cn(TOGGLE_ROW, "flex flex-wrap gap-x-7 gap-y-2 px-[var(--sh-pad)] pb-6 text-[14px]")}
      >
        {(["All", ...TAGS] as Filter[]).map((t) => (
          <ToggleGroupItem
            key={t}
            value={t}
            className={cn(
              TOGGLE,
              "inline-flex h-9 cursor-pointer items-baseline gap-1.5 text-muted-foreground underline-offset-[7px] hover:text-foreground aria-pressed:text-foreground aria-pressed:underline",
            )}
          >
            {t} <span className="text-[12px] tabular-nums opacity-70">{shownFor(t).length}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <ol ref={list} className="sh-blinds" style={{ "--n": shown.length } as CSSProperties}>
        {shown.map((p) => {
          const photo = photoOf(p)
          return (
            <li key={p.slug} className="sh-blind">
              <Link href={to(base, "work", p.slug)} className="absolute inset-0 block">
                {photo ? (
                  <span className="sh-blind-photo" style={{ "--fy": `${focusOf(photo.focus, 1)}%` } as CSSProperties}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="sh-tint-img"
                      src={photo.src}
                      srcSet={srcSetOf(photo)}
                      sizes="100vw"
                      alt={photo.alt}
                      decoding="async"
                      draggable={false}
                      style={{ objectPosition: photo.focus }}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="sh-tint-img sh-tint-duo"
                      src={photo.src}
                      srcSet={srcSetOf(photo)}
                      sizes="100vw"
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      draggable={false}
                      style={{ objectPosition: photo.focus }}
                    />
                  </span>
                ) : (
                  <span className="absolute inset-0">
                    <ProjectCover project={p} />
                  </span>
                )}
                <span className="sh-blind-shade" aria-hidden="true" />
                <span className="sh-blind-shade sh-blind-shade-open" aria-hidden="true" />
                <span className="absolute inset-0 z-[3] grid grid-cols-[2.25rem_1fr] content-center gap-x-3 px-[var(--sh-pad)] md:grid-cols-12 md:items-center md:gap-x-8">
                  <span className="self-center text-[13px] tabular-nums opacity-85 md:col-span-1">{two(PROJECTS.indexOf(p) + 1)}</span>
                  {/* All the words stay on the shaded side, so the lit side of the photo is left alone.
                      The summary hangs under them and comes in when the band opens. */}
                  <span className="relative md:col-span-8">
                    <span className="dc-h sh-big block leading-[0.96] [--sh-size:clamp(2.1rem,4.6vw,4.4rem)]">{p.title}</span>
                    <span className="mt-2 block text-[13px] md:mt-3 md:text-[14px]">
                      {p.role} · {p.client} · <span className="tabular-nums">{p.year}</span>
                    </span>
                    <span className="sh-blind-more absolute top-full left-0 mt-3 line-clamp-2 w-[34em] max-w-full text-[15px] leading-snug max-md:hidden">{p.summary}</span>
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </>
  )
}

type RevealTag = "div" | "section" | "figure" | "footer" | "ol" | "article"

/**
 * A part of the page whose pieces come in when it is reached: `sh-rise` pieces move up into place, and
 * the slats lift off a photograph. Parts already on screen when the page loads are left as they are, and
 * so is everything when less motion is asked for.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  ...rest
}: {
  as?: RevealTag
  className?: string
  children: ReactNode
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || lessMotion()) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
    el.dataset.in = "false"
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.dataset.in = "true"
        io.disconnect()
      },
      { rootMargin: "0px 0px -14% 0px" },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      delete el.dataset.in
    }
  }, [])
  // One ref for every tag this can be.
  const Any = Tag as "div"
  return (
    <Any ref={ref as RefObject<HTMLDivElement>} className={cn("sh-reveal", className)} {...rest}>
      {children}
    </Any>
  )
}

/**
 * The phone menu: a full sheet in the theme's band color. What is inside comes from the frame as plain
 * links, so a screen reader hears links; following one closes the sheet.
 */
export function MenuSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="size-9 md:hidden" aria-label="Menu" />}>
        <Menu className="size-[18px]" aria-hidden="true" />
      </SheetTrigger>
      {/* The sheet's own fill and text color are utilities, so the band's pair is named here as utilities too. */}
      <SheetContent
        side="right"
        className="dc-band gap-0 bg-[color:var(--dc-band)] px-5 pt-20 pb-8 [font-family:var(--dc-font-body)] text-[15px] text-[color:var(--dc-band-fg)] data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none"
        onClick={(e) => {
          if ((e.target as Element).closest("a[href]")) setOpen(false)
        }}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Every page of this site.</SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  )
}

/** A tinted picture's parent: on a touch screen, where nothing hovers, it opens in the middle of the screen. */
export function Opens({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia("(hover: none)").matches) return
    const io = new IntersectionObserver(([e]) => (el.dataset.on = String(e.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={cn("sh-open", className)}>
      {children}
    </div>
  )
}

const never = () => () => {}

/**
 * The year it is now, read in the browser. The server prints nothing, so a page that was built ahead of
 * time never shows the year it was built in, and a project with Cache Components on still builds.
 */
export function ThisYear() {
  const year = useSyncExternalStore(
    never,
    () => String(new Date().getFullYear()),
    () => "",
  )
  return <>{year}</>
}

/** One line of type set as wide as its box: the name in the footer. Any name fits; long ones just get smaller. */
export function FitText({ className, children }: { className?: string; children: string }) {
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = box.current
    const line = el?.firstElementChild as HTMLElement | null
    if (!el || !line) return
    let frame = 0
    let room = 0
    const fit = () => {
      room = el.clientWidth
      el.style.fontSize = "100px"
      const wide = line.getBoundingClientRect().width
      if (wide > 0) el.style.fontSize = `${(100 * room) / wide}px`
    }
    // Only a change of width matters: setting the size changes the height, which must not start a loop.
    const soon = () => {
      if (el.clientWidth === room) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    fit()
    // The theme's font may still be on its way: measure again once it has arrived.
    document.fonts.ready.then(fit)
    const late = setTimeout(fit, 900)
    const ro = new ResizeObserver(soon)
    ro.observe(el)
    return () => {
      clearTimeout(late)
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [children])
  return (
    <span ref={box} className={cn("sh-giant", className)}>
      <span className="inline-block">{children}</span>
    </span>
  )
}
