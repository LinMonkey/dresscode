"use client"

// The home page's first screen: the city map on the theme's band. The sea is the band, the land is the page, and
// every home on the market is a price tag on it. A card with the photograph travels from home to home on its own
// (pointing at a tag or the card holds it); For sale / To rent / Sold changes which tags stand on the map. The words
// sit on the sea, left of the land. On a phone or an upright tablet the words come first, the map follows the home
// in focus and the card is docked under it. The platform home shows every listing (the boutique home opens on its
// book instead, book.tsx).
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { photo } from "./assets"
import { badgeText } from "./cards"
import { CityArt, MAP_H, MAP_W } from "./city-art"
import { STACKED } from "./city-css"
import { LISTINGS, type Listing, type Status } from "./data"
import { fullAddress, hoodOf, money, searchPath, short, specs, to } from "./site"
import { useReducedMotion } from "./ui"

const WORDS: Record<Status, { label: string; list: string; one: string }> = {
  sale: { label: "For sale", list: "homes for sale", one: "home for sale" },
  rent: { label: "To rent", list: "homes to rent", one: "home to rent" },
  sold: { label: "Sold", list: "recent sales", one: "recent sale" },
}

/** The land's westmost point, in map units: the land starts just right of the words. */
const WEST = 744

const within = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** True a moment after the first paint, so the opening plays (a timer, not a frame: tabs in the background get no
 *  frames, and the page must still open). */
function useReady(delay: number) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready
}

/** The element's size, kept current. */
function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      setSize((s) => (Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

/** Where the element's right edge is inside its parent, kept current. */
function useRight(ref: RefObject<HTMLElement | null>) {
  const [right, setRight] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setRight(el.offsetLeft + el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return right
}

/** True while the media query matches (false on the server and in the first paint, like the CSS before it loads). */
function useMedia(query: string) {
  return useSyncExternalStore(
    (done) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", done)
      return () => m.removeEventListener("change", done)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Each price tag's width by its home's slug, kept current, so the card can stand clear of the one in focus. */
function useTagWidths(ref: RefObject<HTMLElement | null>) {
  const [widths, setWidths] = useState<Record<string, number>>({})
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const tags = [...el.querySelectorAll<HTMLElement>(".re-tag[data-slug]")]
    const ro = new ResizeObserver(() => {
      const next = Object.fromEntries(tags.map((t) => [t.dataset.slug, t.offsetWidth]))
      setWidths((w) => (tags.every((t) => w[t.dataset.slug!] === next[t.dataset.slug!]) ? w : next))
    })
    tags.forEach((t) => ro.observe(t))
    return () => ro.disconnect()
  }, [ref])
  return widths
}

/** True while the element is on screen, so the tour rests when it is not. */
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

/** Calls `step` every `ms` while `run` is true; a fresh `key` starts the wait again. */
function useTimer(run: boolean, ms: number, step: () => void, key: unknown) {
  const saved = useRef(step)
  useEffect(() => {
    saved.current = step
  })
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => saved.current(), ms)
    return () => clearInterval(t)
  }, [run, ms, key])
}

/** Keeps each word of the city's name on one line: when it is wider than the column the name gets smaller. */
function useFitName(name: RefObject<HTMLElement | null>, column: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const h = name.current
    const col = column.current
    if (!h || !col) return
    let width = -1
    const fit = () => {
      // The column's widest: its max-width beside the map, its own width less its padding when it stacks.
      const cs = getComputedStyle(col)
      const max = parseFloat(cs.maxWidth)
      const room = Math.floor(Number.isFinite(max) ? max : col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))
      if (!room || room === width) return
      width = room
      h.style.fontSize = ""
      const base = parseFloat(getComputedStyle(h).fontSize)
      const widest = Math.max(...[...h.querySelectorAll<HTMLElement>(".re-city-line > span")].map((s) => s.scrollWidth))
      if (widest > room) h.style.fontSize = `${Math.floor(((base * room) / widest) * 0.98)}px`
    }
    const ro = new ResizeObserver(fit)
    ro.observe(col.parentElement ?? col)
    document.fonts.ready.then(() => ((width = -1), fit()))
    return () => ro.disconnect()
  }, [name, column])
}

