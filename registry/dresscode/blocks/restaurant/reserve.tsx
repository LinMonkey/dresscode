"use client"

// Table reservation (/reserve): the page opens on the booking sentence, "A table for two, tonight at 7:30." (sentence.tsx),
// whose three words pick the party (1 to 12), the night (the next open nights, or any date up to thirty days ahead) and
// a free time, read in the browser against Halden's hours and booked slots. The home page's sentence arrives here with
// ?guests=&date=&time=. Under it: the guest's details and allergy notes, then the confirmation ("See you <Weekday>,
// <FirstName>") with an .ics download and Change / Cancel. Nine or more are sent to the Cedar Room inquiry instead.
// BACKEND INTEGRATION HOOK: replace `onReserve` below with your Resy / SevenRooms / OpenTable / API call.
import { format } from "date-fns"
import { CalendarPlus, Check } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { BRANDS, type Variant } from "./data"
import { BookingSentence, useBooking } from "./sentence"
import { PageFrame, WRAP } from "./shell"
import { buildReservationIcs, parseLocalIso, to } from "./site"
import { BARE, FIELD, FIELD_LABEL, TEXTAREA } from "./styles"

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


type Asked = { guests: number; date: string | null; time: string | null }

function ReserveFromUrl({ base, variant }: { base: string; variant: Variant }) {
  const q = useSearchParams()
  return <ReserveFlow base={base} variant={variant} asked={{ guests: Number(q.get("guests")) || 2, date: q.get("date"), time: q.get("time") }} />
}

function ReserveFlow({ base, variant, asked }: { base: string; variant: Variant; asked: Asked }) {
  const booking = useBooking({ guests: asked.guests, iso: asked.date, time: asked.time })
  const { night, slot, guests, cedar } = booking
  const activeDate = night ? parseLocalIso(night.iso) : null
  const effectiveTime = slot ?? ""

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [allergies, setAllergies] = useState("")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const [confirmed, setConfirmed] = useState<(ReservationPayload & { confirmationCode: string }) | null>(null)
  const [cancelled, setCancelled] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!activeDate || !effectiveTime) {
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
          <Button
            type="button"
            variant="link"
            onClick={() => {
              setCancelled(false)
              setConfirmed(null)
            }}
            className={cn(BARE, "mt-6 cursor-pointer text-[13px] font-medium text-foreground underline underline-offset-4")}
          >
            Book a different evening
          </Button>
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
            <Button
              type="button"
              variant="link"
              onClick={downloadIcs}
              className={cn(BARE, "inline-flex cursor-pointer items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:underline hover:opacity-75")}
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Add to calendar (.ics)
            </Button>
            <Button
              type="button"
              variant="link"
              onClick={() => setConfirmed(null)}
              className={cn(BARE, "cursor-pointer text-muted-foreground underline underline-offset-4 hover:text-foreground hover:underline")}
            >
              Change reservation
            </Button>
            <Button
              type="button"
              variant="link"
              onClick={() => setCancelled(true)}
              className={cn(BARE, "cursor-pointer text-[color:var(--dc-danger)] underline underline-offset-4 hover:underline hover:opacity-80")}
            >
              Cancel table
            </Button>
          </div>
        </div>
      </section>
    )
  }

  const field = (id: string, label: string, control: React.ReactNode, wide = false) => (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <Label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </Label>
      {control}
    </div>
  )

  return (
    <>
      <BookingSentence base={base} booking={booking} page sister={variant === "cafe"} />
      {cedar ? (
        <section aria-labelledby="res-cedar" className={cn(WRAP, "pb-24")}>
          <div className="grid gap-6 border-t border-border pt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <h2 id="res-cedar" className="dc-h text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight">
                Nine or more dine in the Cedar Room.
              </h2>
              <p className="mt-3 max-w-[40em] text-[14px] leading-relaxed text-muted-foreground">
                Parties of nine to twelve sit around one twelve-foot timber table with a seasonal family-style hearth menu. Send an inquiry through the Private
                Dining page, or ask about the whole dining room.
              </p>
            </div>
            <Button size="lg" className="h-11 px-6 text-[14px]" nativeButton={false} render={<Link href={to(base, "private-dining")} />}>
              Ask about the Cedar Room
            </Button>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className={cn(WRAP, "pb-24")}>
          <div className="grid gap-10 border-t border-border pt-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
            <section aria-labelledby="res-details">
              <h2 id="res-details" className="text-[13px] font-medium text-foreground">
                Your details
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {field(
                  "res-name",
                  "Full name",
                  <Input id="res-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={cn(FIELD, "mt-1.5")} />,
                )}
                {field(
                  "res-email",
                  "Email address",
                  <Input
                    id="res-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={cn(FIELD, "mt-1.5")}
                  />,
                )}
                {field(
                  "res-phone",
                  "Phone number",
                  <Input
                    id="res-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number (optional)"
                    className={cn(FIELD, "mt-1.5")}
                  />,
                )}
                {field(
                  "res-allergies",
                  "Dietary restrictions or allergies",
                  <Input
                    id="res-allergies"
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="Allergies or dietary notes"
                    className={cn(FIELD, "mt-1.5")}
                  />,
                )}
                {field(
                  "res-notes",
                  "Notes for the dining room (optional)",
                  <Textarea
                    id="res-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Occasion, seating preference, or high chair"
                    className={cn(TEXTAREA, "mt-1.5")}
                  />,
                  true,
                )}
              </div>
            </section>

            <aside aria-label="Your table">
              <div className="dc-card p-6">
                <p className="text-[12px] text-muted-foreground">Your table</p>
                <p className="dc-h mt-2 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">{activeDate ? format(activeDate, "EEEE, MMM d") : "Finding a free table"}</p>
                <p className="dc-num mt-1 text-[15px] text-foreground">
                  {effectiveTime ? `${effectiveTime} PM · ` : ""}
                  {guests} {guests === 1 ? "guest" : "guests"}
                </p>
                {error ? (
                  <p role="alert" className="mt-4 text-[13px] text-[color:var(--dc-danger)]">
                    {error}
                  </p>
                ) : null}
                <Button type="submit" size="lg" disabled={busy || !activeDate || !effectiveTime} className="mt-5 h-11 w-full text-[14px]">
                  {busy ? "Confirming…" : "Reserve table"}
                </Button>
                <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                  {variant === "cafe"
                    ? "Reservations are for dinner at our sister room Halden, 22 Pierline Avenue."
                    : "Free changes or cancellation up to 24 hours ahead. Ten bar seats are held nightly for walk-ins."}
                </p>
              </div>
            </aside>
          </div>
        </form>
      )}
    </>
  )
}

export function ReservePage({ base, variant }: { base: string; variant: Variant }) {
  return (
    <PageFrame base={base} variant={variant} current="reserve">
      {/* Until the URL's choice is read, the page shows the sentence's own first choice (two, the first free night). */}
      <Suspense fallback={<ReserveFlow base={base} variant={variant} asked={{ guests: 2, date: null, time: null }} />}>
        <ReserveFromUrl base={base} variant={variant} />
      </Suspense>
    </PageFrame>
  )
}
