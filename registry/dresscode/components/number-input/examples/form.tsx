"use client"

// Validation in a form: inside our Form's FormField, the number input takes the label, the hint and the
// error, and its hidden input checks required, min and max like <input type="number">. allowOutOfRange
// lets someone type 10 so the form can say why that doesn't work here, instead of quietly changing it
// to 8. High chairs also has its own rule, checked against the guests.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Form, FormActions, FormDescription, FormField, FormLabel, FormMessage } from "@/registry/dresscode/components/form/ui/form"
import { NumberInput, NumberInputDecrement, NumberInputField, NumberInputGroup, NumberInputIncrement } from "@/registry/dresscode/components/number-input/ui/number-input"

export default function NumberInputFormExample() {
  const [booked, setBooked] = React.useState<string | null>(null)

  if (booked) {
    return (
      <div className="grid w-full max-w-sm gap-3 rounded-xl border p-6" role="status">
        <p className="font-heading text-lg font-medium">Table held</p>
        <p className="text-sm text-muted-foreground">{booked}</p>
        <Button variant="outline" className="w-fit" onClick={() => setBooked(null)}>
          Change it
        </Button>
      </div>
    )
  }

  return (
    <Form
      className="w-full max-w-sm gap-5"
      onFormSubmit={(values) => {
        const guests = Number(values.guests)
        const chairs = Number(values.chairs ?? 0)
        setBooked(`A table for ${guests} at Halden${chairs ? `, with ${chairs} high ${chairs === 1 ? "chair" : "chairs"}` : ""}.`)
      }}
    >
      <div className="grid gap-1">
        <h2 className="font-heading text-lg font-medium">Book a table</h2>
        <p className="text-sm text-muted-foreground">Halden, wood-fire dinner, Tuesday through Sunday.</p>
      </div>

      <FormField name="guests">
        <FormLabel>Guests</FormLabel>
        <NumberInput required min={1} max={8} allowOutOfRange className="max-w-36">
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputField className="text-center" />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FormDescription>Up to 8 online.</FormDescription>
        <FormMessage match="valueMissing">How many are coming?</FormMessage>
        <FormMessage match="rangeUnderflow">At least one guest.</FormMessage>
        <FormMessage match="rangeOverflow">Parties of nine to twelve dine in the Cedar Room. Send an inquiry instead.</FormMessage>
      </FormField>

      <FormField
        name="chairs"
        validate={(value, values) => {
          const guests = Number(values.guests)
          return typeof value === "number" && guests > 0 && value > guests ? "No more high chairs than guests." : null
        }}
      >
        <FormLabel>High chairs</FormLabel>
        <NumberInput defaultValue={0} min={0} max={4} className="max-w-36">
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputField className="text-center" />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FormMessage />
      </FormField>

      <FormActions>
        <Button type="submit" className="w-full">
          Find a time
        </Button>
      </FormActions>
    </Form>
  )
}
