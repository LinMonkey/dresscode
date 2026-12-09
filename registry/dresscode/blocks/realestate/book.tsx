"use client"

// The boutique home's first screen: the book a private office prints for each residence, open. Each spread is one
// home of BOOK (data.ts): its number, address, one line and rooms on the left page, its photograph on the right. When
// the page opens the cover (in the theme's band) turns over by itself; then the right page turns to the next home
// every few seconds, or when it is dragged by its edge, clicked, or the arrows are used. Pointing at the book or
// tabbing into it holds it. Styles: book-css.ts.
// A turn shows spread a and spread a + 1 at once: a's words on the left, a's photograph on the leaf's front, a + 1's
// words on the leaf's back and its photograph under the leaf. --bk-p runs 0 (a) to 1 (a + 1); turning back plays the
// same turn from 1 to 0, so the page comes back from the left.
import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { BOOK_PHONE } from "./book-css"
import { Photo } from "./cards"
import { BOOK, BRAND, LISTINGS } from "./data"
import { fullAddress, hoodOf, plain, to } from "./site"
import { useReducedMotion } from "./ui"

const HOMES = BOOK.map((slug) => LISTINGS.find((l) => l.slug === slug)).filter((l) => l !== undefined)
const N = HOMES.length
const at = (i: number) => ((i % N) + N) % N
/** The turn that opens the book: the cover is its first page. */
const COVER = -1
const EVERY = 6500

function TextPage({ base, n, className, hidden }: { base: string; n: number; className?: string; hidden?: boolean }) {
  const l = HOMES[n]
  const tab = hidden ? -1 : undefined
  return (
    <div className={cn("bk-page bk-text", className)} aria-hidden={hidden || undefined}>
      <p className="bk-run">{BRAND.privateTagline}</p>
      <div className="bk-body">
        <p className="bk-no">
          No. {n + 1} <span aria-hidden="true">·</span> {hoodOf(l.hood).name}
        </p>
        <h2 className="dc-h bk-addr">{fullAddress(l)}</h2>
        <p className="bk-sum">{l.summary}</p>
        <p className="bk-specs">
          {l.beds} bedrooms · {l.baths} baths · {plain(l.sqft)} sq ft
        </p>
        <p className="bk-links">
          <Link href={to(base, "homes", l.slug)} className="bk-link" tabIndex={tab}>
            Open the residence
          </Link>
          <Link href={to(base, "contact")} className="bk-link bk-link-quiet" tabIndex={tab}>
            Ask for its book
          </Link>
        </p>
      </div>
      <p className="bk-folio bk-folio-l">
        <span>{BRAND.private}</span>
        <span>{(n + 1) * 2}</span>
      </p>
    </div>
  )
}

function PhotoPage({ n, hidden }: { n: number; hidden?: boolean }) {
  const l = HOMES[n]
  return (
    <div className="bk-page bk-photo" aria-hidden={hidden || undefined}>
      <Photo src={l.photos[0]} alt={hidden ? "" : `${fullAddress(l)}, ${hoodOf(l.hood).name}`} priority />
      <p className="bk-folio bk-folio-r">
        <span>
          {fullAddress(l)}, {hoodOf(l.hood).name}
        </span>
        <span>{(n + 1) * 2 + 1}</span>
      </p>
      <span className="bk-curl" aria-hidden="true" />
    </div>
  )
}

function CoverPage() {
  return (
    <div className="bk-page bk-cover dc-band">
      <p className="bk-cover-top">{BRAND.private}</p>
      <p className="dc-h bk-cover-title">Residences</p>
      <p className="bk-cover-sub">
        {BRAND.city}, {N} homes
      </p>
    </div>
  )
}

/** The left page the closed book lies on: blank but for its running head. */
function BlankPage() {
  return (
    <div className="bk-page bk-text">
      <p className="bk-run">{BRAND.privateTagline}</p>
    </div>
  )
}

