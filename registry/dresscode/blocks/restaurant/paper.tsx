"use client"

// Morrow Bakehouse's home opens on the front page of a morning paper, The Morrow Morning. The masthead is set to the
// width of the page; under it a dateline with today's date in Port Avery and a crawl of what is out of the oven and which
// doors are open. The lead story is the bake of the hour (headline, photograph, caption, the dishes it brings); the
// right-hand column is the oven's timetable, the three doors today and a small notice for the pastry box. Signature: the
// page prints. The masthead's letters are set one by one, the rules draw, the columns ink in from the top, and the
// photograph comes up as a halftone whose dots grow until they close into the picture. Every few seconds the lead turns
// to the next bake and prints again; press a line of the timetable to turn to it. Below the front page, Jonas Lind's
// journal note runs in two columns beside the three doors with their pickup times. The time and date are read in the
// browser only, so a static build never prints the day it was built.
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { focusOf, photo } from "./assets"
import { BRANDS, JOURNAL_POSTS, LOCATIONS, MENU_ITEMS, MORROW_OVEN, type DaySchedule, type LocationInfo } from "./data"
import { to } from "./site"
import { BARE } from "./styles"
import { Photo, useFit, useInView, useNow, useReady, useReducedMotion, useReveal } from "./ui"

const B = BRANDS.cafe
const DOORS = LOCATIONS.filter((l) => l.brand === "cafe")
const NOTE = JOURNAL_POSTS.find((p) => p.slug === "thirty-six-hours-to-seven-forty") ?? JOURNAL_POSTS.find((p) => p.brand === "cafe")!
const N = MORROW_OVEN.length

/** "7:40", "10:00", "3:00" from minutes after midnight: a twelve-hour clock with no am or pm. */
function hm(mins: number) {
  const h = Math.floor(mins / 60) % 24
  return `${h % 12 || 12}:${String(mins % 60).padStart(2, "0")}`
}

/** "7:00 AM to 3:00 PM" from the schedule's own label. */
const spanOf = (d: DaySchedule) => d.display.replace(/\s*[–-]\s*/, " to ")

const EARLIEST = Math.min(...DOORS.map((d) => d.hours[1].open ?? 24 * 60))
const LAST_CLOSE = Math.max(...DOORS.map((d) => d.hours[1].close ?? 0))

type Moment = { mins: number; dow: number; date: string }

/** Now in Port Avery: minutes after midnight, the day of the week and the dateline's date. Null on the server. */
function usePortAvery(): Moment | null {
  const now = useNow()
  if (!now) return null
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: B.timezone, hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(new Date(now))
  const get = (k: string) => parts.find((p) => p.type === k)?.value ?? ""
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"))
  const date = new Intl.DateTimeFormat("en-US", { timeZone: B.timezone, weekday: "long", month: "long", day: "numeric" }).format(new Date(now))
  return { mins: (Number(get("hour")) % 24) * 60 + Number(get("minute")), dow: Math.max(0, dow), date }
}

/** A door's state now: open (until when), opening later today, or opening tomorrow. Null on the server. */
function doorState(l: LocationInfo, m: Moment | null) {
  if (!m) return null
  const today = l.hours[m.dow]
  const tomorrow = l.hours[(m.dow + 1) % 7]
  if (today.open !== null && today.close !== null && m.mins >= today.open && m.mins < today.close) return { open: true, text: `Open until ${hm(today.close)}` }
  if (today.open !== null && m.mins < today.open) return { open: false, text: `Opens at ${hm(today.open)}` }
  return { open: false, text: tomorrow.open !== null ? `Opens ${hm(tomorrow.open)} tomorrow` : "Closed tomorrow" }
}

