"use client"

// Stamp: a rubber stamp that thumps down on the page in your theme's ink. "Approved" on a review, "Paid" on an
// invoice, "Shipped" on a release card, a mark on a loyalty card.
//
// - The impression is drawn, not a picture: the word in capitals in the theme's display face, between ruled lines,
//   and inked like a real stamp. One side pressed harder than the other, specks where the rubber missed, edges that
//   bleed a little into the paper and, now and then, the faint double of a stamp that bounced. It is seeded, so the
//   same stamp lands the same way every time.
// - The shape follows the theme's corners: sharp cards get a ruled box, soft ones a rounded box, round ones a seal
//   with its ring text. The ink is --primary (lightened or darkened until it reads on the page), the face is the theme's display face, and an outlined theme (a 1.5px
//   --dc-bw) gets heavier rules. Plain shadcn/ui themes work too: everything falls back to the stock variables.
// - Switch the theme or the mode and every stamp that is down lifts off and lands again, one after another, in the
//   new ink and shape.
// - It lands once it is in view, or when you say so with `stamped`. The surface under it gives a little as it hits.
// - With reduced motion turned on, a stamp is simply there or not: no thump, no give.
//
// One file, no packages. The stamp sits on top of its parent, which needs `relative`; place it with top and left
// classes (it is centered on that point), and shrink it on phones with a scale class if it needs to be smaller.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"

import { cn } from "@/lib/utils"

export type StampShape = "box" | "rounded" | "seal"

export type StampProps = {
  /** The word on the stamp, set in capitals: "Approved", "Paid", "Shipped". */
  children: string
  /** A small second line: under the word on a box, round the top of the ring on a seal. */
  caption?: string
  /** A seal's ring text, top and bottom. Default: the caption on top. */
  ring?: [string, string?]
  /** Default: from the theme's card corners (box under 12px, rounded under 16px, seal from 16px). */
  shape?: StampShape
  /** Width of a box stamp in px; a seal is a circle about 60% as wide, so both carry the same weight. Default 200. */
  size?: number
  /** Degrees. Default: a few degrees one way or the other, picked from the word. */
  tilt?: number
  /** Ink, any CSS color, var(--destructive) included. Default: the theme's --primary. Too dark or too pale for the page, it is lightened or darkened until it reads. */
  color?: string
  /** Down (true) or lifted (false). Leave it out and the stamp lands once it is in view, and stays. */
  stamped?: boolean
  /** Seconds to wait before landing, to land several one after another. */
  delay?: number
  /** The element the stamp sits in dips a little as it hits. Default true. */
  give?: boolean
  /** Called the moment the stamp hits (not with reduced motion), to shake a section or play a sound. */
  onLand?: () => void
  /** The same seed gives the same impression. Default: from the word and the caption. */
  seed?: number
  className?: string
  style?: CSSProperties
}

