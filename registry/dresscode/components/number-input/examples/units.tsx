"use client"

// A parcel's size and weight with units in the field: format={{ style: "unit", unit: "centimeter" }} writes
// "40 cm", and switching to inches and pounds changes only the format and the numbers shown. The parcel is
// kept in centimeters and kilograms (an inch is 2.54 cm, a pound 0.45359237 kg), so nothing drifts.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberInput, NumberInputDecrement, NumberInputField, NumberInputGroup, NumberInputIncrement } from "@/registry/dresscode/components/number-input/ui/number-input"

type System = "metric" | "imperial"
type Parcel = { length: number; width: number; height: number; weight: number }

const UNITS = {
  metric: { size: "centimeter", weight: "kilogram", inSize: 1, inWeight: 1 },
  imperial: { size: "inch", weight: "pound", inSize: 2.54, inWeight: 0.45359237 },
} as const

const SIDES = [
  { key: "length", label: "Length" },
  { key: "width", label: "Width" },
  { key: "height", label: "Height" },
] as const

const round = (value: number) => Math.round(value * 10) / 10

export default function NumberInputUnitsExample() {
  const [system, setSystem] = React.useState<System>("metric")
  const [parcel, setParcel] = React.useState<Parcel>({ length: 40, width: 30, height: 20, weight: 2.5 })
  const unit = UNITS[system]
  const sizeFormat = { style: "unit", unit: unit.size, maximumFractionDigits: 1 } as const

  const set = (key: keyof Parcel, value: number | null, per: number) => setParcel((p) => ({ ...p, [key]: value === null ? 0 : value * per }))

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Package</CardTitle>
        <CardDescription>For the shipping label and the rates.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[system]} onValueChange={(next) => next[0] && setSystem(next[0] as System)} aria-label="Units">
          <ToggleGroupItem value="metric">cm, kg</ToggleGroupItem>
          <ToggleGroupItem value="imperial">in, lb</ToggleGroupItem>
        </ToggleGroup>
        <div className="grid grid-cols-3 gap-2">
          {SIDES.map((side) => (
            <NumberInput
              key={side.key}
              id={`units-${side.key}`}
              value={round(parcel[side.key] / unit.inSize)}
              onValueChange={(value) => set(side.key, value, unit.inSize)}
              min={1}
              max={Math.floor(150 / unit.inSize)}
              format={sizeFormat}
              locale="en-US"
            >
              <Label htmlFor={`units-${side.key}`}>{side.label}</Label>
              <NumberInputGroup>
                <NumberInputField className="px-2" />
              </NumberInputGroup>
            </NumberInput>
          ))}
        </div>
        <NumberInput
          id="units-weight"
          value={round(parcel.weight / unit.inWeight)}
          onValueChange={(value) => set("weight", value, unit.inWeight)}
          min={0.1}
          max={Math.floor(30 / unit.inWeight)}
          step={0.1}
          largeStep={1}
          format={{ style: "unit", unit: unit.weight, maximumFractionDigits: 1 }}
          locale="en-US"
          className="max-w-44"
        >
          <Label htmlFor="units-weight">Weight</Label>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputField className="text-center" />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <p className="text-sm text-muted-foreground">
          Sent to the carrier as {round(parcel.length)} × {round(parcel.width)} × {round(parcel.height)} cm, {round(parcel.weight)} kg.
        </p>
      </CardContent>
    </Card>
  )
}
