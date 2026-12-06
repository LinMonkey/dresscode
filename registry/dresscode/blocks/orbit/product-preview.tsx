// The Orbit app as the landing page draws it, with plain markup: the overview's field (what was paid this month,
// one big figure on the theme's band, the sentence that says what is still out, and the twelve month bars). It is a
// picture of the product, so it is hidden from screen readers; the copy around it says what it shows.
// The sample studio is the dashboard's (orbit-app): Ruiz Studio, so the landing page and the app tell the same numbers.
// Server-safe on purpose (no hooks): the dashboard template imports MONTHS, THIS_YEAR and LAST_YEAR from this file.
import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

/** The year so far, for the dashboard's reports (orbit-app/data.ts reads these three). */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
export const THIS_YEAR = [18, 22, 19, 26, 24, 30, 28, 33, 31, 38, 42]
export const LAST_YEAR = [15, 16, 18, 17, 20, 21, 22, 21, 25, 24, 27]

export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
export const moneyShort = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

/** Paid to the studio month by month over the last twelve months, November (so far) last. */
export const PAID_MONTHS = [
  { short: "Dec", amount: 29840 },
  { short: "Jan", amount: 18300 },
  { short: "Feb", amount: 22150 },
  { short: "Mar", amount: 19480 },
  { short: "Apr", amount: 26020 },
  { short: "May", amount: 24360 },
  { short: "Jun", amount: 30110 },
  { short: "Jul", amount: 28440 },
  { short: "Aug", amount: 33290 },
  { short: "Sep", amount: 31150 },
  { short: "Oct", amount: 42890 },
  { short: "Nov", amount: 48210 },
]

/** What is still out this month, as the overview's sentence says it. */
export const OPEN = {
  total: 9860,
  count: 5,
  late: [
    { client: "Kato & Lee", days: 4 },
    { client: "Pellucid Health", days: 15 },
  ],
}

/**
 * The twelve months as the app's bars, on the band: this month in the band's button color. `now` replaces this
 * month's amount (the hero grows it when an invoice is paid); `names` writes the month in each bar.
 */
export function MonthBars({ now, names = true, className }: { now?: number; names?: boolean; className?: string }) {
  const values = PAID_MONTHS.map((m, i) => (i === PAID_MONTHS.length - 1 && now !== undefined ? now : m.amount))
  const top = Math.max(...PAID_MONTHS.map((m) => m.amount))
  return (
    <div aria-hidden="true" className={cn("op-bars", className)} style={{ "--n": values.length } as CSSProperties}>
      {values.map((v, i) => (
        <span key={PAID_MONTHS[i].short} className="op-bar" data-on={i === values.length - 1} style={{ "--h": v / top, "--i": i } as CSSProperties}>
          <span className="op-col" />
          {names ? <span className="op-bar-name">{PAID_MONTHS[i].short}</span> : null}
        </span>
      ))}
    </div>
  )
}

/** The overview's field: November's figure on the band, the sentence and the bars, as the dashboard opens. */
export function ProductPreview({ className }: { className?: string }) {
  const [first, second] = OPEN.late
  return (
    <div aria-hidden="true" className={cn("op-field dc-band", className)}>
      <div className="op-field-top">
        <span className="op-dot-label">
          <span className="op-dot" /> Paid to you in November, so far
        </span>
        <span>Up 12.4% on October</span>
      </div>
      <p className="op-field-fig dc-h">{moneyShort(PAID_MONTHS[PAID_MONTHS.length - 1].amount)}</p>
      <p className="op-field-say">
        <b>{moneyShort(OPEN.total)}</b> more is on its way from <u>{OPEN.count} invoices</u>. <b>2 are late</b>: {first.client} by {first.days} days and {second.client} by{" "}
        {second.days}.
      </p>
      <MonthBars className="op-field-bars" />
    </div>
  )
}
