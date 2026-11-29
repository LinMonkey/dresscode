"use client"

// Table reservation flow (/reserve — matching R-R):
// 1. Party size (1–8, with 9+ guided to /private-dining) + shadcn Calendar (react-day-picker)
//    disabling past dates and closed days (Mondays). Dates are computed client-side from today
//    so static builds never bake a stale date and SSR/CSR never triggers hydration warnings.
// 2. Available dinner slots from data.ts hours & simulated booked list (booked slots struck through & disabled)
// 3. Guest contact details + allergy notes -> Confirmation ("See you <Weekday>, <FirstName>") with .ics download
//    and Change / Cancel actions.
// BACKEND INTEGRATION HOOK: replace `onReserve` below with your Resy / SevenRooms / OpenTable / API call.
import { format } from "date-fns"
import { CalendarPlus, Check } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useMemo, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

import { ALL_RESERVATION_SLOTS, BOOKED_SLOTS_BY_DOW, BRANDS, HALDEN_HOURS, type Variant } from "./data"
import { PageFrame, PageIntro, WRAP } from "./shell"
import { buildReservationIcs, nextOpenDaysFromIso, parseLocalIso, to } from "./site"
import { useTodayIso } from "./ui"

export type ReservationPayload = {
  guests: number
  date: Date
  isoDate: string
  time: string
  name: string
  email: string
  phone: string
  allergies: string
  notes: string
}

/**
 * HOOK: Replace this function with your reservation backend (e.g. Resy, SevenRooms, OpenTable,
 * or a Next.js Route Handler). Returning `{ confirmationCode }` advances the UI to the confirmation state.
 */
async function onReserve(payload: ReservationPayload): Promise<{ confirmationCode: string }> {
  await new Promise((r) => setTimeout(r, 350))
  const code = `HD-${payload.isoDate.slice(5).replace("-", "")}-${Math.floor(100 + Math.random() * 899)}`
  return { confirmationCode: code }
}

const INPUT =
  "h-11 w-full rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-[color:var(--ring)] focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)]/20"

