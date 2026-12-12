"use client"

// Cart quantities: a minus and a plus button either side of the number, min 1 and max the stock left, so
// the minus stops at one and the plus at the last one in stock. Each line's total and the subtotal follow
// as the numbers change, written with Intl.NumberFormat like the field itself.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { NumberInput, NumberInputDecrement, NumberInputField, NumberInputGroup, NumberInputIncrement } from "@/registry/dresscode/components/number-input/ui/number-input"

type Line = { id: string; name: string; option: string; price: number; stock: number; photo: string; quantity: number }

const START: Line[] = [
  { id: "sweater", name: "Merino Crew Sweater", option: "Moss, S", price: 128, stock: 3, photo: "sweater-moss", quantity: 1 },
  { id: "kettle", name: "Gooseneck Kettle, 1 L", option: "Matte Black", price: 79, stock: 21, photo: "kettle-black", quantity: 1 },
  { id: "plates", name: "Stoneware Dinner Plates, Set of 4", option: "Sage", price: 64, stock: 28, photo: "plates-sage", quantity: 2 },
]

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function NumberInputCartExample() {
  const [lines, setLines] = React.useState(START)
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const items = lines.reduce((sum, line) => sum + line.quantity, 0)

  const setQuantity = (id: string, quantity: number | null) =>
    setLines((list) => list.map((line) => (line.id === id ? { ...line, quantity: Math.max(1, Math.min(line.stock, quantity ?? 1)) } : line)))

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Your cart</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {lines.map((line) => (
          <div key={line.id} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://dresscodeui.com/ecommerce/${line.photo}.webp`} alt="" className="size-14 shrink-0 rounded-md bg-muted object-cover" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium">{line.name}</p>
              <p className="text-xs text-muted-foreground">
                {line.option}
                {line.quantity === line.stock && <span className="text-foreground"> · Only {line.stock} left</span>}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4">
              <NumberInput value={line.quantity} onValueChange={(value) => setQuantity(line.id, value)} min={1} max={line.stock} className="w-26">
                <NumberInputGroup>
                  <NumberInputDecrement aria-label={`One fewer ${line.name}`} />
                  <NumberInputField aria-label={`Quantity of ${line.name}`} className="text-center" />
                  <NumberInputIncrement aria-label={`One more ${line.name}`} />
                </NumberInputGroup>
              </NumberInput>
              <span className="w-18 text-right text-sm font-medium tabular-nums">{usd.format(line.price * line.quantity)}</span>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Subtotal, {items} {items === 1 ? "item" : "items"}
          </p>
          <p className="text-lg font-semibold tabular-nums">{usd.format(subtotal)}</p>
        </div>
        <Button>Check out</Button>
      </CardFooter>
    </Card>
  )
}
