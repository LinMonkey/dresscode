"use client"

// The map's colors are plain CSS. By default it mixes paper, ink and grey from the theme's --background,
// --foreground and --muted-foreground; palette changes any part, with theme variables and color-mix() as you would
// write them in a stylesheet. Here are three looks from the same theme: the default, one tinted with --primary and
// a night map in reversed ink.
import * as React from "react"

import { Map, MapControls, type MapPalette } from "@/registry/dresscode/components/map/ui/map"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const tint = (pct: number) => `color-mix(in oklab, var(--primary) ${pct}%, var(--background))`
const night = (pct: number) => `color-mix(in oklab, var(--background) ${pct}%, var(--foreground))`

const LOOKS: Record<string, { label: string; note: string; palette?: Partial<MapPalette> }> = {
  paper: { label: "Paper", note: "The default: the page's own paper and ink." },
  tinted: {
    label: "Tinted",
    note: "Water, parks and buildings in tints of --primary.",
    palette: {
      land: tint(4),
      water: tint(30),
      park: tint(14),
      building: tint(11),
      road: "var(--background)",
      roadMajor: "var(--background)",
      motorway: tint(35),
      rail: tint(25),
    },
  },
  night: {
    label: "Night",
    note: "Reversed: --foreground becomes the land, --background the labels.",
    palette: {
      land: "var(--foreground)",
      park: night(7),
      water: night(20),
      building: night(10),
      road: night(15),
      roadMajor: night(24),
      motorway: night(34),
      rail: night(22),
      boundary: night(45),
      label: "var(--background)",
      labelMuted: night(70),
      labelWater: night(60),
      halo: "var(--foreground)",
    },
  },
}

export default function MapPaletteExample() {
  const [look, setLook] = React.useState("paper")

  return (
    <div className="grid w-full max-w-3xl gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">The same theme, three maps</h2>
          <p className="text-sm text-muted-foreground">{LOOKS[look].note}</p>
        </div>
        <SegmentedControl value={look} onValueChange={(v) => setLook(String(v))} aria-label="Map colors">
          {Object.entries(LOOKS).map(([id, l]) => (
            <SegmentedControlItem key={id} value={id}>
              {l.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <Map label="Map of central London along the Thames" center={[-0.1225, 51.5045]} zoom={13.6} scrollZoom={false} palette={LOOKS[look].palette} className="h-[24rem]">
        <MapControls />
      </Map>
    </div>
  )
}
