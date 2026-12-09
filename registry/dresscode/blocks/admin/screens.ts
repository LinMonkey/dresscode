// Every screen of the admin, by URL slug. The demo routes them as /<theme>/<slug>; installed they are
// /admin/<slug>. `inShell` screens sit inside the sidebar frame; the others (sign in, 404) stand alone.
// `nav` names the sidebar item a screen belongs to, so an order's page keeps "Orders" selected.
export const SCREENS = {
  overview: { label: "Overview", inShell: true, nav: "overview" },
  orders: { label: "Orders", inShell: true, nav: "orders" },
  order: { label: "Order", inShell: true, nav: "orders" },
  products: { label: "Products", inShell: true, nav: "products" },
  product: { label: "Product", inShell: true, nav: "products" },
  customers: { label: "Customers", inShell: true, nav: "customers" },
  customer: { label: "Customer", inShell: true, nav: "customers" },
  inbox: { label: "Inbox", inShell: true, nav: "inbox" },
  analytics: { label: "Analytics", inShell: true, nav: "analytics" },
  settings: { label: "Settings", inShell: true, nav: "settings" },
  "sign-in": { label: "Sign in", inShell: false, nav: "" },
  "sign-up": { label: "Create account", inShell: false, nav: "" },
  "forgot-password": { label: "Reset password", inShell: false, nav: "" },
  "not-found": { label: "Page not found", inShell: false, nav: "" },
} as const

export type Screen = keyof typeof SCREENS

export const SCREEN_IDS = Object.keys(SCREENS) as Screen[]

export const isScreen = (s: string): s is Screen => s in SCREENS
