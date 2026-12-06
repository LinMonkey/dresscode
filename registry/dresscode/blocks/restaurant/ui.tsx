"use client"

// Shared client primitives for the Restaurant & Cafe template: light/dark switch, reduced-motion
// query, IntersectionObserver visibility hook (so offscreen animations pause), hydration-safe live
// open/closed indicator, quantity stepper, and photograph wrapper.
import { Minus, Moon, Plus, ShoppingBag, Sun } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import type { DaySchedule } from "./data"
import { computeOpenState, itemCountLabel, staticHoursSummary, type OpenState } from "./site"
import { cartDrawer, cartTotals, useCart } from "./store"
import { BARE } from "./styles"

/* Light / Dark mode ----------------------------------------------------------------------------- */

const subscribeTheme = (on: () => void) => {
  const o = new MutationObserver(on)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => o.disconnect()
}

export function useDarkMode() {
  return useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  )
}

export function setDarkMode(dark: boolean) {
  const h = document.documentElement
  h.classList.toggle("dark", dark)
  h.style.colorScheme = dark ? "dark" : "light"
  try {
    localStorage.setItem("theme", dark ? "dark" : "light")
  } catch {}
}

export function ModeToggle({ className }: { className?: string }) {
  const dark = useDarkMode()
  return (
    <Button
      type="button"
      variant="link"
      onClick={() => setDarkMode(!dark)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className={cn(
        BARE,
        "grid size-9 shrink-0 cursor-pointer place-items-center rounded-[var(--radius)] text-current transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]",
        className,
      )}
    >
      <Moon className="size-[17px] dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-[17px] dark:block" aria-hidden="true" />
    </Button>
  )
}

/* Reduced motion & offscreen pause -------------------------------------------------------------- */

const MOTION_QUERY = "(prefers-reduced-motion: reduce)"

export function useReducedMotion() {
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(MOTION_QUERY)
      m.addEventListener("change", on)
      return () => m.removeEventListener("change", on)
    },
    () => window.matchMedia(MOTION_QUERY).matches,
    () => true,
  )
}

/** Pause animations when an element is scrolled out of view. */
export function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        setVisible(entries[0]?.isIntersecting ?? false)
      },
      { threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return { ref, visible }
}

/** True a moment after the page is up, to start an opening: a timer, not an animation frame, so a page that opens
 *  in a background tab still starts. */
export function useReady(delay = 80) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready
}

/**
 * For a section below the first screen: "wait" while it is still below the viewport (its opening's first position),
 * "go" once its top is an eighth of the way up the viewport. It stays "idle", and shows everything at once, until the
 * browser has looked, and for a section that is already on screen. The hidden first positions belong in a
 * no-preference motion query.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [state, setState] = useState<"idle" | "wait" | "go">("idle")
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return
        if (e.isIntersecting) {
          setState((s) => (s === "wait" ? "go" : s))
          io.disconnect()
        } else if (e.boundingClientRect.top > 0) {
          setState((s) => (s === "idle" ? "wait" : s))
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return { ref, state }
}

/**
 * The font size (px) at which the widest of the measured lines fills `box`, between `min` and `max`. The lines sit in
 * `ghost` at 100px, each a block; a ResizeObserver watches the box and every line, so a new width, another theme's
 * heading face or a font that finishes loading all measure again.
 */
