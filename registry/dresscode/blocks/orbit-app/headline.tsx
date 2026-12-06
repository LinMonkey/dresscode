"use client"

// What every Orbit screen opens with: a field in the theme's color holding one figure as big as it gets, one
// sentence that says what to do about it, and a strip you can point at (bars over time, or the parts of a whole).
// Point at a bar or a part and the figure rolls to it. The look is in styles.ts.
import { ArrowLeft, TriangleAlert } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Size = "full" | "half"

export function Headline({
  title,
  size = "half",
  back,
  label,
  aside,
  figure,
  unit,
  live = false,
  children,
  more,
  actions,
  strip,
  className,
}: {
  /** The screen's name, for screen readers and the outline: the figure is the thing you see. Leave it out where the page has its own heading (sign in). */
  title?: string
  /** "full" fills the first screen (the overview); "half" leaves the lower half to the work. */
  size?: Size
  back?: { label: string; href: string }
  /** What the figure counts: "Paid to you in November, so far". */
  label: ReactNode
  /** A short second fact on the same line: "Up 12.4% on October". */
  aside?: ReactNode
  /** The figure as text: "$48,210". Its digits roll; a "•" is a digit not shown yet. */
  figure: string
  /** A word after the figure, in small type: "days". */
  unit?: string
  /** A dot before the label that beats slowly: the figure is still changing today. */
  live?: boolean
  /** The sentence. Wrap what matters in <b>; an <InlineAction> is a link that acts. */
  children?: ReactNode
  /** Anything that is not a sentence and belongs under it: a short list. */
  more?: ReactNode
  actions?: ReactNode
  strip?: ReactNode
  className?: string
}) {
  const root = useRef<HTMLElement>(null)
  const fig = useRef<HTMLParagraphElement>(null)
  const ready = useReady()
  const onScreen = useOnScreen(root)
  useFit(fig, `${figure.length}|${unit ?? ""}|${size}`)

  return (
    <section ref={root} className={cn("oa-field oa-band dc-band", className)} data-size={size} data-ready={ready} data-idle={!onScreen}>
      <div className="oa-main">
        {title ? <h1 className="sr-only">{title}</h1> : null}
        {back ? (
          <p className="oa-back">
            <Link href={back.href}>
              <ArrowLeft aria-hidden="true" /> {back.label}
            </Link>
          </p>
        ) : null}
        <p className="oa-label">
          <span>
            {live ? <i className="oa-pulse" aria-hidden="true" /> : null}
            {label}
          </span>
          {aside ? <span className="oa-aside">{aside}</span> : null}
        </p>
        <div className="oa-row">
          <p ref={fig} className="oa-figure dc-h" aria-live="polite">
            <span className="oa-figure-in">
              <Roll text={figure} />
              {unit ? <span className="oa-unit">{unit}</span> : null}
            </span>
          </p>
          {children || more || actions ? (
            <div className="oa-tell">
              {children ? <p className="oa-say">{children}</p> : null}
              {more}
              {actions ? <div className="oa-acts">{actions}</div> : null}
            </div>
          ) : null}
        </div>
      </div>
      {strip}
    </section>
  )
}

/** A link inside the sentence that does something ("Remind both"). */
export function InlineAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button variant="link" className="oa-inline dc-flat" onClick={onClick}>
      {children}
    </Button>
  )
}

/**
 * A figure whose digits roll like a counter: each digit is a column of 0 to 9 that slides to the one it shows.
 * Only the columns move (a transform), so nothing else on the page is laid out again. Digits are counted from
 * the right, so "$9,860" growing to "$12,400" keeps its ones and tens in place.
 */
export function Roll({ text }: { text: string }) {
  const chars = [...text]
  return (
    <span className="oa-roll" aria-label={text.replaceAll("•", "")} role="img">
      {chars.map((c, i) => {
        const k = chars.length - i
        return /[\d•]/.test(c) ? (
          <span key={k} className="oa-roll-cell" aria-hidden="true" style={{ "--d": c === "•" ? -1 : Number(c), "--k": k } as CSSProperties}>
            <span className="oa-roll-col" data-wait={c === "•" ? "" : undefined}>
              <span>•</span>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`${k}${c}`} aria-hidden="true" className="oa-roll-mark" data-thin={c === "," || c === "." ? "" : undefined}>
            {c}
          </span>
        )
      })}
    </span>
  )
}

/** Which bar or part the figure follows: the one pointed at, else the one kept (clicked), else none. */
export function usePick(initial: number | null = null) {
  const [kept, setKept] = useState<number | null>(initial)
  const [peek, setPeek] = useState<number | null>(null)
  return { at: peek ?? kept, kept, peek, setKept, setPeek }
}

