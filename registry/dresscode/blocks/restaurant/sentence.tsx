"use client"

// Booking as one sentence: "A table for two, tonight at 7:30." The three words on the theme's button color are the
// controls (shadcn Popover and ToggleGroup, and a Calendar for a later date): press one to pick the party, the night or
// the time. Nights and free times come from Halden's hours and booked slots in data.ts, read against the clock in Port
// Avery, in the browser only. Beside it is where that party sits: a candlelit table for two, the dining room, or the
// Cedar Room from nine. On the home page it is the second screen and links to /reserve with the choice in the URL;
// the reserve page opens on it and puts the guest's details under it.
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import { ALL_RESERVATION_SLOTS, BOOKED_SLOTS_BY_DOW, BRANDS, HALDEN_HOURS, LOCATIONS } from "./data"
import { formatIsoLocal, parseLocalIso, to } from "./site"
import { BARE } from "./styles"
import { OpenStatusInline, useFit, useNow, useReady, useReducedMotion, useReveal } from "./ui"

const HALDEN = BRANDS.restaurant
const HARBOR = LOCATIONS.find((l) => l.slug === "harbor-point")!
const DAY = 86_400_000
/** Tables open thirty days ahead (the FAQ). */
const AHEAD = 30
export const MAX_GUESTS = 12
/** From nine, a party dines in the Cedar Room (the FAQ). */
export const CEDAR_FROM = 9

const NUMBER_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
export const guestWord = (n: number) => NUMBER_WORDS[n] ?? String(n)

/* Nights and free times, in Port Avery ------------------------------------------------------------------------------ */

type Clock = { iso: string; mins: number }

/** Today's date and the minutes since midnight at Halden. */
function zoned(ms: number): Clock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: HALDEN.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(ms))
  const get = (k: string) => parts.find((p) => p.type === k)?.value ?? "0"
  return { iso: `${get("year")}-${get("month")}-${get("day")}`, mins: (Number(get("hour")) % 24) * 60 + Number(get("minute")) }
}

/** Halden's slots ("7:30") are all dinner: minutes since midnight, in the evening. */
const minutesOf = (slot: string) => {
  const [h, m] = slot.split(":").map(Number)
  return ((h % 12) + 12) * 60 + (m || 0)
}

const utcOf = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number)
  return Date.UTC(y, m - 1, d)
}
const longDay = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" })
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

export type Night = { iso: string; word: string; label: string; free: string[]; offset: number }

/** The night `offset` days from today, with the times still free; null when Halden is closed or it is out of reach. */
function nightAt(clock: Clock, offset: number): Night | null {
  if (offset < 0 || offset > AHEAD) return null
  const at = new Date(utcOf(clock.iso) + offset * DAY)
  const dow = at.getUTCDay()
  const day = HALDEN_HOURS.find((h) => h.day === dow)
  if (!day || day.open === null || day.close === null) return null
  const close = day.close
  const taken = BOOKED_SLOTS_BY_DOW[dow] ?? []
  // The last seating is half an hour before the doors close; tonight, only times at least an hour off.
  const free = ALL_RESERVATION_SLOTS.filter((s) => !taken.includes(s) && minutesOf(s) <= close - 30 && (offset > 0 || minutesOf(s) >= clock.mins + 60))
  const name = longDay.format(at)
  const date = shortDate.format(at)
  return {
    iso: at.toISOString().slice(0, 10),
    word: offset === 0 ? "tonight" : offset === 1 ? "tomorrow" : offset < 7 ? name : date,
    label: `${offset === 0 ? "Tonight" : offset === 1 ? "Tomorrow" : name}, ${date}`,
    free,
    offset,
  }
}

const offsetOf = (clock: Clock, iso: string) => Math.round((utcOf(iso) - utcOf(clock.iso)) / DAY)

/** The next `count` nights with a free table, from tonight. */
function nightsAhead(clock: Clock, count: number) {
  const out: Night[] = []
  for (let i = 0; i <= AHEAD && out.length < count; i++) {
    const n = nightAt(clock, i)
    if (n?.free.length) out.push(n)
  }
  return out
}

/** The free time nearest the one asked for (7:30, the hour most people ask for, by default). */
const nearest = (free: string[], want: string) => [...free].sort((a, b) => Math.abs(minutesOf(a) - minutesOf(want)) - Math.abs(minutesOf(b) - minutesOf(want)))[0] ?? null

