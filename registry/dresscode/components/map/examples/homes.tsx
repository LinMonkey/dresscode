"use client"

// Price pins for a property search. Every pin is a button with the home's area and price as its name, so Tab walks
// through them; the open one turns the theme's primary color and shows a card. Escape or a click on the map closes
// it. The homes are made up; the neighborhoods are where Lisbon has them.
import * as React from "react"
import { BathIcon, BedDoubleIcon, RulerIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Map, MapControls, MapMarker, MapPopup } from "@/registry/dresscode/components/map/ui/map"

type Home = { id: string; area: string; kind: string; price: number; beds: number; baths: number; size: number; at: [number, number]; badge?: string }

const HOMES: Home[] = [
  { id: "alfama", area: "Alfama", kind: "Flat with a river view", price: 545000, beds: 2, baths: 1, size: 78, at: [-9.1284, 38.7118], badge: "New" },
  { id: "graca", area: "Graça", kind: "Top-floor flat", price: 398000, beds: 1, baths: 1, size: 56, at: [-9.1306, 38.7166] },
  { id: "mouraria", area: "Mouraria", kind: "Townhouse", price: 690000, beds: 3, baths: 2, size: 124, at: [-9.1348, 38.715] },
  { id: "baixa", area: "Baixa", kind: "Loft", price: 455000, beds: 1, baths: 1, size: 71, at: [-9.137, 38.7101] },
  { id: "chiado", area: "Chiado", kind: "Flat with a balcony", price: 820000, beds: 2, baths: 2, size: 96, at: [-9.1405, 38.7103], badge: "Open house" },
  { id: "bairro-alto", area: "Bairro Alto", kind: "Studio", price: 295000, beds: 0, baths: 1, size: 38, at: [-9.1455, 38.7134] },
  { id: "principe-real", area: "Príncipe Real", kind: "Flat in a palace", price: 1250000, beds: 3, baths: 3, size: 168, at: [-9.1488, 38.7167] },
  { id: "santos", area: "Santos", kind: "Duplex", price: 735000, beds: 2, baths: 2, size: 110, at: [-9.157, 38.7076] },
  { id: "estrela", area: "Estrela", kind: "Garden flat", price: 610000, beds: 2, baths: 1, size: 88, at: [-9.1597, 38.7108] },
]

const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const short = (n: number) => (n >= 1e6 ? `€${(n / 1e6).toFixed(2).replace(/0$/, "")}M` : `€${Math.round(n / 1000)}k`)

export default function MapHomesExample() {
  const [open, setOpen] = React.useState<string | null>(null)
  const home = HOMES.find((h) => h.id === open)
  const pins = React.useRef(new globalThis.Map<string, HTMLButtonElement>())

  function close() {
    const id = open
    setOpen(null)
    if (id) pins.current.get(id)?.focus()
  }

  return (
    <div className="w-full max-w-4xl">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold">Homes for sale in central Lisbon</h2>
          <p className="text-sm text-muted-foreground">{HOMES.length} homes. Pick a price to see the home.</p>
        </div>
        <Badge variant="outline">Map view</Badge>
      </div>
      <Map label="Map of homes for sale in central Lisbon" center={[-9.143, 38.7125]} zoom={14} scrollZoom={false} onMapClick={() => setOpen(null)} className="h-[26rem]">
        <MapControls />
        {HOMES.map((h) => (
          <MapMarker key={h.id} lngLat={h.at} anchor="bottom" zIndex={open === h.id ? 10 : undefined}>
            <button
              type="button"
              ref={(node) => {
                if (node) pins.current.set(h.id, node)
                else pins.current.delete(h.id)
              }}
              aria-label={`${h.area}, ${h.kind.toLowerCase()}, ${euros.format(h.price)}`}
              aria-expanded={open === h.id}
              onClick={() => setOpen(open === h.id ? null : h.id)}
              className={cn(
                "relative rounded-full border bg-background px-2 py-0.5 text-xs font-semibold tabular-nums shadow-sm transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50",
                "after:absolute after:top-full after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:-translate-y-[3px] after:rotate-45 after:border-r after:border-b after:bg-background",
                open === h.id && "border-primary bg-primary text-primary-foreground after:border-primary after:bg-primary",
              )}
            >
              {short(h.price)}
            </button>
          </MapMarker>
        ))}
        {home ? (
          <MapPopup lngLat={home.at} offset={30} onClose={close} closeLabel={`Close ${home.area}`}>
            <div className="grid gap-2 pr-6">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold tabular-nums">{euros.format(home.price)}</p>
                {home.badge ? <Badge variant="secondary">{home.badge}</Badge> : null}
              </div>
              <p className="text-muted-foreground">
                {home.kind}, {home.area}
              </p>
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <li className="flex items-center gap-1">
                  <BedDoubleIcon className="size-3.5" aria-hidden />
                  {home.beds === 0 ? "Studio" : `${home.beds} bed`}
                </li>
                <li className="flex items-center gap-1">
                  <BathIcon className="size-3.5" aria-hidden />
                  {home.baths} bath
                </li>
                <li className="flex items-center gap-1">
                  <RulerIcon className="size-3.5" aria-hidden />
                  {home.size} m²
                </li>
              </ul>
              <Button size="sm" className="mt-1 w-full">
                View home
              </Button>
            </div>
          </MapPopup>
        ) : null}
      </Map>
    </div>
  )
}
