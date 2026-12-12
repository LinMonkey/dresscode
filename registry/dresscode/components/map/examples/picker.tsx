"use client"

// Pick a spot by moving the map under a fixed pin, the way ride apps do. Dragging works, and so does the keyboard:
// focus the map and the arrow keys pan it, plus and minus zoom. The form posts the spot as lat and lng. There is no
// address lookup here; that needs a geocoding service of your choice.
import * as React from "react"
import { CrosshairIcon, MapPinIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Map, MapControls, useMap } from "@/registry/dresscode/components/map/ui/map"

type LngLat = [number, number]
const START: LngLat = [13.3777, 52.5163]

function Recenter({ at }: { at: LngLat }) {
  const { map } = useMap()
  return (
    <Button variant="outline" size="sm" className="absolute top-2 left-2 z-10 bg-background/95 shadow-xs" disabled={!map} onClick={() => map?.easeTo({ center: at, zoom: 15 })}>
      <CrosshairIcon data-icon="inline-start" />
      Back to start
    </Button>
  )
}

export default function MapPickerExample() {
  const [spot, setSpot] = React.useState<LngLat>(START)
  const [sent, setSent] = React.useState<string | null>(null)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Where should we meet?</CardTitle>
        <CardDescription>Move the map until the pin sits on the spot.</CardDescription>
      </CardHeader>
      <form onSubmit={submit}>
        <CardContent className="grid gap-4">
          <Map
            label="Map for picking the meeting point. The pin stays in the middle; move the map under it."
            center={START}
            zoom={15}
            scrollZoom={false}
            onMoveEnd={({ center }) => {
              setSpot(center)
              setSent(null)
            }}
            className="h-72"
          >
            <MapControls showCompass={false} />
            <Recenter at={START} />
            <span className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-full text-primary drop-shadow" aria-hidden>
              <MapPinIcon className="size-9 fill-primary stroke-background" strokeWidth={1.5} />
            </span>
          </Map>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="picker-lat">Latitude</Label>
              <Input id="picker-lat" name="lat" readOnly value={spot[1].toFixed(5)} className="tabular-nums" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="picker-lng">Longitude</Label>
              <Input id="picker-lng" name="lng" readOnly value={spot[0].toFixed(5)} className="tabular-nums" />
            </div>
          </div>
        </CardContent>
        <CardFooter className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 text-xs break-all text-muted-foreground" role="status">
            {sent ? `Posted ${sent}` : null}
          </p>
          <Button type="submit">Save the spot</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