type Rgb = [number, number, number]
type Look = { ink: Rgb; font: string; weight: number; shape: StampShape; heavy: boolean; dark: boolean; key: string }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// ---------------------------------------------------------------------------------------------------------------
// The theme, read from the variables on the stamp's element.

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
const luma = (c: Rgb) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** A color as the page computes it, so var(--destructive) or color-mix() work as well as plain colors. */
function computed(color: string, el: Element) {
  if (!/var\(|color-mix|currentcolor/i.test(color)) return color
  const probeEl = document.createElement("span")
  probeEl.style.display = "none"
  probeEl.style.color = color
  el.appendChild(probeEl)
  const out = getComputedStyle(probeEl).color
  probeEl.remove()
  return out
}

/** Ink that reads on the page: a dark ink on a dark page is lightened, a pale one on a light page darkened. */
function legible(ink: Rgb, page: Rgb): Rgb {
  const toward: Rgb = luma(page) < 0.5 ? [255, 255, 255] : [0, 0, 0]
  let c = ink
  for (let t = 0.1; t <= 0.8 && Math.abs(luma(c) - luma(page)) < 0.3; t += 0.1) c = mix(ink, toward, t)
  return c
}

function px(value: string, el: Element) {
  const n = parseFloat(value)
  if (Number.isNaN(n)) return NaN
  return value.endsWith("rem")
    ? n * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
    : value.endsWith("em")
      ? n * (parseFloat(getComputedStyle(el).fontSize) || 16)
      : n
}

function lookOf(el: Element, color: string | undefined, shape: StampShape | undefined): Look {
  const cs = getComputedStyle(el)
  const v = (name: string) => cs.getPropertyValue(name).trim()
  const page = toRgb(v("--background"), [255, 255, 255])
  const text = toRgb(v("--foreground"), [20, 20, 20])
  const ink = legible(toRgb(computed(color ?? v("--primary"), el), text), page)
  // Card corners: DressCode's own variable, else shadcn/ui's cards (rounded-xl, the radius plus 4px).
  const card = px(v("--dc-radius-card"), el)
  const radius = px(v("--radius"), el)
  const corners = Number.isNaN(card) ? (Number.isNaN(radius) ? 10 : radius) + 4 : card
  const look = {
    ink,
    font: v("--dc-font-heading") || v("--font-heading") || v("--font-sans") || cs.fontFamily,
    weight: Math.max(600, parseFloat(v("--dc-heading-weight")) || 700),
    shape: shape ?? (corners >= 16 ? "seal" : corners >= 12 ? "rounded" : "box"),
    heavy: v("--dc-bw") === "1.5px",
    dark: luma(page) < 0.4,
  }
  return { ...look, key: JSON.stringify(look) }
}

// ---------------------------------------------------------------------------------------------------------------
// Drawing the impression.

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Value noise on a lattice, smooth between the points. */
function noise(w: number, h: number, cell: number, rand: () => number) {
  const gw = Math.ceil(w / cell) + 2
  const gh = Math.ceil(h / cell) + 2
  const g = new Float32Array(gw * gh)
  for (let i = 0; i < g.length; i++) g[i] = rand()
  return (x: number, y: number) => {
    // Kept inside the lattice, so a lookup just past the edge never reads a missing point.
    const fx = clamp(x / cell, 0, gw - 1.001)
    const fy = clamp(y / cell, 0, gh - 1.001)
    const ix = fx | 0
    const iy = fy | 0
    const tx = fx - ix
    const ty = fy - iy
    const sx = tx * tx * (3 - 2 * tx)
    const sy = ty * ty * (3 - 2 * ty)
    const a = g[iy * gw + ix]
    const b = g[iy * gw + ix + 1]
    const c = g[(iy + 1) * gw + ix]
    const d = g[(iy + 1) * gw + ix + 1]
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
  }
}

type Art = { word: string; caption?: string; ring?: [string, string?]; w: number; h: number; seed: number; look: Look }

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

/** The largest size, at most `max`, at which the text fits the width. */
function fit(g: CanvasRenderingContext2D, text: string, face: (s: number) => string, width: number, max: number, track: number) {
  let s = max
  for (; s > 6; s -= 1) {
    g.font = face(s)
    if (g.measureText(text).width + track * s * (text.length - 1) <= width) break
  }
  return s
}

/** Letter-spaced text, centered on cx. */
function spaced(g: CanvasRenderingContext2D, text: string, cx: number, y: number, track: number) {
  const chars = [...text]
  const widths = chars.map((c) => g.measureText(c).width)
  let x = cx - (widths.reduce((a, b) => a + b, 0) + track * (chars.length - 1)) / 2
  g.textAlign = "left"
  chars.forEach((c, i) => {
    g.fillText(c, x, y)
    x += widths[i] + track
  })
}

/** Text round the top of a circle, or upright round the bottom. */
function arcText(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, r: number, top: boolean, track: number) {
  const chars = [...text]
  const widths = chars.map((c) => g.measureText(c).width + track)
  const total = widths.reduce((a, b) => a + b, 0) - track
  let a = (top ? -Math.PI / 2 : Math.PI / 2) + ((top ? -1 : 1) * total) / 2 / r
  g.textAlign = "center"
  chars.forEach((c, i) => {
    const mid = a + ((top ? 1 : -1) * (widths[i] - track)) / 2 / r
    g.save()
    g.translate(cx + Math.cos(mid) * r, cy + Math.sin(mid) * r)
    g.rotate(mid + (top ? Math.PI / 2 : -Math.PI / 2))
    g.fillText(c, 0, 0)
    g.restore()
    a += ((top ? 1 : -1) * widths[i]) / r
  })
}

/** The crisp shape in solid ink, 1 unit = 1 device pixel. */
function drawShape(g: CanvasRenderingContext2D, d: Art, dpr: number) {
  const { look } = d
  const W = d.w * dpr
  const H = d.h * dpr
  g.fillStyle = g.strokeStyle = `rgb(${look.ink.join(" ")})`
  g.textBaseline = "middle"
  const face = (s: number) => `${look.weight} ${s}px ${look.font}`
  const heavy = look.heavy ? 1.35 : 1
  const word = d.word.toUpperCase()

  if (look.shape === "seal") {
    const r = Math.min(W, H) / 2 - 4 * dpr
    const cx = W / 2
    const cy = H / 2
    g.lineWidth = r * 0.075 * heavy
    g.beginPath()
    g.arc(cx, cy, r - g.lineWidth / 2, 0, Math.PI * 2)
    g.stroke()
    g.lineWidth = r * 0.025 * heavy
    g.beginPath()
    g.arc(cx, cy, r * 0.7, 0, Math.PI * 2)
    g.stroke()
    const rs = r * 0.15
    g.font = face(rs)
    const [top, bottom] = d.ring ?? [d.caption ?? "", ""]
    g.textBaseline = "alphabetic"
    if (top) arcText(g, top.toUpperCase(), cx, cy, r * 0.79 - rs * 0.35, true, rs * 0.18)
    if (bottom) arcText(g, bottom.toUpperCase(), cx, cy, r * 0.79 + rs * 0.35, false, rs * 0.18)
    g.textBaseline = "middle"
    // A small star on each side of the ring.
    for (const side of [-1, 1]) {
      const sx = cx + side * r * 0.8
      g.beginPath()
      for (let k = 0; k < 10; k++) {
        const ang = -Math.PI / 2 + (k * Math.PI) / 5
        const rr = k % 2 ? rs * 0.22 : rs * 0.5
        g.lineTo(sx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr)
      }
      g.closePath()
      g.fill()
    }
    // The band across the middle, with the word.
    const bw = r * 1.86
    const bh = r * 0.5
    g.save()
    g.globalCompositeOperation = "destination-out"
    g.fillRect(cx - bw / 2, cy - bh / 2, bw, bh)
    g.restore()
    g.lineWidth = r * 0.035 * heavy
    g.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh)
    const s = fit(g, word, face, bw * 0.84, bh * 0.66, 0.06)
    g.font = face(s)
    spaced(g, word, cx, cy + s * 0.04, s * 0.06)
    return
  }

  const pad = 4 * dpr
  const w = W - pad * 2
  const h = H - pad * 2
  const r = look.shape === "rounded" ? h * 0.2 : 0
  const t = h * 0.07 * heavy
  g.lineWidth = t
  roundRect(g, pad + t / 2, pad + t / 2, w - t, h - t, r)
  g.stroke()
  const gap = t * 1.2
  g.lineWidth = t * 0.38
  roundRect(g, pad + t + gap, pad + t + gap, w - 2 * (t + gap), h - 2 * (t + gap), Math.max(0, r - t - gap))
  g.stroke()
  const inner = w - 2 * (t + gap) - h * 0.24
  if (d.caption) {
    const s = fit(g, word, face, inner, h * 0.44, 0.06)
    g.font = face(s)
    spaced(g, word, W / 2, H / 2 - h * 0.08, s * 0.06)
    const cs = Math.max(7 * dpr, h * 0.1)
    const caption = d.caption.toUpperCase()
    const fitted = fit(g, caption, (z) => `${Math.max(500, look.weight - 200)} ${z}px ${look.font}`, inner * 0.94, cs, 0.16)
    g.font = `${Math.max(500, look.weight - 200)} ${fitted}px ${look.font}`
    spaced(g, caption, W / 2, H / 2 + h * 0.25, fitted * 0.16)
    g.lineWidth = t * 0.3
    for (const side of [-1, 1]) {
      g.beginPath()
      g.moveTo(W / 2 + side * (inner / 2), H / 2 + h * 0.13)
      g.lineTo(W / 2 + side * (inner / 2 - inner * 0.34), H / 2 + h * 0.13)
      g.stroke()
    }
  } else {
    const s = fit(g, word, face, inner, h * 0.5, 0.06)
    g.font = face(s)
    spaced(g, word, W / 2, H / 2 + s * 0.04, s * 0.06)
  }
}

