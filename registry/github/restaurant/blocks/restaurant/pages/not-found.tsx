// A missing page under /restaurant, in the site's own frame.
import { RestaurantSite } from "@/components/restaurant/restaurant"
import { dresscode } from "@/lib/dresscode-theme"

export default function RestaurantNotFound() {
  return <RestaurantSite path={["not-found"]} base="/restaurant" theme={dresscode.theme} brutal={dresscode.layout.brutal} />
}
