"use client"

// Flag only. With compact the picker button drops the calling code, which leaves room for the number on a narrow
// row: here a phone field and a button share one line under an order page's "track it by text" note. Screen readers
// still hear the country and its code from the button's label.
import * as React from "react"
import { SmartphoneIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PhoneInput, type PhoneInputDetails } from "@/registry/dresscode/components/phone-input/ui/phone-input"

export default function PhoneInputCompactExample() {
  const [details, setDetails] = React.useState<PhoneInputDetails | null>(null)
  const [sentTo, setSentTo] = React.useState<string | null>(null)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (details?.status === "complete") setSentTo(details.national)
  }

  return (
    <div className="flex w-full max-w-md items-start gap-4 rounded-xl border bg-card p-4 text-card-foreground">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted">
        <SmartphoneIcon className="size-5 text-muted-foreground" aria-hidden />
      </span>
      <div className="grid min-w-0 flex-1 gap-3">
        <div>
          <p id="compact-title" className="font-medium">
            Track your order by text
          </p>
          <p className="text-sm text-muted-foreground">We&apos;ll text you when it ships, with the tracking link.</p>
        </div>
        <form onSubmit={submit} className="flex flex-wrap gap-2">
          <PhoneInput
            compact
            aria-labelledby="compact-title"
            className="min-w-44 flex-1"
            onValueChange={(_, next) => {
              setDetails(next)
              setSentTo(null)
            }}
          />
          <Button type="submit" disabled={details?.status !== "complete"}>
            Text me
          </Button>
        </form>
        <p role="status" className="text-sm text-muted-foreground empty:hidden">
          {sentTo ? `Sent to ${sentTo}.` : ""}
        </p>
      </div>
    </div>
  )
}
