// Small pieces every admin screen uses: the page frame, a card, a product shot, the badges (an order's
// status, a product's stock, a customer's segment), the steps of a timeline, and the scene a screen shows
// when it has nothing yet. They read the theme's CSS variables only, so one template wears every DressCode theme.
import { Check, CircleDollarSign, CircleSlash, Clock, Hourglass, Repeat, Sparkles, Truck, TriangleAlert, Undo2, type LucideIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import { cutOf, photo } from "./assets"
import { initialsOf, type OrderStatus, type Segment, type Step, type StockLevel } from "./data"

const vars = (v: Record<string, string | number>) => v as CSSProperties

/** Ghost and link buttons stay flat in Pop: only filled and outlined buttons wear the hard shadow. */
export const flat = "dc-flat"

/**
 * <Button variant="link"> as a bare control (a list row, a text link that acts): the link variant brings
 * no background, and this clears its height, padding, radius, type, alignment and press nudge, so the
 * control's own classes (which follow it) set the look. Flat in Pop, like ghost buttons.
 */
export const bare =
  "dc-flat inline-block h-auto shrink justify-normal gap-0 rounded-none border-0 p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"

/** A dialog, a sheet or a popover opens outside the frame: this gives it the theme's card and the admin's colors. */
export const overlay = "dc-card ad-vars ring-0"

/** A screen inside the panel: its title, a line under it, actions on the right, then the work. */
export function Page({ title, sub, actions, className, children }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("ad-page", className)}>
      <header className="ad-head">
        <div className="min-w-0">
          <h1 className="dc-h ad-title">{title}</h1>
          {sub ? <p className="ad-sub">{sub}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </header>
      {children}
    </div>
  )
}

/** A card: a small icon and a title, a hairline, then the body. `side` sits at the right of the head. */
export function Card({
  icon: Icon,
  title,
  side,
  className,
  children,
  label,
}: {
  icon?: LucideIcon
  title: ReactNode
  side?: ReactNode
  className?: string
  children: ReactNode
  /** The section's name for screen readers, when the title is not plain text. */
  label?: string
}) {
  return (
    <section className={cn("ad-card", className)} aria-label={label ?? (typeof title === "string" ? title : undefined)}>
      <header className="ad-card-head">
        {Icon ? <Icon aria-hidden="true" /> : null}
        <h2>{title}</h2>
        {side ? <div className="ad-card-side">{side}</div> : null}
      </header>
      {children}
    </section>
  )
}

/** A product's studio shot on its sheet of paper. The size comes from the class. */
export function Shot({ photo: key, alt = "", className, eager = false }: { photo: string; alt?: string; className?: string; eager?: boolean }) {
  return (
    <span className={cn("ad-shot", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo(key)} alt={alt} width={512} height={512} loading={eager ? "eager" : "lazy"} decoding="async" />
    </span>
  )
}

const STATUS: Record<OrderStatus, { icon: LucideIcon; tone?: "wait" | "new" | "alert" }> = {
  Paid: { icon: CircleDollarSign, tone: "new" },
  "To ship": { icon: Clock, tone: "wait" },
  Shipped: { icon: Truck },
  Delivered: { icon: Check },
  "Refund requested": { icon: TriangleAlert, tone: "alert" },
  Refunded: { icon: Undo2 },
}

/** An order's status: the word with a small icon, so the color is never the only cue. */
export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { icon: Icon, tone } = STATUS[status]
  return (
    <Badge variant="secondary" data-tone={tone} className={cn("ad-status", className)}>
      <Icon aria-hidden="true" />
      {status}
    </Badge>
  )
}

const STOCK: Record<StockLevel, { icon: LucideIcon; tone?: "wait" | "alert" }> = {
  "In stock": { icon: Check },
  "Low stock": { icon: TriangleAlert, tone: "wait" },
  "Out of stock": { icon: CircleSlash, tone: "alert" },
}

/** How much of a product is left, as a word with an icon. */
export function StockBadge({ level, className }: { level: StockLevel; className?: string }) {
  const { icon: Icon, tone } = STOCK[level]
  return (
    <Badge variant="secondary" data-tone={tone} className={cn("ad-status", className)}>
      <Icon aria-hidden="true" />
      {level}
    </Badge>
  )
}

