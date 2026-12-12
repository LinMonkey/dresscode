"use client"

// The country from the browser's language. "en-GB" names a region outright; a bare "de" or "ja" doesn't, so
// Intl.Locale's maximize() fills in the likeliest one (Germany, Japan). The server can't know the language, so the
// first paint shows the default country and the browser's pick follows. Choosing a country by hand wins after
// that. The list under the field tries the same rule on other languages.
import * as React from "react"
import { getCountries, type CountryCode } from "libphonenumber-js/min"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PhoneInput } from "@/registry/dresscode/components/phone-input/ui/phone-input"

const SUPPORTED = new Set<string>(getCountries())
const names = new Intl.DisplayNames(["en"], { type: "region" })
const SAMPLES = ["en-GB", "de", "fr-CA", "ja", "pt-BR", "es-MX", "hi-IN"]

function regionOf(language: string): CountryCode | null {
  try {
    const region = new Intl.Locale(language).maximize().region
    return region && SUPPORTED.has(region) ? (region as CountryCode) : null
  } catch {
    return null
  }
}

const noSubscribe = () => () => {}

export default function PhoneInputLocaleExample() {
  const browser = React.useSyncExternalStore(
    noSubscribe,
    () => navigator.languages?.[0] ?? navigator.language ?? null,
    () => null,
  )
  const [language, setLanguage] = React.useState<string | null>(null)
  const [picked, setPicked] = React.useState<CountryCode | null>(null)
  const tried = language ?? browser
  const fromLanguage = tried ? regionOf(tried) : null
  const country = picked ?? fromLanguage ?? "US"
  const languages = [...new Set([browser, ...SAMPLES].filter((l): l is string => Boolean(l)))]

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <FieldLabel htmlFor="locale-phone">Phone</FieldLabel>
        <PhoneInput id="locale-phone" country={country} onCountryChange={setPicked} aria-describedby="locale-phone-hint" />
        <FieldDescription id="locale-phone-hint" aria-live="polite">
          {picked
            ? `You chose ${names.of(picked)}.`
            : fromLanguage
              ? `${names.of(fromLanguage)}, from the language ${tried}.`
              : "United States until the browser's language is known."}
        </FieldDescription>
      </Field>
      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Label htmlFor="locale-language" className="font-normal text-muted-foreground">
          Try a browser language
        </Label>
        <Select
          value={tried ?? ""}
          onValueChange={(value) => {
            setLanguage(value as string)
            setPicked(null)
          }}
        >
          <SelectTrigger id="locale-language" size="sm" className="w-36 font-mono">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((l) => (
              <SelectItem key={l} value={l} className="font-mono">
                {l === browser ? `${l} (yours)` : l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
