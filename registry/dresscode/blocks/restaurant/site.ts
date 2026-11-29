// The Restaurant & Cafe site's map: every page and its URL, navigation, metadata, open/closed
// calculations, money & date formatting, and .ics calendar export. Plain data and functions shared
// by server and client components.
import {
  BRANDS,
  JOURNAL_POSTS,
  LOCATIONS,
  MENU_ITEMS,
  SAMPLE_ORDER,
  type DaySchedule,
  type LocationInfo,
  type Variant,
} from "./data"

export type Route =
  | { page: "home" }
  | { page: "menu" }
  | { page: "menu-print" }
  | { page: "dish"; slug: string }
  | { page: "reserve" }
  | { page: "order" }
  | { page: "order-status"; id: string }
  | { page: "cart" }
  | { page: "checkout" }
  | { page: "about" }
  | { page: "contact" }
  | { page: "gallery" }
  | { page: "journal" }
  | { page: "post"; slug: string }
  | { page: "private-dining" }
  | { page: "team" }
  | { page: "drinks" }
  | { page: "gift-cards" }
  | { page: "locations" }
  | { page: "events" }
  | { page: "press" }
  | { page: "faq" }
  | { page: "careers" }
  | { page: "privacy" }
  | { page: "terms" }
  | { page: "not-found" }

export type PageId = Route["page"]
export type SiteProps = { base: string; variant: Variant }

export const to = (base: string, ...parts: string[]) => [base.replace(/\/$/, ""), ...parts].filter(Boolean).join("/") || "/"

const SINGLE_PAGES: Record<string, PageId> = {
  menu: "menu",
  reserve: "reserve",
  order: "order",
  cart: "cart",
  checkout: "checkout",
  about: "about",
  contact: "contact",
  gallery: "gallery",
  journal: "journal",
  "private-dining": "private-dining",
  team: "team",
  drinks: "drinks",
  "gift-cards": "gift-cards",
  locations: "locations",
  events: "events",
  press: "press",
  faq: "faq",
  careers: "careers",
  privacy: "privacy",
  terms: "terms",
}

/** The page for a path under the base ([] is home), or null for a 404. */
export function resolve(path: string[] = []): Route | null {
  const [a, b, ...rest] = path
  if (rest.length) return null
  if (a === undefined) return { page: "home" }
  if (b === undefined) {
    return SINGLE_PAGES[a] ? ({ page: SINGLE_PAGES[a] } as Route) : null
  }
  if (a === "menu" && b === "print") return { page: "menu-print" }
  if (a === "menu" && MENU_ITEMS.some((m) => m.slug === b)) return { page: "dish", slug: b }
  if (a === "journal" && JOURNAL_POSTS.some((p) => p.slug === b)) return { page: "post", slug: b }
  if (a === "order" && /^[a-z0-9-]+$/i.test(b)) return { page: "order-status", id: b }
  return null
}

/** Every static path the site prebuilds (home [] first), for generateStaticParams. */
export function allPaths(): string[][] {
  return [
    [],
    ...Object.keys(SINGLE_PAGES).map((p) => [p]),
    ["menu", "print"],
    ...MENU_ITEMS.map((m) => ["menu", m.slug]),
    ...JOURNAL_POSTS.map((p) => ["journal", p.slug]),
    ["order", SAMPLE_ORDER.id],
    ["order", "confirmation"],
  ]
}

/* Formatting ------------------------------------------------------------------------------------ */

export function money(n: number): string {
  const fixed = Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`
  return fixed
}

export function moneyExact(n: number): string {
  return `$${n.toFixed(2)}`
}

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`))

export const menuItemOf = (slug: string) => MENU_ITEMS.find((m) => m.slug === slug)
export const postOf = (slug: string) => JOURNAL_POSTS.find((p) => p.slug === slug)
export const locationOf = (slug: string) => LOCATIONS.find((l) => l.slug === slug) ?? LOCATIONS[0]
export const locationsFor = (variant: Variant): LocationInfo[] => LOCATIONS.filter((l) => l.brand === variant)

/* Real-time Open / Closed calculator ------------------------------------------------------------ */

export type OpenState = {
  isOpen: boolean
  label: string
  detail: string
}

