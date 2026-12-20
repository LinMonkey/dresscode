"use client"

// Pen marks: someone marks up the page while it is read. Words get circled, underlined, struck out and highlighted,
// a note gets an arrow to what it is about, a list gets ticks and a button a box, stroke by stroke.
//
// - The marks hug the real text. They are measured from the words on the page (one rect per line), so they follow
//   line breaks, font changes and resizes, and they stay crisp: nothing is an image.
// - The pen is the theme's. Ink is --primary (or --foreground when the primary is too pale to read), the highlighter
//   is the theme's highlight color, the line is as heavy as the display face, the nib is a chisel where the corners
//   are sharp and round where they are soft, and an outlined theme (a 1.5px --dc-bw) gets a hard offset shadow.
//   Plain shadcn/ui themes work too: everything falls back to the stock variables. `pen` overrides any of it.
// - Three ways to run: "view" draws once the block scrolls into view, "scroll" follows the scroll both ways, and
//   "manual" draws as far as `progress` says (useScrollProgress gives you a pinned, scrubbed section).
// - With reduced motion turned on, every mark is simply there.
//
// Two canvases over the block (ink, and a highlighter that multiplies on light pages and screens on dark ones), no
// library. Wrap one section at a time: the canvases are as big as the block.
import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject } from "react"

import { cn } from "@/lib/utils"

export type PenMarkKind = "circle" | "underline" | "highlight" | "strike" | "box" | "check" | "arrow"
export type PenNib = "round" | "chisel" | "fountain"

export type PenOptions = {
  /** Ink color, any CSS color. Default: the theme's --primary, or --foreground when the primary is too pale. */
  color?: string
  /** Highlighter color. Default: --dc-highlight, or the primary washed toward the page. */
  highlight?: string
  /** Stroke width in px. Default: from the display face's weight, 1.3 (light) to 4 (heavy). */
  width?: number
  /** Default: chisel when --radius is 6px or less (fountain for a light display face), round otherwise. */
  nib?: PenNib
  /** A hard offset shadow under the ink. Default: on for outlined themes (--dc-bw 1.5px). */
  shadow?: boolean
}

export type PenMarksHandle = {
  /** Draw everything again from the first stroke ("view" and "scroll"). */
  replay: () => void
}

type Pt = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number }
type Stroke = { pts: Pt[]; len: number[]; total: number; marker?: boolean; width?: number }
type Built = { strokes: Stroke[]; total: number; start: number; end: number }
type Rgb = [number, number, number]
type Pen = { ink: Rgb; shade: Rgb | null; marker: Rgb; width: number; nib: PenNib; dark: boolean }
type Reg = { el: HTMLElement; kind: PenMarkKind; order?: number; to?: string }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** How far, in px, the drawing may reach past the block. */
const OVERHANG = 28
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)

// ---------------------------------------------------------------------------------------------------------------
// Colours: whatever notation the theme writes (hex, oklch, color-mix), read back as numbers through a 1px canvas.

