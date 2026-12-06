// Small pieces every Orbit app screen uses: the body under the field, its sections, client marks, a chart
// tooltip and an empty state. They read the theme's CSS variables only, so one template wears every theme.
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { StatusPill } from "@/registry/dresscode/blocks/orbit/shared"

import { initialsOf } from "./data"

export { StatusPill }

/** Ghost and link buttons stay flat in Pop: only filled and outlined buttons wear the hard shadow. */
export const flat = "dc-flat"

/**
 * <Button variant="link"> as a bare control (an icon button, a text link that acts, a list row): the link
 * variant brings no background, and this clears its height, padding, radius, type, alignment and press
 * nudge, so the control's own classes (which follow it) set the look. Flat in Pop, like ghost buttons.
 */
export const bare =
  "dc-flat inline-block h-auto shrink justify-normal gap-0 rounded-none border-0 p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"

/** <RadioGroupItem> the size of the native radio it replaced, in the accent the native one wore. */
export const accentRadio =
  "size-[13px] data-checked:border-[color:var(--dc-accent)] data-checked:bg-transparent dark:data-checked:bg-transparent [&_[data-slot=radio-group-indicator]_span]:size-[7px] [&_[data-slot=radio-group-indicator]_span]:bg-[color:var(--dc-accent)]"

/** <Label> around a radio card: the label's own type and layout cleared, so its children set them. */
export const choiceLabel = "gap-0 text-[1em] leading-[inherit] font-[number:inherit] select-auto"

/** The work under a screen's field. */
export function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("oa-body", className)}>{children}</div>
}

/** A section under the field: a heading on a hairline, no card. Without a title the hairline alone opens it. */
export function Panel({
  title,
  description,
  action,
  className,
  bodyClassName,
  flush = false,
  children,
  id,
}: {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
  bodyClassName?: string
  /** No room over the body: for tables and lists that start right under the hairline. */
  flush?: boolean
  children: ReactNode
  id?: string
}) {
  return (
    <section id={id} aria-labelledby={id && title ? `${id}-title` : undefined} className={cn("oa-panel", className)} data-bare={!title}>
      {title ? (
        <header>
          <h2 id={id ? `${id}-title` : undefined} className="dc-h">
            {title}
          </h2>
          {description ? <p>{description}</p> : null}
          {action ? <div className="oa-panel-act">{action}</div> : null}
        </header>
      ) : null}
      <div className={cn(!flush && "pt-5", bodyClassName)}>{children}</div>
    </section>
  )
}

/** The Orbit ring and moon on their own (the landing page's Logo without the word). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="11" cy="11" r="8.5" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="16.5" cy="5.5" r="3" fill="var(--dc-accent)" />
    </svg>
  )
}

/** A client's initials in a round mark. */
export function ClientMark({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-bold text-foreground", className)}
    >
      {initialsOf(name)}
    </span>
  )
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  )
}

/** A colored dot for chart legends. */
export function Swatch({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2.5 shrink-0 rounded-[3px]", className)} style={{ background: color }} />
}

/** The tooltip every chart uses: a small themed card with the label and one line per series. */
export function ChartTip({
  active,
  payload,
  label,
  format = (v: number) => String(v),
}: {
  active?: boolean
  payload?: ReadonlyArray<{ name?: string | number; value?: unknown; color?: string; dataKey?: unknown; payload?: { fill?: string } }>
  label?: ReactNode
  format?: (v: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-36 rounded-[var(--radius)] border border-border bg-popover px-3 py-2 text-[12px] text-popover-foreground shadow-md">
      {label !== undefined && label !== "" ? <p className="mb-1 font-semibold">{label}</p> : null}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2">
          <Swatch color={p.color ?? p.payload?.fill ?? "currentColor"} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="dc-num ml-auto pl-3 font-semibold">{format(Number(p.value))}</span>
        </p>
      ))}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  actions,
  className,
}: {
  icon: LucideIcon
  title: string
  body: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span className="dc-icon size-12">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h2 className="dc-h mt-4 text-[20px]">{title}</h2>
      <p className="mt-1.5 max-w-[440px] text-[14px] leading-relaxed text-pretty text-muted-foreground">{body}</p>
      {actions ? <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  )
}

/** A label-and-value row for detail panels. */
export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 py-2 text-[14px]", className)}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium">{children}</dd>
    </div>
  )
}

/** A pill for a payment's or a member's state, in the same family as the invoice status pill. */
export function Pill({ tone, children }: { tone: "hl" | "danger" | "muted" | "line"; children: ReactNode }) {
  return <span className={cn("dc-pill", `dc-pill-${tone}`)}>{children}</span>
}
