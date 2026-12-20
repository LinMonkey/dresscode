"use client"

// An invoice that gets its "Paid" stamp the moment it is marked as paid, and loses it on undo. The stamp is the
// picture; the badge and the button say the same thing in text.
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Stamp } from "@/registry/dresscode/components/stamp/ui/stamp"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const LINES = [
  { what: "Brand workshop, two days", amount: 3200 },
  { what: "Logo and type system", amount: 2400 },
  { what: "Launch page design", amount: 1850 },
]
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" })

export default function StampInvoice() {
  const [paid, setPaid] = useState(false)
  const total = LINES.reduce((s, l) => s + l.amount, 0)
  return (
    <Card className="relative mx-auto w-full max-w-lg gap-0 overflow-visible p-6 pb-10 sm:p-8 sm:pb-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[13px] text-muted-foreground">Invoice 0042</div>
          <div className="mt-1 text-2xl leading-tight" style={display}>
            Northwind Studio
          </div>
          <div className="mt-1 text-sm text-muted-foreground">Due December 30, 2026</div>
        </div>
        <Badge variant={paid ? "default" : "outline"} className="shrink-0">
          {paid ? "Paid" : "Open"}
        </Badge>
      </div>
      <Separator className="my-5" />
      <ul className="grid gap-3 text-sm">
        {LINES.map((l) => (
          <li key={l.what} className="flex justify-between gap-4">
            <span className="text-muted-foreground">{l.what}</span>
            <span className="tabular-nums">{money(l.amount)}</span>
          </li>
        ))}
      </ul>
      <Separator className="my-5" />
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm text-muted-foreground">Total</span>
        <span className="text-2xl tabular-nums" style={display}>
          {money(total)}
        </span>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {paid ? (
          <Button variant="outline" onClick={() => setPaid(false)}>
            Undo
          </Button>
        ) : (
          <Button onClick={() => setPaid(true)}>Mark as paid</Button>
        )}
      </div>
      <Stamp
        stamped={paid}
        caption="Received with thanks"
        ring={["Northwind", "Received"]}
        size={230}
        tilt={-11}
        className="top-[87%] left-[58%] max-sm:left-[64%] max-sm:scale-[0.86]"
      >
        Paid
      </Stamp>
    </Card>
  )
}
