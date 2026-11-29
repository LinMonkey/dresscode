// The whole Restaurant & Cafe site behind one component: give it the path under its base and it
// renders that page. app/restaurant/[[...path]] (written by the install) passes the URL in.
// Unknown paths render the site's own 404 page.
import type { Metadata } from "next"

import { HOME, type Variant } from "./data"
import { HaldenHome, MorrowHome } from "./homes"
import { DishDetailPage, MenuPage, PrintMenuPage } from "./menu"
import { CartPage, CheckoutPage, OrderPage, OrderStatusPage } from "./order"
import {
  AboutPage,
  CareersPage,
  ContactPage,
  DrinksPage,
  EventsPage,
  FaqPage,
  GalleryPage,
  GiftCardsPage,
  JournalPage,
  JournalPostPage,
  LegalPage,
  LocationsPage,
  NotFoundPage,
  PressPage,
  PrivateDiningPage,
  TeamPage,
} from "./pages"
import { ReservePage } from "./reserve"
import { RestaurantRoot } from "./shell"
import { pageMeta, resolve, type Route } from "./site"

export { allPaths, resolve } from "./site"

type Props = {
  /** The path under the base: [] is the home page, ["menu", "dry-aged-duck"] a dish detail page. */
  path?: string[]
  /** Where the site lives, e.g. "/restaurant". */
  base: string
  /** Which home it opens on: "restaurant" (Halden) or "cafe" (Morrow Bakehouse); HOME in data.ts by default. */
  variant?: Variant
  /** The installed DressCode theme's id. */
  theme?: string
  /** Pop's ink outlines (dresscode.layout.brutal). */
  brutal?: boolean
}

function view(route: Route, base: string, variant: Variant) {
  const p = { base, variant }
  switch (route.page) {
    case "home":
      return variant === "cafe" ? <MorrowHome base={base} /> : <HaldenHome base={base} />
    case "menu":
      return <MenuPage {...p} />
    case "menu-print":
      return <PrintMenuPage {...p} />
    case "dish":
      return <DishDetailPage {...p} slug={route.slug} />
    case "reserve":
      return <ReservePage {...p} />
    case "order":
      return <OrderPage {...p} />
    case "order-status":
      return <OrderStatusPage {...p} id={route.id} />
    case "cart":
      return <CartPage {...p} />
    case "checkout":
      return <CheckoutPage {...p} />
    case "about":
      return <AboutPage {...p} />
    case "contact":
      return <ContactPage {...p} />
    case "gallery":
      return <GalleryPage {...p} />
    case "journal":
      return <JournalPage {...p} />
    case "post":
      return <JournalPostPage {...p} slug={route.slug} />
    case "private-dining":
      return <PrivateDiningPage {...p} />
    case "team":
      return <TeamPage {...p} />
    case "drinks":
      return <DrinksPage {...p} />
    case "gift-cards":
      return <GiftCardsPage {...p} />
    case "locations":
      return <LocationsPage {...p} />
    case "events":
      return <EventsPage {...p} />
    case "press":
      return <PressPage {...p} />
    case "faq":
      return <FaqPage {...p} />
    case "careers":
      return <CareersPage {...p} />
    case "privacy":
      return <LegalPage {...p} kind="privacy" />
    case "terms":
      return <LegalPage {...p} kind="terms" />
    case "not-found":
      return <NotFoundPage {...p} />
  }
}

export function RestaurantSite({ path, base, variant = HOME, theme, brutal }: Props) {
  const route = resolve(path) ?? { page: "not-found" }
  return (
    <RestaurantRoot theme={theme} brutal={brutal}>
      {view(route, base, variant)}
    </RestaurantRoot>
  )
}

/** The page's <title> and description, for generateMetadata. */
export function restaurantMetadata(path?: string[], variant: Variant = HOME): Metadata {
  const { title, description } = pageMeta(resolve(path), variant)
  return { title, description }
}