type Pick = { at: number | null; kept: number | null; setPeek: (i: number | null) => void; setKept: (i: number | null) => void }

export type Bar = {
  key: string
  value: number
  /** Read out for the bar: "April 2026, $26,020". */
  label: string
  /** Under the bar on a wide screen ("Apr"), and on a phone ("A"). Leave both out for a bar with no name. */
  name?: string
  short?: string
  /** Outside what the figure counts (a month before the period): the bar fades, and can still be pointed at. */
  mute?: boolean
}

/**
 * Bars, over time or in a ranking. Point at one and the figure follows it; click (or Enter) keeps it, or does
 * what `onOpen` says. `slots` keeps a few bars from growing as wide as the screen: the row is cut for at least
 * that many.
 */
export function Bars({
  items,
  pick,
  label,
  dense = false,
  axis = false,
  slots = 0,
  onOpen,
}: {
  items: Bar[]
  pick: Pick
  label: string
  dense?: boolean
  /** On a phone the names go on a line under the bars: for many thin bars with a few named ones (a month of days). */
  axis?: boolean
  slots?: number
  onOpen?: (i: number) => void
}) {
  const top = Math.max(1, ...items.map((b) => b.value))
  return (
    <div
      className="oa-bars"
      role="group"
      aria-label={label}
      data-dense={dense}
      data-axis={axis || undefined}
      style={{ "--n": Math.max(items.length, slots) } as CSSProperties}
      onPointerLeave={() => pick.setPeek(null)}
    >
      {items.map((b, i) => (
        <Button
          key={b.key}
          variant="ghost"
          className="oa-bar dc-flat"
          aria-pressed={onOpen ? undefined : i === pick.kept}
          aria-label={b.label}
          data-on={i === pick.at}
          data-mute={b.mute || undefined}
          style={{ "--h": b.value / top, "--i": i } as CSSProperties}
          onPointerEnter={() => pick.setPeek(i)}
          onFocus={() => pick.setPeek(i)}
          onBlur={() => pick.setPeek(null)}
          onClick={() => (onOpen ? onOpen(i) : pick.setKept(i))}
        >
          <span className="oa-col" aria-hidden="true" />
          {b.name ? (
            <span className="oa-bar-name" aria-hidden="true">
              <span>{b.name}</span>
              <span>{b.short ?? b.name}</span>
            </span>
          ) : null}
        </Button>
      ))}
    </div>
  )
}

export type Part = {
  key: string
  value: number
  /** Read out for the part: "Fernwood Studio, $4,200, due Nov 28". */
  label: string
  name: string
  /** The amount as text, shown when the part is wide enough. */
  sum?: string
  /** Plain is money that is in; "open" is on its way, "draft" is not sent or not set up, "late" is late. */
  tone?: "open" | "draft" | "late"
}

/** The parts of a whole, each as wide as its share. Point at one and the figure follows it; click does `onOpen`. */
export function Parts({ items, pick, label, onOpen }: { items: Part[]; pick: Pick; label: string; onOpen?: (i: number) => void }) {
  return (
    <div className="oa-parts" role="group" aria-label={label} onPointerLeave={() => pick.setPeek(null)}>
      {items.map((p, i) => (
        <Button
          key={p.key}
          variant="ghost"
          className="oa-part dc-flat"
          aria-pressed={onOpen ? undefined : i === pick.kept}
          aria-label={p.label}
          data-on={i === pick.at}
          data-tone={p.tone}
          style={{ "--v": Math.max(p.value, 0.0001), "--i": i } as CSSProperties}
          onPointerEnter={() => pick.setPeek(i)}
          onFocus={() => pick.setPeek(i)}
          onBlur={() => pick.setPeek(null)}
          onClick={() => (onOpen ? onOpen(i) : pick.setKept(pick.kept === i ? null : i))}
        >
          {p.tone === "late" ? <TriangleAlert aria-hidden="true" /> : null}
          <span className="oa-part-name" aria-hidden="true">
            {p.name}
          </span>
          {p.sum ? (
            <span className="oa-part-sum" aria-hidden="true">
              {p.sum}
            </span>
          ) : null}
        </Button>
      ))}
    </div>
  )
}

