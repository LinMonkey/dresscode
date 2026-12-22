"use client"

// Morph Nav: a sticky navbar that changes shape as the page scrolls, in your theme's shape. Two ways to change:
//
// - capsule (the default): the full-width bar narrows into a floating capsule that holds the same things.
// - tuck: the links and buttons fold away and the bar shrinks to a small block with the logo and a menu button,
//   which opens the links again.
//
// What it turns into comes from the theme: the corners from the card radius (--dc-radius-card, else --radius), so a
// square theme ends as a block and a round one as a pill; the edge from --dc-bw and --dc-card-border; the shadow from
// --dc-shadow, with a soft lift on light pages (dropped for a theme with flat offset shadows, like Pop, which keeps
// its own) and a glow in the --ring color on dark pages; and more padding the rounder the theme is.
//
// The change itself is CSS: a scroll-driven animation (animation-timeline: scroll()) over the first `range` pixels
// of scroll, on the page or on whatever box scrolls the bar. Where scroll timelines are missing, a scroll listener
// marks the bar data-stuck halfway and the same end state comes in with a transition; with reduced motion it jumps.
//
//   <MorphNav>
//     <MorphNavBrand>logo</MorphNavBrand>
//     <MorphNavLinks>links</MorphNavLinks>
//     <MorphNavActions>
//       buttons
//       <MorphNavMenu>what the menu shows on phones (and in the tuck once it is small)</MorphNavMenu>
//     </MorphNavActions>
//   </MorphNav>
//
// Links show from 768px up and the menu button below that. One file; it uses shadcn's Button and lucide icons.
import { Menu, X } from "lucide-react"
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"

export type MorphNavVariant = "capsule" | "tuck"

export type MorphNavProps = Omit<ComponentProps<"header">, "children"> & {
  /** capsule: the bar narrows into a floating capsule. tuck: it folds down to the logo and a menu button. */
  variant?: MorphNavVariant
  /** How many pixels of scroll the change takes. 140 by default. */
  range?: number
  children: ReactNode
}

type Ctx = {
  variant: MorphNavVariant
  open: boolean
  setOpen: (open: boolean) => void
  panelId: string
  root: RefObject<HTMLElement | null>
  /** Where the menu's panel renders: after the bar, so the bar's blur doesn't box it in. */
  layer: HTMLDivElement | null
}

const MorphNavContext = createContext<Ctx | null>(null)

function useMorphNav() {
  const ctx = useContext(MorphNavContext)
  if (!ctx) throw new Error("MorphNav parts must be inside <MorphNav>")
  return ctx
}

/* ------------------------------------------------------------------------------------------------------------- */
/* The styles. The end state of each variant is written once and used three ways: as the scroll-driven keyframes, */
/* as the data-stuck state where scroll timelines are missing, and as the jump under reduced motion.              */

const ROOT = "[data-slot=morph-nav]"
const BAR = "[data-slot=morph-nav-bar]"
const LINKS = "[data-slot=morph-nav-links]"
const ACTIONS = "[data-slot=morph-nav-actions]"
const FOLD = "[data-slot=morph-nav-fold]"
const MENU = "[data-slot=morph-nav-menu]"
const PANEL = "[data-slot=morph-nav-panel]"
const WIDE = "(min-width: 768px)"

const FLOAT =
  "min-width:0;max-width:calc(100% - 2 * var(--mn-gap));height:var(--mn-h1);margin-top:var(--mn-gap);padding-inline:var(--mn-pad);border-color:var(--mn-edge);border-radius:var(--mn-r);background-color:var(--mn-fill);box-shadow:var(--mn-shadow);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)"
const GONE = "max-width:0;opacity:0;visibility:hidden"
const SHOWN = "max-width:3rem;opacity:1;visibility:visible"

