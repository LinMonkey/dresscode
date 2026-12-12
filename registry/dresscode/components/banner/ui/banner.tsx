"use client"

// Banner: a bar or a floating card for news that sits outside the page's own content: a launch, a sale,
// a maintenance window, cookie consent, a plan limit. It can be dismissed, remember that it was, count
// down to a date, and it slides closed instead of jumping.
//
//   <Banner aria-label="Announcement">                     a full-width bar (layout="bar", the default),
//     <BannerContent>                                       layout="floating" for a card in a corner, or
//       <BannerTitle>Spring menu is here</BannerTitle>       layout="inline" for a strip inside your page
//       <BannerDescription>…</BannerDescription>
//     </BannerContent>
//     <BannerActions><Button size="xs">See the menu</Button></BannerActions>
//     <BannerClose />
//   </Banner>
//
// variant picks the colors from the theme: default (primary), secondary, outline, inverse, destructive.
// open, defaultOpen and onOpenChange work like a dialog's; BannerClose closes it. useBannerDismiss(key)
// remembers a dismissal in localStorage (for `days`, or for good), and BannerCountdown counts down to a
// date. When a banner closes with focus inside it, focus moves to the next control on the page instead
// of getting lost; with reduced motion it closes at once. Reads only shadcn/ui's theme variables.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const bannerVariants = cva("relative flex w-full min-w-0 items-center gap-x-3 gap-y-2 text-sm", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      outline: "border bg-background text-foreground",
      inverse: "bg-foreground text-background",
      destructive: "border border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/20",
    },
    layout: {
      bar: "px-4 py-2 sm:px-6 [&.border]:border-x-0 [&.border]:border-t-0",
      floating: "rounded-xl px-4 py-3 shadow-lg ring-1 ring-foreground/10 [&.border]:ring-0",
      inline: "rounded-lg px-3 py-2.5",
    },
  },
  defaultVariants: { variant: "default", layout: "bar" },
})

type BannerContextValue = { close: () => void }
const BannerContext = React.createContext<BannerContextValue | null>(null)

type Phase = "open" | "closing" | "closed"

type BannerProps = React.ComponentProps<"div"> &
  VariantProps<typeof bannerVariants> & {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
  }

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The first control after `element` in the page, for focus to land on when the banner goes. */
function nextFocusable(element: HTMLElement) {
  const all = document.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])',
  )
  for (const candidate of all) {
    if (element.contains(candidate) || candidate.closest("[inert]")) continue
    if (element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING && candidate.getClientRects().length) return candidate
  }
  return null
}

function Banner({ open: openProp, defaultOpen = true, onOpenChange, variant = "default", layout = "bar", className, children, ...props }: BannerProps) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const open = openProp ?? ownOpen
  const [phase, setPhase] = React.useState<Phase>(open ? "open" : "closed")
  // Slide in only when it opens after the page has loaded, never on the first paint (no layout shift).
  const [enter, setEnter] = React.useState(false)
  const [seen, setSeen] = React.useState(open)
  const frame = React.useRef<HTMLDivElement>(null)

  // Follow `open` during render (React's way to adjust state to a prop): closing and opening animate.
  if (seen !== open) {
    const reduce = reducedMotion()
    setSeen(open)
    setPhase(open ? "open" : reduce ? "closed" : "closing")
    setEnter(open && !reduce)
  }

  React.useEffect(() => {
    if (phase !== "closing") return
    // If the transition never ends (a hidden tab), finish anyway.
    const id = window.setTimeout(() => setPhase("closed"), 400)
    return () => window.clearTimeout(id)
  }, [phase])

  const close = () => {
    const element = frame.current
    if (element?.contains(document.activeElement)) {
      const next = nextFocusable(element)
      if (next) next.focus()
      else (document.activeElement as HTMLElement | null)?.blur()
    }
    if (openProp === undefined) setOwnOpen(false)
    onOpenChange?.(false)
  }

  if (phase === "closed") return null
  const shown = phase === "open"
  const floating = layout === "floating"

  return (
    <BannerContext.Provider value={{ close }}>
      <div
        ref={frame}
        data-slot="banner-frame"
        data-state={phase}
        inert={!shown || undefined}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && phase === "closing") setPhase("closed")
        }}
        className={cn(
          "transition-[grid-template-rows,opacity,translate] duration-200 ease-out motion-reduce:transition-none",
          floating
            ? cn(shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0", enter && "starting:translate-y-2 starting:opacity-0")
            : cn("grid", shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0", enter && "starting:grid-rows-[0fr] starting:opacity-0"),
        )}
      >
        <div className={floating ? undefined : "min-h-0 overflow-hidden"}>
          <div data-slot="banner" data-variant={variant} data-layout={layout} className={cn(bannerVariants({ variant, layout }), className)} {...props}>
            {children}
          </div>
        </div>
      </div>
    </BannerContext.Provider>
  )
}

function BannerContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="banner-content" className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5", className)} {...props} />
}

function BannerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="banner-icon" aria-hidden="true" className={cn("flex shrink-0 items-center [&_svg]:size-4", className)} {...props} />
}

function BannerTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="banner-title" className={cn("font-medium", className)} {...props} />
}

function BannerDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="banner-description" className={cn("opacity-85", className)} {...props} />
}

function BannerActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="banner-actions" className={cn("flex shrink-0 flex-wrap items-center gap-2", className)} {...props} />
}

/** Closes the banner. Named "Dismiss" unless you pass aria-label; onClick runs first and can preventDefault. */
function BannerClose({ className, onClick, children, ...props }: React.ComponentProps<typeof Button>) {
  const context = React.useContext(BannerContext)
  return (
    <Button
      data-slot="banner-close"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Dismiss"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) context?.close()
      }}
      className={cn("shrink-0 text-current hover:bg-current/10 hover:text-current dark:hover:bg-current/10", className)}
      {...props}
    >
      {children ?? <XIcon />}
    </Button>
  )
}

// ---------------------------------------------------------------------------------------------
// Remembering a dismissal

const STORE_EVENT = "banner-dismiss"

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(STORE_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(STORE_EVENT, callback)
  }
}

function readDismissed(key: string) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return false
    const until = Number(raw)
    return Number.isNaN(until) || until === 0 || until > Date.now()
  } catch {
    return false
  }
}

/**
 * Remembers that a banner was dismissed, in localStorage under `key`, for `days` (or for good). On the
 * server and in the first render it counts as dismissed, so a returning visitor never sees it flash;
 * for a new visitor it opens right after the page loads.
 */
function useBannerDismiss(key: string, { days }: { days?: number } = {}) {
  const dismissed = React.useSyncExternalStore(
    subscribeStorage,
    () => readDismissed(key),
    () => true,
  )
  const write = (value: string | null) => {
    try {
      if (value === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, value)
    } catch {
      // Storage can be off (private windows, settings): the banner then just closes for this visit.
    }
    window.dispatchEvent(new Event(STORE_EVENT))
  }
  return {
    open: !dismissed,
    onOpenChange: (open: boolean) => write(open ? null : String(days ? Date.now() + days * 86_400_000 : 0)),
    /** Shows it again, for a "show it again" link or while testing. */
    reset: () => write(null),
  }
}

// ---------------------------------------------------------------------------------------------
// Counting down

const subscribeClock = (callback: () => void) => {
  const id = window.setInterval(callback, 1000)
  return () => window.clearInterval(id)
}
const second = () => Math.floor(Date.now() / 1000)

type BannerCountdownProps = Omit<React.ComponentProps<"time">, "children"> & {
  /** When it ends: a Date, a timestamp or an ISO string. */
  to: Date | number | string
  /** What shows once it has ended. */
  ended?: React.ReactNode
}

/**
 * Counts down to `to` once a second: "2d 04:12:09", or "04:12:09" on the last day. It renders a dash
 * on the server, since the time there isn't the visitor's, and screen readers read it in words, without
 * being interrupted every second.
 */
function BannerCountdown({ to, ended = "Ended", className, ...props }: BannerCountdownProps) {
  const now = React.useSyncExternalStore(subscribeClock, second, () => null)
  const end = new Date(to)
  const left = now === null ? null : Math.max(0, Math.floor(end.getTime() / 1000) - now)
  const pad = (n: number) => String(n).padStart(2, "0")
  let text = "–"
  let words = ""
  if (left !== null) {
    const d = Math.floor(left / 86_400)
    const h = Math.floor(left / 3600) % 24
    const m = Math.floor(left / 60) % 60
    const s = left % 60
    text = `${d ? `${d}d ` : ""}${pad(h)}:${pad(m)}:${pad(s)}`
    const unit = (n: number, word: string) => (n ? `${n} ${word}${n === 1 ? "" : "s"}` : "")
    words = [unit(d, "day"), unit(h, "hour"), unit(m, "minute")].filter(Boolean).join(", ") || "less than a minute"
  }
  if (left === 0) {
    return (
      <span data-slot="banner-countdown" className={className}>
        {ended}
      </span>
    )
  }
  return (
    <time data-slot="banner-countdown" dateTime={end.toISOString()} className={cn("font-mono tabular-nums", className)} {...props}>
      <span aria-hidden="true">{text}</span>
      {words && <span className="sr-only">{words} left</span>}
    </time>
  )
}

export { Banner, BannerActions, BannerClose, BannerContent, BannerCountdown, BannerDescription, BannerIcon, BannerTitle, bannerVariants, useBannerDismiss }
