"use client"

// The first screen of both home pages: the menu as one wall of photographs printed in two colors taken from the
// theme's band, like a menu printed that afternoon. A pool of light walks from plate to plate and brings each one back
// to its real color, and the panel in the wall names the dish under it with its price; a pointer carries the light, a
// tap or a focused tile moves it. Halden shows its twelve photographed dishes by candlelight with a link to each dish;
// Morrow Bakehouse shows its ten photographed bakes and coffees in the morning light, each one a button away from the
// order bag. Every color is read from the theme in the browser, so the wall follows the installed theme, light or dark.
import Link from "next/link"
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { focusOf, photo } from "./assets"
import { MENU_ITEMS, type Variant } from "./data"
import { money, to } from "./site"
import { cart } from "./store"
import { useFit, useInView, useReady, useReducedMotion } from "./ui"

const ITEMS = {
  restaurant: MENU_ITEMS.filter((m) => m.brand === "restaurant" && m.photo),
  cafe: MENU_ITEMS.filter((m) => m.brand === "cafe" && m.photo),
}

/** The order the light walks in when nobody is pointing: across the wall, never to a neighbour. */
const WALK_ORDER: Record<Variant, string[]> = {
  restaurant: [
    "dry-aged-duck",
    "raw-scallops",
    "burnt-honey-tart",
    "charred-leeks",
    "halibut-mussels",
    "smoked-quince-spritz",
    "smoked-carrots",
    "dark-chocolate-olive-oil",
    "wood-fired-flatbread",
    "warm-castelvetrano-olives",
    "ember-roasted-squash",
    "harbor-martini",
  ],
  cafe: [
    "butter-croissant",
    "country-sourdough-loaf",
    "flat-white",
    "cardamom-bun",
    "smoked-trout-rye-tartine",
    "seeded-rye",
    "pain-au-chocolat",
    "rosemary-focaccia-sandwich",
    "filter-coffee",
    "focaccia-slice",
  ],
}

const WALKS = {
  restaurant: WALK_ORDER.restaurant.map((s) => ITEMS.restaurant.findIndex((m) => m.slug === s)).filter((i) => i >= 0),
  cafe: WALK_ORDER.cafe.map((s) => ITEMS.cafe.findIndex((m) => m.slug === s)).filter((i) => i >= 0),
}

/* The print's two colors ------------------------------------------------------------------------------------------- */

type RGB = [number, number, number]