const END: Record<MorphNavVariant, [string, string][]> = {
  capsule: [[BAR, FLOAT]],
  tuck: [
    [BAR, `${FLOAT};column-gap:4px`],
    [LINKS, GONE],
    [FOLD, GONE],
    [ACTIONS, "column-gap:0"],
  ],
}
const KEYFRAMES: Record<MorphNavVariant, [string, string][]> = {
  capsule: [[BAR, "dc-mn-float"]],
  tuck: [
    [BAR, "dc-mn-tuck"],
    [LINKS, "dc-mn-gone"],
    [FOLD, "dc-mn-gone"],
    [ACTIONS, "dc-mn-actions"],
  ],
}
const VARIANTS = ["capsule", "tuck"] as const
const PARTS = `${BAR},${LINKS},${FOLD},${ACTIONS},${MENU}`

function stuck(prefix: string) {
  let css = ""
  for (const v of VARIANTS) for (const [sel, body] of END[v]) css += `${prefix} ${ROOT}[data-variant=${v}][data-stuck] ${sel}{${body}}`
  return `${css}@media ${WIDE}{${prefix} ${ROOT}[data-variant=tuck][data-stuck] ${MENU}{${SHOWN}}}`
}

const run = (name: string) => `animation:${name} linear both;animation-timeline:scroll(nearest block);animation-range:0 var(--morph-nav-range, 140px)`
const TRANSITION =
  "transition-property:min-width,max-width,height,margin,padding,border-color,border-radius,background-color,box-shadow,backdrop-filter,opacity,visibility,column-gap;transition-duration:.45s;transition-timing-function:cubic-bezier(.2,.8,.2,1)"
const parts = (prefix: string) =>
  PARTS.split(",")
    .map((p) => `${prefix} ${ROOT} ${p}`)
    .join(",")