/**
 * A booking in the making: the party, the night and the time asked for, and what they come to against tonight's
 * clock (`night` and `slot`: the night asked for if it has a free table, else the first that has; the time asked for
 * if it is free, else the nearest that is). Nothing is decided until the browser has read the clock.
 */
export function useBooking(init: { guests?: number; iso?: string | null; time?: string | null } = {}) {
  const now = useNow()
  const clock = useMemo(() => (now ? zoned(now) : null), [now])
  const [guests, setGuests] = useState(() => Math.min(MAX_GUESTS, Math.max(1, Math.round(init.guests ?? 2) || 2)))
  const [iso, setIso] = useState<string | null>(init.iso ?? null)
  const [time, setTime] = useState<string | null>(init.time ?? null)
  const nights = useMemo(() => (clock ? nightsAhead(clock, 7) : []), [clock])
  const picked = useMemo(() => (clock && iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? nightAt(clock, offsetOf(clock, iso)) : null), [clock, iso])
  const night = picked?.free.length ? picked : (nights[0] ?? null)
  const slot = night ? (time && night.free.includes(time) ? time : nearest(night.free, time ?? "7:30")) : null
  /** Whether a date (YYYY-MM-DD) has a free table. */
  const bookable = (day: string) => !!clock && !!nightAt(clock, offsetOf(clock, day))?.free.length
  return { ready: !!clock, guests, setGuests, setIso, setTime, nights, night, slot, cedar: guests >= CEDAR_FROM, bookable }
}

export type Booking = ReturnType<typeof useBooking>

/* Where the party sits ------------------------------------------------------------------------------------------------ */

const ROOMS = [
  {
    id: "two",
    upTo: 2,
    photo: "halden-drinks",
    alt: "Two glasses by candlelight on a dark oak table at Halden",
    name: "A table for two",
    note: "Candlelit, in the dining room. The ten-seat stone bar stays open for walk-ins from 5:30.",
  },
  {
    id: "room",
    upTo: 8,
    photo: "halden-room-dusk",
    alt: "Halden's dining room at dusk, the hearth glowing at the back",
    name: "The dining room",
    note: `${HALDEN.seats} seats around a twelve-foot oak hearth, over the working pier.`,
  },
  {
    id: "cedar",
    upTo: MAX_GUESTS,
    photo: "halden-private",
    alt: "The Cedar Room set for dinner around one long timber table",
    name: "The Cedar Room",
    note: "One twelve-foot timber table for nine to twelve, served family-style from the hearth.",
  },
]

const roomFor = (guests: number) => ROOMS.find((r) => guests <= r.upTo) ?? ROOMS[ROOMS.length - 1]

/* The sentence -------------------------------------------------------------------------------------------------------- */

type Open = "guests" | "night" | "time" | null

/** Halden's home: the sentence as the second screen, its own booking, linking to the reserve page. */
export function HomeBooking({ base }: { base: string }) {
  const booking = useBooking()
  return <BookingSentence base={base} booking={booking} />
}