function formatClock(minutes: number): string {
  const h24 = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const suffix = h24 >= 12 ? "pm" : "am"
  const h12 = h24 % 12 || 12
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`
}

const WEEKDAY_MAP: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** Compute whether a location is open at `now` in its local timezone (pure, safe for client hook). */
export function computeOpenState(hours: DaySchedule[], timezone: string, now: Date): OpenState {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)
  const wk = parts.find((p) => p.type === "weekday")?.value ?? "Mon"
  const hh = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24
  const mm = Number(parts.find((p) => p.type === "minute")?.value ?? "0")
  const dow = WEEKDAY_MAP[wk] ?? 1
  const mins = hh * 60 + mm
  const today = hours.find((h) => h.day === dow)

  if (today && today.open !== null && today.close !== null) {
    if (mins >= today.open && mins < today.close) {
      return { isOpen: true, label: "Open now", detail: `Open until ${formatClock(today.close)}` }
    }
    if (mins < today.open) {
      return { isOpen: false, label: "Closed", detail: `Opens ${formatClock(today.open)}` }
    }
  }
  for (let offset = 1; offset <= 7; offset++) {
    const next = hours.find((h) => h.day === (dow + offset) % 7)
    if (next && next.open !== null) {
      const when = offset === 1 ? `Opens tomorrow ${formatClock(next.open)}` : `Opens ${next.label.slice(0, 3)} ${formatClock(next.open)}`
      return { isOpen: false, label: "Closed", detail: when }
    }
  }
  return { isOpen: false, label: "Closed", detail: "See hours" }
}

/** Deterministic server fallback so SSR and initial client hydration never mismatch. */
export function staticHoursSummary(hours: DaySchedule[]): OpenState {
  const openDays = hours.filter((h) => h.open !== null && h.close !== null)
  if (!openDays.length || openDays[0].open === null) {
    return { isOpen: false, label: "Hours", detail: "See schedule" }
  }
  const openTime = formatClock(openDays[0].open)
  if (openDays.length === 7) {
    return { isOpen: true, label: "Open daily", detail: `Daily from ${openTime}` }
  }
  // Format contiguous open days cleanly (e.g. Halden Tue–Sun)
  const closedDays = hours.filter((h) => h.open === null)
  if (closedDays.length === 1 && closedDays[0].day === 1) {
    return { isOpen: true, label: "Tuesday–Sunday", detail: `Tuesday–Sunday from ${openTime}` }
  }
  return {
    isOpen: true,
    label: `${openDays[0].label}–${openDays[openDays.length - 1].label}`,
    detail: `From ${openTime}`,
  }
}

/* Dynamic upcoming open service dates (computed client-side from today) ------------------------- */

export type OpenServiceDay = {
  iso: string
  weekday: string
  shortLabel: string
  isToday: boolean
  dow: number
}

export function parseLocalIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function formatIsoLocal(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

const shortDayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" })
const fullWeekdayFmt = new Intl.DateTimeFormat("en-US", { weekday: "long" })

/** Given today's YYYY-MM-DD in the restaurant's timezone, return the next `count` open service days. */
export function nextOpenDaysFromIso(hours: DaySchedule[], todayIso: string, count = 6): OpenServiceDay[] {
  const base = parseLocalIso(todayIso)
  const result: OpenServiceDay[] = []
  for (let offset = 0; offset < 21 && result.length < count; offset++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset)
    const dow = d.getDay()
    const sched = hours.find((h) => h.day === dow)
    if (sched && sched.open !== null) {
      result.push({
        iso: formatIsoLocal(d),
        weekday: fullWeekdayFmt.format(d),
        shortLabel: shortDayFmt.format(d),
        isToday: offset === 0,
        dow,
      })
    }
  }
  return result
}

export const itemCountLabel = (n: number) => `${n} ${n === 1 ? "item" : "items"}`

/* .ics Calendar generator for /reserve confirmation --------------------------------------------- */

export function buildReservationIcs(opts: {
  brandName: string
  address: string
  guestName: string
  guests: number
  isoDate: string
  timeLabel: string
}): string {
  // Parse timeLabel like "7:30" (dinner PM) into 24-hour HHMM
  const [hRaw, mRaw] = opts.timeLabel.split(":").map((x) => parseInt(x, 10) || 0)
  const hour24 = hRaw < 12 ? hRaw + 12 : hRaw
  const ymd = opts.isoDate.replace(/-/g, "")
  const pad = (n: number) => String(n).padStart(2, "0")
  const start = `${ymd}T${pad(hour24)}${pad(mRaw)}00`
  const endHour = Math.min(23, hour24 + 2)
  const end = `${ymd}T${pad(endHour)}${pad(mRaw)}00`
  const uid = `res-${ymd}-${pad(hour24)}${pad(mRaw)}@dresscode.local`
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Halden//Table Reservation//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Dinner at ${opts.brandName} (${opts.guests} ${opts.guests === 1 ? "guest" : "guests"})`,
    `LOCATION:${opts.address}`,
    `DESCRIPTION:Reservation for ${opts.guestName} · ${opts.guests} ${opts.guests === 1 ? "guest" : "guests"} at ${opts.timeLabel} PM.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}

/* Navigation & Metadata ------------------------------------------------------------------------- */

export const HALDEN_NAV: { label: string; path: string; page: PageId }[] = [
  { label: "Menu", path: "menu", page: "menu" },
  { label: "Private dining", path: "private-dining", page: "private-dining" },
  { label: "Gift cards", path: "gift-cards", page: "gift-cards" },
  { label: "About", path: "about", page: "about" },
]

export const MORROW_NAV: { label: string; path: string; page: PageId }[] = [
  { label: "Menu", path: "menu", page: "menu" },
  { label: "Locations", path: "locations", page: "locations" },
  { label: "Order ahead", path: "order", page: "order" },
]

export function pageMeta(route: Route | null, variant: Variant = "restaurant"): { title: string; description: string } {
  const b = BRANDS[variant]
  const simple: Partial<Record<PageId, [string, string]>> = {
    home: [`${b.name} · ${b.city}`, b.tagline],
    menu: [`Menu · ${b.name}`, `Seasonal ${variant === "cafe" ? "pastries, bread, coffee and lunch" : "wood-fired dinner menu"} at ${b.name}.`],
    "menu-print": [`Printable menu · ${b.name}`, `Print-formatted menu for ${b.name}.`],
    reserve: [`Reserve a table · ${b.name}`, `Book dinner at ${b.name}, ${b.address}.`],
    order: [`Order ahead · ${b.name}`, `Order fresh bakes, coffee and takeaway from ${b.name}.`],
    cart: [`Your order · ${b.name}`, `Review your pickup order at ${b.name}.`],
    checkout: [`Checkout · ${b.name}`, `Complete your order at ${b.name}.`],
    about: [`Our story · ${b.name}`, b.tagline],
    contact: [`Contact & hours · ${b.name}`, `${b.address} · ${b.phone}`],
    gallery: [`Gallery · ${b.name}`, `Photographs from the kitchen, dining room and bakehouse.`],
    journal: [`Journal · ${b.name}`, `Notes from the hearth, the boats and the stone mill.`],
    "private-dining": [`Private dining · ${b.name}`, `Twelve-seat Cedar Room, full buyouts and morning catering.`],
    team: [`Chef & team · ${b.name}`, `The cooks, bakers and hosts behind ${b.name}.`],
    drinks: [`Drinks · ${b.name}`, `Coastal cocktails, low-intervention wines and zero-proof pairings.`],
    "gift-cards": [`Gift cards · ${b.name}`, `Digital and printed gift cards for ${b.name}.`],
    locations: [`Locations · ${b.name}`, `Hours, addresses and real-time open status in ${b.city}.`],
    events: [`Events · ${b.name}`, `Upcoming dinners, sourdough workshops and tastings.`],
    press: [`Press · ${b.name}`, `Selected writing and reviews.`],
    faq: [`FAQ · ${b.name}`, `Reservations, allergies, parking and ordering questions.`],
    careers: [`Careers · ${b.name}`, `Open kitchen, bakery and dining room roles in ${b.city}.`],
    privacy: [`Privacy · ${b.name}`, `Privacy notice for ${b.name}.`],
    terms: [`Terms · ${b.name}`, `Terms of use for ${b.name}.`],
    "not-found": [`Page not found · ${b.name}`, "This page does not exist."],
  }
  if (!route) return { title: simple["not-found"]![0], description: simple["not-found"]![1] }
  if (route.page === "dish") {
    const item = menuItemOf(route.slug)
    return item
      ? { title: `${item.name} · ${b.name}`, description: `${item.ingredients} — ${money(item.price)}. ${item.description}` }
      : { title: simple["not-found"]![0], description: simple["not-found"]![1] }
  }
  if (route.page === "post") {
    const post = postOf(route.slug)
    return post
      ? { title: `${post.title} · ${b.name}`, description: post.summary }
      : { title: simple["not-found"]![0], description: simple["not-found"]![1] }
  }
  if (route.page === "order-status") {
    if (route.id === "confirmation") {
      return { title: `Order confirmation · ${b.name}`, description: `Live order confirmation and status at ${b.name}.` }
    }
    return { title: `Order #${route.id} · ${b.name}`, description: `Live order status for order #${route.id}.` }
  }
  const [title, description] = simple[route.page] ?? simple["not-found"]!
  return { title, description }
}
