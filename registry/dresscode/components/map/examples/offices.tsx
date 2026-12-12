"use client"

// A studio's offices: pick one in the list and the map flies there, through useMap, which hands any child the
// MapLibre map. MapLibre skips the flight and jumps when the system asks for reduced motion. The full screen button
// shows where the page allows full screen (this preview's frame doesn't; the demo's own page does).
import * as React from "react"

import { cn } from "@/lib/utils"
import { Map, MapControls, MapMarker, useMap } from "@/registry/dresscode/components/map/ui/map"

type Office = { id: string; city: string; country: string; team: string; at: [number, number]; time: string }

const OFFICES: Office[] = [
  { id: "lisbon", city: "Lisbon", country: "Portugal", team: "Design, 14 people", at: [-9.1427, 38.7106], time: "Europe/Lisbon" },
  { id: "cape-town", city: "Cape Town", country: "South Africa", team: "Engineering, 9 people", at: [18.4232, -33.9188], time: "Africa/Johannesburg" },
  { id: "tokyo", city: "Tokyo", country: "Japan", team: "Research, 6 people", at: [139.7036, 35.6595], time: "Asia/Tokyo" },
  { id: "mexico-city", city: "Mexico City", country: "Mexico", team: "Support, 11 people", at: [-99.1677, 19.4194], time: "America/Mexico_City" },
]

function FlyTo({ office }: { office: Office }) {
  const { map } = useMap()
  React.useEffect(() => {
    map?.flyTo({ center: office.at, zoom: 12, duration: 2600 })
  }, [map, office])
  return null
}

const clock = (zone: string) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }).format(new Date())

export default function MapOfficesExample() {
  const [id, setId] = React.useState(OFFICES[0].id)
  const office = OFFICES.find((o) => o.id === id) ?? OFFICES[0]
  const [times, setTimes] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    const read = () => setTimes(Object.fromEntries(OFFICES.map((o) => [o.id, clock(o.time)])))
    read()
    const timer = setInterval(read, 30000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="grid w-full max-w-4xl gap-3 md:grid-cols-[15rem_1fr]">
      <div>
        <h2 className="font-heading text-lg font-semibold">Our offices</h2>
        <p className="mb-3 text-sm text-muted-foreground">Four cities, one team.</p>
        <ul className="grid gap-1.5" aria-label="Offices">
          {OFFICES.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={o.id === id}
                onClick={() => setId(o.id)}
                className={cn(
                  "grid w-full grid-cols-[1fr_auto] items-baseline gap-x-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                  o.id === id && "border-primary bg-primary/5 hover:bg-primary/10",
                )}
              >
                <span className="font-medium">{o.city}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{times[o.id] ?? ""}</span>
                <span className="col-span-2 text-xs text-muted-foreground">{o.team}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Map label={`Map of the ${office.city} office`} center={OFFICES[0].at} zoom={12} className="h-80 md:h-[24rem]">
        <FlyTo office={office} />
        <MapControls showFullscreen />
        {OFFICES.map((o) => (
          <MapMarker key={o.id} lngLat={o.at} anchor="center">
            <span className={cn("block size-3.5 rounded-full border-2 border-background shadow", o.id === id ? "bg-primary" : "bg-muted-foreground")} aria-hidden />
          </MapMarker>
        ))}
      </Map>
    </div>
  )
}