/** Where the morning stands: which bake leads the page and which is next out. */
function morningOf(m: Moment | null) {
  if (!m) return { phase: "unknown" as const, lead: 0, next: -1 }
  if (m.mins < EARLIEST) return { phase: "before" as const, lead: 0, next: 0 }
  if (m.mins >= LAST_CLOSE) return { phase: "after" as const, lead: 0, next: 0 }
  let lead = 0
  MORROW_OVEN.forEach((b, i) => {
    if (m.mins >= b.at) lead = i
  })
  return { phase: "day" as const, lead, next: MORROW_OVEN.findIndex((b) => b.at > m.mins) }
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/* The masthead ----------------------------------------------------------------------------------------------------- */

function Masthead() {
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  const size = useFit(box, ghost, 24, 190)
  // A second look at the masthead as set: a heading font with an optical-size axis sets its letters wider when they are
  // small than the 100px copy says, so on a phone the name is measured again and brought back inside the page.
  const [trim, setTrim] = useState<[number, number]>([0, 1])
  const k = trim[0] === size ? trim[1] : 1
  useEffect(() => {
    const h = name.current
    const b = box.current
    if (!h || !b) return
    const check = () => {
      const set = [...h.children].reduce((w, c) => w + c.getBoundingClientRect().width, 0)
      const room = b.clientWidth * 0.985
      if (set > room + 0.5) setTrim(([at, f]) => [size, (at === size ? f : 1) * (room / set)])
    }
    const ro = new ResizeObserver(check)
    ro.observe(h)
    return () => ro.disconnect()
  }, [size])
  const letters = [...B.paper]
  return (
    <div className="rc-mp-mast" ref={box}>
      {/* Measured as it is set: one box per letter, as the masthead's letters are set (no kerning across them). */}
      <div className="rc-mp-ghost" ref={ghost} aria-hidden="true">
        <span>
          {letters.map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </span>
      </div>
      <h1 ref={name} className="rc-mp-name" style={{ fontSize: `${size * 0.98 * k}px` }} aria-label={`${B.paper}: ${B.name}, ${B.city}`}>
        {letters.map((c, i) => (
          <span key={i} className="rc-mp-type" style={{ "--i": i } as CSSProperties} aria-hidden="true">
            {c}
          </span>
        ))}
      </h1>
    </div>
  )
}

/* The lead story: a photograph that prints as a halftone ----------------------------------------------------------- */

/** `chosen`: the reader turned to this bake, so a screen reader reads it out; the page's own turns stay quiet. */
function Lead({ base, index, still, chosen }: { base: string; index: number; still: boolean; chosen: boolean }) {
  const b = MORROW_OVEN[index]
  const dishes = b.items.map((slug) => MENU_ITEMS.find((m) => m.slug === slug)).filter((m) => m !== undefined)
  return (
    <article className="rc-mp-lead" aria-live={chosen ? "polite" : "off"} aria-atomic="true">
      <div key={index} className="rc-mp-lead-in">
        <p className="rc-mp-kicker">{index === N - 1 ? `Served from ${b.time}` : `Out of the oven at ${b.time}`}</p>
        <h2 className="rc-mp-head">{b.headline}</h2>
        <figure className="rc-mp-fig">
          <div className="rc-mp-photo" data-still={still || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(b.photo)} alt={b.alt} width={1400} height={933} style={{ objectPosition: focusOf(b.photo) }} draggable={false} />
          </div>
          <figcaption className="rc-mp-cap">{b.caption}</figcaption>
        </figure>
        <p className="rc-mp-dishes">
          <span>On the menu:</span>
          {dishes.map((d) => (
            <Link key={d.slug} href={to(base, "menu", d.slug)}>
              {d.name}
            </Link>
          ))}
        </p>
      </div>
    </article>
  )
}

/* The front page --------------------------------------------------------------------------------------------------- */

export function MorningPaper({ base }: { base: string }) {
  const pa = usePortAvery()
  const ready = useReady(120)
  const reduce = useReducedMotion()
  const { ref, visible } = useInView<HTMLElement>()
  const { phase, lead, next } = morningOf(pa)
  const [turn, setTurn] = useState(0)
  // Held while a pointer rests on the lead, while focus is anywhere on the page, or once a bake is chosen by hand.
  const [held, setHeld] = useState(false)
  const [focused, setFocused] = useState(false)
  const [chosen, setChosen] = useState(false)
  const active = (lead + turn) % N

  // The lead turns to the next bake every few seconds while the page is on screen and nobody is reading it.
  const run = ready && !reduce && visible && !held && !focused && !chosen
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => setTurn((n) => n + 1), 6200)
    return () => clearInterval(t)
  }, [run])

  const turnTo = (i: number) => {
    setTurn((((i - lead) % N) + N) % N)
    setChosen(true)
  }
  const status = (i: number) => (phase === "day" && pa && pa.mins >= MORROW_OVEN[i].at ? "Out" : i === next ? "Next" : "")
  const crawl = [
    ...MORROW_OVEN.map((b, i) => {
      const s = status(i)
      return s === "Out" ? `Out now: ${b.what} at ${b.time}` : s === "Next" ? `Next out: ${b.what} at ${b.time}` : `${b.time}: ${b.what}`
    }),
    ...DOORS.map((d) => `${d.name}: ${(doorState(d, pa)?.text ?? spanOf(d.hours[1])).toLowerCase()}`),
  ]

  return (
    <section
      ref={ref}
      className="rc-mp"
      aria-label={`${B.paper}, today's front page`}
      data-ready={ready || reduce ? "" : undefined}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      <div className="rc-mp-ears">
        <p className="rc-mp-ear">
          <b>{B.city}</b>
          <span>Bread, pastry and coffee since {B.since}</span>
        </p>
        <Masthead />
        <p className="rc-mp-ear rc-mp-ear-r">
          <b>Doors from {hm(EARLIEST)}</b>
          <span>{DOORS.map((d) => d.name).join(", ")}</span>
        </p>
      </div>

      <div className="rc-mp-dateline">
        <span className="rc-mp-date">{pa ? pa.date : "This morning"}</span>
        <span className="rc-mp-dateline-mid">Baked at {DOORS[0].name} for all three doors</span>
        <Link href={to(base, "order")} className="rc-mp-link">
          Order ahead for pickup
        </Link>
      </div>

      <div className="rc-mp-crawl" aria-hidden="true">
        <div className="rc-mp-crawl-track">
          {[0, 1].map((k) => (
            <span key={k}>
              {crawl.map((c) => (
                <span key={c} className="rc-mp-crawl-item">
                  {c}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="rc-mp-page">
        <div className="rc-mp-main" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
          <Lead base={base} index={active} still={reduce} chosen={chosen} />
        </div>

        <aside className="rc-mp-side" aria-label={`Today at ${B.name}`}>
          <h2 className="rc-mp-side-h">{phase === "after" ? "Tomorrow's oven" : "Today's oven"}</h2>
          <ol className="rc-mp-times">
            {MORROW_OVEN.map((b, i) => {
              const s = status(i)
              return (
                <li key={b.time}>
                  <Button type="button" variant="link" className={cn(BARE, "rc-mp-time-row")} onClick={() => turnTo(i)} aria-current={i === active ? "true" : undefined}>
                    <span className="rc-mp-time dc-num">{b.time}</span>
                    <span className="rc-mp-what">{capital(b.what)}</span>
                    {s ? (
                      <span className="rc-mp-stat" data-stat={s.toLowerCase()}>
                        {s}
                      </span>
                    ) : null}
                  </Button>
                </li>
              )
            })}
          </ol>

          <h2 className="rc-mp-side-h">The doors today</h2>
          <ul className="rc-mp-doors">
            {DOORS.map((d) => {
              const st = doorState(d, pa)
              return (
                <li key={d.slug} data-open={st?.open ? "" : undefined}>
                  <span className="rc-mp-dot" aria-hidden="true" />
                  <b>{d.name}</b>
                  <span>{st ? st.text : spanOf(d.hours[1])}</span>
                </li>
              )
            })}
          </ul>

          <div className="rc-mp-ad">
            <p className="rc-mp-ad-h">A box for pickup</p>
            <p>Four or six from the morning&apos;s bakes, ready at the door you pass from {DOORS[0].pickupTimes[0].replace(" AM", "")}.</p>
            <Button className="rc-mp-ad-btn" nativeButton={false} render={<Link href="#pastry-box" />}>
              Fill a box
            </Button>
          </div>
        </aside>
      </div>
    </section>
  )
}

/* Inside: the journal note in columns and the three doors ---------------------------------------------------------- */

export function PaperInside({ base }: { base: string }) {
  const { ref, state } = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="rc-mp2" aria-labelledby="rc-mp2-note" data-reveal={state === "idle" ? undefined : state}>
      <div className="rc-mp2-note">
        <p className="rc-mp-kicker">From the bakehouse journal, by {NOTE.author}</p>
        <h2 id="rc-mp2-note" className="rc-mp2-head">
          <Link href={to(base, "journal", NOTE.slug)}>{NOTE.title}</Link>
        </h2>
        <div className="rc-mp2-cols">
          {NOTE.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <blockquote className="rc-mp2-quote">{NOTE.quote}</blockquote>
        <Link href={to(base, "journal", NOTE.slug)} className="rc-mp-link">
          Read the journal note
        </Link>
      </div>

      <div className="rc-mp2-doors">
        <h2 className="rc-mp-side-h">Three doors, one oven</h2>
        {DOORS.map((d) => (
          <article key={d.slug} className="rc-mp2-door">
            <div className="rc-mp2-door-photo">
              <Photo src={d.photo} alt={`The ${d.name} bakehouse, ${d.address}`} />
            </div>
            <h3>{d.name}</h3>
            <p>{d.address}</p>
            <p>Every day, {spanOf(d.hours[1])}</p>
            <p className="rc-mp2-pick">Pickup {d.pickupTimes.map((t) => t.replace(/ [AP]M$/, "")).join(", ")}</p>
          </article>
        ))}
        <Link href={to(base, "locations")} className="rc-mp-link">
          Hours, addresses and parking
        </Link>
      </div>
    </section>
  )
}
