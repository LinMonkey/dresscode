"use client"

// Map for shadcn/ui, drawn by MapLibre GL with vector tiles from OpenFreeMap: free, with no API key, no sign-up
// and no limit on map views (openfreemap.org). The attribution they ask for, "OpenFreeMap © OpenMapTiles Data from
// OpenStreetMap", is built into the map's corner and can't be left out.
//
// The colors come from your theme. The map reads --background, --foreground and --muted-foreground where it sits
// and mixes land, water, roads and labels from them, so it wears the same paper and ink as the page around it, and
// redraws when the theme or the mode changes. --primary is kept for what you put on top: pins, routes and areas.
// Pass palette to change any of the mixes.
//
// maplibre-gl is about 276 KB gzipped, so it isn't imported with this file: the first map to mount fetches it in a
// chunk of its own, and a page without a map never loads it. Its stylesheet isn't needed either; the few rules a
// map can't do without are on the map's own element below.
//
// Map holds the map; MapMarker puts any React content at a place, MapPopup a card, MapRoute a line, MapArea a
// shape, and MapControls the zoom, compass and full screen buttons. useMap gives children the MapLibre map itself.
import * as React from "react"
import { createPortal } from "react-dom"
import type { GeoJSONSource, LayerSpecification, Map as MapLibreMap, MapOptions, StyleSpecification } from "maplibre-gl"
import { MaximizeIcon, MinimizeIcon, MinusIcon, NavigationIcon, PlusIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

type MapLibre = typeof import("maplibre-gl")
type LngLat = [number, number]

const TILES = "https://tiles.openfreemap.org/planet"
const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf"

/** What OpenFreeMap asks every map using its tiles to show. */
const OPENFREEMAP_ATTRIBUTION = (
  <>
    <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
      OpenFreeMap
    </a>{" "}
    <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">
      © OpenMapTiles
    </a>{" "}
    Data from{" "}
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
      OpenStreetMap
    </a>
  </>
)

/** What each part of the map is painted with: any CSS color, theme variables and color-mix() included. */
type MapPalette = {
  land: string
  park: string
  water: string
  building: string
  road: string
  roadMajor: string
  motorway: string
  rail: string
  boundary: string
  label: string
  labelMuted: string
  labelWater: string
  halo: string
}

const mix = (a: string, pct: number, b = "var(--background)") => `color-mix(in oklab, ${a} ${pct}%, ${b})`

const DEFAULT_PALETTE: MapPalette = {
  land: "var(--background)",
  park: mix("var(--foreground)", 5),
  water: mix("var(--muted-foreground)", 22),
  building: mix("var(--foreground)", 7),
  road: mix("var(--foreground)", 11),
  roadMajor: mix("var(--foreground)", 17),
  motorway: mix("var(--foreground)", 24),
  rail: mix("var(--foreground)", 20),
  boundary: mix("var(--muted-foreground)", 55),
  label: "var(--foreground)",
  labelMuted: "var(--muted-foreground)",
  labelWater: mix("var(--muted-foreground)", 70, "var(--foreground)"),
  halo: "var(--background)",
}

// Colors: the browser resolves the CSS (variables, color-mix, oklch) and a 1 x 1 canvas turns it into the rgba()
// MapLibre understands.
let canvasContext: CanvasRenderingContext2D | null = null
function toRgba(probe: HTMLElement, css: string) {
  probe.style.color = ""
  probe.style.color = css
  const color = getComputedStyle(probe).color
  canvasContext ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })
  if (!canvasContext) return color
  canvasContext.clearRect(0, 0, 1, 1)
  canvasContext.fillStyle = "#000"
  canvasContext.fillStyle = color
  canvasContext.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = canvasContext.getImageData(0, 0, 1, 1).data
  return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 1000) / 1000})`
}

function buildStyle(c: MapPalette, tiles: string, glyphs: string): StyleSpecification {
  // Countries and cities in English where OpenStreetMap has it; streets and neighborhoods by their local name.
  const name = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]]
  const local = ["coalesce", ["get", "name:latin"], ["get", "name"]]
  const src = { source: "openmaptiles" } as const
  const classIn = (...classes: string[]) => ["in", ["get", "class"], ["literal", classes]]
  const width = (stops: number[]) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops]
  const halo = { "text-halo-color": c.halo, "text-halo-width": 1.25, "text-halo-blur": 0.25 }
  const layers = [
    { id: "land", type: "background", paint: { "background-color": c.land } },
    { id: "landcover", type: "fill", ...src, "source-layer": "landcover", filter: classIn("wood", "grass"), paint: { "fill-color": c.park, "fill-opacity": 0.8 } },
    { id: "park", type: "fill", ...src, "source-layer": "park", paint: { "fill-color": c.park } },
    { id: "water", type: "fill", ...src, "source-layer": "water", filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "fill-color": c.water } },
    { id: "waterway", type: "line", ...src, "source-layer": "waterway", minzoom: 8, paint: { "line-color": c.water, "line-width": width([8, 0.5, 14, 2, 18, 6]) } },
    {
      id: "building",
      type: "fill",
      ...src,
      "source-layer": "building",
      minzoom: 13,
      paint: { "fill-color": c.building, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14.5, 1] },
    },
    {
      id: "path",
      type: "line",
      ...src,
      "source-layer": "transportation",
      minzoom: 14,
      filter: classIn("path"),
      paint: { "line-color": c.road, "line-width": 1, "line-dasharray": [2, 1.5] },
    },
    {
      id: "road-minor",
      type: "line",
      ...src,
      "source-layer": "transportation",
      minzoom: 12,
      filter: classIn("minor", "service", "track"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": c.road, "line-width": width([12, 0.5, 15, 3, 18, 12]) },
    },
    {
      id: "rail",
      type: "line",
      ...src,
      "source-layer": "transportation",
      minzoom: 11,
      filter: classIn("rail", "transit"),
      paint: { "line-color": c.rail, "line-width": width([11, 0.5, 16, 1.5]), "line-dasharray": [3, 2] },
    },
    {
      id: "road-major",
      type: "line",
      ...src,
      "source-layer": "transportation",
      minzoom: 5,
      filter: classIn("trunk", "primary", "secondary", "tertiary"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": c.roadMajor, "line-width": width([5, 0.4, 10, 1, 13, 2.5, 16, 7, 18, 18]) },
    },
    {
      id: "road-motorway",
      type: "line",
      ...src,
      "source-layer": "transportation",
      minzoom: 4,
      filter: classIn("motorway"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": c.motorway, "line-width": width([4, 0.5, 10, 1.5, 13, 3, 16, 8, 18, 22]) },
    },
    {
      id: "boundary-state",
      type: "line",
      ...src,
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": c.boundary, "line-width": 0.75, "line-dasharray": [3, 2] },
    },
    {
      id: "boundary-country",
      type: "line",
      ...src,
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": c.boundary, "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.75, 8, 1.5] },
    },
    // Labels last. Lines and shapes you add go in just before this one, under every label.
    {
      id: "water-name",
      type: "symbol",
      ...src,
      "source-layer": "water_name",
      filter: ["!=", ["get", "class"], "lake"],
      layout: { "text-field": name, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 8 },
      paint: { "text-color": c.labelWater, ...halo },
    },
    // Every pond has a name; lakes wait until the map is close.
    {
      id: "lake-name",
      type: "symbol",
      ...src,
      "source-layer": "water_name",
      minzoom: 15,
      filter: ["==", ["get", "class"], "lake"],
      layout: { "text-field": local, "text-font": ["Noto Sans Italic"], "text-size": 11, "text-max-width": 8 },
      paint: { "text-color": c.labelWater, ...halo },
    },
    {
      id: "road-name",
      type: "symbol",
      ...src,
      "source-layer": "transportation_name",
      minzoom: 13,
      layout: { "symbol-placement": "line", "text-field": local, "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 18, 13] },
      paint: { "text-color": c.labelMuted, ...halo },
    },
    {
      id: "place-minor",
      type: "symbol",
      ...src,
      "source-layer": "place",
      minzoom: 11,
      filter: classIn("suburb", "neighbourhood", "quarter", "village", "hamlet"),
      layout: {
        "text-field": local,
        "text-font": ["Noto Sans Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 11, 10, 16, 13],
        "text-max-width": 7,
        "symbol-sort-key": ["get", "rank"],
      },
      paint: { "text-color": c.labelMuted, ...halo },
    },
    {
      id: "place-town",
      type: "symbol",
      ...src,
      "source-layer": "place",
      minzoom: 7,
      filter: classIn("town"),
      layout: { "text-field": local, "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 7, 11, 14, 15], "symbol-sort-key": ["get", "rank"] },
      paint: { "text-color": c.label, ...halo },
    },
    {
      id: "place-city",
      type: "symbol",
      ...src,
      "source-layer": "place",
      filter: classIn("city"),
      layout: { "text-field": name, "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 4, 11, 12, 18], "symbol-sort-key": ["get", "rank"] },
      paint: { "text-color": c.label, ...halo },
    },
    {
      id: "place-state",
      type: "symbol",
      ...src,
      "source-layer": "place",
      maxzoom: 8,
      filter: classIn("state"),
      layout: { "text-field": name, "text-font": ["Noto Sans Regular"], "text-size": 11, "text-transform": "uppercase", "text-letter-spacing": 0.1 },
      paint: { "text-color": c.labelMuted, ...halo },
    },
    {
      id: "place-country",
      type: "symbol",
      ...src,
      "source-layer": "place",
      maxzoom: 9,
      filter: classIn("country"),
      layout: { "text-field": name, "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 1, 11, 6, 16] },
      paint: { "text-color": c.label, ...halo },
    },
  ]
  return { version: 8, glyphs, sources: { openmaptiles: { type: "vector", url: tiles } }, layers: layers as LayerSpecification[] }
}

/** Lines and shapes added with MapRoute and MapArea go just under the labels. */
const FIRST_LABEL = "water-name"
const OWN = "dc-"

// maplibre-gl, fetched once for every map on the page.
let libraryRequest: Promise<MapLibre> | null = null
function loadLibrary() {
  libraryRequest ??= import("maplibre-gl").then((mod) => ((mod as { default?: MapLibre }).default ?? mod) as MapLibre)
  return libraryRequest
}

type MapContextValue = {
  map: MapLibreMap | null
  lib: MapLibre | null
  /** Turns any CSS color (theme variables included) into rgba() for MapLibre, read where the map sits. */
  resolve: (css: string) => string
  /** Goes up by one each time the theme's colors are read again. */
  colors: number
}

const MapContext = React.createContext<MapContextValue | null>(null)

/** The MapLibre map (null until it has loaded) and the helpers the map's own parts use. */
function useMap() {
  const context = React.useContext(MapContext)
  if (!context) throw new Error("useMap must be used inside <Map>")
  return context
}

type MapProps = Omit<React.ComponentProps<"div">, "children" | "onLoad"> & {
  /** [longitude, latitude] */
  center?: LngLat
  zoom?: number
  /** Fit these corners, [[west, south], [east, north]], instead of center and zoom. */
  bounds?: [LngLat, LngLat]
  minZoom?: number
  maxZoom?: number
  /** False makes a still picture of the map: no panning, zooming or keyboard. */
  interactive?: boolean
  /** Zoom with the scroll wheel. True by default; turn it off for a map in a long page. */
  scrollZoom?: boolean
  /** Change any of the colors the map is drawn with. */
  palette?: Partial<MapPalette>
  /** A TileJSON URL for vector tiles in the OpenMapTiles schema, such as your own copy of OpenFreeMap's. With other
   *  tiles, give their attribution too. */
  tiles?: string
  /** The fonts for labels, a glyphs URL with {fontstack} and {range}. It needs Noto Sans Regular, Bold and Italic. */
  glyphs?: string
  /** The credit in the corner. The default is the one OpenFreeMap requires. */
  attribution?: React.ReactNode
  /** The name of the link, shown on focus, that jumps past the map and everything on it. */
  skipLabel?: string
  /** Names the map for screen readers, like "Map of the Portland store". MapLibre's canvas carries it, as a named
   *  region you can Tab to. */
  label: string
  /** Anything else MapLibre's Map takes. */
  options?: Partial<MapOptions>
  onReady?: (map: MapLibreMap) => void
  /** A click or tap on the map itself, not on a marker or popup. */
  onMapClick?: (lngLat: LngLat) => void
  /** After every pan, zoom or turn, with the new center and zoom. */
  onMoveEnd?: (view: { center: LngLat; zoom: number; bearing: number }) => void
  children?: React.ReactNode
}

function Map({
  center = [0, 20],
  zoom = 1,
  bounds,
  minZoom,
  maxZoom,
  interactive = true,
  scrollZoom = true,
  palette,
  tiles = TILES,
  glyphs = GLYPHS,
  attribution = OPENFREEMAP_ATTRIBUTION,
  skipLabel = "Skip the map",
  label,
  options,
  onReady,
  onMapClick,
  onMoveEnd,
  className,
  children,
  ...props
}: MapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const probeRef = React.useRef<HTMLSpanElement>(null)
  const endRef = React.useRef<HTMLSpanElement>(null)
  const [map, setMap] = React.useState<MapLibreMap | null>(null)
  const [lib, setLib] = React.useState<MapLibre | null>(null)
  const [colors, setColors] = React.useState(0)
  const [failed, setFailed] = React.useState(false)
  // The first camera and options are read once, when the map is made; later changes go through the map itself.
  const initial = React.useRef({ center, zoom, bounds, minZoom, maxZoom, interactive, scrollZoom, label, options, onReady, tiles, glyphs })
  const paletteKey = JSON.stringify(palette ?? {})
  // The colors the map was last drawn with, so a style change on <html> that isn't the theme (a scroll lock, say)
  // doesn't redraw it.
  const drawn = React.useRef("")
  const handlers = React.useRef({ onMapClick, onMoveEnd })
  React.useEffect(() => {
    handlers.current = { onMapClick, onMoveEnd }
  })

  const resolve = React.useCallback((css: string) => (probeRef.current ? toRgba(probeRef.current, css) : css), [])
  const resolvePalette = React.useCallback(
    (key: string) => {
      const colors = { ...DEFAULT_PALETTE, ...JSON.parse(key) } as MapPalette
      return Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, resolve(v)])) as MapPalette
    },
    [resolve],
  )

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let cancelled = false
    let instance: MapLibreMap | null = null
    const first = initial.current
    loadLibrary()
      .then((maplibre) => {
        if (cancelled) return
        const colorsNow = resolvePalette(paletteKey)
        drawn.current = JSON.stringify(colorsNow)
        const style = buildStyle(colorsNow, first.tiles, first.glyphs)
        try {
          instance = new maplibre.Map({
            container,
            style,
            center: first.center,
            zoom: first.zoom,
            bounds: first.bounds,
            fitBoundsOptions: { padding: 40 },
            minZoom: first.minZoom,
            maxZoom: first.maxZoom,
            interactive: first.interactive,
            scrollZoom: first.scrollZoom,
            attributionControl: false,
            locale: { "Map.Title": first.label },
            ...first.options,
          })
        } catch {
          setFailed(true)
          return
        }
        const ready = instance
        ready.on("click", (event) => {
          if ((event.originalEvent.target as Element | null)?.closest?.(".maplibregl-marker")) return
          handlers.current.onMapClick?.([event.lngLat.lng, event.lngLat.lat])
        })
        ready.on("moveend", () => {
          const at = ready.getCenter()
          handlers.current.onMoveEnd?.({ center: [at.lng, at.lat], zoom: ready.getZoom(), bearing: ready.getBearing() })
        })
        ready.on("load", () => {
          if (cancelled) return
          setLib(maplibre)
          setMap(ready)
          first.onReady?.(ready)
        })
      })
      .catch(() => setFailed(true))
    return () => {
      cancelled = true
      instance?.remove()
      setMap(null)
    }
    // The palette is read again by the effect below; the map itself is made once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The theme changed (a class or style on <html>, or the system's light or dark): read the colors again.
  React.useEffect(() => {
    if (!map) return
    const repaint = () => {
      const colorsNow = resolvePalette(paletteKey)
      if (JSON.stringify(colorsNow) === drawn.current) return
      drawn.current = JSON.stringify(colorsNow)
      const style = buildStyle(colorsNow, initial.current.tiles, initial.current.glyphs)
      map.setStyle(style, {
        diff: true,
        // Keep the lines and shapes added on top.
        transformStyle: (previous, next) => {
          if (!previous) return next
          const ownSources = Object.fromEntries(Object.entries(previous.sources).filter(([id]) => id.startsWith(OWN)))
          const ownLayers = previous.layers.filter((l) => l.id.startsWith(OWN))
          const at = next.layers.findIndex((l) => l.id === FIRST_LABEL)
          return { ...next, sources: { ...next.sources, ...ownSources }, layers: [...next.layers.slice(0, at), ...ownLayers, ...next.layers.slice(at)] }
        },
      })
      setColors((n) => n + 1)
    }
    repaint()
    const observer = new MutationObserver(repaint)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", repaint)
    return () => {
      observer.disconnect()
      media.removeEventListener("change", repaint)
    }
  }, [map, paletteKey, resolvePalette])

  // The label is read once when the map is made; follow later changes on the canvas.
  React.useEffect(() => {
    map?.getCanvas().setAttribute("aria-label", label)
  }, [map, label])

  const value = React.useMemo(() => ({ map, lib, resolve, colors }), [map, lib, resolve, colors])

  return (
    <div
      data-slot="map"
      className={cn(
        "relative isolate h-80 w-full overflow-hidden rounded-xl border bg-background [-webkit-tap-highlight-color:transparent]",
        // The rules MapLibre's own stylesheet would add, kept to what this map uses.
        "[&_.maplibregl-canvas]:absolute [&_.maplibregl-canvas]:top-0 [&_.maplibregl-canvas]:left-0 [&_.maplibregl-canvas]:outline-none",
        "[&_.maplibregl-canvas:focus-visible]:ring-3 [&_.maplibregl-canvas:focus-visible]:ring-ring/50 [&_.maplibregl-canvas:focus-visible]:ring-inset",
        "[&_.maplibregl-interactive]:cursor-grab [&_.maplibregl-interactive:active]:cursor-grabbing",
        "[&_.maplibregl-touch-drag-pan]:touch-pinch-zoom [&_.maplibregl-touch-zoom-rotate]:touch-pan-x [&_.maplibregl-touch-zoom-rotate]:touch-pan-y",
        "[&_.maplibregl-touch-drag-pan.maplibregl-touch-zoom-rotate]:touch-none",
        "[&_.maplibregl-marker]:absolute [&_.maplibregl-marker]:top-0 [&_.maplibregl-marker]:left-0 [&_.maplibregl-marker]:will-change-transform",
        "[&_.maplibregl-boxzoom]:absolute [&_.maplibregl-boxzoom]:top-0 [&_.maplibregl-boxzoom]:left-0 [&_.maplibregl-boxzoom]:border-2 [&_.maplibregl-boxzoom]:border-dashed [&_.maplibregl-boxzoom]:border-ring [&_.maplibregl-boxzoom]:bg-ring/10",
        className,
      )}
      {...props}
    >
      <span ref={probeRef} aria-hidden className="hidden" />
      {/* Pins, popups and controls can be many Tab stops; this jumps past all of them. */}
      <Button variant="outline" size="sm" className="absolute top-2 left-2 z-30 not-focus-visible:sr-only" onClick={() => endRef.current?.focus()}>
        {skipLabel}
      </Button>
      <div ref={containerRef} className="absolute inset-0" />
      {!map && !failed ? <div aria-hidden className="absolute inset-0 animate-pulse bg-muted motion-reduce:animate-none" /> : null}
      {failed ? (
        <p role="status" className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
          This map needs WebGL, which this browser has turned off.
        </p>
      ) : null}
      <MapContext.Provider value={value}>{children}</MapContext.Provider>
      <p className="absolute right-0 bottom-0 z-10 max-w-full rounded-tl-md bg-background/85 px-1.5 text-[10px] leading-4 text-muted-foreground [&_a]:underline-offset-2 [&_a:hover]:text-foreground [&_a:hover]:underline">
        {attribution}
      </p>
      <span ref={endRef} tabIndex={-1} className="sr-only">
        End of map
      </span>
    </div>
  )
}

type MapMarkerProps = {
  /** [longitude, latitude] */
  lngLat: LngLat
  /** Which part of the content sits on the place. */
  anchor?: "center" | "top" | "bottom" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right"
  /** Pixels to shift the content by, [x, y]. */
  offset?: [number, number]
  /** Let the content be dragged; onDragEnd gets the new place. */
  draggable?: boolean
  onDragEnd?: (lngLat: LngLat) => void
  /** Higher sits on top of other markers. */
  zIndex?: number
  children: React.ReactNode
}

/** Puts React content (a pin, a price, a photo) at a place on the map. It moves with the map. */
function MapMarker({ lngLat, anchor = "bottom", offset, draggable = false, onDragEnd, zIndex, children }: MapMarkerProps) {
  const { map, lib } = useMap()
  const [element, setElement] = React.useState<HTMLDivElement | null>(null)
  const markerRef = React.useRef<InstanceType<MapLibre["Marker"]> | null>(null)
  const dragEnd = React.useRef(onDragEnd)
  const [lng, lat] = lngLat

  React.useEffect(() => {
    dragEnd.current = onDragEnd
  })

  React.useEffect(() => {
    if (!map || !lib) return
    const node = document.createElement("div")
    const marker = new lib.Marker({ element: node, anchor, offset, draggable }).setLngLat([lng, lat]).addTo(map)
    // MapLibre names the element "Map marker" and makes it a button; the content says what it is instead.
    node.removeAttribute("aria-label")
    node.removeAttribute("role")
    marker.on("dragend", () => {
      const at = marker.getLngLat()
      dragEnd.current?.([at.lng, at.lat])
    })
    markerRef.current = marker
    // The element exists only once the map has loaded, and the children render into it, so it has to be state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setElement(node)
    return () => {
      marker.remove()
      markerRef.current = null
      setElement(null)
    }
    // lngLat is followed below without making the marker again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, lib, anchor, offset?.[0], offset?.[1], draggable])

  React.useEffect(() => {
    markerRef.current?.setLngLat([lng, lat])
  }, [lng, lat])

  React.useEffect(() => {
    const node = markerRef.current?.getElement()
    if (node) node.style.zIndex = zIndex === undefined ? "" : String(zIndex)
  }, [element, zIndex])

  return element ? createPortal(children, element) : null
}

type MapPopupProps = {
  lngLat: LngLat
  /** Pixels above the place, to clear a pin drawn there. */
  offset?: number
  /** Shows a close button; Escape inside the card calls it too. */
  onClose?: () => void
  closeLabel?: string
  className?: string
  children: React.ReactNode
}

/** A card pointing at a place, for the details of a pin. */
function MapPopup({ lngLat, offset = 12, onClose, closeLabel = "Close", className, children }: MapPopupProps) {
  return (
    <MapMarker lngLat={lngLat} anchor="bottom" offset={[0, -offset]} zIndex={20}>
      <div
        data-slot="map-popup"
        onKeyDown={(event) => {
          if (event.key === "Escape" && onClose) {
            event.stopPropagation()
            onClose()
          }
        }}
        className={cn(
          "relative w-64 max-w-[calc(100vw-2rem)] cursor-auto rounded-lg border bg-popover p-3 text-sm text-popover-foreground shadow-md select-text",
          "after:absolute after:top-full after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:border-r after:border-b after:bg-popover",
          className,
        )}
      >
        {children}
        {onClose ? (
          <Button variant="ghost" size="icon-xs" className="absolute top-1.5 right-1.5" aria-label={closeLabel} onClick={onClose}>
            <XIcon />
          </Button>
        ) : null}
      </div>
    </MapMarker>
  )
}

/** Adds a GeoJSON source and its layers under the labels, keeps them through theme changes, and paints them. */
function useOwnLayers(id: string, data: GeoJSON.GeoJSON, layers: (color: string) => LayerSpecification[], color: string) {
  const { map, resolve, colors } = useMap()
  const source = `${OWN}${id}`
  const dataKey = JSON.stringify(data)
  const makeLayers = React.useRef(layers)
  React.useEffect(() => {
    makeLayers.current = layers
  })

  React.useEffect(() => {
    if (!map) return
    const add = () => {
      if (!map.getSource(source)) map.addSource(source, { type: "geojson", data: JSON.parse(dataKey) })
      for (const layer of makeLayers.current(resolve(color))) if (!map.getLayer(layer.id)) map.addLayer(layer, map.getLayer(FIRST_LABEL) ? FIRST_LABEL : undefined)
    }
    add()
    return () => {
      if (!map.style) return
      for (const layer of makeLayers.current("")) if (map.getLayer(layer.id)) map.removeLayer(layer.id)
      if (map.getSource(source)) map.removeSource(source)
    }
    // dataKey and color are applied below without removing the layers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, source])

  React.useEffect(() => {
    ;(map?.getSource(source) as GeoJSONSource | undefined)?.setData(JSON.parse(dataKey))
  }, [map, source, dataKey])

  // Colors again after a theme change, or a new color.
  React.useEffect(() => {
    if (!map) return
    for (const layer of makeLayers.current(resolve(color))) {
      if (!map.getLayer(layer.id) || !("paint" in layer) || !layer.paint) continue
      for (const [key, value] of Object.entries(layer.paint)) map.setPaintProperty(layer.id, key, value)
    }
  }, [map, color, colors, resolve])
}

type MapRouteProps = {
  /** Unique on the map. */
  id: string
  /** [longitude, latitude] points along the way. */
  coordinates: LngLat[]
  /** Any CSS color. The theme's --primary by default. */
  color?: string
  width?: number
  dashed?: boolean
  opacity?: number
}

/** A line through points: a route, a trail, a delivery on its way. */
function MapRoute({ id, coordinates, color = "var(--primary)", width = 4, dashed = false, opacity = 1 }: MapRouteProps) {
  const layer = `${OWN}${id}`
  useOwnLayers(
    id,
    { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } },
    (c) => [
      {
        id: layer,
        type: "line",
        source: layer,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c, "line-width": width, "line-opacity": opacity, ...(dashed ? { "line-dasharray": [1.5, 1.5] } : {}) },
      },
    ],
    color,
  )
  return null
}

type MapAreaProps = {
  id: string
  /** The outline, [longitude, latitude] points; the first and last can be the same or not. For a shape with holes,
   *  a list of outlines: the shape first, then each hole. */
  coordinates: LngLat[] | LngLat[][]
  color?: string
  /** How much of the color fills the shape, 0 to 1. */
  fillOpacity?: number
  /** The outline's width in pixels; 0 for none. */
  outline?: number
  dashed?: boolean
}

/** A shape on the map: a delivery zone, a neighborhood, a site. */
function MapArea({ id, coordinates, color = "var(--primary)", fillOpacity = 0.15, outline = 1.5, dashed = false }: MapAreaProps) {
  const layer = `${OWN}${id}`
  const rings = (typeof coordinates[0]?.[0] === "number" ? [coordinates] : coordinates) as LngLat[][]
  const closed = rings.map((ring) => (ring.length && ring[0].join() !== ring[ring.length - 1].join() ? [...ring, ring[0]] : ring))
  useOwnLayers(
    id,
    { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: closed } },
    (c) => [
      { id: `${layer}-fill`, type: "fill", source: layer, paint: { "fill-color": c, "fill-opacity": fillOpacity } },
      ...(outline > 0
        ? [
            {
              id: `${layer}-line`,
              type: "line",
              source: layer,
              paint: { "line-color": c, "line-width": outline, ...(dashed ? { "line-dasharray": [2, 2] } : {}) },
            } as LayerSpecification,
          ]
        : []),
    ],
    color,
  )
  return null
}

type MapControlsProps = {
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left"
  /** A button that turns the map back to north, its needle showing the way the map faces. */
  showCompass?: boolean
  showFullscreen?: boolean
  className?: string
}

const subscribeNever = () => () => {}

/** Zoom in and out, back to north, and full screen, in the theme's buttons. */
function MapControls({ position = "top-right", showCompass = true, showFullscreen = false, className }: MapControlsProps) {
  const { map } = useMap()
  const [bearing, setBearing] = React.useState(0)
  const [fullscreen, setFullscreen] = React.useState(false)
  // Inside an iframe without allow="fullscreen" the browser refuses, so the button isn't offered there.
  const canFullscreen = React.useSyncExternalStore(
    subscribeNever,
    () => document.fullscreenEnabled,
    () => false,
  )

  React.useEffect(() => {
    if (!map) return
    const rotate = () => setBearing(map.getBearing())
    map.on("rotate", rotate)
    const change = () => setFullscreen(document.fullscreenElement === map.getContainer().closest("[data-slot=map]"))
    document.addEventListener("fullscreenchange", change)
    return () => {
      map.off("rotate", rotate)
      document.removeEventListener("fullscreenchange", change)
    }
  }, [map])

  const place = {
    "top-right": "top-2 right-2",
    "top-left": "top-2 left-2",
    "bottom-right": "right-2 bottom-6",
    "bottom-left": "bottom-6 left-2",
  }[position]
  const button = "bg-background/95 shadow-xs dark:bg-background/95"

  return (
    <div data-slot="map-controls" className={cn("absolute z-10 flex flex-col gap-2", place, className)}>
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button variant="outline" size="icon-sm" className={button} aria-label="Zoom in" disabled={!map} onClick={() => map?.zoomIn()}>
          <PlusIcon />
        </Button>
        <Button variant="outline" size="icon-sm" className={button} aria-label="Zoom out" disabled={!map} onClick={() => map?.zoomOut()}>
          <MinusIcon />
        </Button>
      </ButtonGroup>
      {showCompass ? (
        <Button variant="outline" size="icon-sm" className={button} aria-label="Face north" disabled={!map} onClick={() => map?.easeTo({ bearing: 0, pitch: 0 })}>
          <NavigationIcon style={{ transform: `rotate(${-bearing}deg)` }} />
        </Button>
      ) : null}
      {showFullscreen && canFullscreen ? (
        <Button
          variant="outline"
          size="icon-sm"
          className={button}
          aria-label={fullscreen ? "Exit full screen" : "Full screen"}
          aria-pressed={fullscreen}
          disabled={!map}
          onClick={() => {
            const root = map?.getContainer().closest("[data-slot=map]")
            if (!root) return
            if (document.fullscreenElement) void document.exitFullscreen()
            else void root.requestFullscreen?.()
          }}
        >
          {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
        </Button>
      ) : null}
    </div>
  )
}

export { DEFAULT_PALETTE, Map, MapArea, MapControls, MapMarker, MapPopup, MapRoute, useMap, type MapPalette, type MapProps }
