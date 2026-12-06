"use client"

// The hero's moving parts: one real invoice (INV-1040, Ruiz Studio to Northlight) as the client saw it, the four
// things that happened to it, a headline set as big as its box, and figures that roll like a counter. The sample
// studio and its numbers are the dashboard's (orbit-app), so the landing page and the app agree. The CSS is
// PAID_CSS (paid-css.ts); what moves only moves for visitors who have not asked for less motion.
import { Check, Landmark, Send } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { money } from "./product-preview"

/** The studio that sends the invoice. */
export const STUDIO = { name: "Ruiz Studio", address: "214 Alder Street, Portland, OR", initials: "RS" }

/** INV-1040, as the dashboard has it: Northlight, issued Nov 4, due Nov 18, paid Nov 17 (a day early). */
export const INVOICE = {
  id: "INV-1040",
  client: "Northlight",
  contact: "Iris Novak",
  issued: "Nov 4, 2026",
  due: "Nov 18, 2026",
  paid: "Nov 17",
  lines: [
    { what: "Brand and web design", qty: 1, rate: 4620 },
    { what: "Production hours", qty: 4, rate: 707.5 },
  ],
  total: 7450,
}

/** What happened to it, in order. The last step brings the stamp down. */
export const LIFE = [
  { key: "sent", what: "Sent to Iris Novak", when: "Nov 4" },
  { key: "opened", what: "Opened", when: "Nov 5" },
  { key: "nudge", what: "Friendly heads-up, 3 days before", when: "Nov 15" },
  { key: "paid", what: "Paid a day early, by bank transfer", when: "Nov 17" },
]

/* Hooks ------------------------------------------------------------------------------------------ */

const REDUCE = "(prefers-reduced-motion: reduce)"
const PHONE = "(max-width: 640px)"

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** True when the visitor asked the system for less motion: nothing plays, the invoice is simply paid. */
export const useReducedMotion = () => useMedia(REDUCE)
/** True on a phone, where the headline takes two lines. */
export const usePhone = () => useMedia(PHONE)

/** True just after mount. A timer, not an animation frame: a page opened in a background tab gets no frames. */
export function useReady(delay = 60) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready
}

/** True while the element is on screen, so the invoice waits until someone can see it. */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

/* A headline as big as its box ----------------------------------------------------------------------- */

/**
 * The headline at the largest size (between min and max) at which its widest line fits the box. The lines are also
 * set at 100px out of sight to measure them; a ResizeObserver keeps it right as the window or the font changes.
 * On wide screens --op-h1-cap (paid-css.ts) holds it down on short windows, since the fit only looks at the width.
 */
export function FitHeadline({ id, lines, min, max, className }: { id: string; lines: ReactNode[]; min: number; max: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(max)
  useEffect(() => {
    const b = box.current
    const g = ghost.current
    if (!b || !g) return
    const measure = () => {
      const w = b.clientWidth
      const widest = Math.max(...[...g.children].map((c) => c.getBoundingClientRect().width))
      if (!w || !widest) return
      const next = Math.max(min, Math.min(max, (w / widest) * 100))
      setSize((s) => (Math.abs(s - next) < 0.5 ? s : Math.floor(next * 10) / 10))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(b)
    for (const c of g.children) ro.observe(c)
    return () => ro.disconnect()
  }, [min, max, lines.length])
  return (
    <div ref={box} className={cn("op-fit", className)}>
      <h1 id={id} className="op-h1 dc-h" style={{ fontSize: `min(${size}px, var(--op-h1-cap, ${size}px))` }}>
        {lines.map((l, i) => (
          <span key={i} className="orbit-line">
            <span>{l}</span>
          </span>
        ))}
      </h1>
      <div ref={ghost} aria-hidden="true" className="op-h1 op-ghost dc-h">
        {lines.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    </div>
  )
}

/* Figures that roll ---------------------------------------------------------------------------------- */

/**
 * A figure whose digits roll like a counter: each digit is a column of 0 to 9 that slides to the one it shows (only
 * the columns move, a transform). Digits are counted from the right, so $40,760 becoming $48,210 keeps its places.
 * The cell is as wide as the font's widest digit (--cell, measured once the font is in), so it fits any theme.
 */
export function Figure({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const ctx = document.createElement("canvas").getContext("2d")
      if (!ctx) return
      const f = getComputedStyle(el)
      ctx.font = `${f.fontStyle} ${f.fontWeight} 100px ${f.fontFamily}`
      const widest = Math.max(..."0123456789".split("").map((d) => ctx.measureText(d).width)) / 100
      el.style.setProperty("--cell", widest.toFixed(3))
    }
    measure()
    document.fonts?.ready.then(measure)
  }, [])
  const chars = [...value]
  return (
    <span ref={ref} role="img" aria-label={value} className={cn("op-roll dc-h", className)}>
      {chars.map((c, i) => {
        const k = chars.length - i
        return /\d/.test(c) ? (
          <span key={k} aria-hidden="true" className="op-roll-cell" style={{ "--d": Number(c), "--k": k } as CSSProperties}>
            <span className="op-roll-col">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`${k}${c}`} aria-hidden="true" className="op-roll-mark" data-thin={c === "," || c === "." ? "" : undefined}>
            {c}
          </span>
        )
      })}
    </span>
  )
}

