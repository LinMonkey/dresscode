"use client"

// Delivery zones as rings around the kitchen, in the theme's chart colors. Each ring is a MapArea with a hole, so
// the rings don't stack. Click or tap the map to check a spot: a pin drops there and the card says which zone it is
// in. The list under the map says the same in text, for anyone who can't point at the map.
import * as React from "react"
import { ChefHatIcon, MapPinIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Map, MapArea, MapMarker } from "@/registry/dresscode/components/map/ui/map"

type LngLat = [number, number]
const KITCHEN: LngLat = [-3.6975, 40.4215]

const ZONES = [
  { id: "zone-1", name: "Zone 1", from: 0, to: 2, fee: "Free", time: "20 to 30 min", color: "var(--chart-1)", fill: 0.26 },
  { id: "zone-2", name: "Zone 2", from: 2, to: 4, fee: "€2.50", time: "30 to 40 min", color: "var(--chart-2)", fill: 0.2 },
  { id: "zone-3", name: "Zone 3", from: 4, to: 6, fee: "€4.90", time: "40 to 55 min", color: "var(--chart-3)", fill: 0.12 },
]

/** The outer ring's box, so the whole of zone 3 fits at any width. */
const OUTER: [LngLat, LngLat] = [
  [KITCHEN[0] - 6 / (111.32 * Math.cos((KITCHEN[1] * Math.PI) / 180)), KITCHEN[1] - 6 / 110.57],
  [KITCHEN[0] + 6 / (111.32 * Math.cos((KITCHEN[1] * Math.PI) / 180)), KITCHEN[1] + 6 / 110.57],
]

/** A circle of radius km around a point, as 72 points. */
function circle([lng, lat]: LngLat, km: number): LngLat[] {
  return Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2
    return [lng + (km / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a), lat + (km / 110.57) * Math.sin(a)]
  })
}

function km(a: LngLat, b: LngLat) {
  const rad = Math.PI / 180
  const h = Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export default function MapZonesExample() {
  const [spot, setSpot] = React.useState<LngLat | null>([-3.6827, 40.4153])
  const distance = spot ? km(KITCHEN, spot) : null
  const zone = distance === null ? null : ZONES.find((z) => distance >= z.from && distance < z.to)

  return (
    <Card className="w-full max-w-3xl gap-0 overflow-hidden p-0 md:grid md:grid-cols-[1fr_17rem]">
      <Map
        label="Map of the delivery zones around the kitchen in central Madrid"
        bounds={OUTER}
        options={{ fitBoundsOptions: { padding: 12 } }}
        scrollZoom={false}
        onMapClick={setSpot}
        className="h-80 rounded-none border-0 md:h-full md:min-h-[26rem]"
      >
        {ZONES.map((z) => (
          <MapArea
            key={z.id}
            id={z.id}
            coordinates={z.from ? [circle(KITCHEN, z.to), circle(KITCHEN, z.from)] : circle(KITCHEN, z.to)}
            color={z.color}
            fillOpacity={z.fill}
            outline={1}
          />
        ))}
        <MapMarker lngLat={KITCHEN} anchor="center">
          <span className="grid size-7 place-items-center rounded-full border-2 border-background bg-foreground text-background shadow" aria-hidden>
            <ChefHatIcon className="size-3.5" />
          </span>
        </MapMarker>
        {spot ? (
          <MapMarker lngLat={spot}>
            <MapPinIcon className="size-8 fill-primary stroke-background text-primary drop-shadow" strokeWidth={1.5} aria-hidden />
          </MapMarker>
        ) : null}
      </Map>
      <div className="border-t md:border-t-0 md:border-l">
        <CardHeader className="pt-5">
          <CardTitle>Do we deliver to you?</CardTitle>
          <CardDescription>Click the map to check a spot.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 pt-3 pb-5">
          <div role="status" className="rounded-lg border bg-muted/50 p-3 text-sm">
            {distance === null ? (
              "No spot picked yet."
            ) : zone ? (
              <>
                <span className="font-medium">
                  {zone.name}, {zone.fee === "Free" ? "free delivery" : `${zone.fee} delivery`}
                </span>
                <br />
                <span className="text-muted-foreground">
                  {distance.toFixed(1)} km from the kitchen, {zone.time}.
                </span>
              </>
            ) : (
              <>
                <span className="font-medium">Too far for delivery</span>
                <br />
                <span className="text-muted-foreground">{distance.toFixed(1)} km away. Pick-up is open until 11 pm.</span>
              </>
            )}
          </div>
          <ul className="grid gap-2 text-sm">
            {ZONES.map((z) => (
              <li key={z.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5">
                <span className="size-3 rounded-sm" style={{ background: z.color }} aria-hidden />
                <span>
                  {z.name}
                  <span className="text-muted-foreground">, {z.from ? `${z.from} to ${z.to} km` : `up to ${z.to} km`}</span>
                </span>
                <span className="tabular-nums">{z.fee}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </div>
    </Card>
  )
}