let probe: CanvasRenderingContext2D | null = null
function toRgb(color: string, fallback: Rgb): Rgb {
  if (!color) return fallback
  if (!probe) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    probe = c.getContext("2d", { willReadFrequently: true })
  }
  if (!probe) return fallback
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  return d[3] ? [d[0], d[1], d[2]] : fallback
}
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const luma = (c: Rgb) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255
const css = (c: Rgb, a = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${a})`

/** The pen the theme hands you, read from the variables on the block. */
function penOf(el: Element, o: PenOptions): Pen & { key: string } {
  const cs = getComputedStyle(el)
  const v = (name: string) => cs.getPropertyValue(name).trim()
  const bg = toRgb(v("--background"), [255, 255, 255])
  const fg = toRgb(v("--foreground"), [10, 10, 10])
  const primary = toRgb(v("--primary"), fg)
  const dark = luma(bg) < 0.5
  const ink = o.color ? toRgb(o.color, primary) : Math.abs(luma(primary) - luma(bg)) > 0.25 ? primary : fg
  // The highlighter: the theme's highlight when it stands out from the page (a pale tint on a light page or a dim
  // one on a dark page does not), else a wash of the primary. On a dark page it is dimmed until light text on it
  // still reads, as a highlighter looks at night.
  const hl = toRgb(o.highlight ?? v("--dc-highlight"), mix(primary, bg, 0.72))
  const stands = dark ? luma(hl) - luma(bg) > 0.12 : Math.hypot(hl[0] - bg[0], hl[1] - bg[1], hl[2] - bg[2]) > 60
  let marker = o.highlight || stands ? hl : mix(primary, bg, dark ? 0.5 : 0.74)
  if (dark && !o.highlight && luma(marker) > 0.34) marker = mix(marker, bg, (luma(marker) - 0.3) / Math.max(0.01, luma(marker) - luma(bg)))
  const weight = parseFloat(v("--dc-heading-weight")) || 600
  const r = v("--radius")
  const radius = (parseFloat(r) || 8) * (r.endsWith("rem") ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 : 1)
  const nib = o.nib ?? (radius <= 6 ? (weight < 500 ? "fountain" : "chisel") : "round")
  const shadow = o.shadow ?? v("--dc-bw") === "1.5px"
  const pen: Pen = { ink, shade: shadow ? fg : null, marker, width: o.width ?? 1.3 + clamp((weight - 400) / 400) * 2.7, nib, dark }
  return { ...pen, key: JSON.stringify(pen) }
}

// ---------------------------------------------------------------------------------------------------------------
// Shapes. A small seeded random keeps each mark the same from one draw to the next.

function rng(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function stroke(pts: Pt[], extra: Partial<Stroke> = {}): Stroke {
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  return { pts, len, total: len[len.length - 1] || 1, ...extra }
}

/** A hand-drawn line: a gentle bow and a little wobble. */
function line(a: Pt, b: Pt, r: () => number, bow = 0.6, n = 26): Pt[] {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const L = Math.hypot(dx, dy) || 1
  const nx = -dy / L
  const ny = dx / L
  const sag = (r() - 0.5) * bow * Math.min(14, L * 0.05)
  const ph = r() * 6
  const out: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const o = Math.sin(t * Math.PI) * sag + Math.sin(t * 9 + ph) * 0.45
    out.push({ x: a.x + dx * t + nx * o, y: a.y + dy * t + ny * o })
  }
  return out
}

function curve(from: Pt, c1: Pt, c2: Pt, to: Pt): Pt[] {
  const pts: Pt[] = []
  for (let i = 0; i <= 50; i++) {
    const t = i / 50
    const u = 1 - t
    pts.push({
      x: u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x,
      y: u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y,
    })
  }
  return pts
}

function arrowHead(pts: Pt[], r: () => number, size: number): Stroke[] {
  const end = pts[pts.length - 1]
  const back = pts[Math.max(0, pts.length - 5)]
  const a = Math.atan2(end.y - back.y, end.x - back.x)
  const head = (da: number) => line(end, { x: end.x - Math.cos(a + da) * size, y: end.y - Math.sin(a + da) * size }, r, 0.2, 6)
  return [stroke(head(0.5)), stroke(head(-0.5))]
}

function build(kind: PenMarkKind, rects: Box[], seed: number, targets: Box[] = []): Stroke[] {
  const r = rng(seed)
  if (!rects.length) return []
  const all = rects.reduce((a, b) => ({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x),
    h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y),
  }))
  switch (kind) {
    case "circle": {
      // A loop that starts top left, goes once round and a bit, and does not quite meet itself. Words that wrap
      // get a loop per line.
      if (rects.length > 1) return rects.flatMap((b, i) => build("circle", [b], seed + i * 5))
      const cx = all.x + all.w / 2
      const cy = all.y + all.h / 2
      const rx = all.w / 2 + Math.max(6, all.h * 0.12)
      const ry = all.h * 0.42 + Math.max(5, all.h * 0.05)
      const a0 = Math.PI * (0.92 + r() * 0.12)
      const sweep = Math.PI * 2 * (1.1 + r() * 0.06)
      const tilt = (r() - 0.5) * 0.08
      const pts: Pt[] = []
      for (let i = 0; i <= 110; i++) {
        const t = i / 110
        const a = a0 + sweep * t
        const k = 1 + 0.04 * Math.sin(a * 2 + seed) + t * 0.05
        const x = Math.cos(a) * rx * k
        const y = Math.sin(a) * ry * k
        pts.push({ x: cx + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt) })
      }
      return [stroke(pts)]
    }
    case "underline":
      return rects.flatMap((b, i) => {
        const y = b.y + b.h * 0.98
        const first = stroke(line({ x: b.x - 3, y: y + 1 }, { x: b.x + b.w + 5, y: y - 1 }, r, 0.5))
        // The last line gets a second, quicker pass back.
        if (i < rects.length - 1) return [first]
        return [first, stroke(line({ x: b.x + b.w - 2, y: y + 5 }, { x: b.x + b.w * 0.18, y: y + 6 }, r, 0.8, 18))]
      })
    case "highlight":
      return rects.map((b) => stroke(line({ x: b.x - 4, y: b.y + b.h * 0.56 }, { x: b.x + b.w + 4, y: b.y + b.h * 0.52 }, r, 0.15, 20), { marker: true, width: b.h * 0.78 }))
    case "strike":
      return rects.flatMap((b) => [
        stroke(line({ x: b.x - 4, y: b.y + b.h * 0.62 }, { x: b.x + b.w + 4, y: b.y + b.h * 0.42 }, r, 0.3, 14)),
        stroke(line({ x: b.x - 2, y: b.y + b.h * 0.5 }, { x: b.x + b.w + 2, y: b.y + b.h * 0.56 }, r, 0.3, 14)),
      ])
    case "box": {
      const p = 9
      const [x0, y0, x1, y1] = [all.x - p, all.y - p, all.x + all.w + p, all.y + all.h + p]
      const j = () => (r() - 0.5) * 5
      return [
        stroke([
          ...line({ x: x0 - 6, y: y0 + j() }, { x: x1 + 4, y: y0 + j() }, r, 0.4, 20),
          ...line({ x: x1 + j(), y: y0 - 4 }, { x: x1 + j(), y: y1 + 5 }, r, 0.4, 10),
          ...line({ x: x1 + 5, y: y1 + j() }, { x: x0 - 3, y: y1 + j() }, r, 0.4, 20),
          ...line({ x: x0 + j(), y: y1 + 4 }, { x: x0 + j(), y: y0 - 7 }, r, 0.4, 10),
        ]),
      ]
    }
    case "check": {
      // In the margin to the left of the first line.
      const b = rects[0]
      const s = Math.max(10, b.h * 0.62)
      const x = b.x - s * 1.95
      const y = b.y + b.h * 0.55
      return [
        stroke([
          ...line({ x, y: y - s * 0.05 }, { x: x + s * 0.38, y: y + s * 0.42 }, r, 0.2, 8),
          ...line({ x: x + s * 0.38, y: y + s * 0.42 }, { x: x + s * 1.05, y: y - s * 0.62 }, r, 0.3, 12),
        ]),
      ]
    }
    case "arrow": {
      if (!targets.length) return []
      // Aim at the end of a phrase that runs over several lines (where nothing follows it on the line), or at its
      // start when the note sits before it.
      const first = targets[0]
      const last = targets[targets.length - 1]
      const below = all.y > last.y + last.h * 0.6
      const target = !below && (all.y + all.h < first.y + first.h * 0.4 || all.x + all.w < first.x) ? first : last
      const tc = { x: target.x + target.w / 2, y: target.y + target.h / 2 }
      // The note sits under what it is about (a margin note that dropped under its paragraph on a phone): a short
      // stroke from the note's top up to the end of the phrase, never across the lines between.
      if (all.y > target.y + target.h * 0.6) {
        const fx = all.x + Math.min(all.w * 0.35, 46)
        const from: Pt = { x: fx, y: all.y - 5 }
        const end: Pt = { x: clamp(fx + 12, target.x + 4, target.x + Math.max(4, target.w - 4)), y: target.y + target.h + 6 }
        const rise = from.y - end.y
        const pts = curve(from, { x: from.x - 14, y: from.y - rise * 0.35 }, { x: end.x - 12, y: end.y + rise * 0.35 }, end)
        return [stroke(pts), ...arrowHead(pts, r, 12)]
      }
      // The note sits above it: leave its underside and come down onto the target.
      if (all.y + all.h < target.y + target.h * 0.4) {
        const from: Pt = { x: all.x + all.w * 0.35, y: all.y + all.h + 6 }
        const end: Pt = { x: tc.x + (from.x > tc.x ? target.w * 0.2 : -target.w * 0.2), y: target.y - 8 }
        const pts = curve(from, { x: from.x - 10, y: from.y + 30 }, { x: end.x + (from.x > end.x ? 30 : -30), y: end.y - 26 }, end)
        return [stroke(pts), ...arrowHead(pts, r, 13)]
      }
      // Side by side.
      const toLeft = tc.x < all.x
      const gap = toLeft ? all.x - (target.x + target.w) : target.x - (all.x + all.w)
      // Too close for an arrow between them (a phone): a hook under both, from the note up into the target's corner.
      if (gap < 44) {
        const from: Pt = { x: toLeft ? all.x + Math.min(18, all.w * 0.2) : all.x + all.w - Math.min(18, all.w * 0.2), y: all.y + all.h + 4 }
        const end: Pt = { x: toLeft ? target.x + target.w - 3 : target.x + 3, y: target.y + target.h + 3 }
        const low = Math.max(from.y, end.y) + 16
        const pts = curve(from, { x: from.x, y: low }, { x: end.x + (toLeft ? 14 : -14), y: low + 2 }, end)
        return [stroke(pts), ...arrowHead(pts, r, 11)]
      }
      // Leave the note's nearer side, bow down, and land just short of the target.
      const from: Pt = toLeft ? { x: all.x - 6, y: all.y + all.h * 0.62 } : { x: all.x + all.w + 6, y: all.y + all.h * 0.62 }
      const end: Pt = toLeft ? { x: target.x + target.w + 9, y: tc.y + target.h * 0.08 } : { x: target.x - 9, y: tc.y }
      const d = toLeft ? -1 : 1
      const pts = curve(from, { x: from.x + d * 26, y: from.y + 34 }, { x: end.x - d * 34, y: end.y + 30 }, end)
      return [stroke(pts), ...arrowHead(pts, r, 14)]
    }
  }
}

/** A stroke as a ribbon whose width follows the pressure (thin in, full, thin out) and, for a chisel, the direction. */
function ribbon(g: CanvasRenderingContext2D, s: Stroke, upto: number, nib: PenNib, width: number, color: Rgb, alpha: number, dx = 0, dy = 0) {
  const L = s.total * upto
  if (L < 0.5) return
  const left: Pt[] = []
  const right: Pt[] = []
  const n = s.pts.length
  let head = s.pts[0]
  let headW = width / 2
  for (let i = 0; i < n; i++) {
    let p = s.pts[i]
    let at = s.len[i]
    if (at > L) {
      const a = s.pts[i - 1]
      const k = (L - s.len[i - 1]) / Math.max(0.001, at - s.len[i - 1])
      p = { x: a.x + (p.x - a.x) * k, y: a.y + (p.y - a.y) * k }
      at = L
    }
    const q = s.pts[Math.min(n - 1, i + 1)]
    const o = s.pts[Math.max(0, i - 1)]
    const ang = Math.atan2(q.y - o.y, q.x - o.x)
    const u = at / s.total
    const press = Math.pow(clamp(u / 0.07), 0.55) * Math.pow(clamp((1 - u) / 0.12), 0.45) * 0.75 + 0.25
    const dir = nib === "round" ? 1 : 0.3 + 0.7 * Math.abs(Math.sin(ang - 0.7))
    const w = (width * press * dir) / 2
    left.push({ x: p.x + dx - Math.sin(ang) * w, y: p.y + dy + Math.cos(ang) * w })
    right.push({ x: p.x + dx + Math.sin(ang) * w, y: p.y + dy - Math.cos(ang) * w })
    head = { x: p.x + dx, y: p.y + dy }
    headW = w
    if (s.len[i] >= L) break
  }
  g.fillStyle = css(color, alpha)
  g.beginPath()
  g.moveTo(left[0].x, left[0].y)
  for (const p of left) g.lineTo(p.x, p.y)
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i].x, right[i].y)
  g.closePath()
  g.fill()
  // The nib still on the paper: a rounder end, and a little ink pooling at the end of a fountain pen's line.
  if (upto < 1 || nib === "fountain") {
    g.beginPath()
    g.arc(head.x, head.y, Math.max(0.6, headW * (nib === "fountain" ? 1.25 : 1)), 0, Math.PI * 2)
    g.fill()
  }
}

/** One canvas line of rects per line of text, relative to the block. */
function rectsOf(el: HTMLElement, origin: DOMRect): Box[] {
  const range = document.createRange()
  range.selectNodeContents(el)
  const lines: { left: number; right: number; top: number; bottom: number }[] = []
  for (const r of range.getClientRects()) {
    if (r.width <= 2 || r.height <= 2) continue
    const same = lines.find((l) => Math.abs(l.top - r.top) < r.height * 0.5)
    if (same) {
      same.left = Math.min(same.left, r.left)
      same.right = Math.max(same.right, r.right)
      same.top = Math.min(same.top, r.top)
      same.bottom = Math.max(same.bottom, r.bottom)
    } else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom })
  }
  if (!lines.length) {
    const b = el.getBoundingClientRect()
    lines.push({ left: b.left, right: b.right, top: b.top, bottom: b.bottom })
  }
  return lines.map((l) => ({ x: l.left - origin.left, y: l.top - origin.top, w: l.right - l.left, h: l.bottom - l.top }))
}

// ---------------------------------------------------------------------------------------------------------------

const Ctx = createContext<((r: Reg) => () => void) | null>(null)

/**
 * A mark on the words (or the element) inside it. Marks with the same `order` are drawn together; without one they
 * go in the order they appear on the page. An arrow points at the element whose id is `to`.
 */
export function Mark({
  kind,
  order,
  to,
  children,
  className,
  style,
}: {
  kind: PenMarkKind
  order?: number
  to?: string
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const reg = useContext(Ctx)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!reg || !ref.current) return
    return reg({ el: ref.current, kind, order, to })
  }, [reg, kind, order, to])
  return (
    <span ref={ref} data-pen-mark={kind} className={className} style={style}>
      {children}
    </span>
  )
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduced
}

/**
 * How far the page has scrolled through a tall section, 0 to 1: 0 when its top reaches the top of the window, 1
 * when its bottom reaches the bottom. Pin the content inside it (sticky) and pass this to <PenMarks progress>.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      const room = el.offsetHeight - window.innerHeight
      setP(room > 0 ? clamp(-el.getBoundingClientRect().top / room) : 1)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [ref])
  return p
}

export function PenMarks({
  children,
  trigger = "view",
  progress,
  duration,
  once = true,
  pen,
  className,
  style,
  ref,
}: {
  children: ReactNode
  /** "view": draw once the block is in view. "scroll": follow the scroll, both ways. "manual": follow `progress`. */
  trigger?: "view" | "scroll" | "manual"
  /** 0 to 1: how much of the marking up is done. Used with trigger "manual". */
  progress?: number
  /** "view": how long the whole marking up takes, in ms. Default: about half a second per step. */
  duration?: number
  /** "view": draw once (default), or rub out when the block leaves the screen and draw again when it comes back. */
  once?: boolean
  /** Override the theme's pen. */
  pen?: PenOptions
  className?: string
  style?: CSSProperties
  ref?: Ref<PenMarksHandle>
}) {
  const box = useRef<HTMLDivElement>(null)
  const inkCanvas = useRef<HTMLCanvasElement>(null)
  const markerCanvas = useRef<HTMLCanvasElement>(null)
  const marks = useRef<Reg[]>([])
  const built = useRef<Built[]>([])
  const penRef = useRef<Pen | null>(null)
  const at = useRef(trigger === "manual" ? (progress ?? 1) : 0)
  const anim = useRef(0)
  const steps = useRef(1)
  const reduced = usePrefersReducedMotion()
  const [dark, setDark] = useState(false)
  const [measured, setMeasured] = useState(0)
  const options = useRef(pen ?? {})
  useEffect(() => {
    options.current = pen ?? {}
  })
  const penJson = JSON.stringify(pen ?? {})

  const draw = useCallback(() => {
    const ink = inkCanvas.current
    const marker = markerCanvas.current
    const p = penRef.current
    if (!ink || !marker || !p) return
    const gi = ink.getContext("2d")
    const gm = marker.getContext("2d")
    if (!gi || !gm) return
    const dpr = Number(ink.dataset.dpr) || 1
    const ox = Number(ink.dataset.ox) || 0
    const oy = Number(ink.dataset.oy) || 0
    for (const [c, g] of [
      [ink, gi],
      [marker, gm],
    ] as const) {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      g.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr)
    }
    const now = reduced ? 1 : at.current
    for (const m of built.current) {
      const k = clamp((now - m.start) / Math.max(0.001, m.end - m.start))
      if (k <= 0) continue
      // A mark's strokes go down one after another, the pen speeding up and slowing down over the whole mark.
      let done = easeInOut(k) * m.total
      for (const s of m.strokes) {
        if (done <= 0) break
        const f = clamp(done / s.total)
        done -= s.total
        if (s.marker) ribbon(gm, s, f, "chisel", s.width ?? 14, p.marker, 0.9)
        else {
          if (p.shade) ribbon(gi, s, f, p.nib, p.width * 1.15, p.shade, 1, 2, 2)
          ribbon(gi, s, f, p.nib, p.width, p.ink, 1)
        }
      }
    }
  }, [reduced])

  /** Read the pen, measure every mark against the words it sits on, and lay out the timeline. */
  const measure = useCallback(() => {
    const el = box.current
    const ink = inkCanvas.current
    const marker = markerCanvas.current
    if (!el || !ink || !marker) return
    const p = penOf(el, options.current)
    penRef.current = p
    setDark(p.dark)
    const origin = el.getBoundingClientRect()
    // The canvases reach a little past the block, so a box round a button at its edge or a circle round a word at
    // the end of a line isn't cut off; never past the page's sides or its end, which would make it scroll.
    const doc = document.documentElement
    const pad = {
      l: clamp(origin.left, 0, OVERHANG),
      r: clamp(doc.clientWidth - origin.right, 0, OVERHANG),
      t: OVERHANG,
      b: clamp(doc.scrollHeight - (origin.bottom + window.scrollY), 0, OVERHANG),
    }
    const W = el.clientWidth + pad.l + pad.r
    const H = el.clientHeight + pad.t + pad.b
    // Sharp on retina screens, but never a canvas big enough to strain a phone.
    const dpr = W * H * 4 > 12e6 ? 1 : Math.min(2, window.devicePixelRatio || 1)
    for (const c of [ink, marker]) {
      c.width = Math.max(1, Math.round(W * dpr))
      c.height = Math.max(1, Math.round(H * dpr))
      c.style.left = `${-pad.l}px`
      c.style.top = `${-pad.t}px`
      c.style.width = `${W}px`
      c.style.height = `${H}px`
      c.dataset.dpr = String(dpr)
      c.dataset.ox = String(pad.l)
      c.dataset.oy = String(pad.t)
    }
    const list = [...marks.current].sort((a, b) =>
      a.order !== undefined && b.order !== undefined && a.order !== b.order ? a.order - b.order : a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    )
    // Steps: one per distinct order; marks without one get a step of their own.
    const keys = list.map((m, i) => (m.order !== undefined ? `o${m.order}` : `i${i}`))
    const order = [...new Set(keys)]
    steps.current = order.length || 1
    const span = 1 / (order.length + 0.6)
    built.current = list.map((m, i) => {
      const step = order.indexOf(keys[i])
      const target = m.to ? document.getElementById(m.to) : null
      const strokes = build(m.kind, rectsOf(m.el, origin), i * 17 + 3, target ? rectsOf(target, origin) : [])
      return { strokes, total: strokes.reduce((s, x) => s + x.total, 0), start: 0.04 + step * span, end: 0.04 + step * span + span * 1.25 }
    })
    draw()
  }, [draw])

  const register = useCallback((r: Reg) => {
    marks.current.push(r)
    setMeasured((n) => n + 1)
    return () => {
      marks.current = marks.current.filter((x) => x !== r)
      setMeasured((n) => n + 1)
    }
  }, [])

  // Measure again when the marks change, the pen changes, the fonts arrive, the block resizes, or the theme changes
  // (a class, style or data attribute on the block or any of its ancestors, or the system's light or dark).
  useEffect(() => {
    const el = box.current
    if (!el) return
    let raf = 0
    const again = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(measure)
    }
    again()
    document.fonts?.ready.then(again).catch(() => {})
    const late = window.setTimeout(again, 900)
    const ro = new ResizeObserver(again)
    ro.observe(el)
    window.addEventListener("resize", again)
    const mo = new MutationObserver(again)
    for (let n: Element | null = el; n; n = n.parentElement) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", again)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
      ro.disconnect()
      window.removeEventListener("resize", again)
      mo.disconnect()
      mq.removeEventListener("change", again)
    }
  }, [measure, penJson])

  // A newly registered mark: measure on the next frame (several register in the same commit).
  useEffect(() => {
    if (!measured) return
    const raf = requestAnimationFrame(() => {
      if (built.current.length !== marks.current.length) measure()
    })
    return () => cancelAnimationFrame(raf)
  }, [measured, measure])

  const play = useCallback(
    (from = 0) => {
      cancelAnimationFrame(anim.current)
      // The length follows the number of steps, read on every frame: the marks may still be measuring at the start.
      const ms = () => duration ?? 400 + steps.current * 450
      const t0 = performance.now() - from * ms()
      const tick = (now: number) => {
        at.current = clamp((now - t0) / ms())
        draw()
        if (at.current < 1) anim.current = requestAnimationFrame(tick)
      }
      anim.current = requestAnimationFrame(tick)
    },
    [duration, draw],
  )

  // "manual": follow the prop.
  useEffect(() => {
    if (trigger !== "manual") return
    at.current = clamp(progress ?? 1)
    draw()
  }, [trigger, progress, draw])

  // "view": draw once the block is well in view; rub out when it leaves, unless `once`.
  useEffect(() => {
    const el = box.current
    if (trigger !== "view" || !el) return
    let shown = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.3 && !shown) {
          shown = true
          play()
        } else if (!e.isIntersecting && shown && !once) {
          shown = false
          cancelAnimationFrame(anim.current)
          at.current = 0
          draw()
        }
      },
      { threshold: [0, 0.3] },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(anim.current)
    }
  }, [trigger, once, play, draw])

  // "scroll": from the block's top entering the lower part of the window to its middle passing 40% of the way down.
  useEffect(() => {
    const el = box.current
    if (trigger !== "scroll" || !el) return
    let raf = 0
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      at.current = clamp((vh * 0.9 - r.top) / (vh * 0.5 + r.height * 0.5))
      draw()
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [trigger, draw])

  useImperativeHandle(ref, () => ({ replay: () => (trigger === "manual" ? draw() : play()) }), [trigger, play, draw])

  // Placed and sized by measure(), a little past the block on each side.
  const layer: CSSProperties = { position: "absolute", left: 0, top: 0, width: 0, height: 0, pointerEvents: "none" }
  return (
    <Ctx.Provider value={register}>
      <div ref={box} data-slot="pen-marks" className={cn("relative isolate", className)} style={style}>
        {children}
        <canvas ref={markerCanvas} aria-hidden="true" style={{ ...layer, zIndex: 1, mixBlendMode: dark ? "screen" : "multiply" }} />
        <canvas ref={inkCanvas} aria-hidden="true" style={{ ...layer, zIndex: 2 }} />
      </div>
    </Ctx.Provider>
  )
}
