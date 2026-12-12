"use client"

// Cookie consent as a floating card in the corner: it asks without blocking the page, and the choice is
// kept so it doesn't ask again. Reject is as easy to press as Accept. It is a labelled region, not a
// dialog, so focus stays where the visitor is reading.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Banner, BannerActions, BannerContent, BannerDescription, BannerTitle } from "@/registry/dresscode/components/banner/ui/banner"

type Choice = "all" | "essential"
const KEY = "hollis-cookies"
const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback)
  window.addEventListener(KEY, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(KEY, callback)
  }
}
const read = () => {
  try {
    return window.localStorage.getItem(KEY) as Choice | null
  } catch {
    return null
  }
}
function save(choice: Choice | null) {
  try {
    if (choice) window.localStorage.setItem(KEY, choice)
    else window.localStorage.removeItem(KEY)
  } catch {
    // Storage off: it asks again next visit.
  }
  window.dispatchEvent(new Event(KEY))
}

export default function CookieBanner() {
  // "essential" on the server, so the card only appears in the browser, for visitors who haven't chosen.
  const choice = React.useSyncExternalStore(subscribe, read, () => "essential" as const)

  return (
    <div className="relative grid min-h-[26rem] w-full overflow-hidden rounded-xl border bg-card sm:h-80 sm:min-h-0 sm:grid-cols-2">
      <div className="grid content-start gap-3 p-6 text-sm text-muted-foreground">
        <p className="font-heading text-xl font-semibold text-foreground">Washed linen bedding</p>
        <p>Softer with every wash. Try it for 100 nights.</p>
        <p>
          Cookies: {choice ?? "not chosen yet"}.{" "}
          {choice && (
            <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => save(null)}>
              Ask me again
            </button>
          )}
        </p>
      </div>
      <div className="relative hidden sm:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://dresscodeui.com/ecommerce/duvet-oat.webp" alt="" className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="absolute inset-x-3 bottom-3 sm:right-auto sm:left-4 sm:bottom-4 sm:w-96">
        <Banner
          layout="floating"
          variant="outline"
          open={choice === null}
          onOpenChange={(open) => !open && save("essential")}
          role="region"
          aria-label="Cookie consent"
          className="flex-col items-stretch"
        >
          <BannerContent className="flex-col items-start gap-1">
            <BannerTitle>Cookies on Hollis</BannerTitle>
            <BannerDescription className="text-muted-foreground opacity-100">
              We use cookies to keep your bag between visits and, if you agree, to see which pages people read.{" "}
              <a href="#privacy" className="font-medium text-foreground underline underline-offset-4">
                Privacy policy
              </a>
            </BannerDescription>
          </BannerContent>
          <BannerActions className="grid grid-cols-2">
            <Button variant="outline" onClick={() => save("essential")}>
              Essential only
            </Button>
            <Button onClick={() => save("all")}>Accept all</Button>
          </BannerActions>
        </Banner>
      </div>
    </div>
  )
}