/** Bars that only show a shape, for a screen with nothing to point at yet (sign in): flat until `shown`. */
export function StillBars({ values, shown = true }: { values: number[]; shown?: boolean }) {
  const top = Math.max(1, ...values)
  return (
    <div className="oa-bars" data-still="" data-flat={!shown} aria-hidden="true" style={{ "--n": values.length } as CSSProperties}>
      {values.map((v, i) => (
        <span key={i} className="oa-bar" style={{ "--h": v / top, "--i": i } as CSSProperties}>
          <span className="oa-col" />
        </span>
      ))}
    </div>
  )
}

/**
 * Flips to true just after mount: the opening moves start from their first position. A timer, not an animation
 * frame: a page that opens in a background tab gets no frames, and would stay closed.
 */
export function useReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60)
    return () => clearTimeout(t)
  }, [])
  return ready
}

/** True while the element is on screen, so what moves on its own can rest when it is not. */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

/**
 * Sizes the figure for whatever font the theme uses. On the overview it spans the field, up to what the first
 * screen has room for; on a working screen it takes its share of the width, up to a fixed height. The share and
 * the height come from CSS (--oa-share, --oa-cap), so a phone can set its own.
 */
function useFit(ref: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const el = ref.current
    const main = el?.closest<HTMLElement>(".oa-main")
    const field = main?.parentElement
    if (!el || !main || !field) return
    let frame = 0
    const fit = () => {
      const inner = el.firstElementChild as HTMLElement | null
      const ctx = document.createElement("canvas").getContext("2d")
      if (!inner || !ctx) return
      // What the theme's font does with an amount, read at 100px: how wide the widest figure is, how far the
      // dollar sign reaches over the line the figures stand on, how far the comma hangs under it, and how much
      // empty room a line as tall as the type leaves over and under them.
      const f = getComputedStyle(el)
      ctx.font = `${f.fontStyle} ${f.fontWeight} 100px ${f.fontFamily}`
      const digits = "0123456789".split("")
      const over = (c: string) => ctx.measureText(c).actualBoundingBoxAscent
      const under = (c: string) => ctx.measureText(c).actualBoundingBoxDescent
      const m = ctx.measureText("0")
      const line = (100 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent
      const top = Math.max(over("$"), ...digits.map(over)) / 100
      const hang = Math.max(under("$"), under(","), 0) / 100
      el.style.setProperty("--cell", (Math.max(...digits.map((d) => ctx.measureText(d).width)) / 100).toFixed(3))
      el.style.setProperty("--trim-top", (line / 100 - top).toFixed(3))
      el.style.setProperty("--trim-bottom", ((100 - line) / 100).toFixed(3))
      main.style.setProperty("--hang", hang.toFixed(3))
      // Some fonts leave a lot of room on both sides of a comma. Between figures this big it reads as a hole,
      // so the comma keeps a twentieth of the type's size on each side and gives the rest back.
      const comma = ctx.measureText(",")
      el.style.setProperty("--comma-lead", Math.max(0, -comma.actualBoundingBoxLeft / 100 - 0.05).toFixed(3))
      el.style.setProperty("--comma-trail", Math.max(0, (comma.width - comma.actualBoundingBoxRight) / 100 - 0.05).toFixed(3))

      el.style.fontSize = "100px"
      const wide = inner.getBoundingClientRect().width || 1
      const cs = getComputedStyle(main)
      const fs = getComputedStyle(field)
      const room = (main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * (parseFloat(fs.getPropertyValue("--oa-share")) || 1)
      let size = (100 * room) / wide
      if (field.dataset.size === "full") {
        if (window.innerWidth > 900) {
          // The figure also has to leave room for the line over it, the sentence and the strip: a narrow font
          // stops growing before it would push them off the first screen.
          const tall = (n: Element | null | undefined) => (n as HTMLElement | null | undefined)?.offsetHeight ?? 0
          const whole = parseFloat(fs.minHeight) || 600
          const others = [...main.children].filter((n) => !n.contains(el)).reduce((s, n) => s + tall(n), 0)
          const taken = tall(main.nextElementSibling) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + others + tall(el.nextElementSibling)
          // 28px are the two gaps the figure keeps (to the line over it, to the sentence), 14px is air.
          size = Math.min(size, (whole - taken - 28 - 14) / (top + hang))
        }
      } else {
        size = Math.min(size, parseFloat(fs.getPropertyValue("--oa-cap")) || 190)
      }
      el.style.fontSize = `${size}px`
      main.style.setProperty("--fig", `${size}px`)
    }
    const later = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    fit()
    // The theme's font may still be on its way: measure again once it has arrived.
    document.fonts.ready.then(later)
    const t1 = setTimeout(later, 300)
    const t2 = setTimeout(later, 1200)
    window.addEventListener("resize", later)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", later)
    }
  }, [ref, key])
}
