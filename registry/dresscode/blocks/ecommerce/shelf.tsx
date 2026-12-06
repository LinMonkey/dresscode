"use client"

// The store's one idea: the shelf. Things stand on a board in the theme's color and the board's edge
// carries their prices. Point at a thing and it lifts off the board; press it and a copy of it flies
// into the cart, and the shelf puts a new one in its place. A thing with sizes asks for the size first.
// The name under the board opens the product's page.
// Shelf scrolls sideways (the home pages, "You may also like"); ShelfGrid wraps into rows, each on its
// own board (the shop, search, saved). ShelfStage is one thing on its own length of shelf (a product
// page's first picture). The look is in shelf-css.ts.
import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { cutOf } from "./assets"
import { Dots, Photo } from "./cards"
import { STORE, type Product, type Variant } from "./data"
import { categoryOf, coverOf, firstAvailable, fromPrice, inStock, money, priceOf, salePercent, stockOf, to } from "./site"
import { cart } from "./store"
import { BARE, OUTLINE, WRAP } from "./styles"
import { SaveButton } from "./ui"

/** A copy of the picture flies from the shelf to the cart button, which then gives a small bump. */
function fly(from: Element | null | undefined) {
  if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const target = [...document.querySelectorAll<HTMLElement>("[data-ec-cart]")].find((el) => el.getClientRects().length > 0)
  if (!target) return
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const ghost = from.cloneNode(true) as HTMLElement
  ghost.className = "ec-ghost"
  ghost.setAttribute("aria-hidden", "true")
  Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const s = Math.max(0.06, Math.min(0.3, 34 / Math.max(a.width, a.height)))
  const anim = ghost.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 80}px) scale(${(1 + s) / 2})`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.25 },
    ],
    { duration: 720, easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
  )
  const done = () => {
    ghost.remove()
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(1)" }], { duration: 340, easing: "ease-out" })
  }
  anim.onfinish = done
  anim.oncancel = () => ghost.remove()
}

function lowStock(p: Product) {
  if (p.colors.length || p.sizes?.length) return null
  const n = stockOf(p)
  return n > 0 && n <= STORE.lowStock ? n : null
}

/** One thing on a shelf: where it stands, the board's edge under it, its name. The cells of an .ec-thing. */
function Thing({ base, p, look, priority, say }: { base: string; p: Product; look: Variant; priority?: boolean; say: (s: string) => void }) {
  // How many times it was taken: the shelf puts a new one in its place.
  const [taken, setTaken] = useState(0)
  const [open, setOpen] = useState(false)
  const lift = useRef<HTMLSpanElement>(null)
  const cover = coverOf(p)
  const cut = cutOf(cover)
  const { color } = firstAvailable(p)
  const available = inStock(p)
  const sizes = p.sizes ?? []
  const varied = sizes.some((s) => priceOf(p, s.name) !== p.price)
  const low = lowStock(p)
  const take = (size?: string) => {
    cart.add({ slug: p.slug, color, size }, { open: false })
    fly(lift.current?.querySelector("img"))
    setTaken((n) => n + 1)
    setOpen(false)
    say(`${p.name}${size ? `, ${size}` : ""} added to your cart.`)
  }
  const picture = (
    <span className="ec-lift" ref={lift}>
      {cut ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={taken}
          className={cn("ec-cut", taken && "is-new")}
          src={cut.src}
          alt=""
          width={cut.w}
          height={cut.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
        />
      ) : (
        <span key={taken} className={cn("ec-tile", taken && "is-new")}>
          <Photo src={cover} alt="" priority={priority} />
        </span>
      )}
    </span>
  )
  const label = sizes.length
    ? `Add ${p.name} to cart: choose a ${(p.sizeLabel ?? "size").toLowerCase()}, ${fromPrice(p).toLowerCase()}`
    : `Add ${p.name} to cart, ${money(p.price)}`
  const pickClass = cn(BARE, "ec-pick")
  return (
    <>
      <div className="ec-stand">
        {!available ? (
          <span className="ec-pick" aria-hidden="true">
            {picture}
          </span>
        ) : sizes.length ? (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<Button type="button" variant="link" className={pickClass} aria-label={label} />}>{picture}</PopoverTrigger>
            <PopoverContent side="top" sideOffset={10} className="w-auto max-w-[min(320px,calc(100vw-2rem))] gap-0 p-3">
              <p className="text-[13px] font-semibold">
                {p.sizeLabel ?? "Size"}
                {color && p.colors.length > 1 ? <span className="font-normal text-muted-foreground"> · {color}</span> : null}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sizes.map((s) => {
                  const out = stockOf(p, color, s.name) <= 0
                  return (
                    <Button
                      key={s.name}
                      type="button"
                      variant="outline"
                      disabled={out}
                      onClick={() => take(s.name)}
                      aria-label={out ? `${s.name}, sold out` : `${s.name}, ${money(priceOf(p, s.name))}`}
                      className={cn(OUTLINE, "h-9 min-w-10 px-3 text-[14px] font-medium", out && "line-through")}
                    >
                      {s.name}
                      {varied ? <span className="font-normal text-muted-foreground">{money(priceOf(p, s.name))}</span> : null}
                    </Button>
                  )
                })}
              </div>
            </PopoverContent>
          </Popover>
        ) : (
          <Button type="button" variant="link" className={pickClass} aria-label={label} onClick={() => take()}>
            {picture}
          </Button>
        )}
      </div>
      <span className="ec-edge" aria-hidden="true">
        <span className="ec-edge-price">
          {fromPrice(p)}
          {p.compareAt ? <s>{money(p.compareAt)}</s> : null}
        </span>
        <span className="ec-edge-do">{!available ? "Sold out" : sizes.length ? `Choose a ${(p.sizeLabel ?? "size").toLowerCase()}` : "Add to cart"}</span>
      </span>
      <div className="ec-name">
        <div className="flex items-start gap-1">
          <Link href={to(base, "products", p.slug)} className={cn("min-w-0 flex-1", look === "brand" && "dc-h")}>
            {p.name}
          </Link>
          <SaveButton slug={p.slug} label={p.name} variant="inline" className="-mt-1 -mr-1" />
        </div>
        <small>
          {p.compareAt ? <span className="ec-warn">Sale −{salePercent(p)}%</span> : p.badge ? <span className="font-semibold text-foreground">{p.badge}</span> : null}
          <span>{categoryOf(p.category).short}</span>
          {low ? <span className="ec-warn">Only {low} left</span> : null}
          {!available ? <span className="font-medium">Sold out</span> : null}
        </small>
        <Dots colors={p.colors} className="mt-2" />
      </div>
    </>
  )
}

const thingStyle = (p: Product, i: number) => {
  const cut = cutOf(coverOf(p))
  return { "--i": i, "--tall": cut?.tall ?? 0.66, "--ar": cut ? cut.w / cut.h : 1 } as CSSProperties
}

type ShelfProps = {
  base: string
  products: Product[]
  look?: Variant
  /** hero: a first screen's shelf; md: a section's; sm: a quieter one. */
  size?: "hero" | "md" | "sm"
  /** What the shelf is, for screen readers ("Best sellers"). */
  label: string
  /** The heading on the left, and what sits on the right before the arrows. */
  head?: ReactNode
  aside?: ReactNode
  /** The arrows that walk the shelf; shown only when it is longer than the screen. */
  arrows?: boolean
  /** The things drop onto the shelf when the page opens: for the first screen. */
  enter?: boolean
  /** A short shelf stands in the middle of the screen (it scrolls from the start when it is longer). */
  center?: boolean
  /** The tallest thing stands as tall as the shelf, the others in proportion, and past the phone the shelf is
   *  only as tall as lets them all stand in one row: for a few things. */
  fill?: boolean
  /** How many of the first pictures load at once. */
  eager?: number
  className?: string
  headClassName?: string
}

/** For a `fill` shelf: the tallest thing's height, the gaps, the narrow things (they keep their 7.5rem) and the
 *  others' width in shelf heights. */
function fitStyle(products: Product[]) {
  const sized = products.map((p) => {
    const cut = cutOf(coverOf(p))
    return cut ? { tall: cut.tall, ar: cut.w / cut.h } : { tall: 0.66, ar: 1 }
  })
  const max = Math.max(...sized.map((s) => s.tall))
  const wide = sized.map((s) => (s.tall / max) * s.ar).filter((w) => w >= 0.6)
  const sum = wide.reduce((all, w) => all + w, 0)
  return { "--ec-max": max, "--ec-sum": sum.toFixed(3), "--ec-narrow": sized.length - wide.length, "--ec-gaps": products.length - 1 } as CSSProperties
}

/** A shelf as long as its things, scrolling sideways across the whole width. */
export function Shelf({
  base,
  products,
  look = "department",
  size = "md",
  label,
  head,
  aside,
  arrows = true,
  enter,
  center,
  fill,
  eager = 0,
  className,
  headClassName,
}: ShelfProps) {
  const track = useRef<HTMLDivElement>(null)
  const [ends, setEnds] = useState({ start: true, end: true })
  const [said, setSaid] = useState("")
  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }, [])
  useEffect(() => {
    measure()
    const el = track.current
    if (!el) return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])
  const walk = (dir: number) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }
  const walking = arrows && !(ends.start && ends.end)
  const arrow =
    "grid size-11 cursor-pointer place-items-center rounded-full border border-[color:var(--input)] bg-transparent p-0 text-current hover:bg-foreground/[0.08] disabled:cursor-default disabled:opacity-35 dark:bg-transparent dark:hover:bg-foreground/[0.08]"
  return (
    <div
      className={cn("ec-shelf", className)}
      data-size={size}
      data-enter={enter ? "" : undefined}
      data-center={center ? "" : undefined}
      data-fit={fill ? "" : undefined}
      style={fill ? fitStyle(products) : undefined}
    >
      {head || aside || walking ? (
        <div className={cn(WRAP, "flex flex-wrap items-end justify-between gap-x-10 gap-y-4", headClassName)}>
          {head}
          <div className="flex items-end gap-4">
            {aside}
            {walking ? (
              <span className="flex shrink-0 gap-2 max-sm:hidden">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={cn(OUTLINE, arrow)}
                  aria-label={`Back along ${label}`}
                  disabled={ends.start}
                  onClick={() => walk(-1)}
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={cn(OUTLINE, arrow)}
                  aria-label={`Further along ${label}`}
                  disabled={ends.end}
                  onClick={() => walk(1)}
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="ec-track" ref={track} onScroll={measure} role="region" aria-label={label} tabIndex={ends.start && ends.end ? undefined : 0}>
        <ul className="ec-row">
          {products.map((p, i) => (
            <li key={p.slug} className="ec-thing" style={thingStyle(p, i)} data-out={inStock(p) ? undefined : ""}>
              <Thing base={base} p={p} look={look} priority={i < eager} say={setSaid} />
            </li>
          ))}
        </ul>
      </div>
      <p className="sr-only" role="status">
        {said}
      </p>
    </div>
  )
}

/** Shelves that wrap into rows, each row on its own board: for a list of products. */
export function ShelfGrid({
  base,
  products,
  look = "department",
  cols = 4,
  eager = 0,
  className,
}: {
  base: string
  products: Product[]
  look?: Variant
  cols?: 3 | 4
  eager?: number
  className?: string
}) {
  const [said, setSaid] = useState("")
  return (
    <div className={cn("ec-shelf", className)}>
      <ul className="ec-grid" data-cols={cols}>
        {products.map((p, i) => (
          <li key={p.slug} className="ec-thing" style={thingStyle(p, i)} data-out={inStock(p) ? undefined : ""}>
            <Thing base={base} p={p} look={look} priority={i < eager} say={setSaid} />
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">
        {said}
      </p>
    </div>
  )
}

/** A small picture of a thing (the cart, checkout, "Pairs well with"): the cut-out standing on a small
 *  board when there is one, else the photo. Fills its box. */
export function CutThumb({ src, tone, className }: { src: string; tone?: "card"; className?: string }) {
  const cut = cutOf(src)
  if (!cut)
    return (
      <span className={cn("block size-full", className)}>
        <Photo src={src} alt="" />
      </span>
    )
  return (
    <span className={cn("ec-mini size-full", className)} data-tone={tone}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cut.small} alt="" width={cut.w} height={cut.h} loading="lazy" decoding="async" />
    </span>
  )
}

/** One thing on its own length of shelf, on the band: the first picture of a product page. null when the
 *  photo has no cut-out, and the page shows the photo instead. */
export function ShelfStage({ src, price, className }: { src: string; price: ReactNode; className?: string }) {
  const cut = cutOf(src)
  if (!cut) return null
  return (
    <div className={cn("dc-band ec-shelf ec-podium", className)} data-enter="">
      <div className="ec-stand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="ec-cut"
          src={cut.src}
          alt=""
          width={cut.w}
          height={cut.h}
          style={{ height: `${Math.round(Math.min(1, cut.tall + 0.12) * 100)}%` }}
          decoding="async"
          draggable={false}
        />
      </div>
      <span className="ec-edge">
        <span>{price}</span>
      </span>
      <span />
    </div>
  )
}