const SEGMENT: Record<Segment, { icon: LucideIcon; tone?: "new" | "alert" }> = {
  New: { icon: Sparkles, tone: "new" },
  Returning: { icon: Repeat },
  "At risk": { icon: Hourglass, tone: "alert" },
}

/** Which kind of customer someone is: new, returning, or one who has not come back. */
export function SegmentBadge({ segment, className }: { segment: Segment; className?: string }) {
  const { icon: Icon, tone } = SEGMENT[segment]
  return (
    <Badge variant="secondary" data-tone={tone} className={cn("ad-status", className)}>
      <Icon aria-hidden="true" />
      {segment}
    </Badge>
  )
}

/** A person's initials in a round mark. */
export function PersonMark({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn("after:hidden", className)}>
      <AvatarFallback className="bg-[color:var(--dc-highlight)] text-[12px] font-bold text-[color:var(--dc-highlight-fg)]">{initialsOf(name)}</AvatarFallback>
    </Avatar>
  )
}

/** A timeline: what is done (a check), where things are now (a dot that breathes) and what is left. */
export function Steps({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn("ad-steps", className)}>
      {steps.map((s, i) => (
        <li key={`${s.label}-${i}`} className="ad-step" data-state={s.state} style={vars({ "--i": i })}>
          <span className="ad-step-dot" aria-hidden="true">
            {s.state === "done" ? <Check /> : null}
          </span>
          <span className="ad-step-label">
            {s.label}
            <span className="sr-only">{s.state === "done" ? " (done)" : s.state === "now" ? " (now)" : " (to come)"}</span>
          </span>
          {s.at ? <span className="ad-step-at">{s.at}</span> : null}
          {s.note ? <span className="ad-step-note">{s.note}</span> : null}
        </li>
      ))}
    </ol>
  )
}

/**
 * What a screen shows when it has nothing yet: one of the shop's own things (a cut-out, by photo key)
 * standing on a disc of the theme's band color, over the outline of the rows that are not there. It idles,
 * and leans when the pointer comes near. Then a line with some wit, a plain one, and what to do next.
 * `effect` adds steam (a kettle) or a warm glow (a candle).
 */
export function EmptyScene({
  cut: key,
  title,
  body,
  actions,
  effect,
  heading: Heading = "h2",
  className,
}: {
  cut: string
  title: string
  body: ReactNode
  actions?: ReactNode
  effect?: "steam" | "glow"
  heading?: "h1" | "h2" | "h3"
  className?: string
}) {
  const cut = cutOf(key)
  return (
    <div className={cn("ad-empty", className)}>
      <div className="ad-empty-stage" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="ad-empty-row" style={vars({ "--i": i })} />
        ))}
        <span className="ad-empty-disc" />
        {effect === "glow" ? <span className="ad-empty-glow" /> : null}
        <span className="ad-empty-lift">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ad-empty-cut" src={cut ? cut.small : photo(key)} alt="" width={cut?.w ?? 512} height={cut?.h ?? 512} decoding="async" />
          {effect === "steam" ? (
            <span className="ad-empty-steam">
              {[0, 1, 2].map((i) => (
                <i key={i} style={vars({ "--i": i })} />
              ))}
            </span>
          ) : null}
        </span>
      </div>
      <Heading className="dc-h ad-empty-title">{title}</Heading>
      <p className="ad-empty-body">{body}</p>
      {actions ? <div className="ad-empty-actions">{actions}</div> : null}
    </div>
  )
}

/** What a detail screen shows for the moment before it knows which order, product or customer to open. */
export function DetailSkeleton() {
  return (
    <div className="ad-page" aria-busy="true">
      <div className="grid gap-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="ad-cols">
        <div className="ad-stack">
          <Skeleton className="h-64 rounded-[var(--dc-radius-card)]" />
          <Skeleton className="h-40 rounded-[var(--dc-radius-card)]" />
        </div>
        <div className="ad-stack">
          <Skeleton className="h-36 rounded-[var(--dc-radius-card)]" />
          <Skeleton className="h-36 rounded-[var(--dc-radius-card)]" />
        </div>
      </div>
    </div>
  )
}