/** True while the element is on screen, so the book rests when it is not. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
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

export function BookHero({ base, header }: { base: string; header: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const onScreen = useOnScreen(ref)
  const [idx, setIdx] = useState(0)
  // Server and first paint: the closed book, its cover opening by itself (a CSS animation, so it opens without
  // script too). The script takes the book over when the cover has landed.
  const [turn, setTurn] = useState<number | null>(COVER)
  const [opening, setOpening] = useState(true)
  const [p, setP] = useState(0)
  const [moving, setMoving] = useState(false)
  const [hold, setHold] = useState(false)
  const pRef = useRef(0)
  const turnRef = useRef<number | null>(COVER)
  const drag = useRef<{ x: number; w: number; dir: 0 | 1 | -1; phone: boolean; side: "l" | "r" } | null>(null)
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null)

  const place = (v: number) => {
    pRef.current = v
    setP(v)
  }
  const begin = (a: number) => {
    turnRef.current = a
    setTurn(a)
  }

  /** The turn has landed: the spread it landed on is now the open one. */
  const done = useCallback(() => {
    if (fallback.current) clearTimeout(fallback.current)
    const a = turnRef.current
    if (a !== null) setIdx(a === COVER ? 0 : at(pRef.current >= 0.5 ? a + 1 : a))
    turnRef.current = null
    setTurn(null)
    setOpening(false)
    setMoving(false)
    place(0)
  }, [])

  /** Plays the turn from where it is to `to` (0 or 1). */
  const glide = useCallback(
    (to: 0 | 1) => {
      // The start value has to be drawn before the transition is asked for.
      if (ref.current) getComputedStyle(ref.current).getPropertyValue("--bk-p")
      setMoving(true)
      place(to)
      if (fallback.current) clearTimeout(fallback.current)
      fallback.current = setTimeout(done, 1600)
    },
    [done],
  )

  const go = useCallback(
    (dir: 1 | -1) => {
      if (turnRef.current !== null) return
      if (reduce) {
        setIdx((i) => at(i + dir))
        return
      }
      setMoving(false)
      begin(dir === 1 ? idx : at(idx - 1))
      place(dir === 1 ? 0 : 1)
      setTimeout(() => glide(dir === 1 ? 1 : 0), 40)
    },
    [reduce, idx, glide],
  )

  // With less motion the cover is open from the start (book-css.ts); the script only has to catch up.
  useEffect(() => {
    if (!reduce) return
    const t = setTimeout(done, 0)
    return () => clearTimeout(t)
  }, [reduce, done])
  useEffect(() => () => (fallback.current ? clearTimeout(fallback.current) : undefined), [])

  // The next home, every few seconds, while the book is on screen and nobody is reading it.
  const run = onScreen && !hold && !reduce && turn === null
  const next = useRef(go)
  useEffect(() => {
    next.current = go
  })
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => next.current(1), EVERY)
    return () => clearInterval(t)
  }, [run, idx])

  const onDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (turnRef.current !== null || reduce || e.button !== 0) return
    if ((e.target as HTMLElement).closest("a, button, header")) return
    const box = ref.current!.getBoundingClientRect()
    const phone = window.matchMedia(BOOK_PHONE).matches
    const side = phone || e.clientX > box.left + box.width / 2 ? "r" : "l"
    drag.current = { x: e.clientX, w: phone ? box.width : box.width / 2, dir: 0, phone, side }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (d.dir === 0) {
      if (Math.abs(dx) < 8) return
      // On the right page a pull to the left turns forward; on the left page a pull to the right turns back.
      const dir = d.phone ? (dx < 0 ? 1 : -1) : d.side === "r" ? 1 : -1
      if ((dir === 1 && dx > 0) || (dir === -1 && dx < 0)) return
      d.dir = dir
      setMoving(false)
      begin(dir === 1 ? idx : at(idx - 1))
    }
    const k = Math.min(1, Math.max(0, Math.abs(dx) / (d.w * 0.95)))
    place(d.dir === 1 ? k : 1 - k)
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.dir === 0) {
      // A click on the photograph turns the page; a click on the words does nothing.
      if (d.side === "r") go(1)
      return
    }
    glide(d.dir === 1 ? (pRef.current > 0.28 ? 1 : 0) : pRef.current < 0.72 ? 0 : 1)
  }

  const a = turn ?? idx
  const b = at(a + 1)
  const shown = turn === null ? idx : p >= 0.5 || a === COVER ? b : a

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={`${BRAND.private}: the residences, as a book`}
      className={cn("bk-spread", opening && "is-opening", moving && "is-moving", turn !== null && "is-turning")}
      style={{ "--bk-p": p } as CSSProperties}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHold(false)}
      onAnimationEnd={(e) => e.target === e.currentTarget && e.animationName === "bk-open" && done()}
      onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === "--bk-p" && done()}
    >
      {header}
      <h1 className="sr-only">
        {BRAND.private}, {BRAND.city}. {BRAND.privateTagline}
      </h1>
      {/* Every home's photograph loads at once, so no page turns onto an empty plate. */}
      <div hidden>
        {HOMES.map((l) => (
          <Photo key={l.slug} src={l.photos[0]} alt="" priority />
        ))}
      </div>
      <div className="bk-book">
        <div className="bk-half bk-l">
          {a === COVER ? <BlankPage /> : <TextPage base={base} n={a} className="bk-ta" />}
          {turn !== null ? <TextPage base={base} n={b} className="bk-tb" hidden /> : null}
        </div>
        <div className="bk-half bk-r">{turn !== null ? <PhotoPage n={b} hidden /> : <PhotoPage n={idx} />}</div>
        {turn !== null ? (
          <div className="bk-leaf" aria-hidden="true">
            <div className="bk-face bk-front">{a === COVER ? <CoverPage /> : <PhotoPage n={a} hidden />}</div>
            <div className="bk-face bk-back">
              <TextPage base={base} n={b} hidden />
            </div>
          </div>
        ) : null}
        <span className="bk-cast" aria-hidden="true" />
        <span className="bk-spine" aria-hidden="true" />
      </div>
      <div className="bk-stand">
        <Button variant="ghost" size="icon" className="bk-turn dc-flat" aria-label="Previous residence" onClick={() => go(-1)}>
          <ChevronLeft />
        </Button>
        <span className="bk-count" aria-live="polite">
          <span className="sr-only">Residence </span>
          {shown + 1}
          <span aria-hidden="true"> / </span>
          <span className="sr-only"> of </span>
          {N}
        </span>
        <Button variant="ghost" size="icon" className="bk-turn dc-flat" aria-label="Next residence" onClick={() => go(1)}>
          <ChevronRight />
        </Button>
      </div>
    </section>
  )
}