/* The invoice, as the client sees it -------------------------------------------------------------------- */

export function InvoicePaper({ sent, paid, onSend, className }: { sent: boolean; paid: boolean; onSend: () => void; className?: string }) {
  return (
    <article className={cn("op-paper dc-card", className)} aria-label={`Invoice ${INVOICE.id} to ${INVOICE.client}, ${money(INVOICE.total)}${paid ? ", paid" : ""}`}>
      <div className="op-paper-edge" aria-hidden="true" />
      <header className="op-paper-head">
        <div className="op-paper-from">
          <span className="op-paper-logo" aria-hidden="true">
            {STUDIO.initials}
          </span>
          <span>
            <b>{STUDIO.name}</b>
            <span>{STUDIO.address}</span>
          </span>
        </div>
        <div className="op-paper-title">
          <p className="dc-h">Invoice</p>
          <p className="dc-num">{INVOICE.id}</p>
        </div>
      </header>
      <dl className="op-paper-meta">
        <div>
          <dt>Billed to</dt>
          <dd>
            <b>{INVOICE.client}</b>
            <span>{INVOICE.contact}</span>
          </dd>
        </div>
        <div>
          <dt>Issued</dt>
          <dd>{INVOICE.issued}</dd>
        </div>
        <div>
          <dt>Due</dt>
          <dd>{INVOICE.due}</dd>
        </div>
      </dl>
      <ul className="op-paper-lines">
        {INVOICE.lines.map((l) => (
          <li key={l.what}>
            <span>
              <b>{l.what}</b>
              <span className="dc-num">
                {l.qty} × {money(l.rate)}
              </span>
            </span>
            <span className="dc-num">{money(l.qty * l.rate)}</span>
          </li>
        ))}
      </ul>
      <div className="op-paper-total">
        <span>{paid ? "Paid in full" : "Amount due"}</span>
        <span className="dc-num">{money(INVOICE.total)}</span>
      </div>
      <div className="op-paper-foot">
        <span className="op-paper-ways">
          <Landmark aria-hidden="true" /> Bank transfer or card, through Orbit
        </span>
        <Button className="op-paper-send" onClick={onSend} disabled={sent && !paid}>
          {!sent ? <Send data-icon="inline-start" aria-hidden="true" /> : null}
          {paid ? "Send it again" : sent ? "Sent" : "Send invoice"}
        </Button>
      </div>
      <div className="op-stamp" data-on={paid} aria-hidden="true">
        <span className="dc-h">Paid</span>
        <span className="op-stamp-date">{INVOICE.paid}</span>
      </div>
    </article>
  )
}

/** One step of the invoice's life, as a pill on the photo: a tick in the theme's button color once it happened. */
export function LifeStep({ what, when, done, index }: { what: string; when: string; done: boolean; index: number }) {
  return (
    <li data-on={done} style={{ "--i": index } as CSSProperties}>
      <span className="op-tick" aria-hidden="true">
        <Check />
      </span>
      <span className="op-life-what">{what}</span>
      <span className="op-life-when">{when}</span>
    </li>
  )
}