/** Ink the shape: pressure, specks, rough edges and a little bleed. */
function inkOf(src: HTMLCanvasElement, d: Art, dpr: number) {
  const W = src.width
  const H = src.height
  const out = document.createElement("canvas")
  out.width = W
  out.height = H
  const g = out.getContext("2d", { willReadFrequently: true })
  if (!g) return src
  const rand = rng(d.seed)
  // The bleed: the shape again, softened, under the crisp one.
  g.shadowColor = `rgb(${d.look.ink.join(" ")} / 0.55)`
  g.shadowBlur = 2.2 * dpr
  g.drawImage(src, 0, 0)
  g.shadowBlur = 0
  g.shadowColor = "transparent"
  // A stamp that bounced leaves a faint double, a hair off.
  if (rand() < 0.45) {
    g.globalAlpha = 0.2
    g.drawImage(src, (1.6 + rand() * 1.6) * dpr, (0.8 + rand()) * dpr * (rand() < 0.5 ? -1 : 1))
    g.globalAlpha = 1
  }
  const img = g.getImageData(0, 0, W, H)
  const p = img.data
  const coarse = noise(W, H, 34 * dpr, rand)
  const mid = noise(W, H, 9 * dpr, rand)
  const fine = noise(W, H, 2.2 * dpr, rand)
  const grain = noise(W, H, 0.9 * dpr, rand)
  const tone = noise(W, H, 0.9 * dpr, rand)
  // Pressed harder on one side.
  const ang = rand() * Math.PI * 2
  const gx = Math.cos(ang)
  const gy = Math.sin(ang)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4 + 3
      const a = p[i]
      if (!a) continue
      const side = ((x / W - 0.5) * gx + (y / H - 0.5) * gy) * 2
      const pressure = 0.78 + 0.22 * coarse(x, y) - 0.2 * side
      const n = 0.55 * mid(x, y) + 0.3 * fine(x, y) + 0.15 * grain(x, y)
      // Where the rubber barely touched, the ink breaks up.
      const k = clamp((n - (0.27 - 0.32 * (pressure - 0.6))) / 0.16)
      p[i] = Math.round(255 * Math.min(1, (a / 255) * k * (0.62 + 0.38 * pressure) * (0.86 + 0.14 * tone(x, y))))
    }
  }
  g.putImageData(img, 0, 0)
  return out
}

