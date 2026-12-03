// The Restaurant site's home page: Halden or Morrow Bakehouse, whichever HOME in components/restaurant/data.ts says.
import type { Metadata } from "next"

import { RestaurantSite, restaurantMetadata } from "@/components/restaurant/restaurant"
import { dresscode } from "@/lib/dresscode-theme"

export const metadata: Metadata = restaurantMetadata([])

export default function RestaurantHome() {
  return <RestaurantSite path={[]} base="/restaurant" theme={dresscode.theme} brutal={dresscode.layout.brutal} />
}
