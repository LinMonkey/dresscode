"use client"

// Halo: a light round the edge of a card, a button or a field, in your theme's colors. Two looks:
//
// - ring (the default): the theme's own colors turn in a thin ring on the edge, with a soft bloom of the same colors
//   outside it. The bloom never shows inside the element, so it works on see-through cards and fields too.
// - beam: one light with a tail runs round the edge at a steady speed, keeping its length round the corners.
//
// Everything comes from the theme, read from the variables the element sits under. The colors are --primary and the
// theme's other strong colors (--dc-highlight, --dc-accent, --dc-band, --ring); when the primary is black or grey,
// the highlight leads. The light follows the element's own corners, square or round, and the width follows the
// theme's border weight (--dc-bw). A theme with flat offset shadows (--dc-shadow, like Pop) gets hard color blocks
// and hard segments with the same shadow; a dark page gets a glow; a light that would vanish on its card (yellow on
// cream) gets an outline in the theme's ink. Switch the theme or the mode and it follows.
//
// Put it inside the element it lights, which needs `relative` and no overflow-hidden (shadcn's Card has it: add
// overflow-visible). `active` fades it in and out: for a field while it has focus, an answer while it is being
// written. It pauses while off screen, and with reduced motion it stays still. One file, no packages.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"

import { cn } from "@/lib/utils"

export type HaloVariant = "ring" | "beam"

export type HaloProps = {
  /** ring: the theme's colors turning in a ring with a bloom. beam: one light with a tail running round. */
  variant?: HaloVariant
  /** On or off, with a fade. On by default. */
  active?: boolean
  /** Your own colors (any CSS color, var() too), first to last, instead of the theme's. */
  colors?: string[]
  /** 1 is the theme's pace; 2 is twice as fast. */
  speed?: number
  className?: string
  style?: CSSProperties
}

type Rgb = [number, number, number]

type Look = {
  w: number
  h: number
  r: number
  head: Rgb
  tail: Rgb
  third: Rgb
  /** An outline under the light, when the light alone would vanish on the card. */
  edge: Rgb | null
  /** The theme's border weight in px. */
  bw: number
  /** A theme with flat offset shadows: the light gets the same shadow, and hard edges. */
  hard: { x: number; y: number; color: Rgb } | null
  dark: boolean
  /** 0 for square corners, 1 for round ones: round themes get a longer, slower, softer light. */
  soft: number
  key: string
}

let probe: CanvasRenderingContext2D | null = null

/** Any CSS color (hex, rgb, oklch, color-mix) as 0..255 numbers. */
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

