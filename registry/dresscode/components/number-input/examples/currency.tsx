"use client"

// A price in the store's currency. `format` is Intl.NumberFormat's options and `locale` its locale, so the
// same field writes $1,280.00, 1.280,00 €, £1,280.00 or ￥1,280 (yen has no cents). People type the
// number however they like; the value stays a plain number, the one your API gets.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { NumberInput, NumberInputField, NumberInputGroup, NumberInputStepper } from "@/registry/dresscode/components/number-input/ui/number-input"

const CURRENCIES = [
  { value: "USD", label: "US dollar", locale: "en-US" },
  { value: "EUR", label: "Euro", locale: "de-DE" },
  { value: "GBP", label: "British pound", locale: "en-GB" },
  { value: "JPY", label: "Japanese yen", locale: "ja-JP" },
]
const ITEMS = CURRENCIES.map((currency) => ({ value: currency.value, label: `${currency.value} · ${currency.label}` }))

export default function NumberInputCurrencyExample() {
  const [code, setCode] = React.useState("USD")
  const [price, setPrice] = React.useState<number | null>(128)
  const [compare, setCompare] = React.useState<number | null>(160)
  const currency = CURRENCIES.find((item) => item.value === code) ?? CURRENCIES[0]
  const format = { style: "currency", currency: currency.value } as const
  const off = price !== null && compare !== null && compare > price ? Math.round((1 - price / compare) * 100) : null

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Pricing</CardTitle>
        <CardDescription>Merino Crew Sweater</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="currency-code">Store currency</Label>
          <Select items={ITEMS} value={code} onValueChange={(value) => value && setCode(value)}>
            <SelectTrigger id="currency-code" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NumberInput id="currency-price" value={price} onValueChange={setPrice} min={0} step={1} smallStep={0.01} format={format} locale={currency.locale}>
            <Label htmlFor="currency-price">Price</Label>
            <NumberInputGroup>
              <NumberInputField />
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
          <NumberInput id="currency-compare" value={compare} onValueChange={setCompare} min={0} step={1} smallStep={0.01} format={format} locale={currency.locale}>
            <Label htmlFor="currency-compare">Compare-at price</Label>
            <NumberInputGroup>
              <NumberInputField placeholder="None" />
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
        </div>
        <p className="text-sm text-muted-foreground">
          {off !== null ? `Shown as ${off}% off. ` : "No sale price. "}
          Saved as <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">{JSON.stringify({ price, compare, currency: code })}</code>
        </p>
      </CardContent>
    </Card>
  )
}