/** `sister`: shown on Morrow's site, where the tables are at Halden, its sister dining room. */
export function BookingSentence({ base, booking: b, page = false, sister = false }: { base: string; booking: Booking; page?: boolean; sister?: boolean }) {
  const reduce = useReducedMotion()
  const ready = useReady(90)
  const { ref, state } = useReveal<HTMLElement>()
  const [open, setOpen] = useState<Open>(null)
  const [later, setLater] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const fit = useFit(box, ghost, 40, 148)

  const { night, slot, guests, cedar } = b
  const word = guestWord(guests)
  const also = night && slot && !cedar ? night.free.filter((s) => s !== slot).slice(0, 4) : []
  // The reserve page opens on the sentence; on the home page it rises when it scrolls into view.
  const reveal = page ? (ready || reduce ? undefined : "wait") : state === "idle" ? undefined : state
  const Heading = page ? "h1" : "h2"
  const id = page ? "rc-st-page" : "rc-st-home"
  const sentence = `A table for ${word}${night ? `, ${night.word}` : ""}${slot ? ` at ${slot}` : ""}.`
  const query = night && slot ? `?guests=${guests}&date=${night.iso}&time=${slot}` : `?guests=${guests}`

  const alsoFree =
    night && also.length ? (
      <p className="rc-st-also">
        Also free {night.offset === 0 ? "tonight" : night.offset === 1 ? "tomorrow" : `on ${night.word}`}:
        {also.map((s) => (
          <Button key={s} type="button" variant="link" className={cn(BARE, "cursor-pointer")} onClick={() => b.setTime(s)} aria-label={`${s} PM`}>
            {s}
          </Button>
        ))}
      </p>
    ) : null

  return (
    <section ref={ref} className="rc-st" data-page={page ? "" : undefined} data-reveal={reveal} aria-labelledby={id}>
      <div className="rc-st-grid">
        <div className="rc-st-copy">
          <p className="rc-st-kicker">
            <i aria-hidden="true" />
            {sister ? `Dinner at ${HALDEN.name}, our sister dining room` : page ? "Reserve a table" : "Book a table"} · Wood-fire dinner, Tuesday to Sunday from 5:30
          </p>
          <div className="rc-st-say" ref={box}>
            <Heading id={id} className="rc-st-sentence" style={{ "--fit": `${fit}px` } as CSSProperties} aria-label={sentence}>
              <Line n={0}>A table</Line>
              <Line n={1}>
                for{" "}
                <Word label={`Party of ${guests}. Change`} value={word} open={open === "guests"} onOpen={(o) => setOpen(o ? "guests" : null)}>
                  <p className="rc-st-pop-title">How many are coming?</p>
                  <ToggleGroup
                    value={[String(guests)]}
                    onValueChange={(v) => {
                      if (!v[0]) return
                      b.setGuests(Number(v[0]))
                      setOpen(null)
                    }}
                    aria-label="Party size"
                    className="rc-st-pop-grid rc-st-pop-guests"
                    spacing={0}
                  >
                    {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                      <ToggleGroupItem key={n} value={String(n)} className="rc-st-pop-item" aria-label={`${n} ${n === 1 ? "guest" : "guests"}`}>
                        {n}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <p className="rc-st-pop-note">Nine to twelve dine in the Cedar Room, or ask about the whole dining room.</p>
                </Word>
                ,
              </Line>
              <Line n={2}>
                <Word
                  label={night ? `${night.label}. Change` : "Night"}
                  value={night?.word}
                  open={open === "night"}
                  onOpen={(o) => {
                    setOpen(o ? "night" : null)
                    if (!o) setLater(false)
                  }}
                >
                  {later ? (
                    <>
                      <p className="rc-st-pop-title">Pick a date</p>
                      <Calendar
                        mode="single"
                        selected={night ? parseLocalIso(night.iso) : undefined}
                        defaultMonth={night ? parseLocalIso(night.iso) : undefined}
                        onSelect={(d) => {
                          if (!d) return
                          b.setIso(formatIsoLocal(d))
                          setOpen(null)
                          setLater(false)
                        }}
                        disabled={(d) => !b.bookable(formatIsoLocal(d))}
                        className="p-0"
                      />
                    </>
                  ) : (
                    <>
                      <p className="rc-st-pop-title">Which night?</p>
                      <ToggleGroup
                        value={night ? [night.iso] : []}
                        onValueChange={(v) => {
                          if (!v[0]) return
                          b.setIso(v[0])
                          setOpen(null)
                        }}
                        aria-label="Night"
                        orientation="vertical"
                        className="rc-st-pop-list"
                        spacing={0}
                      >
                        {b.nights.map((n) => (
                          <ToggleGroupItem key={n.iso} value={n.iso} className="rc-st-pop-row">
                            <span>{n.label}</span>
                            <small>
                              {n.free.length} {n.free.length === 1 ? "time" : "times"} free
                            </small>
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                      <Button type="button" variant="ghost" className="rc-st-pop-more" onClick={() => setLater(true)}>
                        Another date
                      </Button>
                    </>
                  )}
                  <p className="rc-st-pop-note">Closed Mondays. Tables open thirty days ahead.</p>
                </Word>
              </Line>
              <Line n={3}>
                at{" "}
                <Word label={slot ? `${slot} PM. Change` : "Time"} value={slot ?? undefined} open={open === "time"} onOpen={(o) => setOpen(o ? "time" : null)}>
                  <p className="rc-st-pop-title">{night ? night.label : "Times"}</p>
                  <ToggleGroup
                    value={slot ? [slot] : []}
                    onValueChange={(v) => {
                      if (!v[0]) return
                      b.setTime(v[0])
                      setOpen(null)
                    }}
                    aria-label="Time"
                    className="rc-st-pop-grid rc-st-pop-times"
                    spacing={0}
                  >
                    {ALL_RESERVATION_SLOTS.map((s) => {
                      const free = !!night?.free.includes(s)
                      return (
                        <ToggleGroupItem key={s} value={s} disabled={!free} className="rc-st-pop-item" aria-label={`${s} PM${free ? "" : ", not free"}`}>
                          {s}
                        </ToggleGroupItem>
                      )
                    })}
                  </ToggleGroup>
                  <p className="rc-st-pop-note">Struck through: not free that night. The stone bar keeps ten seats for walk-ins from 5:30.</p>
                </Word>
                .
              </Line>
            </Heading>
            <div className="rc-st-ghost" aria-hidden="true" ref={ghost}>
              <span>A table</span>
              <span>
                for <b>twelve</b>,
              </span>
              <span>
                <b>Wednesday</b>
              </span>
              <span>
                at <b>8:45</b>.
              </span>
            </div>
          </div>
          {page ? (
            alsoFree ? (
              <div className="rc-st-act">{alsoFree}</div>
            ) : null
          ) : (
            <div className="rc-st-act">
              <Button className="rc-st-book" nativeButton={false} render={<Link href={cedar ? to(base, "private-dining") : `${to(base, "reserve")}${query}`} />}>
                {cedar ? "Ask about the Cedar Room" : slot ? `Book ${slot} for ${word}` : "Book a table"}
              </Button>
              {alsoFree}
            </div>
          )}
          <p className="rc-st-status">
            <OpenStatusInline hours={HARBOR.hours} timezone={HARBOR.timezone} showLabel className="text-[13.5px]" />
            <span>&nbsp;· {HARBOR.address}</span>
          </p>
        </div>
        <RoomPhoto guests={guests} reduce={reduce} eager={page} />
      </div>
    </section>
  )
}

function Line({ n, children }: { n: number; children: ReactNode }) {
  return (
    <span className="rc-st-line" style={{ "--n": n } as CSSProperties}>
      <span>{children}</span>
    </span>
  )
}

/** One of the three words that are controls: pressed, it opens its choices; a new value rolls up into place. Until the
 *  browser has read the clock, the night and time words wait unseen. */
function Word({ label, value, open, onOpen, children }: { label: string; value?: string; open: boolean; onOpen: (open: boolean) => void; children: ReactNode }) {
  return (
    <Popover open={open} onOpenChange={onOpen}>
      <PopoverTrigger className="rc-st-word" aria-label={label} data-wait={value ? undefined : ""}>
        <span key={value} className="rc-st-roll">
          {value ?? "tonight"}
        </span>
      </PopoverTrigger>
      <PopoverContent className="rc-st-pop" align="start" sideOffset={10}>
        {children}
      </PopoverContent>
    </Popover>
  )
}

/** Where the party sits. The three rooms' photos are stacked; a new one wipes up over the last. */
function RoomPhoto({ guests, reduce, eager }: { guests: number; reduce: boolean; eager: boolean }) {
  const room = roomFor(guests).id
  const [order, setOrder] = useState<string[]>([room])
  const [last, setLast] = useState(room)
  if (last !== room) {
    setLast(room)
    setOrder((o) => [...o.filter((x) => x !== room), room])
  }
  const layers = useRef<Record<string, HTMLDivElement | null>>({})
  const drawn = useRef(room)
  useEffect(() => {
    if (drawn.current === room) return
    drawn.current = room
    const el = layers.current[room]
    if (!el || reduce) return
    const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)"
    el.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 760, easing: ease })
    el.querySelector("img")?.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 1100, easing: ease })
  }, [room, reduce])
  const current = ROOMS.find((r) => r.id === room)!

  return (
    <figure className="rc-st-photo">
      <div className="rc-st-frame">
        {ROOMS.map((r) => (
          <div
            key={r.id}
            ref={(el) => {
              layers.current[r.id] = el
            }}
            className="rc-st-layer"
            style={{ zIndex: order.indexOf(r.id) + 1 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(r.photo)} alt={r.id === room ? r.alt : ""} width={1400} height={933} loading={eager && r.id === room ? "eager" : "lazy"} />
          </div>
        ))}
      </div>
      <figcaption className="rc-st-caption">
        <b key={current.id}>{current.name}</b>
        <span>{current.note}</span>
      </figcaption>
    </figure>
  )
}
