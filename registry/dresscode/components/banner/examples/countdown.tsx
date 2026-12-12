"use client"

// A sale bar that counts down to the end of Sunday, in the visitor's own time zone. Screen readers hear the time left in
// words when they reach it, not a number changing every second.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Banner, BannerActions, BannerClose, BannerContent, BannerCountdown, BannerTitle } from "@/registry/dresscode/components/banner/ui/banner"

/** The end of the coming Sunday (Monday 00:00), local time; the same number all week, so a stable snapshot. */
function endOfSunday() {
  const end = new Date()
  end.setHours(0, 0, 0, 0)
  end.setDate(end.getDate() + ((8 - end.getDay()) % 7 || 7))
  return end.getTime()
}
const noSubscription = () => () => {}

const ON_SALE = [
  { name: "Ceramic Nonstick Pan, 11 in", photo: "nonstick-cream", price: 88, was: 110 },
  { name: "Wool Throw", photo: "throw-rust", price: 108, was: 135 },
]

export default function CountdownBanner() {
  // Only in the browser: the server doesn't know the visitor's time zone.
  const end = React.useSyncExternalStore(noSubscription, endOfSunday, () => null)

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-xl border bg-background">
      <Banner role="region" aria-label="Winter sale" className="pr-2 sm:pr-2">
        <BannerContent className="gap-x-3">
          <BannerTitle className="whitespace-nowrap">
            <a href="#sale" className="underline-offset-4 hover:underline">
              Winter sale: 20% off
            </a>
          </BannerTitle>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            Ends in
            {end === null ? (
              <span className="font-mono">–</span>
            ) : (
              <BannerCountdown to={end} ended="00:00:00" className="rounded-md bg-primary-foreground/15 px-1.5 py-0.5 text-xs" />
            )}
          </span>
        </BannerContent>
        {/* On a phone the title is the link; the button joins it from sm up. */}
        <BannerActions className="max-sm:hidden">
          <Button size="xs" variant="secondary">
            Shop the sale
          </Button>
        </BannerActions>
        <BannerClose aria-label="Dismiss sale" />
      </Banner>
      <ul className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
        {ON_SALE.map((item) => (
          <li key={item.name} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://dresscodeui.com/ecommerce/${item.photo}.webp`} alt="" className="size-16 shrink-0 rounded-lg bg-muted object-cover" />
            <div className="grid gap-0.5 text-sm">
              <span className="font-medium">{item.name}</span>
              <span>
                <span className="font-medium text-primary">${item.price.toFixed(2)}</span> <s className="text-muted-foreground">${item.was.toFixed(2)}</s>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
