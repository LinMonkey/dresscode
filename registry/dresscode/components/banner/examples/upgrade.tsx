"use client"

// A plan limit, said where it matters: on the products page, once 4 of the 5 free products are used. It
// closes for this visit only and comes back next time, so nobody is surprised at the fifth.
import { PackageIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Banner, BannerActions, BannerClose, BannerContent, BannerDescription, BannerTitle } from "@/registry/dresscode/components/banner/ui/banner"

const PRODUCTS = ["Merino Crew Sweater", "Enameled Cast Iron Skillet", "Gooseneck Kettle, 1 L", "Stoneware Dinner Plates, Set of 4"]
const LIMIT = 5

export default function UpgradeBanner() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <Banner layout="inline" variant="secondary" role="region" aria-label="Plan limit" className="flex-wrap pr-10 sm:pr-3">
        <BannerContent className="min-w-56 flex-col items-stretch gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <BannerTitle>
              {PRODUCTS.length} of {LIMIT} products on the Free plan
            </BannerTitle>
            <BannerDescription className="text-muted-foreground opacity-100">Starter has no limit.</BannerDescription>
          </div>
          <Progress value={(PRODUCTS.length / LIMIT) * 100} aria-label={`${PRODUCTS.length} of ${LIMIT} products used`} />
        </BannerContent>
        <BannerActions>
          <Button size="sm">Upgrade to Starter</Button>
        </BannerActions>
        <BannerClose aria-label="Dismiss plan limit" className="absolute top-1.5 right-1.5 sm:static" />
      </Banner>
      <ul className="divide-y rounded-xl border text-sm">
        {PRODUCTS.map((name) => (
          <li key={name} className="flex items-center gap-3 px-4 py-3">
            <PackageIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