type Props = {
  base: string
  /** The header, laid over the band. */
  header: ReactNode
  /** The small words over the city's name, and the line under it. */
  kicker: string
  intro: string
  /** The city's name, a word a line. */
  city: string
  /** Which listings can stand on the map, and the choices that pick them (the first is shown first). */
  statuses: Status[]
  /** The home the tour starts on (its slug); the first of the first choice if not given. */
  first?: string
  listings?: Listing[]
}

export function CityHero({ base, header, kicker, intro, city, statuses, first, listings = LISTINGS }: Props) {
  const ready = useReady(60)
  const settled = useReady(1800)
  const reduced = useReducedMotion()
  const self = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLAnchorElement>(null)
  const tagList = useRef<HTMLUListElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const name = useRef<HTMLSpanElement>(null)
  const size = useSize(box)
  const copyRight = useRight(copy)
  const cardSize = useSize(card)
  const tagWidths = useTagWidths(tagList)
  const onScreen = useOnScreen(self)
  const stacked = useMedia(STACKED)
  useFitName(name, copy)

  const pins = useMemo(() => listings.filter((l) => statuses.includes(l.status)), [listings, statuses])
  const [status, setStatus] = useState<Status>(statuses[0])
  const list = useMemo(() => pins.filter((p) => p.status === status), [pins, status])
  const [activeSlug, setActive] = useState<string | undefined>(first ?? list[0]?.slug)
  const active = list.find((p) => p.slug === activeSlug) ?? list[0]
  const [hold, setHold] = useState(false)

  useTimer(
    ready && !reduced && !hold && onScreen && list.length > 1,
    5200,
    () => {
      const i = list.findIndex((p) => p.slug === active.slug)
      setActive(list[(i + 1) % list.length].slug)
    },
    `${status}-${active?.slug}`,
  )

  // Desktop: the map is as large as the band's height allows and its land starts just right of the words; past the
  // stage's right edge the land runs on. Phone: the stage covers the map's box at 1.25 and a camera keeps the home
  // in focus in view.
  const phone = size.w > 0 && stacked
  const edge = copyRight + 44
  const k = !size.w ? 0 : phone ? (Math.max(size.w, size.h * 1.6) * 1.25) / MAP_W : Math.min(size.h / MAP_H, Math.max(0.5, (size.w - edge) / 860))
  const stageW = MAP_W * k
  const stageH = MAP_H * k
  const pinX = active ? (active.at[0] / 100) * stageW : 0
  const pinY = active ? (active.at[1] / 100) * stageH : 0
  const cam = phone
    ? { x: Math.min(0, Math.max(size.w - stageW, size.w / 2 - pinX)), y: Math.min(0, Math.max(size.h - stageH, size.h * 0.42 - pinY)) }
    : { x: Math.max(edge - WEST * k, size.w - 1660 * k), y: (size.h - stageH) / 2 }

  // Desktop: the card stands beside the tag in focus, on the side with room, right of the words and between the
  // header and the bottom. When neither side has room for it (a narrow window), it stands under or over the tag.
  const cw = cardSize.w || 316
  const ch = cardSize.h || 300
  const tagMid = pinY - 18
  // The tag in focus is drawn 1.14 times larger; the card's notch reaches 10px past its edge.
  const gap = ((active ? (tagWidths[active.slug] ?? 64) : 64) * 1.14) / 2 + 14
  const west = edge - 24 - cam.x
  const east = size.w - 20 - cam.x
  const top = -cam.y + 92
  const bottom = -cam.y + size.h - 76
  const roomRight = east - (pinX + gap)
  const roomLeft = pinX - gap - west
  const roomBelow = bottom - (pinY + 14)
  const roomAbove = pinY - 54 - top
  const side = roomRight >= cw ? "right" : roomLeft >= cw ? "left" : roomBelow >= ch || roomBelow >= roomAbove ? "below" : "above"
  const beside = side === "right" || side === "left"
  const cardLeft = side === "right" ? pinX + gap : side === "left" ? pinX - gap - cw : within(pinX - cw / 2, west, east - cw)
  const cardTop = within(beside ? tagMid - ch * 0.5 : side === "below" ? pinY + 14 : pinY - 54 - ch, top, bottom - ch)
  const notch = beside ? within(tagMid - cardTop, 18, ch - 18) : within(pinX - cardLeft, 18, cw - 18)

  const holdOn = { onPointerEnter: () => setHold(true), onPointerLeave: () => setHold(false), onFocus: () => setHold(true), onBlur: () => setHold(false) }

  const pick = (v: unknown[]) => {
    const next = v[0] as Status | undefined
    if (!next || next === status) return
    setStatus(next)
    setActive(pins.find((p) => p.status === next)?.slug)
  }
  const words = WORDS[status]

  return (
    // The header stays outside the section, so it is still the page's banner.
    <div ref={self} className="re-city re-map dc-band" data-ready={ready || undefined}>
      {header}
      <section aria-labelledby="re-hero" className="contents">
        <div ref={copy} className="re-city-copy">
          <h1 id="re-hero">
            <span className="re-city-kicker">{kicker}</span>
            <span ref={name} className="re-city-name">
              {city.split(" ").map((w, i) => (
                <span key={i} className="re-city-line">
                  <span>{w}</span>{" "}
                </span>
              ))}
            </span>
          </h1>
          <p className="re-city-intro">{intro}</p>
          {statuses.length > 1 ? (
            <ToggleGroup value={[status]} onValueChange={pick} className="re-city-status" aria-label="Show on the map">
              {statuses.map((s) => (
                <ToggleGroupItem key={s} value={s} className="re-city-status-item dc-flat">
                  {WORDS[s].label}
                  <b>{pins.filter((p) => p.status === s).length}</b>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : null}
          <Link className="re-city-list" href={to(base, searchPath(status))}>
            See the {list.length === 1 ? words.one : `${list.length} ${words.list}`} as a list
          </Link>
        </div>

        <div ref={box} className="re-city-map">
          <div className="re-city-stage" style={stageW ? { width: stageW, height: stageH, transform: `translate(${cam.x}px, ${cam.y}px)` } : undefined}>
            <CityArt />
            <ul ref={tagList} className="re-city-pins" aria-label={`${list.length} ${words.list} on the map`}>
              {pins.map((p, i) => {
                const shown = p.status === status
                const on = shown && p.slug === active?.slug
                return (
                  <li
                    key={p.slug}
                    className="re-city-pin"
                    data-shown={shown || undefined}
                    data-status={p.status}
                    style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%`, transitionDelay: settled ? undefined : `${480 + i * 55}ms` }}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="re-tag dc-flat"
                      data-slug={p.slug}
                      aria-pressed={on}
                      aria-label={`${fullAddress(p)}, ${money(p.price, p.status)}`}
                      tabIndex={shown ? 0 : -1}
                      onClick={() => setActive(p.slug)}
                      {...holdOn}
                    >
                      {short(p.price, p.status)}
                    </Button>
                  </li>
                )
              })}
            </ul>
            {active && !phone ? (
              <Link
                ref={card}
                href={to(base, "homes", active.slug)}
                className="re-city-card dc-card"
                style={{ transform: `translate(${cardLeft}px, ${cardTop}px)`, ["--notch" as string]: `${notch}px` }}
                data-side={side}
                {...holdOn}
              >
                <CardBody l={active} />
              </Link>
            ) : null}
          </div>
          {active && phone ? (
            <Link href={to(base, "homes", active.slug)} className="re-city-card re-city-dock dc-card">
              <CardBody l={active} />
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  )
}

function CardBody({ l }: { l: Listing }) {
  const badge = badgeText(l)
  return (
    <>
      <span className="re-city-card-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={l.slug} src={photo(l.photos[0])} alt="" width={762} height={507} />
        {badge ? <span className="re-city-card-badge dc-pill dc-pill-hl h-6 px-2.5 text-[12px] font-semibold shadow-sm">{badge}</span> : null}
      </span>
      <span className="re-city-card-text" key={l.slug}>
        <span className="re-city-card-price">{money(l.price, l.status)}</span>
        <span className="re-city-card-address">{fullAddress(l)}</span>
        <span className="re-city-card-specs">
          {hoodOf(l.hood).name} · {specs(l)}
        </span>
      </span>
    </>
  )
}
