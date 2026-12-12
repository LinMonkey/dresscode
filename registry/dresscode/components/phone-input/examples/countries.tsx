"use client"

// A shop that only delivers to Germany, Austria and Switzerland, in German. countries= cuts the picker down to
// those three, labels= gives their German names (from Intl.DisplayNames, so nothing is typed out by hand) and
// searchPlaceholder= translates the search box. The calling codes and the formatting stay the same in any language.
import * as React from "react"
import { type CountryCode } from "libphonenumber-js/min"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { PhoneInput } from "@/registry/dresscode/components/phone-input/ui/phone-input"

const DELIVERY: CountryCode[] = ["DE", "AT", "CH"]
const german = new Intl.DisplayNames(["de"], { type: "region" })
const LABELS = Object.fromEntries(DELIVERY.map((c) => [c, german.of(c) ?? c])) as Partial<Record<CountryCode, string>>

export default function PhoneInputCountriesExample() {
  const [country, setCountry] = React.useState<CountryCode>("DE")

  return (
    <Card lang="de" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Lieferung</CardTitle>
        <CardDescription>Wir liefern nach Deutschland, Österreich und in die Schweiz.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="countries-phone">Telefon für den Paketdienst</FieldLabel>
          <PhoneInput
            id="countries-phone"
            country={country}
            onCountryChange={setCountry}
            countries={DELIVERY}
            labels={LABELS}
            searchPlaceholder="Land oder Vorwahl"
            aria-describedby="countries-phone-hint"
          />
          <FieldDescription id="countries-phone-hint">Lieferland: {LABELS[country]}. Nur für Rückfragen zur Zustellung.</FieldDescription>
        </Field>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Weiter zur Zahlung</Button>
      </CardFooter>
    </Card>
  )
}