const lin = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/** Chroma and hue in OKLCH, to tell a strong color from a grey and two colors apart. */
function oklch([r, g, b]: Rgb) {
  const R = lin(r)
  const G = lin(g)
  const B = lin(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const k = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { C: Math.hypot(a, k), H: ((Math.atan2(k, a) * 180) / Math.PI + 360) % 360 }
}
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const contrast = (a: Rgb, b: Rgb) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
const hueGap = (a: Rgb, b: Rgb) => {
  const d = Math.abs(oklch(a).H - oklch(b).H) % 360
  return Math.min(d, 360 - d)
}
const rgb = ([r, g, b]: Rgb, a = 1) => (a >= 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${a})`)
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as Rgb

function lookOf(host: HTMLElement, colors: string[] | undefined): Look {
  const cs = getComputedStyle(host)
  const read = (n: string) => cs.getPropertyValue(n).trim()
  const w = host.offsetWidth
  const h = host.offsetHeight
  const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2)
  const own = colors?.length ? colors.map((c) => toRgb(computed(c, host), [0, 0, 0])) : null
  const named = ["--primary", "--dc-highlight", "--dc-accent", "--dc-band", "--ring"]
    .map(read)
    .filter(Boolean)
    .map((v) => toRgb(v, [0, 0, 0]))
  const vivid = named.filter((c) => oklch(c).C >= 0.07)
  const head = own?.[0] ?? vivid[0] ?? toRgb(read("--foreground"), [0, 0, 0])
  const others = own ? own.slice(1) : vivid.filter((c) => hueGap(c, head) > 35)
  const tail = others[0] ?? head
  const third = others[1] ?? others.find((c) => hueGap(c, tail) > 35) ?? tail
  const card = toRgb(read("--card") || read("--background"), [255, 255, 255])
  const shadow = read("--dc-shadow").match(/^(-?[\d.]+)px\s+(-?[\d.]+)px\s+0(?:px)?\s+(.+)$/)
  const look = {
    w,
    h,
    r,
    head,
    tail,
    third,
    edge: contrast(head, card) < 1.7 ? toRgb(read("--foreground"), [0, 0, 0]) : null,
    bw: parseFloat(read("--dc-bw")) || 1,
    hard: shadow ? { x: Number(shadow[1]), y: Number(shadow[2]), color: toRgb(shadow[3], [0, 0, 0]) } : null,
    dark: lum(toRgb(read("--background"), [255, 255, 255])) < 0.18,
    soft: Math.max(0, Math.min(1, (r - 4) / 14)),
  }
  return { ...look, key: JSON.stringify(look) }
}

/** The element's look, read again when it resizes or when a theme or mode changes on it or anywhere above it. */
function useLook(ref: RefObject<HTMLElement | null>, colors: string[] | undefined) {
  const [look, setLook] = useState<Look | null>(null)
  const colorKey = colors?.join("|")
  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return
    let raf = 0
    let last = ""
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = lookOf(host, colorKey ? colorKey.split("|") : undefined)
        if (next.key === last) return
        last = next.key
        setLook(next)
      })
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(host)
    const mo = new MutationObserver(read)
    for (let n: Element | null = host; n; n = n.parentElement) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] })
    // Theme switchers that swap a style sheet rather than a class.
    mo.observe(document.head, { childList: true, subtree: true, characterData: true })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", read)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      mq.removeEventListener("change", read)
    }
  }, [ref, colorKey])
  return look
}

/** Off screen, the light stops moving. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "64px" })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

const CSS = `
@keyframes dc-halo-run { to { stroke-dashoffset: var(--dc-halo-to) } }
@keyframes dc-halo-spin { to { transform: rotate(1turn) } }
[data-slot=halo] { transition: opacity .35s ease }
[data-slot=halo][data-state=off] { opacity: 0 }
[data-slot=halo][data-paused] * { animation-play-state: paused !important }
[data-slot=halo][data-state=off] * { animation: none !important }
@media (prefers-reduced-motion: reduce) { [data-slot=halo] * { animation: none !important } }
`

const RING_MASK = {
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
} as CSSProperties

export function Halo({ variant = "ring", active = true, colors, speed = 1, className, style }: HaloProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const look = useLook(ref, colors)
  const onScreen = useOnScreen(ref)
  const pace = speed > 0 ? speed : 1
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="halo"
      data-variant={variant}
      data-state={active ? "on" : "off"}
      data-paused={onScreen ? undefined : ""}
      className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", className)}
      style={style}
    >
      <style href="dc-halo" precedence="default">
        {CSS}
      </style>
      {look && look.w > 0 ? variant === "beam" ? <Beam look={look} pace={pace} /> : <Ring look={look} pace={pace} /> : null}
    </span>
  )
}

/** The ring: a turning conic gradient of the theme's colors, cut to a thin band on the edge, and a bloom outside. */
function Ring({ look, pace }: { look: Look; pace: number }) {
  const { w, h, r, head, tail, third, edge, bw, hard, dark, soft } = look
  const ring = hard ? 3 : Math.max(1.5, bw * 1.6)
  const dim = rgb(head, 0.12)
  // Two bright stretches and two faint ones, so even a one-color theme shows the turn. Pop gets hard blocks.
  const stops = hard
    ? `${rgb(head)} 0 25%, ${rgb(tail)} 0 50%, ${rgb(third)} 0 75%, ${rgb(edge ?? head)} 0`
    : `${rgb(head)} 0%, ${rgb(mix(head, tail, 0.5))} 16%, ${rgb(tail)} 30%, ${dim} 48%, ${rgb(third)} 66%, ${dim} 84%, ${rgb(head)} 100%`
  const D = Math.hypot(w, h) + 40
  const spin = {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: D,
    height: D,
    marginLeft: -D / 2,
    marginTop: -D / 2,
    background: `conic-gradient(from 0deg, ${stops})`,
    animation: `dc-halo-spin ${(4.2 + 3 * soft) / pace}s linear infinite`,
  } as CSSProperties
  const bloom = 7 + 9 * soft
  // The bloom is the blurred ring, cut by a clip path to what lies outside the element's rounded box, so a
  // see-through card or field never shows the colors inside it. A blur and a clip path only paint outside the
  // element; they don't widen the page, so a full-width card on a phone doesn't make it scroll sideways.
  const E = bloom * 3
  const outside = `path(evenodd, "M${-E} ${-E}H${w + E}V${h + E}H${-E}Z M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z")`
  return (
    <>
      {hard ? (
        <span
          style={{
            position: "absolute",
            inset: -ring / 2,
            borderRadius: r + ring / 2,
            border: `${ring}px solid ${rgb(hard.color)}`,
            transform: `translate(${hard.x}px, ${hard.y}px)`,
          }}
        />
      ) : (
        <span style={{ position: "absolute", inset: 0, filter: `blur(${bloom}px)`, clipPath: outside, opacity: dark ? 0.95 : 0.6 }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden" }}>
            <span style={spin} />
          </span>
        </span>
      )}
      <span style={{ position: "absolute", inset: -ring / 2, borderRadius: r + ring / 2, padding: ring, overflow: "hidden", ...RING_MASK }}>
        <span style={spin} />
      </span>
    </>
  )
}

/** Length of a rounded rectangle's outline. */
const perimeter = (w: number, h: number, r: number) => 2 * (w + h) - 8 * r + 2 * Math.PI * r

type Stroke = { len: number; back: number; color: string; width: number; dx?: number; dy?: number }

/** The beam: dashes on a rounded rectangle traced along the element's edge, all moving at the same pace. */
function Beam({ look, pace }: { look: Look; pace: number }) {
  const { w, h, r, head, tail, third, edge, bw, hard, dark, soft } = look
  const P = perimeter(w, h, r)
  // It starts near the top right corner (and parks there with reduced motion), nudged by its color so several
  // in different themes don't run in step.
  const start = Math.max(0, w - r - 6) + ((head[0] * 7 + head[1] * 3 + head[2]) % 97) * (P / 400)
  const sw = Math.max(2.5, bw * 2.4)
  const len = Math.max(48, Math.min(340, P * (0.13 + 0.15 * soft)))
  const duration = Math.max(1.8, P / (330 - 120 * soft)) / pace
  const cap = r <= 6 || hard ? "butt" : "round"
  const strokes: Stroke[] = []
  let glow = ""
  if (hard) {
    // Three hard segments in the theme's colors, with the theme's flat shadow under them.
    const seg = len * 0.24
    const gap = len * 0.1
    for (const pass of ["shadow", "light"] as const)
      [head, tail, third].forEach((c, k) =>
        strokes.push({
          len: seg,
          back: k * (seg + gap),
          color: rgb(pass === "shadow" ? hard.color : c),
          width: sw + 1,
          ...(pass === "shadow" ? { dx: hard.x * 0.8, dy: hard.y * 0.8 } : {}),
        }),
      )
  } else {
    // A faint track all the way round, then ten strokes of falling length that share a head, so the tail fades
    // from the second color into the first.
    strokes.push({ len: P, back: 0, color: rgb(head, dark ? 0.24 : 0.16), width: Math.max(1, bw) })
    if (edge) strokes.push({ len: len * 0.6, back: 0, color: rgb(edge), width: sw + 2 })
    for (let i = 0; i < 10; i++) {
      const t = i / 9
      strokes.push({ len: len * (1 - i / 10), back: 0, color: rgb(mix(tail, head, t), 0.1 + 0.9 * t ** 1.6), width: sw })
    }
    glow = dark ? `drop-shadow(0 0 2px ${rgb(head)}) drop-shadow(0 0 10px ${rgb(head, 0.85)})` : `drop-shadow(0 0 4px ${rgb(head, 0.55)})`
  }
  return (
    // The size is set inline as well: shadcn's Button sizes every svg inside it to 16px unless told otherwise.
    <svg className="absolute inset-0 overflow-visible" width={w} height={h} style={{ width: w, height: h }} viewBox={`0 0 ${w} ${h}`} fill="none">
      <g style={glow ? { filter: glow } : undefined}>
        {strokes.map((s, i) => {
          // A dash pattern starts where the path starts; an offset of (len - pos) puts the dash's far end at pos.
          const from = s.len - (start - s.back)
          return (
            <rect
              key={i}
              width={w}
              height={h}
              rx={r}
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap={cap}
              strokeDasharray={`${s.len} ${Math.max(0, P - s.len)}`}
              style={
                {
                  strokeDashoffset: `${from}px`,
                  "--dc-halo-to": `${from - P}px`,
                  animation: `dc-halo-run ${duration}s linear infinite`,
                  transform: s.dx || s.dy ? `translate(${s.dx}px, ${s.dy}px)` : undefined,
                } as CSSProperties
              }
            />
          )
        })}
      </g>
    </svg>
  )
}
