"use client"

// Checking the number before it is saved. The field reports a status with every change: "complete" when the
// number has a possible length for its country, or "too-short", "too-long" and "wrong-length". The message waits
// for the first blur, so nobody is told off halfway through typing, then follows each keystroke. A length check is
// sharpest where every number has the same length, as in the United States; where a country has numbers of several
// lengths, like the United Kingdom, one missing a digit or two can still pass.
import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PhoneInput, type PhoneInputDetails } from "@/registry/dresscode/components/phone-input/ui/phone-input"

const names = new Intl.DisplayNames(["en"], { type: "region" })

function problem(details: PhoneInputDetails | null) {
  if (!details || details.status === "empty") return "Enter a phone number for the courier."
  const where = names.of(details.country)
  if (details.status === "too-short") return `${where} numbers are longer than that.`
  if (details.status === "too-long") return `${where} numbers are shorter than that.`
  if (details.status === "wrong-length") return `${where} numbers don't have that many digits.`
  return null
}

export default function PhoneInputValidationExample() {
  const [details, setDetails] = React.useState<PhoneInputDetails | null>(null)
  const [touched, setTouched] = React.useState(false)
  const [saved, setSaved] = React.useState<string | null>(null)
  const error = problem(details)
  const showError = touched && error

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (error || !details) return
    setSaved(details.e164)
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-sm">
      <FieldGroup className="gap-4">
        <Field data-invalid={showError ? true : undefined}>
          <FieldLabel htmlFor="validation-phone">Phone for the courier</FieldLabel>
          <PhoneInput
            id="validation-phone"
            defaultCountry="US"
            onValueChange={(_, next) => {
              setDetails(next)
              setSaved(null)
            }}
            onBlur={() => setTouched(true)}
            aria-invalid={showError ? true : undefined}
            aria-describedby={showError ? "validation-phone-error" : "validation-phone-hint"}
          />
          {showError ? (
            <FieldError id="validation-phone-error">{error}</FieldError>
          ) : (
            <FieldDescription id="validation-phone-hint">They text when they&apos;re ten minutes away.</FieldDescription>
          )}
        </Field>
        <Button type="submit" className="w-fit">
          Save
        </Button>
        {saved && (
          <p role="status" className="flex items-center gap-2 text-sm">
            <CheckIcon className="size-4 text-primary" aria-hidden />
            Saved as <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{saved}</code>
          </p>
        )}
      </FieldGroup>
    </form>
  )
}
