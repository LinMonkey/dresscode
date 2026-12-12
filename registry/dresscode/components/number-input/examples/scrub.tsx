"use client"

// Drag a label to change its number, like a design tool's properties panel: each label sits in a
// NumberInputScrubArea at the start of its box. Moving the pointer sideways changes the value by `step`
// every few pixels, Shift makes it bigger steps; the shape on the left follows every change.
import * as React from "react"
import { Blend, RotateCw, SquareDashed, SquareRoundCorner } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NumberInput, NumberInputField, NumberInputGroup, NumberInputScrubArea } from "@/registry/dresscode/components/number-input/ui/number-input"

type Shape = { width: number; height: number; rotate: number; radius: number; opacity: number; border: number }
type Key = keyof Shape

const FIELDS: { key: Key; label: string; short: React.ReactNode; min: number; max: number; step?: number; format?: Intl.NumberFormatOptions }[] = [
  { key: "width", label: "Width", short: "W", min: 24, max: 200 },
  { key: "height", label: "Height", short: "H", min: 24, max: 150 },
  { key: "rotate", label: "Rotation", short: <RotateCw />, min: -180, max: 180, format: { style: "unit", unit: "degree", unitDisplay: "narrow" } },
  { key: "radius", label: "Corner radius", short: <SquareRoundCorner />, min: 0, max: 75 },
  { key: "opacity", label: "Opacity", short: <Blend />, min: 0, max: 1, step: 0.01, format: { style: "percent" } },
  { key: "border", label: "Border width", short: <SquareDashed />, min: 0, max: 12 },
]

export default function NumberInputScrubExample() {
  const [shape, setShape] = React.useState<Shape>({ width: 140, height: 96, rotate: -8, radius: 16, opacity: 0.9, border: 2 })

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Frame</CardTitle>
        <CardDescription>Drag a label left or right to change its number. Hold Shift for bigger steps.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-[1fr_15rem]">
        <div
          className="relative flex h-56 items-center justify-center overflow-hidden rounded-lg border bg-muted/40 bg-[radial-gradient(var(--border)_1px,transparent_1px)]"
          style={{ backgroundSize: "16px 16px" }}
          aria-hidden="true"
        >
          <div
            className="border-foreground/70 bg-primary"
            style={{
              width: shape.width,
              height: shape.height,
              rotate: `${shape.rotate}deg`,
              borderRadius: Math.min(shape.radius, shape.width / 2, shape.height / 2),
              opacity: shape.opacity,
              borderWidth: shape.border,
              borderStyle: "solid",
            }}
          />
        </div>
        <div className="grid grid-cols-2 content-start gap-2">
          {FIELDS.map((field) => (
            <NumberInput
              key={field.key}
              id={`scrub-${field.key}`}
              value={shape[field.key]}
              onValueChange={(value) => setShape((s) => ({ ...s, [field.key]: value ?? field.min }))}
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              largeStep={field.step ? field.step * 10 : 10}
              format={field.format}
              locale="en-US"
            >
              <NumberInputGroup size="sm">
                <NumberInputScrubArea className="h-full shrink-0 pl-1.5">
                  <label
                    htmlFor={`scrub-${field.key}`}
                    title={field.label}
                    className="flex w-4 items-center justify-center text-xs font-medium text-muted-foreground [&_svg]:size-3.5"
                  >
                    <span aria-hidden="true">{field.short}</span>
                    <span className="sr-only">{field.label}</span>
                  </label>
                </NumberInputScrubArea>
                <NumberInputField />
              </NumberInputGroup>
            </NumberInput>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
