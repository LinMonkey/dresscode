"use client"

// Made to order: type a name and the sequins spell it, pick a cloth and the whole cushion turns over into it. What you
// see is the product, so the preview can be stroked like the real one.
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FlipSequins } from "@/registry/dresscode/components/flip-sequins/ui/flip-sequins"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

// The first is the shop's own: no colors, so it follows the theme.
const CLOTHS: { id: string; name: string; colors?: [string, string] }[] = [
  { id: "house", name: "House colors" },
  { id: "silver", name: "Silver and black", colors: ["#d4d6da", "#141416"] },
  { id: "ruby", name: "Ruby and rose gold", colors: ["#a30f2d", "#f7c1a6"] },
  { id: "sea", name: "Sea green and pearl", colors: ["#0b6e63", "#f3ede0"] },
]

export default function FlipSequinsCushion() {
  const [name, setName] = useState("Mila")
  const [cloth, setCloth] = useState("house")
  const picked = CLOTHS.find((c) => c.id === cloth) ?? CLOTHS[0]
  return (
    <Card className="grid w-full max-w-4xl gap-0 overflow-hidden py-0 md:grid-cols-[1.15fr_1fr]">
      <FlipSequins text={name} colors={picked.colors} className="h-[300px] md:h-full md:min-h-[440px]" />
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div>
          <h2 className="text-3xl" style={display}>
            The name cushion
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Two-sided sequins, 40 by 40 cm, sewn to order in about a week.</p>
        </div>
        <Field>
          <FieldLabel htmlFor="flip-sequins-name">Name on the front</FieldLabel>
          <Input id="flip-sequins-name" value={name} maxLength={10} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          <FieldDescription>Up to ten letters.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel id="flip-sequins-cloth">Cloth</FieldLabel>
          <ToggleGroup aria-labelledby="flip-sequins-cloth" variant="outline" value={[cloth]} onValueChange={(v) => v[0] && setCloth(String(v[0]))}>
            {CLOTHS.map((c) => (
              <ToggleGroupItem key={c.id} value={c.id} aria-label={c.name} title={c.name} className="size-10 rounded-full p-1">
                <span
                  className="size-full rounded-full"
                  style={{
                    background: c.colors
                      ? `linear-gradient(135deg, ${c.colors[0]} 50%, ${c.colors[1]} 50%)`
                      : "linear-gradient(135deg, var(--dc-band, var(--primary)) 38%, var(--dc-highlight, var(--muted)) 38% 62%, var(--primary) 62%)",
                  }}
                />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FieldDescription>{picked.name}</FieldDescription>
        </Field>
        <div className="mt-auto flex items-center justify-between gap-4">
          <span className="text-2xl tabular-nums" style={display}>
            $48
          </span>
          <Button size="lg" disabled={!name.trim()}>
            Add to cart
          </Button>
        </div>
      </div>
    </Card>
  )
}
