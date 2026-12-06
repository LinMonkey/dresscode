"use client"

// The city map: the poster map of Port Avery (city-art.tsx) with a price tag for every listing, on the theme's band.
// It needs no map service or key. Tags light up with their card in the list, open a small card when clicked, and
// the map zooms, pans and lets you draw an area to search in. Swap CityArt for a real map (MapLibre, Mapbox, Google)
// when you have one: tags are placed by `at`, in % of the map's width and height, so they need a projection from
// your coordinates.
import { Minus, PenLine, Plus, X } from "lucide-react"
import Link from "next/link"
import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import { CityArt, LAND_BOX, MAP_H, MAP_W } from "./city-art"
import { type Listing } from "./data"
import { fullAddress, hoodOf, money, short, to } from "./site"
import { BARE, CARD_BUTTON } from "./styles"

export type Area = { x1: number; y1: number; x2: number; y2: number }

export const inArea = (l: Pick<Listing, "at">, a: Area | null) =>
  !a || (l.at[0] >= Math.min(a.x1, a.x2) && l.at[0] <= Math.max(a.x1, a.x2) && l.at[1] >= Math.min(a.y1, a.y2) && l.at[1] <= Math.max(a.y1, a.y2))

type Props = {
  base: string
  listings: Listing[]
  /** The listing whose card is hovered in the list. */
  active?: string | null
  onActive?: (slug: string | null) => void
  area?: Area | null
  onArea?: (a: Area | null) => void
  /** A small, still map with one pin (the listing page). */
  still?: boolean
  className?: string
}

