"use client"

// Morrow Bakehouse's home: LocationsAccordionStrip, the three storefront photographs that widen on hover or focus to
// show the address and seating. The home pages' signature pieces live in candle.tsx (the wall of dishes), sentence.tsx
// (the booking sentence) and box.tsx (the pastry box).
import Link from "next/link"
import { useState } from "react"

import { cn } from "@/lib/utils"

import { LOCATIONS } from "./data"
import { to } from "./site"
import { Photo, useReducedMotion } from "./ui"

export function LocationsAccordionStrip({ base }: { base: string }) {
  const reduced = useReducedMotion()
  const shops = LOCATIONS.filter((l) => l.brand === "cafe")
  const [active, setActive] = useState(shops[0].slug)

  return (
    <div className="grid gap-4 lg:flex lg:h-[520px] lg:gap-4">
      {shops.map((shop) => {
        const open = active === shop.slug
        return (
          <div
            key={shop.slug}
            onMouseEnter={() => setActive(shop.slug)}
            onFocus={() => setActive(shop.slug)}
            className={cn(
              "group relative overflow-hidden rounded-[var(--dc-radius-card)] bg-muted",
              "max-lg:aspect-[4/3]",
              reduced ? "lg:flex-1" : "lg:transition-[flex-grow] lg:duration-500 lg:ease-out",
              !reduced && (open ? "lg:flex-[2.2]" : "lg:flex-[1]"),
            )}
          >
            <Photo src={shop.photo} alt={`${shop.name} storefront in Port Avery`} />
            <div
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_10_10/0.76)_0%,rgb(10_10_10/0.22)_48%,transparent_100%)]"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <div className="flex items-baseline justify-between gap-4">
                <Link
                  href={to(base, "locations")}
                  className="dc-h text-[clamp(1.5rem,2.4vw,2.2rem)] leading-none hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {shop.name}
                </Link>
                <span className="text-[12px] text-white/80">{shop.hours[0].display}</span>
              </div>
              <p
                className={cn(
                  "mt-2 max-w-[34em] text-[13px] leading-relaxed text-white/85",
                  !reduced && "lg:transition-opacity lg:duration-300",
                  !reduced && (open ? "lg:opacity-100" : "lg:opacity-0"),
                )}
              >
                {shop.address} · {shop.seating}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