const CSS = `
${ROOT}{
  --mn-r:max(0px, calc((var(--dc-radius-card, calc(var(--radius, 0.625rem) + 4px)) - 8px) * 3 + 6px));
  --mn-k:clamp(0px, calc((1.5px - var(--dc-bw, 1px)) * 2), 1px);
  --mn-edge:var(--dc-card-border, var(--border));
  --mn-bw:var(--dc-bw, 1px);
  --mn-gap:calc(7px + var(--mn-r) / 8);
  --mn-pad:calc(6px + var(--mn-r) / 3);
  --mn-fill:color-mix(in oklab, var(--card) 86%, transparent);
  --mn-lift:0 calc(var(--mn-k) * 18) calc(var(--mn-k) * 40) calc(var(--mn-k) * -18) rgb(16 24 40 / 0.34);
  --mn-glow:0 0 #0000;
  --mn-shadow:var(--dc-shadow, 0 1px 2px rgb(16 24 40 / 0.06)), var(--mn-lift), var(--mn-glow);
  --mn-h0:var(--morph-nav-height, 64px);
  --mn-h1:var(--morph-nav-height-stuck, 52px);
  --mn-pad0:max(20px, calc((100% - var(--morph-nav-max-width, 72rem)) / 2));
  position:sticky;top:0;z-index:40;display:flow-root;height:var(--mn-h0);
}
${ROOT}[data-tone=dark]{--mn-lift:0 0 #0000;--mn-glow:0 10px 40px -12px color-mix(in oklab, var(--ring) 60%, transparent)}
${BAR}{
  display:flex;align-items:center;justify-content:space-between;column-gap:24px;
  width:fit-content;min-width:100%;max-width:100%;height:var(--mn-h0);margin:0 auto;padding-inline:var(--mn-pad0);
  border:var(--mn-bw) solid transparent;border-bottom-color:var(--border);border-radius:0;background-color:var(--background);box-shadow:none;
}
[data-slot=morph-nav-brand]{display:flex;align-items:center;flex-shrink:0}
${LINKS}{display:none;align-items:center;gap:2px;white-space:nowrap}
${LINKS}>*,${FOLD}>*{flex-shrink:0}
${ACTIONS}{display:flex;align-items:center;column-gap:8px;flex-shrink:0}
${FOLD}{display:flex;align-items:center;gap:8px;white-space:nowrap}
${ROOT}[data-variant=tuck] :is(${LINKS},${FOLD}){max-width:var(--mn-w, 40rem);overflow:hidden;padding:4px;margin:-4px}
${MENU}{display:flex}
@media ${WIDE}{
  ${LINKS}{display:flex}
  ${ROOT}[data-variant=capsule] ${MENU}{display:none}
  ${ROOT}[data-variant=tuck] ${MENU}{max-width:0;opacity:0;visibility:hidden;overflow:hidden;padding:4px;margin:-4px}
}

@keyframes dc-mn-float{to{${FLOAT}}}
@keyframes dc-mn-tuck{to{${FLOAT};column-gap:4px}}
@keyframes dc-mn-gone{55%{opacity:0}to{max-width:0;opacity:0}}
@keyframes dc-mn-actions{to{column-gap:0}}
@keyframes dc-mn-show{0%{max-width:0;opacity:0}45%{max-width:0;opacity:0}to{max-width:3rem;opacity:1}}

/* What folds away also leaves the tab order, at the halfway point (data-stuck), not along the scroll: a visibility
   that changes on every frame keeps restarting the transitions of the buttons inside (shadcn's Button has
   transition-all), and Safari then treats them as hidden and lets clicks fall through. */
${ROOT}[data-variant=tuck][data-stuck] :is(${LINKS},${FOLD}){visibility:hidden}
@media ${WIDE}{${ROOT}[data-variant=tuck][data-stuck] ${MENU}{visibility:visible}}

@supports (animation-timeline: scroll()){
  ${VARIANTS.map((v) => KEYFRAMES[v].map(([sel, name]) => `${ROOT}[data-variant=${v}] ${sel}{${run(name)}}`).join("")).join("")}
  @media ${WIDE}{${ROOT}[data-variant=tuck] ${MENU}{${run("dc-mn-show")}}}
}
@supports not (animation-timeline: scroll()){
  ${parts("")}{${TRANSITION}}
  ${stuck("")}
}
@media (prefers-reduced-motion: reduce){
  ${parts("")}{animation:none!important;transition:none!important}
  ${stuck("")}
}

${PANEL}{
  position:absolute;top:calc(100% + 6px);left:12px;right:12px;z-index:1;max-width:28rem;margin-inline:auto;padding:8px;
  border:var(--mn-bw) solid var(--mn-edge);border-radius:min(var(--mn-r), 18px);
  background:var(--popover, var(--card));color:var(--popover-foreground, var(--foreground));
  box-shadow:var(--dc-shadow, 0 1px 2px rgb(16 24 40 / 0.06)), 0 calc(var(--mn-k) * 18) calc(var(--mn-k) * 40) calc(var(--mn-k) * -14) rgb(16 24 40 / 0.3), var(--mn-glow);
  opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transform-origin:top center;
  transition:opacity .18s ease, transform .22s cubic-bezier(.2,.8,.2,1), visibility 0s linear .22s;
}
@media ${WIDE}{${ROOT}[data-variant=tuck] ${PANEL}{right:auto;left:50%;width:320px;margin:0;translate:-50% 0}}
${PANEL}[data-open]{opacity:1;visibility:visible;transform:none;transition:opacity .18s ease, transform .22s cubic-bezier(.2,.8,.2,1), visibility 0s}
@media (prefers-reduced-motion: reduce){${PANEL}{transition:none!important}}
`

/* ------------------------------------------------------------------------------------------------------------- */

type Rgb = [number, number, number]
let probe: CanvasRenderingContext2D | null = null

/** Any CSS color (hex, rgb, oklch) as 0..255 numbers. */
function toRgb(color: string): Rgb | null {
  if (!color) return null
  if (!probe) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    probe = c.getContext("2d", { willReadFrequently: true })
  }
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  return d[3] ? [d[0], d[1], d[2]] : null
}

const lin = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
const luminance = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

/** The box that scrolls the bar, as CSS's scroll(nearest) finds it: the nearest ancestor that clips or scrolls its
 * content (overflow auto, scroll or hidden), or the page. */
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY
    if (o === "auto" || o === "scroll" || o === "hidden") return n
  }
  return null
}

