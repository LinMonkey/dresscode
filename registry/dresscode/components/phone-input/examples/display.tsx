"use client"

// Showing numbers you already have. Store them as E.164 and format them when you draw them: national for people
// in your own country, international for everyone else, which is how a phone dials them from here. The flag comes
// from the same CountryFlag the field uses, and each number is a tel: link. The numbers are from ranges set aside
// for fiction (555-01xx in North America, 020 7946 0xxx in London, 0491 570 xxx in Australia).
import * as React from "react"
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min"
import { PhoneIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CountryFlag } from "@/registry/dresscode/components/phone-input/ui/phone-input"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const HOME: CountryCode = "US"

const CLIENTS = [
  { name: "Ines Okafor", company: "Okafor Studio, New York", phone: "+12125550147" },
  { name: "Lena Ford", company: "Ford & Daughters, Toronto", phone: "+14165550198" },
  { name: "Theo Brandt", company: "Brandt Bakery, London", phone: "+442079460321" },
  { name: "Sam Achebe", company: "Achebe Surf Co., Sydney", phone: "+61491570156" },
]

type Style = "local" | "international" | "e164"

function show(phone: string, style: Style) {
  const number = parsePhoneNumberFromString(phone)
  if (!number) return { text: phone, href: `tel:${phone}`, country: undefined }
  const text = style === "e164" ? number.number : style === "local" && number.country === HOME ? number.formatNational() : number.formatInternational()
  return { text, href: number.getURI(), country: number.country }
}

export default function PhoneInputDisplayExample() {
  const [style, setStyle] = React.useState<Style>("local")

  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <CardTitle>Clients</CardTitle>
          <CardDescription>Your workspace is in the United States.</CardDescription>
        </div>
        <SegmentedControl value={style} onValueChange={(next) => setStyle(next as Style)} size="sm" aria-label="Number format">
          <SegmentedControlItem value="local">Local</SegmentedControlItem>
          <SegmentedControlItem value="international">Intl</SegmentedControlItem>
          <SegmentedControlItem value="e164">E.164</SegmentedControlItem>
        </SegmentedControl>
      </CardHeader>
      <CardContent>
        <ul className="divide-y rounded-lg border">
          {CLIENTS.map((client) => {
            const shown = show(client.phone, style)
            return (
              <li key={client.phone} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{client.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{client.company}</p>
                </div>
                <a
                  href={shown.href}
                  className="inline-flex items-center gap-2 rounded-md text-sm whitespace-nowrap tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {shown.country ? <CountryFlag country={shown.country} /> : <PhoneIcon className="size-3.5" aria-hidden />}
                  {shown.text}
                </a>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
