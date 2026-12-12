"use client"

// A delivery on its way: the courier's dot moves along the route, the part already ridden fades to the muted color,
// and the card counts down. The route is a real bike route across Amsterdam from the OSRM router (OpenStreetMap
// data), cut to 32 points; in your app it comes from your routing service and the courier's position from yours.
// The ride loops here and can be paused, and it holds still when the system asks for reduced motion.
import * as React from "react"
import { BikeIcon, PauseIcon, PlayIcon, StoreIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Map, MapMarker, MapRoute } from "@/registry/dresscode/components/map/ui/map"

type LngLat = [number, number]

const ROUTE: LngLat[] = [
  [4.88346, 52.37848],
  [4.88325, 52.37844],
  [4.88425, 52.37669],
  [4.88464, 52.37671],
  [4.88293, 52.3748],
  [4.88278, 52.37382],
  [4.88252, 52.371],
  [4.8822, 52.36716],
  [4.8822, 52.36656],
  [4.88264, 52.36599],
  [4.8879, 52.36255],
  [4.88716, 52.36178],
  [4.88681, 52.36133],
  [4.8866, 52.3612],
  [4.88658, 52.3611],
  [4.88692, 52.36099],
  [4.88943, 52.35981],
  [4.89029, 52.35955],
  [4.89023, 52.3593],
  [4.89026, 52.35917],
  [4.8906, 52.35889],
  [4.89069, 52.35876],
  [4.89068, 52.35805],
  [4.89832, 52.3576],
  [4.8992, 52.35776],
  [4.89947, 52.3572],
  [4.89956, 52.35717],
  [4.89977, 52.3567],
  [4.90024, 52.35609],
  [4.89818, 52.35549],
  [4.89911, 52.35427],
  [4.89621, 52.35369],
]
/** The ride takes 19 minutes; the demo plays it in 24 seconds. */
const MINUTES = 19
const PLAY_MS = 24000

// Distance along the route, so the dot moves at an even speed.
const meters = (a: LngLat, b: LngLat) => Math.hypot((b[0] - a[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), (b[1] - a[1]) * 110540)
const ALONG = ROUTE.reduce<number[]>((acc, p, i) => [...acc, i ? acc[i - 1] + meters(ROUTE[i - 1], p) : 0], [])
const TOTAL = ALONG[ALONG.length - 1]

function cut(progress: number): { at: LngLat; done: LngLat[]; left: LngLat[] } {
  const d = progress * TOTAL
  const i = Math.min(
    ALONG.findIndex((x) => x >= d),
    ROUTE.length - 1,
  )
  if (i <= 0) return { at: ROUTE[0], done: [ROUTE[0], ROUTE[0]], left: ROUTE }
  const t = (d - ALONG[i - 1]) / (ALONG[i] - ALONG[i - 1] || 1)
  const at: LngLat = [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * t, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * t]
  return { at, done: [...ROUTE.slice(0, i), at], left: [at, ...ROUTE.slice(i)] }
}

const reducedMotion = (subscribe: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  media.addEventListener("change", subscribe)
  return () => media.removeEventListener("change", subscribe)
}

export default function MapDeliveryExample() {
  const still = React.useSyncExternalStore(
    reducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  )
  const [playing, setPlaying] = React.useState(true)
  const [progress, setProgress] = React.useState(0.35)

  React.useEffect(() => {
    if (still || !playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const step = (now - last) / PLAY_MS
      last = now
      setProgress((p) => (p + step >= 1.08 ? 0 : p + step))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [still, playing])

  const shown = Math.min(progress, 1)
  const { at } = cut(shown)
  const minutes = Math.ceil(MINUTES * (1 - shown))
  // The lines are redrawn a few times a second; the dot moves every frame.
  const coarse = Math.round(shown * 60) / 60
  const lines = React.useMemo(() => cut(coarse), [coarse])

  return (
    <Card className="relative w-full max-w-3xl gap-0 overflow-hidden p-0">
      <Map
        label="Map of the delivery route from the bakery to your address"
        bounds={[
          [4.8812, 52.3532],
          [4.9012, 52.3792],
        ]}
        scrollZoom={false}
        className="h-72 rounded-none border-0 sm:h-[26rem]"
      >
        <MapRoute id="ridden" coordinates={lines.done} color="var(--muted-foreground)" width={4} opacity={0.6} />
        <MapRoute id="left" coordinates={lines.left} width={5} />
        <MapMarker lngLat={ROUTE[0]} anchor="center">
          <span className="grid size-7 place-items-center rounded-full border-2 border-background bg-foreground text-background shadow" aria-hidden>
            <StoreIcon className="size-3.5" />
          </span>
        </MapMarker>
        <MapMarker lngLat={ROUTE[ROUTE.length - 1]} anchor="center">
          <span className="grid size-5 place-items-center rounded-full bg-primary/25" aria-hidden>
            <span className="size-2.5 rounded-full border-2 border-background bg-primary" />
          </span>
        </MapMarker>
        <MapMarker lngLat={at} anchor="center" zIndex={5}>
          <span className="grid size-9 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md" aria-hidden>
            <BikeIcon className="size-4" />
          </span>
        </MapMarker>
      </Map>
      {/* Over the map's corner on wider screens, under the map on phones. */}
      <div className="z-10 m-3 rounded-lg border bg-background/95 p-3 shadow-sm sm:absolute sm:top-3 sm:left-3 sm:m-0 sm:w-72">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Sourdough and two croissants</p>
            <p className="font-heading text-lg font-semibold">{shown >= 1 ? "At your door" : `Arriving in ${minutes} min`}</p>
          </div>
          {still ? null : (
            <Button variant="outline" size="icon-sm" aria-label={playing ? "Pause the demo ride" : "Play the demo ride"} onClick={() => setPlaying(!playing)}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </Button>
          )}
        </div>
        <Progress value={shown * 100} aria-label="Ride progress" className="mt-3" />
        <p className="mt-2 text-xs text-muted-foreground">Sam is on a bike, {(((1 - shown) * TOTAL) / 1000).toFixed(1)} km away.</p>
      </div>
    </Card>
  )
}
