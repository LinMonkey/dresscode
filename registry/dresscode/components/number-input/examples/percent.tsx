"use client"

// A discount in percent. With format={{ style: "percent" }} the value is a fraction, 0.15 for 15%, so it
// goes straight into the math: step={0.01} moves one percent at a time and Shift with an arrow key moves
// ten (largeStep={0.1}). min and max keep it between 1% and 90%, and the prices below follow it.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NumberInput, NumberInputDecrement, NumberInputField, NumberInputGroup, NumberInputIncrement } from "@/registry/dresscode/components/number-input/ui/number-input"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const PRODUCTS = [
  { name: "Merino Crew Sweater", price: 128 },
  { name: "Enameled Cast Iron Skillet", price: 95 },
  { name: "Gooseneck Kettle, 1 L", price: 79 },
]

export default function NumberInputPercentExample() {
  const [discount, setDiscount] = React.useState<number | null>(0.15)
  const off = discount ?? 0

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>New discount</CardTitle>
        <CardDescription>Applies to everything in the Winter edit.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-[1fr_8rem] gap-3">
          <div className="grid gap-2">
            <Label htmlFor="percent-code">Code</Label>
            <Input id="percent-code" defaultValue="WINTER" className="uppercase" />
          </div>
          <NumberInput
            id="percent-off"
            value={discount}
            onValueChange={setDiscount}
            min={0.01}
            max={0.9}
            step={0.01}
            largeStep={0.1}
            format={{ style: "percent", maximumFractionDigits: 0 }}
            locale="en-US"
          >
            <Label htmlFor="percent-off">Discount</Label>
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputField className="text-center" />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
        </div>
        <ul className="divide-y rounded-lg border text-sm">
          {PRODUCTS.map((product) => (
            <li key={product.name} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0 truncate">{product.name}</span>
              <span className="flex shrink-0 items-center gap-2 tabular-nums">
                <span className="text-muted-foreground line-through">{usd.format(product.price)}</span>
                <span className="font-medium">{usd.format(product.price * (1 - off))}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">WINTER</Badge>
          saves {Math.round(off * 100)}% at checkout.
        </div>
      </CardContent>
    </Card>
  )
}
