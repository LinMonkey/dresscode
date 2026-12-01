// Shared pieces of the Orbit landing template: page width, section headings, the logo and the
// headline mark. Everything reads the theme's CSS variables, so one template wears every theme.
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** An outline button that sits on the band: see-through with band-colored text and border. */
export const onBandOutline =
  "in-[.dc-band]:border-[color:var(--dc-band-line)] in-[.dc-band]:bg-transparent in-[.dc-band]:text-[color:var(--dc-band-fg)] in-[.dc-band]:hover:bg-[color:color-mix(in_oklab,var(--dc-band-fg)_12%,transparent)]"

/** <Button variant="link"> as a bare control (the theme picker's mode button): the link variant brings no
 *  background, and this clears its height, padding, radius, type, alignment and press nudge, so the
 *  control's own classes (which follow it) set the look. dc-flat keeps Pop's ink outline off it. */
export const BARE =
  "dc-flat inline-block h-auto shrink justify-normal gap-0 rounded-none border-0 p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"
/** <ToggleGroupItem> (a segment of a switch): clears the item's own height, padding, radius, type and
 *  muted hover, so the segment's classes (which follow it) set the look. */
export const TOGGLE =
  "inline-block h-auto min-w-0 shrink-0 justify-normal gap-0 rounded-none px-0 text-[1em] font-[number:inherit] whitespace-normal transition-none hover:bg-transparent hover:text-current aria-pressed:bg-transparent"

export type Mark = "highlighter" | "accent" | "muted" | "italic" | "none"

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-8", className)}>{children}</div>
}

/** How much air a section gets: tight for strips of facts, airy for the statement and the closing call. */
const SPACE = {
  tight: "py-12 sm:py-16",
  normal: "py-16 sm:py-24",
  airy: "py-24 sm:py-36 lg:py-44",
} as const

/** A landing section with the template's vertical rhythm. */
export function Section({
  id,
  className,
  children,
  labelledBy,
  space = "normal",
}: {
  id?: string
  className?: string
  children: ReactNode
  labelledBy?: string
  space?: keyof typeof SPACE
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn(SPACE[space], className)}>
      {children}
    </section>
  )
}

/** A small label above a section title: a dot in the accent and a word, in sentence case. */
export function Kicker({ children, className, as: Tag = "p", id }: { children: ReactNode; className?: string; as?: "p" | "h2"; id?: string }) {
  return (
    <Tag id={id} className={cn("inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground", className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[color:var(--dc-accent)] in-[.dc-band]:bg-current" />
      {children}
    </Tag>
  )
}

/**
 * A section title on the page's left line. With `split`, the sentence under it moves to the right
 * column on wide screens and sits on the title's last line; `align="center"` is for the closing call.
 */
export function SectionHeading({
  id,
  kicker,
  title,
  body,
  align = "left",
  split = false,
  className,
}: {
  id: string
  kicker?: string
  title: ReactNode
  body?: ReactNode
  align?: "center" | "left"
  split?: boolean
  className?: string
}) {
  const heading = (
    <h2 id={id} className={cn("dc-h text-[34px] leading-[1.02] sm:text-[46px] lg:text-[54px]", kicker && "mt-4")}>
      {title}
    </h2>
  )
  if (align === "center") {
    return (
      <div className={cn("mx-auto max-w-[680px] text-center", className)}>
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        {heading}
        {body ? <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">{body}</p> : null}
      </div>
    )
  }
  return (
    <div className={cn("grid gap-x-16 gap-y-5", split && body && "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end", className)}>
      <div className="max-w-[680px]">
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        {heading}
      </div>
      {body ? (
        <p className={cn("max-w-[480px] text-[17px] leading-relaxed text-muted-foreground", split && "lg:justify-self-end lg:pb-1")}>{body}</p>
      ) : null}
    </div>
  )
}

/** The Orbit mark: a ring with a moon. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[19px] font-bold tracking-[-0.02em]", className)}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8.5" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="16.5" cy="5.5" r="3" fill="var(--dc-accent)" />
      </svg>
      <span className="dc-h">Orbit</span>
    </span>
  )
}

/** Wraps the key words of a headline in the theme's mark. */
export function Marked({ mark, children }: { mark: Mark; children: ReactNode }) {
  if (mark === "none") return <>{children}</>
  return <span className={`dc-mark-${mark}`}>{children}</span>
}

export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold text-foreground ring-2 ring-[color:var(--card)]",
        className,
      )}
    >
      {initials}
    </span>
  )
}

export type Status = "Paid" | "Due" | "Overdue" | "Draft"

export function StatusPill({ status }: { status: Status }) {
  const cls = status === "Paid" ? "dc-pill-hl" : status === "Overdue" ? "dc-pill-danger" : status === "Draft" ? "dc-pill-muted" : "dc-pill-line"
  return <span className={cn("dc-pill", cls)}>{status}</span>
}
