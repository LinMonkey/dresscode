"use client"

// Hero, "Paid": the promise across the theme's band in one line as wide as the page, the sentence and the one action
// under it, and what was paid this month on the right. Below the band one real invoice lies on a table: when the page
// opens it is sent, opened, nudged three days before it is due and paid a day early; the stamp comes down in the
// theme's button color and the month's figure on the band rolls from $40,760 to $48,210. "Send it again" plays it
// once more. With reduced motion the invoice is simply paid and the figure already counted; without JavaScript it
// waits, unpaid, with every part in view. CSS: PAID_CSS (paid-css.ts) and the opening in landing.tsx.
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { FitHeadline, Figure, INVOICE, InvoicePaper, LIFE, LifeStep, useOnScreen, usePhone, useReady, useReducedMotion } from "./paid"
import { Photo } from "./photos"
import { MonthBars, PAID_MONTHS, moneyShort } from "./product-preview"
import { Container, Marked, type Mark } from "./shared"

/** When each step of the invoice's life lands, from the moment it is sent (ms). */
const AT = [0, 1100, 2200, 3400]
const NOV_AFTER = PAID_MONTHS[PAID_MONTHS.length - 1].amount
const NOV_BEFORE = NOV_AFTER - INVOICE.total

export function Hero({ mark = "none" }: { mark?: Mark }) {
  const root = useRef<HTMLElement>(null)
  const ready = useReady()
  const still = useReducedMotion()
  const phone = usePhone()
  const onScreen = useOnScreen(root)
  // -1: not sent yet; 0 to 3: the steps of LIFE that have happened.
  const [step, setStep] = useState(-1)
  const [run, setRun] = useState(0)

  // With reduced motion the invoice starts paid; "Send it again" still steps through it, without the motion.
  const waiting = still && run === 0
  useEffect(() => {
    if (!ready || !onScreen || waiting) return
    // The first time it waits for the opening; "Send it again" starts at once.
    const lead = run === 0 ? 1500 : 450
    const timers = AT.map((ms, i) => setTimeout(() => setStep((s) => Math.max(s, i)), lead + ms))
    return () => timers.forEach(clearTimeout)
  }, [ready, onScreen, waiting, run])

  const shown = waiting ? LIFE.length - 1 : step
  const paid = shown >= LIFE.length - 1
  const now = paid ? NOV_AFTER : NOV_BEFORE
  const replay = () => {
    setStep(-1)
    setRun((r) => r + 1)
  }

  const onTime = <Marked mark={mark}>on time</Marked>
  const lines = phone ? ["Get paid", <>{onTime}.</>] : [<>Get paid {onTime}.</>]

  return (
    <section ref={root} aria-labelledby="top" className="op">
      <div className="op-band dc-band">
        <Container className="op-head">
          <FitHeadline id="top" lines={lines} min={44} max={phone ? 120 : 172} className="op-title" />
          <div className="op-row">
            <p className="orbit-fade op-say">Orbit sends the invoice, nudges the late ones in your own words and tells you what is left for the month.</p>
            <div className="orbit-fade op-signup">
              <div className="op-acts">
                <Button size="lg" className="op-cta">
                  Start free
                </Button>
                <a href="#faq" className="op-demo">
                  Book a demo
                </a>
              </div>
              <p className="op-fine">Free for your first three clients. No card needed.</p>
            </div>
            <div className="op-month" aria-live="polite">
              <p className="op-dot-label">
                <span className="op-dot" aria-hidden="true" /> Paid to you in November
              </p>
              <Figure value={moneyShort(now)} className="op-month-fig" />
              <MonthBars now={now} names={false} className="op-month-bars" />
            </div>
          </div>
        </Container>
      </div>
      <div className="op-table">
        <div className="op-photo">
          <Photo name="receipt" priority sizes="100vw" />
        </div>
        <Container className="op-table-in">
          <ol className="op-life" aria-label={`What happened to ${INVOICE.id}`}>
            {LIFE.map((l, i) => (
              <LifeStep key={l.key} what={l.what} when={l.when} done={i <= shown} index={i} />
            ))}
          </ol>
          <div className="op-paper-at">
            <InvoicePaper sent={shown >= 0} paid={paid} onSend={() => (paid ? replay() : setStep((s) => Math.max(s, 0)))} />
          </div>
        </Container>
      </div>
    </section>
  )
}