const made = new Map<string, string>()

/** The inked impression as an image URL, made once per look, word, size and seed. */
function impression(d: Art) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const id = JSON.stringify([d.look.key, d.word, d.caption, d.ring, d.w, d.h, d.seed, dpr])
  const hit = made.get(id)
  if (hit) return hit
  const c = document.createElement("canvas")
  c.width = Math.round(d.w * dpr)
  c.height = Math.round(d.h * dpr)
  const g = c.getContext("2d")
  if (!g) return ""
  drawShape(g, d, dpr)
  const url = inkOf(c, d, dpr).toDataURL()
  made.set(id, url)
  return url
}

// ---------------------------------------------------------------------------------------------------------------
// Motion.

const at = (tilt: number, scale: number) => `rotate(${tilt}deg) scale(${scale})`
const REST = 0.94

/** Down from above, a hard hit, a little rebound, settled. */
const thump = (tilt: number): Keyframe[] => [
  { offset: 0, opacity: 0, transform: at(tilt - 4, 1.75), filter: "blur(5px)" },
  { offset: 0.24, opacity: 0.35, transform: at(tilt - 2.6, 1.45), filter: "blur(2px)" },
  { offset: 0.34, opacity: 1, transform: at(tilt, 0.97), filter: "blur(0px)" },
  { offset: 0.44, opacity: 1, transform: at(tilt, 1.025), filter: "blur(0px)" },
  { offset: 0.58, opacity: REST, transform: at(tilt, 0.995), filter: "blur(0px)" },
  { offset: 1, opacity: REST, transform: at(tilt, 1), filter: "blur(0px)" },
]
const THUMP_MS = 620
/** When in the thump the rubber meets the page. */
const HIT_MS = 210
const GIVE: Keyframe[] = [{ transform: "none" }, { transform: "translateY(3px) scale(0.988)", offset: 0.22 }, { transform: "none" }]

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

/** The theme as the stamp sees it, read again when a class, style or data attribute changes on it or above it. */
function useLook(ref: RefObject<HTMLElement | null>, color: string | undefined, shape: StampShape | undefined, changing: (next: Look) => void) {
  const [look, setLook] = useState<Look | null>(null)
  const changingRef = useRef(changing)
  useEffect(() => {
    changingRef.current = changing
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = ""
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = lookOf(el, color, shape)
        if (next.key === last) return
        if (last) changingRef.current(next)
        last = next.key
        setLook(next)
      })
    }
    read()
    const mo = new MutationObserver(read)
    for (let n: Element | null = el; n; n = n.parentElement) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] })
    // Theme switchers that swap a style sheet rather than a class.
    mo.observe(document.head, { childList: true, subtree: true, characterData: true })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", read)
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      mq.removeEventListener("change", read)
    }
  }, [ref, color, shape])
  return look
}