export function CityMap({ base, listings, active, onActive, area = null, onArea, still = false, className }: Props) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [open, setOpen] = useState<string | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [draft, setDraft] = useState<Area | null>(null)
  const [moving, setMoving] = useState(false)
  const layer = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)

  const pct = (e: { clientX: number; clientY: number }) => {
    const r = layer.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (still || (e.target as HTMLElement).closest("button,a")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    if (drawing) {
      const p = pct(e)
      setDraft({ x1: p.x, y1: p.y, x2: p.x, y2: p.y })
      return
    }
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }
    setMoving(true)
  }
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing && draft) {
      const p = pct(e)
      setDraft({ ...draft, x2: p.x, y2: p.y })
      return
    }
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true
    setPan({ x: d.px + (e.clientX - d.x), y: d.py + (e.clientY - d.y) })
  }
  const onUp = () => {
    if (drawing && draft) {
      const big = Math.abs(draft.x2 - draft.x1) > 3 && Math.abs(draft.y2 - draft.y1) > 3
      onArea?.(big ? draft : null)
      setDraft(null)
      setDrawing(false)
    } else if (drag.current && !drag.current.moved) setOpen(null)
    drag.current = null
    setMoving(false)
  }
  const zoomBy = (k: number) => {
    const z = Math.min(2.5, Math.max(1, zoom * k))
    setZoom(z)
    if (z === 1) setPan({ x: 0, y: 0 })
  }
  const shown = area ?? draft

  // The frame: the whole land fitted into the box, or, for a listing's still map, a close view around its home.
  const one = still ? listings[0] : null
  const frame = one
    ? { fx: (one.at[0] / 100) * MAP_W, fy: (one.at[1] / 100) * MAP_H, fw: 560, fh: 380 }
    : { fx: (LAND_BOX.x1 + LAND_BOX.x2) / 2, fy: (LAND_BOX.y1 + LAND_BOX.y2) / 2, fw: (LAND_BOX.x2 - LAND_BOX.x1) * 1.06, fh: (LAND_BOX.y2 - LAND_BOX.y1) * 1.06 }

  return (
    <div className={cn("re-map relative isolate overflow-hidden [container-type:size]", className)}>
      <div
        className={cn("absolute inset-0", !still && (drawing ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"), "touch-none")}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div
          ref={layer}
          className={cn("re-map-frame", !moving && "re-map-glide")}
          style={{ "--fx": frame.fx, "--fy": frame.fy, "--fw": frame.fw, "--fh": frame.fh, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` } as CSSProperties}
        >
          <CityArt />
          {shown ? (
            <div
              className="absolute border-2 border-dashed border-[color:var(--dc-ink)] bg-[color:color-mix(in_oklab,var(--dc-ink)_8%,transparent)]"
              style={{ left: `${Math.min(shown.x1, shown.x2)}%`, top: `${Math.min(shown.y1, shown.y2)}%`, width: `${Math.abs(shown.x2 - shown.x1)}%`, height: `${Math.abs(shown.y2 - shown.y1)}%` }}
              aria-hidden="true"
            />
          ) : null}
          {listings.map((l) => {
            const on = active === l.slug || open === l.slug
            const top = l.at[1] < 30
            return (
              <div
                key={l.slug}
                data-status={l.status}
                className={cn("absolute", on ? "z-20" : "z-10")}
                style={{ left: `${l.at[0]}%`, top: `${l.at[1]}%`, transform: `translate(-50%, -100%) scale(${1 / zoom})`, transformOrigin: "50% 100%" }}
              >
                {still ? (
                  <span className="re-tag" data-on="" aria-hidden="true">
                    {short(l.price, l.status)}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpen(open === l.slug ? null : l.slug)}
                    onPointerEnter={() => onActive?.(l.slug)}
                    onPointerLeave={() => onActive?.(null)}
                    onFocus={() => onActive?.(l.slug)}
                    onBlur={() => onActive?.(null)}
                    aria-label={`${fullAddress(l)}, ${money(l.price, l.status)}`}
                    aria-expanded={open === l.slug}
                    aria-pressed={on}
                    className="re-tag dc-flat cursor-pointer"
                  >
                    {short(l.price, l.status)}
                  </Button>
                )}
                {open === l.slug && !still ? (
                  <Link
                    href={to(base, "homes", l.slug)}
                    className={cn("dc-card absolute left-1/2 z-30 flex w-64 -translate-x-1/2 items-center gap-3 p-2 text-left shadow-[0_14px_30px_-12px_rgb(0_0_0/0.4)]", top ? "top-full mt-2" : "bottom-full mb-3")}
                  >
                    <span className="size-16 shrink-0 overflow-hidden rounded-[calc(var(--dc-radius-card)-4px)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo(l.photos[0])} alt="" className="size-full object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[16px] font-bold tabular-nums">{money(l.price, l.status)}</span>
                      <span className="block truncate text-[13px]">{fullAddress(l)}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{hoodOf(l.hood).name}</span>
                    </span>
                  </Link>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
      {still ? null : (
        <div className="absolute top-3 right-3 z-30 flex items-start gap-2">
          {area ? (
            <Button type="button" variant="link" onClick={() => onArea?.(null)} className={cn(CARD_BUTTON, "dc-card inline-flex h-10 cursor-pointer items-center gap-1.5 px-3 text-[14px] font-semibold shadow-md")}>
              <X className="size-4" aria-hidden="true" /> Clear area
            </Button>
          ) : (
            <Button
              type="button"
              variant="link"
              onClick={() => setDrawing(!drawing)}
              aria-pressed={drawing}
              className={cn(
                CARD_BUTTON,
                "dc-card inline-flex h-10 cursor-pointer items-center gap-1.5 px-3 text-[14px] font-semibold shadow-md aria-pressed:border-[color:var(--dc-accent)] aria-pressed:text-[color:var(--dc-accent)]",
              )}
            >
              <PenLine className="size-4" aria-hidden="true" /> {drawing ? "Drag on the map" : "Draw area"}
            </Button>
          )}
          <div className="dc-card grid overflow-hidden p-0 shadow-md">
            <Button type="button" variant="link" onClick={() => zoomBy(1.4)} aria-label="Zoom in" className={cn(BARE, "grid size-10 cursor-pointer place-items-center hover:bg-muted")}>
              <Plus className="size-4" aria-hidden="true" />
            </Button>
            {/* border-[color:var(--border)], not border-border: the theme recolours a button's .border-border. */}
            <Button
              type="button"
              variant="link"
              onClick={() => zoomBy(1 / 1.4)}
              aria-label="Zoom out"
              className={cn(BARE, "grid size-10 cursor-pointer place-items-center border-t border-[color:var(--border)] hover:bg-muted")}
            >
              <Minus className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
