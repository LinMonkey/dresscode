"use client"

// In a form: with `name`, the choice posts like a radio input, and a label above it names the group.
// The delivery note and the total follow the choice; submitting shows what the form sends.
import * as React from "react"
import { StoreIcon, TruckIcon, ZapIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const OPTIONS = {
  standard: { label: "Standard", icon: TruckIcon, price: 0, note: "Free on orders over $75. Arrives in 3 to 5 business days." },
  express: { label: "Express", icon: ZapIcon, price: 15, note: "$15. Arrives in 1 to 2 business days; orders placed before 1 PM Pacific ship the same day." },
  pickup: { label: "Pickup", icon: StoreIcon, price: 0, note: "Free. Pick it up at 2240 NW Raleigh Street, Portland; we email you when it's ready." },
}
type Option = keyof typeof OPTIONS

const SUBTOTAL = 223

export default function SegmentedControlForm() {
  const [delivery, setDelivery] = React.useState<Option>("standard")
  const [sent, setSent] = React.useState<string | null>(null)

  return (
    <form
      className="grid w-full max-w-md gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
      }}
    >
      <Field>
        <FieldLabel id="delivery-label">Delivery</FieldLabel>
        <SegmentedControl
          name="delivery"
          value={delivery}
          onValueChange={(value) => setDelivery(value as Option)}
          aria-labelledby="delivery-label"
          aria-describedby="delivery-note"
          className="w-full"
          size="lg"
        >
          {(Object.keys(OPTIONS) as Option[]).map((key) => {
            const option = OPTIONS[key]
            return (
              <SegmentedControlItem key={key} value={key}>
                <option.icon />
                {option.label}
              </SegmentedControlItem>
            )
          })}
        </SegmentedControl>
        <FieldDescription id="delivery-note">{OPTIONS[delivery].note}</FieldDescription>
      </Field>
      <div className="flex items-center justify-between border-t pt-4 text-sm">
        <span className="text-muted-foreground">Total</span>
        <span className="text-lg font-semibold tabular-nums">${(SUBTOTAL + OPTIONS[delivery].price).toFixed(2)}</span>
      </div>
      <Button type="submit">Continue to payment</Button>
      {sent && (
        <pre role="status" className="rounded-lg bg-muted px-3 py-2 font-mono text-xs">
          {sent}
        </pre>
      )}
    </form>
  )
}
