"use client"

// A shop's "visit us" card: the map shows the street around the door, a pin in the theme's primary color marks it,
// and the address, hours and a directions link sit beside it. Scroll zoom is off because the card lives in a long
// page; drag, pinch, the buttons and the keyboard still move the map.
import { ClockIcon, MapPinIcon, PhoneIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Map, MapControls, MapMarker } from "@/registry/dresscode/components/map/ui/map"

const STORE: [number, number] = [-122.6976, 45.534]

export default function MapStoreExample() {
  return (
    <Card className="w-full max-w-3xl gap-0 overflow-hidden py-0 md:grid md:grid-cols-[1fr_16rem]">
      <Map label="Map of the Hollis shop on NW Raleigh Street, Portland" center={STORE} zoom={15.5} scrollZoom={false} className="h-64 rounded-none border-0 md:h-full md:min-h-80">
        <MapControls />
        <MapMarker lngLat={STORE}>
          <span className="flex flex-col items-center" aria-hidden>
            <span className="grid size-9 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md">
              <MapPinIcon className="size-4" />
            </span>
            <span className="-mt-1 size-2.5 rotate-45 bg-primary" />
          </span>
        </MapMarker>
      </Map>
      <div className="flex flex-col border-t md:border-t-0 md:border-l">
        <CardHeader className="pt-5">
          <CardTitle>Hollis Portland</CardTitle>
          <CardDescription>Our shop and workroom, a block off NW 23rd Avenue.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 pb-5 text-sm">
          <p className="flex gap-2">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span>
              2240 NW Raleigh Street
              <br />
              Portland, OR 97210
            </span>
          </p>
          <p className="flex gap-2">
            <ClockIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span>
              Mon to Sat, 10 am to 6 pm
              <br />
              Sun, 11 am to 5 pm
            </span>
          </p>
          <p className="flex gap-2">
            <PhoneIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <a href="tel:+15550142290" className="underline-offset-4 hover:underline">
              (555) 014-2290
            </a>
          </p>
          <Button
            className="mt-2 w-full"
            render={<a href="https://www.openstreetmap.org/directions?to=45.5340%2C-122.6976" target="_blank" rel="noreferrer" />}
            nativeButton={false}
          >
            Get directions
          </Button>
        </CardContent>
      </div>
    </Card>
  )
}