export function useFit(box: RefObject<HTMLElement | null>, ghost: RefObject<HTMLElement | null>, min: number, max: number) {
  const [size, setSize] = useState(max)
  useEffect(() => {
    const b = box.current
    const g = ghost.current
    if (!b || !g) return
    const measure = () => {
      const cs = getComputedStyle(b)
      const w = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const widest = Math.max(...[...g.children].map((c) => (c as HTMLElement).getBoundingClientRect().width))
      if (!w || !widest) return
      const next = Math.max(min, Math.min(max, (w / widest) * 100))
      setSize((s) => (Math.abs(s - next) < 0.5 ? s : Math.floor(next * 10) / 10))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(b)
    for (const c of g.children) ro.observe(c)
    return () => ro.disconnect()
  }, [box, ghost, min, max])
  return size
}

/* Hydration-safe live Open / Closed status ------------------------------------------------------ */

const clockListeners = new Set<() => void>()
let clockNow = 0
let clockTimer: ReturnType<typeof setInterval> | null = null

function subscribeClock(on: () => void) {
  if (!clockNow) clockNow = Date.now()
  clockListeners.add(on)
  if (!clockTimer) {
    clockTimer = setInterval(() => {
      clockNow = Date.now()
      clockListeners.forEach((fn) => fn())
    }, 60_000)
  }
  return () => {
    clockListeners.delete(on)
    if (!clockListeners.size && clockTimer) {
      clearInterval(clockTimer)
      clockTimer = null
    }
  }
}

function getClientClockNow() {
  if (!clockNow) clockNow = Date.now()
  return clockNow
}

/** The time now (ms) in the browser, ticking each minute; 0 on the server and while hydrating. */
export function useNow() {
  return useSyncExternalStore(subscribeClock, getClientClockNow, () => 0)
}

/** This year, read in the browser: empty on the server, so a static build never prints the year it was built. */
export function ThisYear() {
  const now = useNow()
  return <>{now ? new Date(now).getFullYear() : ""}</>
}

export function useOpenState(hours: DaySchedule[], timezone: string): OpenState {
  const stamp = useSyncExternalStore(subscribeClock, getClientClockNow, () => 0)
  if (stamp === 0) return staticHoursSummary(hours)
  return computeOpenState(hours, timezone, new Date(stamp))
}

/**
 * Returns today's YYYY-MM-DD in `timezone` on the client, and `null` on the server / initial hydration,
 * so static builds never bake a build-time date and React never logs a hydration mismatch.
 */
export function useTodayIso(timezone: string): string | null {
  const stamp = useSyncExternalStore(subscribeClock, getClientClockNow, () => 0)
  if (stamp === 0) return null
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(stamp))
}

export function OpenStatusInline({
  hours,
  timezone,
  name,
  className,
  showLabel = false,
}: {
  hours: DaySchedule[]
  timezone: string
  name?: string
  className?: string
  showLabel?: boolean
}) {
  const state = useOpenState(hours, timezone)
  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px]", className)}>
      <span
        className={cn(
          "inline-block size-2 shrink-0 rounded-full",
          state.isOpen ? "bg-[color:var(--dc-accent)]" : "bg-muted-foreground/45",
        )}
        aria-hidden="true"
      />
      <span>
        {name ? <strong className="font-medium text-foreground">{name}</strong> : null}
        {name ? " · " : null}
        {showLabel && !state.detail.toLowerCase().startsWith(state.label.toLowerCase())
          ? `${state.label} · ${state.detail}`
          : state.detail}
      </span>
    </span>
  )
}

/* Shared Photo, Cart trigger, Stepper, select value --------------------------------------------- */

/** A select's chosen label in a box as wide as the longest of `labels`, as a native select is. */
export function SizedValue({ labels }: { labels: string[] }) {
  return (
    <span className="grid">
      <SelectValue className="col-start-1 row-start-1 whitespace-nowrap" />
      {labels.map((l) => (
        <span key={l} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {l}
        </span>
      ))}
    </span>
  )
}

export function Photo({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo(src)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={cn("size-full object-cover", className)}
    />
  )
}

export function CartTrigger({ className }: { className?: string }) {
  const state = useCart()
  const { count } = cartTotals(state)
  return (
    <Button
      type="button"
      variant="link"
      onClick={() => cartDrawer.open()}
      aria-label={count ? `Open order bag, ${itemCountLabel(count)}` : "Open order bag"}
      className={cn(
        BARE,
        "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] px-2.5 text-[13px] text-current transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]",
        className,
      )}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      <span className="dc-num font-medium">{count}</span>
    </Button>
  )
}

const STEP =
  "grid size-8 cursor-pointer place-items-center text-foreground/80 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--ring)]"

export function Stepper({
  value,
  onChange,
  label,
}: {
  value: number
  onChange: (next: number) => void
  label: string
}) {
  return (
    <div className="inline-flex h-8 items-center border border-border rounded-[var(--radius)]">
      <Button
        type="button"
        variant="link"
        onClick={() => onChange(value - 1)}
        aria-label={`Decrease quantity of ${label}`}
        className={cn(BARE, STEP)}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </Button>
      <span className="dc-num min-w-7 text-center text-[13px] font-medium" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="link"
        onClick={() => onChange(value + 1)}
        aria-label={`Increase quantity of ${label}`}
        className={cn(BARE, STEP)}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  )
}
