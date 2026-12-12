"use client"

// A sign-up form. The phone field posts E.164 under name="phone" through its hidden input, so the submit
// handler reads it like any other field: "+14155550132", whatever the person typed or pasted. Try pasting
// "+44 20 7946 0958": the country switches to the United Kingdom and the rest is shown the British way.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/registry/dresscode/components/phone-input/ui/phone-input"

export default function PhoneInputSignupExample() {
  const [sent, setSent] = React.useState<string | null>(null)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSent(JSON.stringify(Object.fromEntries(data), null, 2))
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create your Orbit account</CardTitle>
        <CardDescription>Free for your first three clients.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} onChange={() => setSent(null)}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="signup-name">Full name</FieldLabel>
              <Input id="signup-name" name="name" autoComplete="name" defaultValue="Ines Okafor" />
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-phone">Mobile number</FieldLabel>
              <PhoneInput id="signup-phone" name="phone" defaultValue="+14155550132" aria-describedby="signup-phone-hint" />
              <FieldDescription id="signup-phone-hint">For sign-in codes. We never call it.</FieldDescription>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="signup-texts" name="texts" defaultChecked />
              <FieldLabel htmlFor="signup-texts" className="font-normal">
                Text me when an invoice is paid
              </FieldLabel>
            </Field>
            <Button type="submit">Create account</Button>
          </FieldGroup>
        </form>
        {sent && (
          <pre role="status" className="mt-4 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">
            {sent}
          </pre>
        )}
      </CardContent>
    </Card>
  )
}