export function MorphNav({ variant = "capsule", range = 140, className, style, children, ...props }: MorphNavProps) {
  const root = useRef<HTMLElement>(null)
  const [open, setOpenState] = useState(false)
  const setOpen = useCallback((next: boolean) => setOpenState(next), [])
  const panelId = useId()
  const [layer, setLayer] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const sc = scrollerOf(el)
    const target: HTMLElement | Window = sc ?? window

    // Stuck once past half the range: drives the fallback and the reduced-motion jump. Back at the top of a wide
    // tuck the menu button goes away, so an open menu shuts with it.
    let was: boolean | null = null
    const wide = window.matchMedia("(min-width: 768px)")
    const onScroll = () => {
      const now = (sc ? sc.scrollTop : window.scrollY) > range / 2
      if (now === was) return
      if (was && variant === "tuck" && wide.matches) setOpenState(false)
      was = now
      el.toggleAttribute("data-stuck", now)
    }

    // What JS adds to the CSS: how wide the parts that fold are, so they fold at an even pace, and whether the page
    // is dark, for the glow.
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        for (const part of el.querySelectorAll<HTMLElement>(`${LINKS},${FOLD}`)) part.style.setProperty("--mn-w", `${part.scrollWidth + 2}px`)
        const bg = toRgb(getComputedStyle(el).getPropertyValue("--background").trim())
        el.dataset.tone = bg && luminance(bg) < 0.18 ? "dark" : "light"
      })
    }

    onScroll()
    measure()
    target.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", measure)
    document.fonts?.ready.then(measure)
    const mo = new MutationObserver(measure)
    for (let n: Element | null = el; n; n = n.parentElement) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] })
    mo.observe(document.head, { childList: true })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", measure)
    return () => {
      cancelAnimationFrame(raf)
      target.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", measure)
      mo.disconnect()
      mq.removeEventListener("change", measure)
    }
  }, [range, variant])

  const ctx = useMemo(() => ({ variant, open, setOpen, panelId, root, layer }), [variant, open, setOpen, panelId, layer])

  return (
    <MorphNavContext.Provider value={ctx}>
      <style href="dc-morph-nav" precedence="default">
        {CSS}
      </style>
      <header ref={root} data-slot="morph-nav" data-variant={variant} className={className} style={{ "--morph-nav-range": `${range}px`, ...style } as CSSProperties} {...props}>
        <div data-slot="morph-nav-bar">{children}</div>
        <div data-slot="morph-nav-layer" ref={setLayer} />
      </header>
    </MorphNavContext.Provider>
  )
}

/** The logo, on the left. */
export function MorphNavBrand({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="morph-nav-brand" className={className} {...props} />
}

/** The links, in the middle from 768px up. In the tuck they fold away as the bar shrinks. */
export function MorphNavLinks({ className, "aria-label": label = "Main", ...props }: ComponentProps<"nav">) {
  return <nav data-slot="morph-nav-links" aria-label={label} className={className} {...props} />
}

/** The buttons on the right, and the MorphNavMenu after them. In the tuck the buttons fold away, the menu stays. */
export function MorphNavActions({ className, children, ...props }: ComponentProps<"div">) {
  const items = Children.toArray(children)
  const isMenu = (c: ReactNode) => isValidElement(c) && c.type === MorphNavMenu
  const rest = items.filter((c) => !isMenu(c))
  return (
    <div data-slot="morph-nav-actions" className={className} {...props}>
      {rest.length ? <div data-slot="morph-nav-fold">{rest}</div> : null}
      {items.filter(isMenu)}
    </div>
  )
}

/** The menu button and the panel it opens: on phones, and in the tuck once the bar is small. Links in it close it. */
export function MorphNavMenu({ label = "Menu", className, children }: { label?: string; className?: string; children: ReactNode }) {
  const { open, setOpen, panelId, root, layer } = useMorphNav()
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      trigger.current?.focus()
    }
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", down)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", down)
    }
  }, [open, setOpen, root])

  return (
    <div data-slot="morph-nav-menu">
      <Button
        ref={trigger}
        variant="ghost"
        size="icon-lg"
        aria-label={open ? `Close ${label.toLowerCase()}` : `Open ${label.toLowerCase()}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>
      {layer
        ? createPortal(
            <div
              id={panelId}
              data-slot="morph-nav-panel"
              data-open={open ? "" : undefined}
              aria-label={label}
              role="region"
              className={className}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setOpen(false)
              }}
            >
              {children}
            </div>,
            layer,
          )
        : null}
    </div>
  )
}

export { useMorphNav }