const lin = (v: number) => {
  const s = v / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const contrast = (a: RGB, b: RGB) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
/** `pct` percent of `a`, the rest `b`. */
const mix = (a: RGB, pct: number, b: RGB) => a.map((v, i) => Math.round((v * pct + b[i] * (100 - pct)) / 100)) as RGB
const hex = (c: RGB) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`

function hsl([r, g, b]: RGB) {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const d = max - min
  const l = (max + min) / 2
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) {
    h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4
    h = (h * 60 + 360) % 360
  }
  return { h, s, l }
}

/** Blues, violets and pinks: on a plate they read as cold or spoiled. */
const cold = (c: RGB) => {
  const { h, s, l } = hsl(c)
  return s > 0.25 && l > 0.06 && l < 0.94 && h >= 165 && h <= 345
}
/** Ambers, oranges, yellows and yellow-greens: they already read as food. */
const warm = (c: RGB) => {
  const { h, s } = hsl(c)
  return s > 0.25 && h >= 10 && h <= 100
}

const WHITE: RGB = [255, 255, 255]
const BLACK: RGB = [0, 0, 0]
/** A warm brown-black and a parchment cream, what a cold color is eased toward. */
const EMBER: RGB = [27, 18, 11]
const CREAM: RGB = [246, 232, 207]

/**
 * The print's ink (its darks) and paper (its lights), from the theme's band and band button colors: the darker of the
 * two is the ink, the lighter the paper, lifted toward white until the two part by 4.5:1. A cold color that would
 * tint the food (a light or mid blue or violet ink, or any pink, violet or blue paper) is eased toward ember brown or
 * parchment, keeping a little of the theme's hue, and the photo then keeps some of its own color (`soft`). A deep navy
 * ink on a warm paper (Klein, Harbor) is left as it is: it prints like an old two-color menu.
 */
export function printColors(band: RGB, button: RGB) {
  const [ink0, paper0] = lum(band) <= lum(button) ? [band, button] : [button, band]
  let paper = paper0
  for (let pct = 20; contrast(ink0, paper) < 4.5 && pct <= 80; pct += 10) paper = mix(WHITE, pct, paper0)
  const warmInk = cold(ink0) && (lum(ink0) > 0.08 || !warm(paper0))
  const warmPaper = cold(paper0)
  // The ink a shade under the band, so a photo's dark edge still parts from the band around it.
  const ink = warmInk ? mix(EMBER, 58, ink0) : lum(ink0) > 0.04 ? mix(BLACK, 28, ink0) : ink0
  if (warmPaper) paper = mix(CREAM, 86, paper)
  return { ink: hex(ink), paper: hex(paper), soft: warmInk || warmPaper }
}

let probe: CanvasRenderingContext2D | null = null

/** Any CSS color (hex, rgb, oklch, a named color) as sRGB, by painting one pixel. */
function rgbOf(css: string): RGB | null {
  const value = css.trim()
  if (!value) return null
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = value
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

/** Reads the band colors the element wears and sets --rc-ink, --rc-paper and data-soft; again when the mode or theme
 *  changes (a class or style on <html> or <body>). */
function usePrint(el: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = el.current
    if (!node) return
    const run = () => {
      const cs = getComputedStyle(node)
      const band = rgbOf(cs.getPropertyValue("--dc-band"))
      const button = rgbOf(cs.getPropertyValue("--dc-band-primary"))
      if (!band || !button) return
      const p = printColors(band, button)
      node.style.setProperty("--rc-ink", p.ink)
      node.style.setProperty("--rc-paper", p.paper)
      node.toggleAttribute("data-soft", p.soft)
    }
    run()
    const mo = new MutationObserver(run)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    mo.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    return () => mo.disconnect()
  }, [el])
}

/* The wall --------------------------------------------------------------------------------------------------------- */

type Pt = { x: number; y: number }

export function CandleWall({
  base,
  variant,
  title,
  label,
  lede,
  actions,
}: {
  base: string
  variant: Variant
  /** The heading, one line per entry; each line is sized to fill the title's column. */
  title: string[]
  /** The heading as one sentence, for screen readers. */
  label: string
  lede: ReactNode
  actions: ReactNode
}) {
  const items = ITEMS[variant]
  const walk = WALKS[variant]
  const reduce = useReducedMotion()
  const ready = useReady(80)
  const section = useRef<HTMLElement>(null)
  const { ref: wall, visible: on } = useInView<HTMLDivElement>()
  const cells = useRef<(HTMLButtonElement | null)[]>([])
  const [lit, setLit] = useState(walk[0])
  usePrint(section)

  // Where the light is and where it is going; kept out of React so it can move every frame.
  const at = useRef<Pt | null>(null)
  const goal = useRef<Pt | null>(null)
  const mode = useRef<"walk" | "hand">("walk")
  const step = useRef(0)
  const rest = useRef(0)

  const centerOf = useCallback(
    (i: number): Pt | null => {
      const w = wall.current?.getBoundingClientRect()
      const c = cells.current[i]?.getBoundingClientRect()
      if (!w || !c) return null
      return { x: c.left - w.left + c.width / 2, y: c.top - w.top + c.height / 2 }
    },
    [wall],
  )

  /** Each tile learns where it sits in the wall, so its own copy of the photo is masked by the one pool of light. */
  const measure = useCallback(() => {
    const w = wall.current?.getBoundingClientRect()
    if (!w) return
    cells.current.forEach((c) => {
      if (!c) return
      const r = c.getBoundingClientRect()
      c.style.setProperty("--cx", `${(r.left - w.left).toFixed(1)}px`)
      c.style.setProperty("--cy", `${(r.top - w.top).toFixed(1)}px`)
    })
  }, [wall])

  const paint = useCallback(
    (p: Pt) => {
      const el = wall.current
      if (!el) return
      el.style.setProperty("--rc-x", `${p.x.toFixed(1)}px`)
      el.style.setProperty("--rc-y", `${p.y.toFixed(1)}px`)
      // The dish under the light: the tile that holds the point, else the nearest.
      const w = el.getBoundingClientRect()
      let best = -1
      let near = Infinity
      cells.current.forEach((c, i) => {
        if (!c) return
        const r = c.getBoundingClientRect()
        const x = r.left - w.left
        const y = r.top - w.top
        const inside = p.x >= x && p.x <= x + r.width && p.y >= y && p.y <= y + r.height
        const d = inside ? -1 : Math.hypot(x + r.width / 2 - p.x, y + r.height / 2 - p.y)
        if (d < near) {
          near = d
          best = i
        }
      })
      if (best >= 0 && near < 260) setLit((l) => (l === best ? l : best))
    },
    [wall],
  )

  // First place: the first dish of the walk, before the light opens.
  useLayoutEffect(() => {
    measure()
    const p = centerOf(walk[0])
    if (!p) return
    at.current = p
    goal.current = p
    paint(p)
  }, [centerOf, paint, measure, walk])

  // Keep the light on its dish when the wall changes size.
  useEffect(() => {
    const el = wall.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      measure()
      if (mode.current === "hand") return
      const p = centerOf(walk[step.current % walk.length])
      if (!p) return
      goal.current = p
      if (reduce || !at.current) {
        at.current = p
        paint(p)
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [centerOf, paint, reduce, measure, walk, wall])

  // The walk: every few seconds the next dish, unless a hand moved the light lately.
  useEffect(() => {
    if (reduce || !on || !ready) return
    const t = setInterval(() => {
      if (mode.current === "hand" && performance.now() - rest.current < 3200) return
      mode.current = "walk"
      step.current += 1
      const p = centerOf(walk[step.current % walk.length])
      if (p) goal.current = p
    }, 2600)
    return () => clearInterval(t)
  }, [reduce, on, ready, centerOf, walk])

  // The light eases toward its goal, slower on its own walk than under a hand.
  useEffect(() => {
    if (reduce || !on) return
    let raf = 0
    const tick = () => {
      const a = at.current
      const g = goal.current
      if (a && g) {
        const k = mode.current === "hand" ? 0.2 : 0.075
        const next = { x: a.x + (g.x - a.x) * k, y: a.y + (g.y - a.y) * k }
        if (Math.abs(next.x - a.x) > 0.05 || Math.abs(next.y - a.y) > 0.05) {
          at.current = next
          paint(next)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, on, paint])

  /** Moves the light under a hand; `stamp` is the event's time, on the same clock as performance.now(). */
  const toPoint = (p: Pt, stamp: number) => {
    mode.current = "hand"
    rest.current = stamp
    goal.current = p
    if (reduce) {
      at.current = p
      paint(p)
    }
  }

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return
    const w = wall.current?.getBoundingClientRect()
    if (!w) return
    toPoint({ x: e.clientX - w.left, y: e.clientY - w.top }, e.timeStamp)
  }
  const toDish = (i: number, stamp: number) => {
    const p = centerOf(i)
    if (p) toPoint(p, stamp)
    const s = walk.indexOf(i)
    if (s >= 0) step.current = s
  }

  const item = items[lit]
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const fit = useFit(box, ghost, 44, 132)

  return (
    <section ref={section} className="rc-cw dc-band" data-variant={variant} data-ready={ready || reduce ? "" : undefined} aria-labelledby={`rc-cw-${variant}`}>
      <div className="rc-cw-wall" ref={wall} onPointerMove={onMove}>
        <div className="rc-cw-grid">
          <div className="rc-cw-title" ref={box}>
            <h1 id={`rc-cw-${variant}`} style={{ "--fit": `${fit}px` } as CSSProperties} aria-label={label}>
              {title.map((line, n) => (
                <span key={line} style={{ "--n": n } as CSSProperties}>
                  {line}
                </span>
              ))}
            </h1>
            <div className="rc-cw-ghost" aria-hidden="true" ref={ghost}>
              {title.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
            <p className="rc-cw-lede">{lede}</p>
            <div className="rc-cw-links">{actions}</div>
          </div>
          <div className="rc-cw-say">
            <p className="rc-cw-say-top">
              <span>
                <i aria-hidden="true" />
                {item.category}
              </span>
              <b className="dc-num">{money(item.price)}</b>
            </p>
            <p key={item.slug} className="rc-cw-say-name">
              {item.name}
            </p>
            <p key={`${item.slug}-i`} className="rc-cw-say-more">
              {item.ingredients}
            </p>
            <div className="rc-cw-say-act">
              {variant === "cafe" ? (
                <Button type="button" className="rc-cw-add" onClick={() => cart.add({ slug: item.slug, name: item.name, price: item.price, photo: item.photo }, 1, { open: true })}>
                  Add to order
                  <span className="sr-only">: {item.name}</span>
                </Button>
              ) : (
                <Link href={to(base, "menu", item.slug)} className="rc-cw-dish">
                  See the dish
                  <span className="sr-only">: {item.name}</span>
                </Link>
              )}
            </div>
          </div>
          {items.map((d, i) => (
            <button
              key={d.slug}
              ref={(el) => {
                cells.current[i] = el
              }}
              type="button"
              className="rc-cw-cell"
              style={{ gridArea: `p${i + 1}`, "--i": i } as CSSProperties}
              aria-label={`${d.name}, ${d.ingredients}, ${money(d.price)}`}
              aria-pressed={i === lit}
              onFocus={(e) => toDish(i, e.timeStamp)}
              onClick={(e) => toDish(i, e.timeStamp)}
            >
              <span className="rc-cw-duo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo(d.photo!)} alt="" width={1400} height={933} style={{ objectPosition: focusOf(d.photo!) }} fetchPriority={i < 6 ? "high" : undefined} />
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="rc-cw-true" src={photo(d.photo!)} alt="" width={1400} height={933} style={{ objectPosition: focusOf(d.photo!) }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