export function Stamp({ children, caption, ring, shape, size = 200, tilt, color, stamped, delay = 0, give = true, onLand, seed, className, style }: StampProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = usePrefersReducedMotion()
  const seedOf = seed ?? hash(`${children}|${caption ?? ""}`)
  // A few degrees either way, never quite straight.
  const angle = tilt ?? (rng(seedOf)() < 0.5 ? -1 : 1) * (2.5 + (seedOf % 1000) / 200)

  // In view: for a stamp with no `stamped`, land once most of it is on screen.
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (stamped !== undefined || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.75, rootMargin: "0px 0px -8% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [stamped])
  const down = stamped ?? seen

  // A new theme: a stamp that is down lifts off now, and lands again in the new ink once that is made, after the
  // stamps that are down before it in the page (so a row of them goes one by one).
  const showing = useRef(false)
  const relanding = useRef<number | null>(null)
  const lift = useRef<Animation | null>(null)
  const look = useLook(ref, color, shape, () => {
    const el = ref.current
    if (!el || !showing.current || reduced) return
    const downs = [...document.querySelectorAll('[data-slot="stamp"][data-state="on"]')]
    relanding.current = 0.2 + Math.min(1.4, Math.max(0, downs.indexOf(el)) * 0.14)
    lift.current?.cancel()
    lift.current = el.animate(
      [
        { opacity: REST, transform: at(angle, 1) },
        { opacity: 0, transform: at(angle + 2, 1.12) },
      ],
      { duration: 200, easing: "ease-in", fill: "forwards" },
    )
  })

  const s = look?.shape ?? shape ?? "box"
  const w = s === "seal" ? Math.round(size * 0.6) : size
  const h = s === "seal" ? w : Math.round(size * 0.4)
  const ringKey = ring?.join("|")

  // Make the impression once the face it is set in has loaded.
  const [art, setArt] = useState<{ url: string; key: string } | null>(null)
  useEffect(() => {
    if (!look) return
    let gone = false
    const draw = () => {
      if (gone) return
      const url = impression({ word: children, caption, ring: ringKey ? (ringKey.split("|") as [string, string]) : undefined, w, h, seed: seedOf, look })
      setArt({ url, key: `${look.key}|${url.length}` })
    }
    const fonts = document.fonts
    if (fonts?.load) fonts.load(`${look.weight} 40px ${look.font}`).then(draw, draw)
    else requestAnimationFrame(draw)
    return () => {
      gone = true
    }
  }, [look, children, caption, ringKey, w, h, seedOf])

  // Land: thump, then the give and onLand at the moment of the hit. A stamp that is down from the start shows
  // without the thump, and so does every stamp with reduced motion.
  const downAtStart = useRef(stamped === true)
  const landedOnce = useRef(false)
  const onLandRef = useRef(onLand)
  useEffect(() => {
    onLandRef.current = onLand
  })
  useEffect(() => {
    const el = ref.current
    if (!el || !art) return
    if (!down) {
      showing.current = false
      return
    }
    const again = relanding.current
    if (showing.current && again === null) return
    showing.current = true
    relanding.current = null
    lift.current?.cancel()
    lift.current = null
    const first = !landedOnce.current
    landedOnce.current = true
    if (reduced || (first && downAtStart.current)) return
    const wait = (again ?? delay) * 1000
    el.animate(thump(angle), { duration: THUMP_MS, delay: wait, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" })
    const hit = window.setTimeout(() => {
      if (give && el.parentElement) el.parentElement.animate(GIVE, { duration: 500, easing: "cubic-bezier(.2,.7,.2,1)" })
      onLandRef.current?.()
    }, wait + HIT_MS)
    return () => window.clearTimeout(hit)
  }, [art, down, reduced, delay, angle, give])

  const on = down && !!art
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="stamp"
      data-state={on ? "on" : "off"}
      data-shape={s}
      className={cn("pointer-events-none absolute top-1/2 left-1/2 z-10 block bg-contain bg-center bg-no-repeat select-none", className)}
      style={{
        width: w,
        height: h,
        // Centered on its top and left by margins, which leaves transform to the thump and lets a scale class
        // (max-sm:scale-75) shrink it in place.
        marginLeft: -w / 2,
        marginTop: -h / 2,
        backgroundImage: art ? `url(${art.url})` : undefined,
        // Ink sinks into a light page; on a dark one it sits on top.
        mixBlendMode: look?.dark ? "normal" : "multiply",
        opacity: on ? REST : 0,
        transform: at(angle, on ? 1 : 1.12),
        transition: reduced ? "none" : "opacity .2s ease, transform .24s ease",
        ...style,
      }}
    />
  )
}

/**
 * How far the page has scrolled through a tall section, 0 to 1: 0 when its top reaches the top of the window, 1
 * when its bottom reaches the bottom. Pin the content inside it (sticky) and set `stamped` from it.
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