function ReserveFlowInner({ base, variant }: { base: string; variant: Variant }) {
  const searchParams = useSearchParams()
  const todayIso = useTodayIso(BRANDS.restaurant.timezone)

  const initialGuests = Math.min(8, Math.max(1, Number(searchParams.get("guests")) || 2))
  const paramDateIso = searchParams.get("date")
  const initialTime = searchParams.get("time") || "7:30"

  const todayDate = useMemo(() => (todayIso ? parseLocalIso(todayIso) : null), [todayIso])

  const defaultDate = useMemo(() => {
    if (!todayIso || !todayDate) return null
    if (paramDateIso && /^\d{4}-\d{2}-\d{2}$/.test(paramDateIso)) {
      const candidate = parseLocalIso(paramDateIso)
      if (candidate >= todayDate && candidate.getDay() !== 1) return candidate
    }
    const nextOpen = nextOpenDaysFromIso(HALDEN_HOURS, todayIso, 1)[0]
    return nextOpen ? parseLocalIso(nextOpen.iso) : todayDate
  }, [todayIso, todayDate, paramDateIso])

  const [guests, setGuests] = useState<number>(initialGuests)
  const [pickedDate, setPickedDate] = useState<Date | null>(null)
  const [time, setTime] = useState<string>(initialTime)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [allergies, setAllergies] = useState("")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const [confirmed, setConfirmed] = useState<(ReservationPayload & { confirmationCode: string }) | null>(null)
  const [cancelled, setCancelled] = useState(false)

  const activeDate = pickedDate ?? defaultDate
  const booked = useMemo(
    () => new Set(activeDate ? (BOOKED_SLOTS_BY_DOW[activeDate.getDay()] ?? []) : []),
    [activeDate],
  )
  const isClosedDay = activeDate ? activeDate.getDay() === 1 : false
  const effectiveTime = booked.has(time) ? (ALL_RESERVATION_SLOTS.find((s) => !booked.has(s)) ?? "") : time

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!activeDate || isClosedDay || !effectiveTime) {
      setError("Please choose an open evening and an available time.")
      return
    }
    if (!name.trim()) {
      setError("Please enter your name.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.")
      return
    }
    setError("")
    setBusy(true)
    const payload: ReservationPayload = {
      guests,
      date: activeDate,
      isoDate: format(activeDate, "yyyy-MM-dd"),
      time: effectiveTime,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      allergies: allergies.trim(),
      notes: notes.trim(),
    }
    const { confirmationCode } = await onReserve(payload)
    setBusy(false)
    setCancelled(false)
    setConfirmed({ ...payload, confirmationCode })
  }

  const downloadIcs = () => {
    if (!confirmed) return
    const ics = buildReservationIcs({
      brandName: BRANDS.restaurant.name,
      address: BRANDS.restaurant.address,
      guestName: confirmed.name,
      guests: confirmed.guests,
      isoDate: confirmed.isoDate,
      timeLabel: confirmed.time,
    })
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `halden-reservation-${confirmed.isoDate}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (cancelled) {
    return (
      <section className={cn(WRAP, "py-20")}>
        <div className="mx-auto max-w-[520px] border-y border-border py-14 text-center">
          <h2 className="dc-h text-[clamp(2rem,4vw,3rem)] leading-tight">Reservation cancelled</h2>
          <p className="mt-3 text-[14px] text-muted-foreground">
            Your table has been released. We hope to welcome you another evening soon.
          </p>
          <button
            type="button"
            onClick={() => {
              setCancelled(false)
              setConfirmed(null)
            }}
            className="mt-6 cursor-pointer text-[13px] font-medium text-foreground underline underline-offset-4"
          >
            Book a different evening
          </button>
        </div>
      </section>
    )
  }

  if (confirmed) {
    const firstName = confirmed.name.split(" ")[0]
    const dayName = format(confirmed.date, "EEEE")
    const shortDate = format(confirmed.date, "EEE, MMM d")
    return (
      <section className={cn(WRAP, "py-16 sm:py-24")} aria-live="polite">
        <div className="mx-auto max-w-[600px] border-y border-border py-14">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-4" aria-hidden="true" />
          </span>
          <h2 className="dc-h mt-6 text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[0.98]">
            See you {dayName}, {firstName}.
          </h2>
          <p className="dc-num mt-5 text-[16px] text-foreground">
            {confirmed.guests} {confirmed.guests === 1 ? "guest" : "guests"} · {confirmed.time} PM · {shortDate}
          </p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Confirmation {confirmed.confirmationCode} sent to {confirmed.email} · {BRANDS.restaurant.address}
          </p>
          {confirmed.allergies ? (
            <p className="mt-3 text-[13px] text-muted-foreground">Kitchen note: {confirmed.allergies}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-6 text-[13px]">
            <button
              type="button"
              onClick={downloadIcs}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:opacity-75"
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Add to calendar (.ics)
            </button>
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="cursor-pointer text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Change reservation
            </button>
            <button
              type="button"
              onClick={() => setCancelled(true)}
              className="cursor-pointer text-[color:var(--dc-danger)] underline underline-offset-4 hover:opacity-80"
            >
              Cancel table
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={cn(WRAP, "pb-24")}>
      <div className="grid gap-12 lg:grid-cols-3 lg:gap-10">
        {/* Panel 1: Party size & Calendar */}
        <section aria-labelledby="res-step-1" className="border-t border-border pt-6">
          <h2 id="res-step-1" className="text-[13px] font-medium text-foreground">
            Party size & date
          </h2>

          <div className="mt-5">
            <p className="text-[12px] text-muted-foreground">Guests</p>
            <div className="mt-2 grid grid-cols-8 gap-1" role="radiogroup" aria-label="Number of guests">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                const selected = guests === n
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setGuests(n)}
                    className={cn(
                      "dc-num h-10 cursor-pointer rounded-[var(--radius)] text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]",
                      selected
                        ? "bg-foreground text-background font-medium shadow-[inset_0_0_0_2px_var(--foreground)]"
                        : "text-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted",
                    )}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-[12px] text-muted-foreground">
              Nine or more guests?{" "}
              <Link href={to(base, "private-dining")} className="text-foreground underline underline-offset-4">
                Book the Cedar Room →
              </Link>
            </p>
          </div>

          <div className="mt-6 overflow-x-auto">
            {activeDate && todayDate ? (
              <Calendar
                mode="single"
                selected={activeDate}
                onSelect={(d) => d && setPickedDate(d)}
                defaultMonth={activeDate}
                disabled={(d) => d < todayDate || d.getDay() === 1}
                className="rounded-[var(--dc-radius-card)] border border-border bg-card p-3"
              />
            ) : (
              <div className="flex min-h-[296px] items-center justify-center rounded-[var(--dc-radius-card)] border border-border bg-card p-6 text-[13px] text-muted-foreground">
                Loading open dates…
              </div>
            )}
            <p className="mt-2 text-[12px] text-muted-foreground">Closed Mondays. Dinner service from 5:30 PM.</p>
          </div>
        </section>

        {/* Panel 2: Time selection */}
        <section aria-labelledby="res-step-2" className="border-t border-border pt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="res-step-2" className="text-[13px] font-medium text-foreground">
              Select a time
            </h2>
            <span className="text-[12px] text-muted-foreground">
              {activeDate ? format(activeDate, "EEE, MMM d") : "Dinner service"}
            </span>
          </div>

          {!activeDate ? (
            <p className="mt-6 text-[14px] text-muted-foreground">
              Select a date to view available dinner seating times.
            </p>
          ) : isClosedDay ? (
            <p className="mt-6 text-[14px] text-muted-foreground">
              Halden is closed on Mondays. Please pick Tuesday through Sunday on the calendar.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-border border-y border-border" role="radiogroup" aria-label="Available seating times">
              {ALL_RESERVATION_SLOTS.map((slot) => {
                const full = booked.has(slot)
                const selected = !full && effectiveTime === slot
                return (
                  <li key={slot}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={full}
                      onClick={() => setTime(slot)}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)]",
                        full
                          ? "cursor-not-allowed text-muted-foreground/45 line-through"
                          : selected
                            ? "cursor-pointer bg-muted font-medium text-foreground shadow-[inset_2px_0_0_0_var(--dc-primary)]"
                            : "cursor-pointer text-foreground hover:bg-muted/60",
                      )}
                    >
                      <span className="dc-num text-[17px]">{slot} PM</span>
                      <span className="text-[12px] text-muted-foreground">
                        {full ? "Booked" : selected ? "Selected" : "Dining room"}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Panel 3: Guest details */}
        <section aria-labelledby="res-step-3" className="border-t border-border pt-6">
          <h2 id="res-step-3" className="text-[13px] font-medium text-foreground">
            Your details
          </h2>

          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor="res-name" className="block text-[12px] text-muted-foreground">
                Full name
              </label>
              <input
                id="res-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={cn(INPUT, "mt-1.5")}
              />
            </div>

            <div>
              <label htmlFor="res-email" className="block text-[12px] text-muted-foreground">
                Email address
              </label>
              <input
                id="res-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={cn(INPUT, "mt-1.5")}
              />
            </div>

            <div>
              <label htmlFor="res-phone" className="block text-[12px] text-muted-foreground">
                Phone number
              </label>
              <input
                id="res-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number (optional)"
                className={cn(INPUT, "mt-1.5")}
              />
            </div>

            <div>
              <label htmlFor="res-allergies" className="block text-[12px] text-muted-foreground">
                Dietary restrictions or allergies
              </label>
              <input
                id="res-allergies"
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Allergies or dietary notes"
                className={cn(INPUT, "mt-1.5")}
              />
            </div>

            <div>
              <label htmlFor="res-notes" className="block text-[12px] text-muted-foreground">
                Notes for the dining room (optional)
              </label>
              <textarea
                id="res-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Occasion, seating preference, or high chair"
                className={cn(INPUT, "mt-1.5 h-auto py-2.5")}
              />
            </div>

            {error ? (
              <p role="alert" className="text-[13px] text-[color:var(--dc-danger)]">
                {error}
              </p>
            ) : null}

            <div className="border-t border-border pt-4">
              <p className="dc-num text-[13px] text-muted-foreground">
                {guests} {guests === 1 ? "guest" : "guests"}
                {activeDate ? ` · ${format(activeDate, "EEE, MMM d")}` : ""}
                {effectiveTime ? ` · ${effectiveTime} PM` : ""}
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={busy || isClosedDay || !activeDate}
                className="mt-4 h-11 w-full text-[14px]"
              >
                {busy ? "Confirming…" : "Reserve table"}
              </Button>
              <p className="mt-3 text-[12px] text-muted-foreground">
                {variant === "cafe"
                  ? "Reservations are for dinner at our sister room Halden, 22 Pierline Avenue."
                  : "Free changes or cancellation up to 24 hours ahead. Ten bar seats are held nightly for walk-ins."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </form>
  )
}

export function ReservePage({ base, variant }: { base: string; variant: Variant }) {
  return (
    <PageFrame base={base} variant={variant} current="reserve">
      <PageIntro
        title="Reserve a table"
        lead="Wood-fire dinner in Harbor Point, Tuesday through Sunday from 5:30 PM."
      />
      <Suspense fallback={<div className={cn(WRAP, "py-12 text-[14px] text-muted-foreground")}>Loading reservation calendar…</div>}>
        <ReserveFlowInner base={base} variant={variant} />
      </Suspense>
    </PageFrame>
  )
}
