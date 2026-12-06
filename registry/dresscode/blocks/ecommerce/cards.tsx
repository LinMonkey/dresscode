// Pieces the pages share: photos (product shots blend into the card color), badges, prices, color
// dots and section headings. Products themselves stand on the shelf (shelf.tsx).
import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { ON_WHITE, photo } from "./assets"
import type { Color, Product } from "./data"
import { fromPrice, money, salePercent } from "./site"

/** A photo that fills its box. Product shots on white sit in a "well" tinted to the theme and are
 *  blended into it (multiply), so the white disappears; scenes fill the box. */
export function Photo({ src, alt, className, imgClassName, priority, contain }: { src: string; alt: string; className?: string; imgClassName?: string; priority?: boolean; contain?: boolean }) {
  const white = ON_WHITE.has(src)
  return (
    <span className={cn("block size-full overflow-hidden", white && "ec-well", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo(src)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("size-full", white ? cn("mix-blend-multiply", contain ? "object-contain" : "object-cover") : "object-cover", src.startsWith("model") && "object-[50%_18%]", imgClassName)}
      />
    </span>
  )
}

export function Badge({ children, tone = "hl", className }: { children: ReactNode; tone?: "hl" | "sale" | "line"; className?: string }) {
  return (
    <span
      className={cn(
        "dc-pill h-6 px-2 text-[12px] font-semibold",
        tone === "hl" && "dc-pill-hl",
        tone === "sale" && "bg-[color:var(--dc-danger)] text-white",
        tone === "line" && "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border)]",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ProductBadge({ p, className }: { p: Product; className?: string }) {
  if (p.compareAt) return <Badge tone="sale" className={className}>{`Sale −${salePercent(p)}%`}</Badge>
  if (p.badge) return <Badge className={className}>{p.badge}</Badge>
  return null
}

export function Price({ p, size, className, exact }: { p: Product; size?: string; className?: string; exact?: boolean }) {
  const price = size ? (p.sizes?.find((s) => s.name === size)?.price ?? p.price) : undefined
  if (p.compareAt)
    return (
      <span className={cn("inline-flex items-baseline gap-2 tabular-nums", className)}>
        <span className="text-[color:var(--dc-danger)]">{money(price ?? p.price, exact)}</span>
        <s className="text-[0.88em] font-normal text-muted-foreground">{money(p.compareAt, exact)}</s>
        <span className="sr-only">, was {money(p.compareAt)}</span>
      </span>
    )
  return <span className={cn("tabular-nums", className)}>{price !== undefined ? money(price, exact) : fromPrice(p)}</span>
}

/** A color dot; checks are drawn as a small check. */
export function Dot({ color, className, style }: { color: Pick<Color, "hex" | "check" | "name">; className?: string; style?: CSSProperties }) {
  const check = color.check
    ? { backgroundImage: `linear-gradient(90deg, rgb(255 255 255 / 0.55) 50%, transparent 50%), linear-gradient(rgb(255 255 255 / 0.55) 50%, transparent 50%)`, backgroundSize: "50% 50%" }
    : undefined
  return <span className={cn("inline-block shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.28)]", className)} style={{ background: color.hex, ...check, ...style }} />
}

export function Dots({ colors, max = 4, className }: { colors: Color[]; max?: number; className?: string }) {
  if (!colors.length) return null
  const shown = colors.slice(0, max)
  return (
    <span className={cn("flex items-center gap-1.5", className)} aria-label={`${colors.length} colors: ${colors.map((c) => c.name).join(", ")}`} role="img">
      {shown.map((c) => (
        <Dot key={c.name} color={c} className="size-3.5" />
      ))}
      {colors.length > max ? <span className="text-[12px] text-muted-foreground">+{colors.length - max}</span> : null}
    </span>
  )
}

/** Section heading with an optional link (or anything) on the right. */
export function Section({ title, link, id, children, className, right, headingClassName }: { title: string; link?: { href: string; label: string }; id?: string; children: ReactNode; className?: string; right?: ReactNode; headingClassName?: string }) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id={id} className={cn("dc-h text-[clamp(1.5rem,2.4vw,1.9rem)] leading-tight", headingClassName)}>
          {title}
        </h2>
        {right}
        {link ? (
          <Link href={link.href} className="text-[15px] font-medium text-[color:var(--dc-accent)] underline underline-offset-4 hover:no-underline">
            {link.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  )
}
