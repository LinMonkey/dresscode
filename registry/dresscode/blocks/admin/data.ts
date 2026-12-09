// Sample data for the Hollis admin: one small online store's last 30 days. Hollis is the store of the
// E-commerce template, so the products, prices and photographs are the same ones.
// Nothing on a screen is typed in twice: the 412 orders below are the only source, and every figure
// (sales, orders, average order, refunds, what each product sold, each customer's total) is added up
// from their lines. "Today" is Dec 8, 2026, and the window is Nov 9 to Dec 8.
// To wire your own store: replace PRODUCTS, CUSTOMERS and ORDERS with what your API returns and keep the
// helpers under "Figures", which only read those three.

export const STORE = { name: "Hollis", domain: "hollis.shop", initial: "H", currency: "USD" }
/** The stores the switcher lists. The second one is new and empty, so its screens show their empty states. */
export const STORES = [
  { id: "hollis", name: "Hollis", domain: "hollis.shop", initial: "H" },
  { id: "outlet", name: "Hollis Outlet", domain: "outlet.hollis.shop", initial: "O" },
]
export const ME = { name: "Dana Ruiz", first: "Dana", email: "dana@hollis.shop", initials: "DR", role: "Owner" }

/* The calendar ------------------------------------------------------------------------------- */

/** How many days the sample covers. Day 0 is Nov 9; day 29 is today, Dec 8, 2026. */
export const DAYS = 30
export const TODAY = DAYS - 1
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
/** "Nov 9" for day 0, "Dec 8" for day 29. Days before the window (negative) run back through October. */
export function dayLabel(day: number): string {
  const d = day + 9 // the day of November
  if (d > 30) return `Dec ${d - 30}`
  if (d < 1) return `Oct ${d + 31}`
  return `Nov ${d}`
}
/** Nov 9, 2026 is a Monday. */
export const weekday = (day: number) => WEEKDAYS[((day % 7) + 7) % 7]
export const RANGE_LABEL = `${dayLabel(0)} – ${dayLabel(TODAY)}`

/* Products ----------------------------------------------------------------------------------- */

export type CategoryId = "kitchen-dining" | "bedding" | "bath-body" | "apparel" | "bags-travel"
export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: "kitchen-dining", name: "Kitchen & Dining" },
  { id: "bedding", name: "Bedding" },
  { id: "bath-body", name: "Bath & Body" },
  { id: "apparel", name: "Apparel" },
  { id: "bags-travel", name: "Bags & Travel" },
]
export const categoryName = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.name ?? id

/**
 * The photograph the overview's window shows for a product: a key into PHOTOS (assets.ts), its size, and
 * where its subject is, in percent from the left and the top.
 * fit "bleed": the photograph fills the window and the words stand on its quiet left side.
 * fit "side": the photograph stands on the right and its own blur fills the rest (square, tall or busy pictures).
 * A product without a scene gets its cut-out on a block of the theme's band color instead.
 */
export type Scene = { photo: string; w: number; h: number; focus: [number, number]; zoom?: number; fit: "bleed" | "side" }

export type ProductStatus = "Active" | "Draft" | "Archived"

export type Product = {
  id: string
  name: string
  category: CategoryId
  /** The price of the first size, in dollars. */
  price: number
  colors: string[]
  sizes: { name: string; price?: number }[]
  /** Units on hand by variant ("Oat, King", "Clay, 10 in", "" for a product with neither). 24 when missing. */
  stock: Record<string, number>
  /** Its studio shot on white: a key into PHOTOS. */
  photo: string
  scene?: Scene
  status: ProductStatus
  /** When it went on sale. */
  added: string
  summary: string
  tags: string[]
}

const APPAREL = ["XS", "S", "M", "L", "XL"].map((name) => ({ name }))

export const PRODUCTS: Product[] = [
  {
    id: "washed-linen-duvet-cover",
    name: "Washed Linen Duvet Cover",
    category: "bedding",
    price: 248,
    colors: ["Oat", "Sage", "Terracotta", "White"],
    sizes: [{ name: "Full/Queen" }, { name: "King", price: 288 }],
    stock: {
      "Oat, Full/Queen": 31,
      "Oat, King": 12,
      "Sage, Full/Queen": 18,
      "Sage, King": 9,
      "Terracotta, Full/Queen": 14,
      "Terracotta, King": 7,
      "White, Full/Queen": 22,
      "White, King": 11,
    },
    photo: "duvet-oat",
    scene: { photo: "room-bedroom", w: 1536, h: 1024, focus: [60, 58], fit: "bleed" },
    status: "Active",
    added: "Apr 2021",
    summary: "Stonewashed European flax that gets softer every night. Two pillowcases included.",
    tags: ["Linen", "Bestseller"],
  },
  {
    id: "waffle-bath-towel",
    name: "Waffle Bath Towel",
    category: "bath-body",
    price: 36,
    colors: ["Sand", "White", "Moss"],
    sizes: [{ name: "Bath towel" }, { name: "Set of 4", price: 98 }],
    stock: { "Sand, Set of 4": 64, "White, Set of 4": 40, "Moss, Set of 4": 22, "Sand, Bath towel": 48, "White, Bath towel": 36, "Moss, Bath towel": 30 },
    photo: "towel-sand",
    scene: { photo: "dept-bath", w: 504, h: 503, focus: [38, 40], fit: "side" },
    status: "Active",
    added: "Jan 2022",
    summary: "A light waffle-weave towel that dries fast and never smells musty.",
    tags: ["Cotton"],
  },
  {
    id: "merino-crew-sweater",
    name: "Merino Crew Sweater",
    category: "apparel",
    price: 128,
    colors: ["Oat", "Moss", "Charcoal"],
    sizes: APPAREL,
    stock: { "Moss, XL": 0, "Moss, S": 3, "Oat, S": 8, "Oat, M": 14, "Oat, L": 9 },
    photo: "sweater-oat",
    scene: { photo: "model-kitchen", w: 763, h: 1024, focus: [50, 24], fit: "side" },
    status: "Active",
    added: "Nov 2026",
    summary: "A midweight crew in extra-fine merino. Knit in Portugal.",
    tags: ["Merino wool", "New"],
  },
  {
    id: "cast-iron-skillet",
    name: "Enameled Cast Iron Skillet",
    category: "kitchen-dining",
    price: 95,
    colors: ["Clay", "Forest", "Black"],
    sizes: [{ name: "10 in" }, { name: "12 in", price: 120 }],
    stock: { "Clay, 10 in": 27, "Forest, 10 in": 15, "Black, 10 in": 19, "Clay, 12 in": 12, "Forest, 12 in": 8, "Black, 12 in": 10 },
    photo: "skillet-clay",
    scene: { photo: "story-skillet", w: 1536, h: 1024, focus: [45, 74], fit: "side" },
    status: "Active",
    added: "Sep 2022",
    summary: "Enameled cast iron that goes from stove to oven to table. No seasoning, no fuss.",
    tags: ["Cast iron"],
  },
  {
    id: "canvas-weekender",
    name: "Canvas Weekender, 40 L",
    category: "bags-travel",
    price: 168,
    colors: ["Olive", "Sand", "Black"],
    sizes: [],
    stock: { Olive: 16, Sand: 9, Black: 11 },
    photo: "weekender-olive",
    scene: { photo: "dept-bags", w: 504, h: 504, focus: [52, 55], fit: "side" },
    status: "Active",
    added: "Nov 2026",
    summary: "Waxed cotton canvas and dark brown leather, sized for three nights away.",
    tags: ["Canvas", "New"],
  },
  {
    id: "gooseneck-kettle",
    name: "Gooseneck Kettle, 1 L",
    category: "kitchen-dining",
    price: 79,
    colors: ["Matte Black", "Stone", "Brushed Steel"],
    sizes: [],
    stock: { "Matte Black": 21, Stone: 13, "Brushed Steel": 8 },
    photo: "kettle-black",
    scene: { photo: "story-skillet", w: 1536, h: 1024, focus: [57, 16], zoom: 1.7, fit: "side" },
    status: "Active",
    added: "Nov 2026",
    summary: "A stovetop kettle with a slow, steady pour for coffee and tea.",
    tags: ["Stainless steel", "New"],
  },
  {
    id: "stoneware-dinner-plates",
    name: "Stoneware Dinner Plates, Set of 4",
    category: "kitchen-dining",
    price: 64,
    colors: ["Sage", "Oat", "Charcoal"],
    sizes: [],
    stock: { Sage: 28, Oat: 17, Charcoal: 12 },
    photo: "plates-sage",
    status: "Active",
    added: "Mar 2023",
    summary: "Matte stoneware plates, 10.5 in across, glazed by hand in Portugal.",
    tags: ["Stoneware", "Bestseller"],
  },
  {
    id: "stoneware-bowls",
    name: "Stoneware Bowls, Set of 4",
    category: "kitchen-dining",
    price: 56,
    colors: ["Oat", "Sage", "Charcoal"],
    sizes: [],
    stock: { Oat: 20, Sage: 14, Charcoal: 9 },
    photo: "bowls-oat",
    status: "Active",
    added: "Mar 2023",
    summary: "Deep stoneware bowls for soup, grains and cereal, 6.5 in across.",
    tags: ["Stoneware"],
  },
  {
    id: "ceramic-nonstick-pan",
    name: "Ceramic Nonstick Pan, 11 in",
    category: "kitchen-dining",
    price: 88,
    colors: ["Cream", "Sage"],
    sizes: [],
    stock: { Cream: 3, Sage: 2 },
    photo: "nonstick-cream",
    status: "Active",
    added: "Feb 2024",
    summary: "A light, quick-heating pan with a ceramic coating and an oak handle.",
    tags: ["Aluminum", "Sale"],
  },
  {
    id: "glass-storage-jars",
    name: "Glass Storage Jars, Set of 3",
    category: "kitchen-dining",
    price: 38,
    colors: [],
    sizes: [],
    stock: { "": 42 },
    photo: "jars",
    status: "Active",
    added: "Jun 2023",
    summary: "Three heavy glass jars with oak lids, for oats, coffee and pasta.",
    tags: ["Glass"],
  },
  {
    id: "linen-apron",
    name: "Linen Apron",
    category: "kitchen-dining",
    price: 42,
    colors: ["Natural", "Rust", "Ink"],
    sizes: [],
    stock: { Natural: 19, Rust: 11, Ink: 14 },
    photo: "apron-natural",
    status: "Active",
    added: "Oct 2023",
    summary: "A heavy washed-linen apron with two deep pockets. One size fits most.",
    tags: ["Linen"],
  },
  {
    id: "oak-cutting-board",
    name: "Oak Cutting Board",
    category: "kitchen-dining",
    price: 68,
    colors: [],
    sizes: [{ name: "Medium" }, { name: "Large", price: 88 }],
    stock: { Medium: 15, Large: 9 },
    photo: "board-oak",
    status: "Active",
    added: "Oct 2023",
    summary: "Solid white oak, finished with oil and wax, to chop on and to serve from.",
    tags: ["Oak"],
  },
  {
    id: "linen-napkins",
    name: "Linen Napkins, Set of 4",
    category: "kitchen-dining",
    price: 36,
    colors: ["Sage", "Natural", "Rust", "White"],
    sizes: [],
    stock: { Sage: 33, Natural: 26, Rust: 18, White: 21 },
    photo: "napkins-sage",
    status: "Active",
    added: "Nov 2026",
    summary: "Stonewashed linen napkins with a soft frayed edge, four to a set.",
    tags: ["Linen", "New"],
  },
  {
    id: "percale-sheet-set",
    name: "Percale Sheet Set",
    category: "bedding",
    price: 149,
    colors: ["Sage", "White", "Stone"],
    sizes: [{ name: "Full" }, { name: "Queen", price: 169 }, { name: "King", price: 189 }],
    stock: {},
    photo: "sheets-sage",
    status: "Active",
    added: "Apr 2021",
    summary: "Crisp, cool long-staple cotton percale: a fitted sheet, a flat sheet and two pillowcases.",
    tags: ["Cotton"],
  },
  {
    id: "wool-throw",
    name: "Wool Throw",
    category: "bedding",
    price: 108,
    colors: ["Rust check", "Cream check"],
    sizes: [],
    stock: { "Rust check": 4, "Cream check": 2 },
    photo: "throw-rust",
    status: "Active",
    added: "Oct 2024",
    summary: "A heavy lambswool throw in a big check, with a knotted fringe.",
    tags: ["Wool", "Sale"],
  },
  {
    id: "cedar-fig-hand-soap",
    name: "Cedar & Fig Hand Soap, 12 oz",
    category: "bath-body",
    price: 24,
    colors: [],
    sizes: [],
    stock: { "": 86 },
    photo: "soap",
    status: "Active",
    added: "May 2023",
    summary: "A plant-based hand soap that smells of cedarwood and ripe fig, in amber glass.",
    tags: ["Refillable"],
  },
  {
    id: "cedar-fig-candle",
    name: "Cedar & Fig Candle, 8 oz",
    category: "bath-body",
    price: 42,
    colors: [],
    sizes: [],
    stock: { "": 4 },
    photo: "candle",
    status: "Active",
    added: "May 2023",
    summary: "Soy wax and a cotton wick in amber glass, with an oak lid. Burns about 50 hours.",
    tags: ["Soy wax"],
  },
  {
    id: "organic-cotton-lounge-pant",
    name: "Organic Cotton Lounge Pant",
    category: "apparel",
    price: 78,
    colors: ["Heather Grey", "Navy"],
    sizes: APPAREL,
    stock: {},
    photo: "pant-grey",
    status: "Active",
    added: "Sep 2025",
    summary: "A soft, straight-leg pant in brushed organic cotton, with a drawstring waist.",
    tags: ["Cotton"],
  },
  {
    id: "everyday-tee",
    name: "Everyday Tee",
    category: "apparel",
    price: 38,
    colors: ["Oat", "White", "Black"],
    sizes: [...APPAREL, { name: "XXL" }],
    stock: {},
    photo: "tee-oat",
    status: "Active",
    added: "Sep 2025",
    summary: "A heavy organic cotton tee with a close neck that keeps its shape.",
    tags: ["Cotton"],
  },
  {
    id: "insulated-bottle",
    name: "Insulated Bottle, 20 oz",
    category: "bags-travel",
    price: 34,
    colors: ["Stone", "Moss", "Clay", "Black"],
    sizes: [],
    stock: { Stone: 37, Moss: 24, Clay: 0, Black: 29 },
    photo: "bottle-stone",
    status: "Active",
    added: "May 2024",
    summary: "Double-walled steel with a bamboo lid: cold for 24 hours, hot for 12.",
    tags: ["Stainless steel"],
  },
  // Not on sale: they sold nothing in the window and show the Draft and Archived states in the product list.
  {
    id: "linen-table-runner",
    name: "Linen Table Runner",
    category: "kitchen-dining",
    price: 48,
    colors: ["Natural", "Sage"],
    sizes: [],
    stock: { Natural: 0, Sage: 0 },
    photo: "napkins-sage",
    status: "Draft",
    added: "Not on sale yet",
    summary: "A stonewashed linen runner, 16 × 90 in, to match the napkins.",
    tags: ["Linen"],
  },
  {
    id: "terry-bath-towel",
    name: "Terry Bath Towel",
    category: "bath-body",
    price: 32,
    colors: ["White"],
    sizes: [],
    stock: { White: 0 },
    photo: "towel-sand",
    status: "Archived",
    added: "Jan 2020",
    summary: "The towel the waffle towel replaced. Kept for its order history.",
    tags: ["Cotton"],
  },
]

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)

/** Every variant a product comes in: "Oat, King", "Clay, 10 in", "Olive"; [""] for a product with neither. */
export function variantsOf(p: Product): string[] {
  const colors = p.colors.length ? p.colors : [""]
  const sizes = p.sizes.length ? p.sizes.map((s) => s.name) : [""]
  return colors.flatMap((c) => sizes.map((s) => [c, s].filter(Boolean).join(", ")))
}
/** What one unit of a variant costs: the size's own price when it has one. */
export function priceOf(p: Product, variant: string): number {
  const size = p.sizes.find((s) => variant === s.name || variant.endsWith(`, ${s.name}`))
  return size?.price ?? p.price
}
export const stockOf = (p: Product, variant: string) => p.stock[variant] ?? 24
export const totalStock = (p: Product) => variantsOf(p).reduce((n, v) => n + stockOf(p, v), 0)
/** At or under this many units in all, a product is "Low stock". */
export const LOW_STOCK = 10
export type StockLevel = "In stock" | "Low stock" | "Out of stock"
export const stockLevel = (p: Product): StockLevel => (totalStock(p) === 0 ? "Out of stock" : totalStock(p) <= LOW_STOCK ? "Low stock" : "In stock")
/** "Washed Linen Duvet Cover, Oat, King": a line as an order shows it. */
export const lineName = (line: { product: string; variant: string }) => [productById(line.product)?.name ?? line.product, line.variant].filter(Boolean).join(", ")

/* What sold ---------------------------------------------------------------------------------- */

// Units sold in the window, by product and variant. The orders are dealt from this list, so the six
// products on the overview's shelf sold exactly what it says, and every other total follows.
const SOLD: [product: string, variant: string, units: number][] = [
  ["washed-linen-duvet-cover", "Oat, Full/Queen", 14],
  ["washed-linen-duvet-cover", "Sage, Full/Queen", 6],
  ["washed-linen-duvet-cover", "White, Full/Queen", 6],
  ["washed-linen-duvet-cover", "Terracotta, Full/Queen", 3],
  ["washed-linen-duvet-cover", "Oat, King", 4],
  ["washed-linen-duvet-cover", "White, King", 5],
  ["washed-linen-duvet-cover", "Sage, King", 3],
  ["waffle-bath-towel", "Sand, Set of 4", 46],
  ["waffle-bath-towel", "White, Set of 4", 27],
  ["waffle-bath-towel", "Moss, Set of 4", 15],
  ["merino-crew-sweater", "Oat, S", 4],
  ["merino-crew-sweater", "Oat, M", 6],
  ["merino-crew-sweater", "Oat, L", 3],
  ["merino-crew-sweater", "Moss, S", 2],
  ["merino-crew-sweater", "Moss, M", 5],
  ["merino-crew-sweater", "Moss, L", 4],
  ["merino-crew-sweater", "Charcoal, XS", 1],
  ["merino-crew-sweater", "Charcoal, M", 3],
  ["merino-crew-sweater", "Charcoal, L", 1],
  ["cast-iron-skillet", "Clay, 10 in", 19],
  ["cast-iron-skillet", "Forest, 10 in", 9],
  ["cast-iron-skillet", "Black, 10 in", 8],
  ["canvas-weekender", "Olive", 8],
  ["canvas-weekender", "Sand", 3],
  ["canvas-weekender", "Black", 3],
  ["gooseneck-kettle", "Matte Black", 13],
  ["gooseneck-kettle", "Stone", 5],
  ["gooseneck-kettle", "Brushed Steel", 4],
  ["cedar-fig-hand-soap", "", 44],
  ["insulated-bottle", "Stone", 14],
  ["insulated-bottle", "Moss", 9],
  ["insulated-bottle", "Black", 9],
  ["linen-napkins", "Sage", 11],
  ["linen-napkins", "Natural", 8],
  ["linen-napkins", "Rust", 5],
  ["linen-napkins", "White", 3],
  ["everyday-tee", "Oat, M", 6],
  ["everyday-tee", "Oat, L", 4],
  ["everyday-tee", "White, S", 3],
  ["everyday-tee", "White, M", 5],
  ["everyday-tee", "Black, M", 4],
  ["everyday-tee", "Black, L", 4],
  ["glass-storage-jars", "", 17],
  ["cedar-fig-candle", "", 19],
  ["linen-apron", "Natural", 5],
  ["linen-apron", "Rust", 2],
  ["linen-apron", "Ink", 2],
  ["stoneware-bowls", "Oat", 4],
  ["stoneware-bowls", "Sage", 3],
  ["stoneware-bowls", "Charcoal", 1],
  ["stoneware-dinner-plates", "Sage", 5],
  ["stoneware-dinner-plates", "Oat", 3],
  ["stoneware-dinner-plates", "Charcoal", 2],
  ["oak-cutting-board", "Medium", 2],
  ["organic-cotton-lounge-pant", "Heather Grey, M", 2],
  ["organic-cotton-lounge-pant", "Navy, L", 1],
  ["ceramic-nonstick-pan", "Cream", 2],
  ["wool-throw", "Rust check", 1],
  ["percale-sheet-set", "Sage, Full", 1],
  ["percale-sheet-set", "White, Full", 1],
]

/** Orders placed on each of the 30 days: a little more each week, more over the Nov 27 weekend, and today so far. */
const PER_DAY = [11, 12, 11, 12, 13, 14, 13, 12, 12, 13, 12, 14, 15, 14, 13, 13, 14, 13, 19, 17, 16, 18, 14, 14, 15, 16, 15, 14, 14, 9]
/** When each of today's nine orders came in, in minutes after midnight (the last at 4:12 PM). The other days' times are drawn. */
const TODAY_TIMES = [462, 495, 543, 588, 621, 700, 797, 876, 972]
/** The number of the window's first order; the last is FIRST_ORDER + 411. */
const FIRST_ORDER = 1007

// The 30 days before the window (Oct 10 to Nov 8), day by day: what the "+8.2%" compares against.
const PREVIOUS_ORDERS = [12, 11, 12, 13, 12, 13, 12, 13, 14, 13, 12, 12, 13, 14, 13, 12, 13, 14, 13, 14, 15, 13, 13, 14, 13, 14, 15, 14, 12, 14]
const PREVIOUS_SALES = [
  885, 833, 1334, 1305, 1123, 1158, 1097, 1075, 1327, 1322, 1001, 953, 1338, 1308, 1053, 1052, 1101, 1316, 1103, 1557, 1244, 1396, 1050, 1105, 1031, 1185, 1418, 1440, 915, 1521,
]

/* Customers ---------------------------------------------------------------------------------- */

export type Customer = {
  id: string
  name: string
  email: string
  city: string
  /** Their orders before the window: how many, what they spent, and when the last one was. */
  before: { orders: number; spent: number; last?: string }
  /** When they first ordered. */
  since: string
  note?: string
}

const CITIES = [
  "Portland, OR",
  "Seattle, WA",
  "Austin, TX",
  "Denver, CO",
  "Brooklyn, NY",
  "Chicago, IL",
  "Oakland, CA",
  "Boston, MA",
  "Minneapolis, MN",
  "Asheville, NC",
  "Boise, ID",
  "Santa Fe, NM",
  "Madison, WI",
  "Burlington, VT",
  "San Diego, CA",
  "Atlanta, GA",
]
const FIRST_NAMES = [
  "Ava",
  "Noah",
  "Mia",
  "Liam",
  "Zoe",
  "Ethan",
  "Ruth",
  "Caleb",
  "Nora",
  "Jonah",
  "Ivy",
  "Felix",
  "Tessa",
  "Omar",
  "Clara",
  "Mateo",
  "Hazel",
  "Devin",
  "Lucia",
  "Reid",
  "Anika",
  "Theo",
  "June",
  "Silas",
  "Mira",
  "Hugo",
  "Elena",
  "Kofi",
  "Sadie",
  "Rafael",
  "Wren",
  "Amir",
]
const LAST_NAMES = [
  "Bennett",
  "Okafor",
  "Lindqvist",
  "Tran",
  "Castillo",
  "Whitaker",
  "Nakamura",
  "Abbott",
  "Reyes",
  "Sorensen",
  "Patel",
  "Hartley",
  "Moreau",
  "Kim",
  "Vance",
  "Delgado",
  "Osei",
  "Fischer",
  "Romero",
  "Calloway",
  "Ibarra",
  "Sato",
  "Brennan",
  "Mwangi",
  "Petrov",
  "Alvarez",
  "Greer",
  "Haddad",
  "Nilsen",
  "Cruz",
  "Byrne",
]
const SINCE = [
  "Feb 2022",
  "Jun 2022",
  "Nov 2022",
  "Mar 2023",
  "Aug 2023",
  "Dec 2023",
  "Apr 2024",
  "Sep 2024",
  "Jan 2025",
  "May 2025",
  "Oct 2025",
  "Feb 2026",
  "Jun 2026",
  "Sep 2026",
]

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
const emailOf = (name: string) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z ]/g, "")
    .replace(/ +/g, ".")}@example.com`

// The people the newest orders belong to, and nine who have not ordered since the summer.
const NAMED: Omit<Customer, "id" | "email">[] = [
  { name: "Priya Shah", city: "Seattle, WA", before: { orders: 3, spent: 412, last: "Oct 14, 2026" }, since: "Mar 2024" },
  { name: "Marcus Taylor", city: "Chicago, IL", before: { orders: 1, spent: 64, last: "Sep 2, 2026" }, since: "Sep 2026" },
  { name: "Hannah Lee", city: "Brooklyn, NY", before: { orders: 0, spent: 0 }, since: "Dec 2026" },
  { name: "Owen Diaz", city: "Austin, TX", before: { orders: 2, spent: 150, last: "Aug 21, 2026" }, since: "Jan 2025" },
  {
    name: "Grace Huang",
    city: "Oakland, CA",
    before: { orders: 4, spent: 586, last: "Oct 30, 2026" },
    since: "Jun 2023",
    note: "Asked for a King instead of the Full/Queen on #1414.",
  },
  { name: "Ellis Park", city: "Austin, TX", before: { orders: 2, spent: 337, last: "Aug 19, 2026" }, since: "Nov 2024" },
  { name: "Maya Ortiz", city: "Denver, CO", before: { orders: 1, spent: 248, last: "Jul 7, 2026" }, since: "Jul 2026" },
  { name: "Sofia Marin", city: "Portland, OR", before: { orders: 0, spent: 0 }, since: "Dec 2026" },
  {
    name: "Lina Kowalski",
    city: "Portland, OR",
    before: { orders: 6, spent: 742, last: "Aug 30, 2026" },
    since: "Feb 2022",
    note: "Buys the candle in threes. Has not ordered since August.",
  },
  { name: "Ben Asante", city: "Boston, MA", before: { orders: 3, spent: 395, last: "Aug 12, 2026" }, since: "Apr 2024" },
  { name: "Carmen Vidal", city: "San Diego, CA", before: { orders: 5, spent: 618, last: "Sep 3, 2026" }, since: "Nov 2022" },
  { name: "Jamie Ortiz", city: "Denver, CO", before: { orders: 2, spent: 226, last: "Jul 26, 2026" }, since: "Jan 2025" },
  { name: "Tomas Lindgren", city: "Minneapolis, MN", before: { orders: 4, spent: 504, last: "Aug 5, 2026" }, since: "Aug 2023" },
  { name: "Rina Takeda", city: "Seattle, WA", before: { orders: 2, spent: 312, last: "Jun 18, 2026" }, since: "Dec 2023" },
  { name: "Paul Mercer", city: "Asheville, NC", before: { orders: 3, spent: 281, last: "Aug 23, 2026" }, since: "Sep 2024" },
  {
    name: "Nadia Cole",
    city: "Atlanta, GA",
    before: { orders: 7, spent: 1038, last: "Sep 6, 2026" },
    since: "Jun 2022",
    note: "Wholesale enquiry in May; send the trade price list if she writes again.",
  },
  { name: "Isaac Brandt", city: "Madison, WI", before: { orders: 2, spent: 176, last: "Jul 14, 2026" }, since: "May 2025" },
]
const NAMED_BUYERS = 8

/* Orders ------------------------------------------------------------------------------------- */

export type OrderStatus = "Paid" | "To ship" | "Shipped" | "Delivered" | "Refund requested" | "Refunded"
export const ORDER_STATUSES: OrderStatus[] = ["Paid", "To ship", "Shipped", "Delivered", "Refund requested", "Refunded"]
export type Channel = "Online store" | "Search" | "Email" | "Social" | "Marketplace"
export const CHANNELS: Channel[] = ["Online store", "Search", "Email", "Social", "Marketplace"]

export type OrderLine = { product: string; variant: string; qty: number; price: number }
export type Order = {
  /** The order number: #1418. */
  id: number
  /** The day it was placed on: 0 is Nov 9, 29 is today. */
  day: number
  /** Minutes after midnight, and the same as a clock time. */
  minutes: number
  time: string
  customer: string
  lines: OrderLine[]
  /** The sum of its lines. Standard shipping is free in this sample, so this is also what was charged. */
  total: number
  status: OrderStatus
  /** Money sent back, when it was refunded. */
  refund?: number
  shipping: "Standard" | "Express"
  channel: Channel
  /** "Visa ending 4242". */
  card: string
}

// A small seeded generator, so the same orders come out on the server and in the browser.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffled<T>(list: T[], rnd: () => number): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Fixed = { id: number; customer?: string; lines: [product: string, variant: string, qty?: number][]; status: OrderStatus; shipping?: Order["shipping"]; channel?: Channel }
// The orders written by hand: the newest ones the overview lists, and the six that were refunded.
const FIXED: Fixed[] = [
  { id: 1418, customer: "Priya Shah", lines: [["waffle-bath-towel", "Sand, Set of 4"]], status: "To ship", channel: "Email" },
  { id: 1417, customer: "Marcus Taylor", lines: [["cast-iron-skillet", "Clay, 10 in"]], status: "Shipped", shipping: "Express", channel: "Search" },
  { id: 1416, customer: "Hannah Lee", lines: [["merino-crew-sweater", "Oat, S"]], status: "To ship", channel: "Social" },
  { id: 1415, customer: "Owen Diaz", lines: [["stoneware-dinner-plates", "Sage"]], status: "Paid", channel: "Online store" },
  { id: 1414, customer: "Grace Huang", lines: [["washed-linen-duvet-cover", "Oat, Full/Queen"]], status: "Refund requested", channel: "Online store" },
  { id: 1409, customer: "Ellis Park", lines: [["washed-linen-duvet-cover", "White, King"]], status: "Shipped", shipping: "Express", channel: "Email" },
  { id: 1401, customer: "Maya Ortiz", lines: [["washed-linen-duvet-cover", "Sage, King"]], status: "Delivered", shipping: "Express", channel: "Search" },
  { id: 1396, customer: "Sofia Marin", lines: [["washed-linen-duvet-cover", "Oat, Full/Queen"]], status: "Delivered", shipping: "Express", channel: "Social" },
  { id: 1344, lines: [["merino-crew-sweater", "Moss, M"]], status: "Refunded" },
  { id: 1287, lines: [["waffle-bath-towel", "White, Set of 4"]], status: "Refunded" },
  { id: 1231, lines: [["cast-iron-skillet", "Forest, 10 in"]], status: "Refunded" },
  { id: 1176, lines: [["gooseneck-kettle", "Stone"]], status: "Refunded" },
  { id: 1112, lines: [["everyday-tee", "White, M", 2]], status: "Refunded" },
  { id: 1049, lines: [["linen-napkins", "Rust"]], status: "Refunded" },
]

/** Small things people add to an order of something else. */
const ADD_ONS = new Set(["cedar-fig-hand-soap", "cedar-fig-candle", "linen-napkins", "glass-storage-jars", "insulated-bottle", "everyday-tee"])
const CARDS = ["Visa ending 4242", "Mastercard ending 5454", "Visa ending 1881", "Amex ending 0005", "Apple Pay", "Shop Pay"]
const clock = (minutes: number) => `${((Math.floor(minutes / 60) + 11) % 12) + 1}:${String(minutes % 60).padStart(2, "0")} ${minutes < 720 ? "AM" : "PM"}`

function build(): { orders: Order[]; customers: Customer[] } {
  const rnd = seeded(20261208)
  const product = (id: string) => {
    const p = productById(id)
    if (!p) throw new Error(`data.ts: no product "${id}"`)
    return p
  }
  const line = (id: string, variant: string, qty = 1): OrderLine => ({ product: id, variant, qty, price: priceOf(product(id), variant) })

  // What is left to deal out once the hand-written orders have taken their units.
  const left = new Map(SOLD.map(([p, v, n]) => [`${p}|${v}`, n]))
  for (const f of FIXED)
    for (const [p, v, q = 1] of f.lines) {
      const k = `${p}|${v}`
      if ((left.get(k) ?? 0) < q) throw new Error(`data.ts: order #${f.id} takes more ${k} than SOLD has`)
      left.set(k, left.get(k)! - q)
    }
  const units = shuffled(
    [...left].flatMap(([k, n]) => Array.from({ length: n }, () => k.split("|") as [string, string])),
    rnd,
  )

  // One unit opens each order; the few units over go into someone else's order as an add-on.
  const total = PER_DAY.reduce((a, b) => a + b, 0)
  const baskets = total - FIXED.length
  let extra = units.length - baskets
  if (extra < 0) throw new Error("data.ts: SOLD has fewer units than there are orders")
  const openers: [string, string][] = []
  const addOns: [string, string][] = []
  for (const u of units) {
    if (extra > 0 && ADD_ONS.has(u[0])) {
      addOns.push(u)
      extra--
    } else openers.push(u)
  }
  const dealt: OrderLine[][] = openers.map(([p, v]) => [line(p, v)])
  for (const [p, v] of addOns) {
    const basket = dealt[Math.floor(rnd() * dealt.length)]
    const same = basket.find((l) => l.product === p && l.variant === v)
    if (same) same.qty++
    else basket.push(line(p, v))
  }

  // Customers: the named ones, then as many as the orders need. About one order in five is from someone who
  // already ordered in the window.
  const customers: Customer[] = NAMED.map((c) => ({ ...c, id: slug(c.name), email: emailOf(c.name) }))
  const buyers: string[] = []
  const nextCustomer = () => {
    const i = customers.length - NAMED.length
    const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[i % LAST_NAMES.length]}`
    const returning = rnd() < 0.42
    const orders = returning ? 1 + Math.floor(rnd() * 5) : 0
    const c: Customer = {
      id: slug(name),
      name,
      email: emailOf(name),
      city: CITIES[Math.floor(rnd() * CITIES.length)],
      before: {
        orders,
        spent: orders * (48 + Math.floor(rnd() * 12) * 9),
        last: returning ? `${["Jul", "Aug", "Sep", "Oct"][Math.floor(rnd() * 4)]} ${1 + Math.floor(rnd() * 28)}, 2026` : undefined,
      },
      since: returning ? SINCE[Math.floor(rnd() * (SINCE.length - 1))] : "",
    }
    customers.push(c)
    return c.id
  }

  // Order numbers run in the order they were placed, so a number tells its day.
  const fixed = new Map(FIXED.map((f) => [f.id, f]))
  const orders: Order[] = []
  let id = FIRST_ORDER
  let next = 0
  PER_DAY.forEach((count, day) => {
    const drawn = Array.from({ length: count }, () => 370 + Math.floor(rnd() * 1050)).sort((a, b) => a - b)
    const times = day === TODAY ? TODAY_TIMES : drawn
    for (let k = 0; k < count; k++, id++) {
      const f = fixed.get(id)
      const lines = f ? f.lines.map(([p, v, q]) => line(p, v, q)) : dealt[next++]
      const named = f?.customer ? slug(f.customer) : undefined
      const customer = named ?? (buyers.length > 12 && rnd() < 0.2 ? buyers[Math.floor(rnd() * buyers.length)] : nextCustomer())
      if (!named) buyers.push(customer)
      const sum = lines.reduce((n, l) => n + l.qty * l.price, 0)
      orders.push({
        id,
        day,
        minutes: times[k],
        time: clock(times[k]),
        customer,
        lines,
        total: sum,
        status: f?.status ?? "Delivered",
        refund: f?.status === "Refunded" ? sum : undefined,
        shipping: f?.shipping ?? (rnd() < 0.14 ? "Express" : "Standard"),
        channel: f?.channel ?? CHANNELS[[0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4][Math.floor(rnd() * 12)]],
        card: CARDS[Math.floor(rnd() * CARDS.length)],
      })
    }
  })

  // Where each order is by now. Eighteen are packed and waiting for the carrier: today's, Monday's and the
  // last of Sunday's. The few days before are on their way, and the rest have arrived.
  let toShip = 18 - FIXED.filter((f) => f.status === "To ship").length
  let turn = 0
  for (const o of [...orders].reverse()) {
    if (fixed.has(o.id)) continue
    const packed = o.day === TODAY ? turn++ % 2 === 0 : o.day === TODAY - 1 ? turn++ % 5 !== 4 : o.day === TODAY - 2
    if (packed && toShip > 0) {
      o.status = "To ship"
      toShip--
    } else if (o.day === TODAY) o.status = "Paid"
    else if (o.day >= TODAY - 6) o.status = "Shipped"
  }
  // Someone who had never ordered before the window is a customer since their first order in it.
  for (const o of orders) {
    const c = customers.find((x) => x.id === o.customer)!
    if (!c.since) c.since = `${dayLabel(o.day).split(" ")[0]} 2026`
  }
  return { orders, customers }
}

const BUILT = build()
/** Every order of the window, oldest first. */
export const ORDERS: Order[] = BUILT.orders
export const CUSTOMERS: Customer[] = BUILT.customers
export const orderById = (id: number) => ORDERS.find((o) => o.id === id)
export const customerById = (id: string) => CUSTOMERS.find((c) => c.id === id)
export const NAMED_CUSTOMERS = NAMED.slice(0, NAMED_BUYERS).map((c) => slug(c.name))

/* Figures: everything below is added up from ORDERS ------------------------------------------- */

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const unitsIn = (o: Order, product?: string) => sum(o.lines.filter((l) => !product || l.product === product).map((l) => l.qty))
export const revenueIn = (o: Order, product?: string) => sum(o.lines.filter((l) => !product || l.product === product).map((l) => l.qty * l.price))

export type Figures = { sales: number; orders: number; average: number; refunds: number; refunded: number }
function figures(orders: Order[]): Figures {
  const sales = sum(orders.map((o) => o.total))
  const refunded = orders.filter((o) => o.refund)
  return { sales, orders: orders.length, average: orders.length ? sales / orders.length : 0, refunds: sum(refunded.map((o) => o.refund!)), refunded: refunded.length }
}
/** The store's four figures for the whole window. */
export const TOTALS = figures(ORDERS)
/** The same for the 30 days before it. */
export const PREVIOUS = {
  sales: sum(PREVIOUS_SALES),
  orders: sum(PREVIOUS_ORDERS),
  average: sum(PREVIOUS_SALES) / sum(PREVIOUS_ORDERS),
  daily: PREVIOUS_SALES.map((sales, i) => ({ sales, orders: PREVIOUS_ORDERS[i] })),
}
/** "+8.2%": how far a figure moved against the 30 days before. */
export const change = (now: number, before: number) => `${now >= before ? "+" : "−"}${Math.abs(((now - before) / before) * 100).toFixed(1)}%`

/** One entry per day of the window. */
export const DAILY = Array.from({ length: DAYS }, (_, day) => {
  const f = figures(ORDERS.filter((o) => o.day === day))
  return { day, label: dayLabel(day), ...f }
})

export type ProductStat = { product: Product; sold: number; revenue: number; orders: number; rank: number }
/** What each product sold in the window, best first by revenue. Products that sold nothing come last. */
export const PRODUCT_STATS: ProductStat[] = PRODUCTS.map((product) => {
  const mine = ORDERS.filter((o) => o.lines.some((l) => l.product === product.id))
  return { product, sold: sum(mine.map((o) => unitsIn(o, product.id))), revenue: sum(mine.map((o) => revenueIn(o, product.id))), orders: mine.length, rank: 0 }
})
  .sort((a, b) => b.revenue - a.revenue)
  .map((s, i) => ({ ...s, rank: i + 1 }))
export const statOf = (id: string) => PRODUCT_STATS.find((s) => s.product.id === id)
/** The six products the overview's shelf shows. */
export const TOP_PRODUCTS = PRODUCT_STATS.slice(0, 6)

/** Units of one product sold on each day of the window. */
export const unitsPerDay = (product: string) => Array.from({ length: DAYS }, (_, day) => sum(ORDERS.filter((o) => o.day === day).map((o) => unitsIn(o, product))))
/** The orders that contain a product, newest first. */
export const ordersWith = (product: string) => ORDERS.filter((o) => o.lines.some((l) => l.product === product)).reverse()
/** The newest orders of the store. */
export const recentOrders = (n: number) => ORDERS.slice(-n).reverse()
export const countByStatus = (status: OrderStatus) => ORDERS.filter((o) => o.status === status).length

/** Sales by department and by channel, largest first. */
export const BY_CATEGORY = CATEGORIES.map((c) => ({
  ...c,
  sales: sum(ORDERS.flatMap((o) => o.lines.filter((l) => productById(l.product)?.category === c.id).map((l) => l.qty * l.price))),
})).sort((a, b) => b.sales - a.sales)
export const BY_CHANNEL = CHANNELS.map((channel) => ({ channel, ...figures(ORDERS.filter((o) => o.channel === channel)) })).sort((a, b) => b.sales - a.sales)

export type Segment = "New" | "Returning" | "At risk"
export type CustomerStat = { customer: Customer; orders: number; spent: number; inWindow: number; last: string; lastDay: number; segment: Segment }
/**
 * Each customer's lifetime: what they had before the window plus their orders in it.
 * New: their first order is in the window. Returning: they had ordered before and ordered again.
 * At risk: they ordered before and have not come back in the window.
 */
export const CUSTOMER_STATS: CustomerStat[] = CUSTOMERS.map((customer) => {
  const mine = ORDERS.filter((o) => o.customer === customer.id)
  const newest = mine[mine.length - 1]
  return {
    customer,
    orders: customer.before.orders + mine.length,
    spent: customer.before.spent + sum(mine.map((o) => o.total - (o.refund ?? 0))),
    inWindow: mine.length,
    last: newest ? `${dayLabel(newest.day)}, 2026` : (customer.before.last ?? ""),
    lastDay: newest ? newest.day : -1,
    segment: !mine.length ? "At risk" : customer.before.orders ? "Returning" : "New",
  }
})
export const customerStat = (id: string) => CUSTOMER_STATS.find((s) => s.customer.id === id)
export const countBySegment = (segment: Segment) => CUSTOMER_STATS.filter((s) => s.segment === segment).length

/* Formatting --------------------------------------------------------------------------------- */

/** "$10,648" for whole dollars, "$93.35" when there are cents (or when asked). */
export const money = (n: number, cents = !Number.isInteger(n)) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")

/* The inbox ---------------------------------------------------------------------------------- */

export type Message = { from: "customer" | "store"; text: string; at: string }
export type Conversation = { id: string; customer: string; subject: string; order?: number; unread: boolean; messages: Message[] }

export const CONVERSATIONS: Conversation[] = [
  {
    id: "c-1418",
    customer: "priya-shah",
    subject: "Can you add a gift note?",
    order: 1418,
    unread: true,
    messages: [{ from: "customer", text: "These towels are a housewarming gift. Could you add a note that says: Welcome home, love Priya? Thank you.", at: "Today, 4:26 PM" }],
  },
  {
    id: "c-1416",
    customer: "hannah-lee",
    subject: "Does the sweater run large?",
    order: 1416,
    unread: true,
    messages: [{ from: "customer", text: "I ordered an S in Oat at lunch. I am between sizes. If it is too big, how do exchanges work?", at: "Today, 3:48 PM" }],
  },
  {
    id: "c-1417",
    customer: "marcus-taylor",
    subject: "Induction hob",
    order: 1417,
    unread: false,
    messages: [
      { from: "customer", text: "Quick one before it ships: does the 10 in skillet work on induction?", at: "Today, 2:41 PM" },
      { from: "store", text: "It does. Cast iron works on gas, electric and induction, and in the oven up to 500°F.", at: "Today, 2:55 PM" },
      { from: "customer", text: "Perfect, thanks.", at: "Today, 2:57 PM" },
    ],
  },
  {
    id: "c-1414",
    customer: "grace-huang",
    subject: "Wrong size on my duvet cover",
    order: 1414,
    unread: true,
    messages: [
      { from: "customer", text: "Hi, I ordered the Full/Queen this morning but our duvet is a King. Can I swap it, or get a refund and order again?", at: "Today, 2:05 PM" },
      { from: "customer", text: "It has not shipped yet as far as I can see.", at: "Today, 2:06 PM" },
    ],
  },
  {
    id: "c-1409",
    customer: "ellis-park",
    subject: "Tracking link",
    order: 1409,
    unread: true,
    messages: [{ from: "customer", text: "The email says shipped but the tracking page is empty. Is that normal?", at: "Today, 11:12 AM" }],
  },
  {
    id: "c-1401",
    customer: "maya-ortiz",
    subject: "It arrived, and it is lovely",
    order: 1401,
    unread: false,
    messages: [
      { from: "customer", text: "The King fits our down duvet perfectly this time. Thank you for the sizing advice in July.", at: "Today, 9:40 AM" },
      { from: "store", text: "So glad to hear it, Maya. The Sage softens a lot over the first few washes. Enjoy it.", at: "Today, 10:02 AM" },
    ],
  },
  {
    id: "c-nadia",
    customer: "nadia-cole",
    subject: "Trade prices for a cafe",
    unread: false,
    messages: [
      { from: "customer", text: "We are opening a second cafe in the spring and would like 40 sets of the stoneware bowls. Do you have trade prices?", at: "Dec 5, 1:20 PM" },
      { from: "store", text: "We do, for orders of 24 sets or more. I have sent the price list to your email. Lead time is about three weeks.", at: "Dec 5, 3:02 PM" },
    ],
  },
  {
    id: "c-lina",
    customer: "lina-kowalski",
    subject: "Is the candle coming back?",
    unread: false,
    messages: [
      { from: "customer", text: "The Cedar & Fig candle says only a few left. Will there be more before the holidays?", at: "Dec 4, 6:44 PM" },
      { from: "store", text: "Yes. A new batch is poured this week and should be in stock by Dec 12.", at: "Dec 5, 9:10 AM" },
    ],
  },
]
export const UNREAD = CONVERSATIONS.filter((c) => c.unread).length

/* Notifications (the bell) ------------------------------------------------------------------- */

export type Notice = {
  id: string
  kind: "order" | "refund" | "stock" | "message"
  text: string
  detail: string
  time: string
  unread: boolean
  to: { screen: "order" | "product" | "inbox"; id: string }
}

const newest = ORDERS[ORDERS.length - 1]
const asked = ORDERS.filter((o) => o.status === "Refund requested").reverse()[0]
const low = PRODUCTS.filter((p) => p.status === "Active" && stockLevel(p) === "Low stock")
export const NOTIFICATIONS: Notice[] = [
  {
    id: "n1",
    kind: "order",
    text: `New order #${newest.id}`,
    detail: `${customerById(newest.customer)?.name} · ${money(newest.total, true)}`,
    time: newest.time,
    unread: true,
    to: { screen: "order", id: String(newest.id) },
  },
  ...(asked
    ? [
        {
          id: "n2",
          kind: "refund" as const,
          text: `Refund requested on #${asked.id}`,
          detail: `${customerById(asked.customer)?.name} · ${money(asked.total, true)}`,
          time: "2:05 PM",
          unread: true,
          to: { screen: "order" as const, id: String(asked.id) },
        },
      ]
    : []),
  ...low.slice(0, 2).map((p, i) => ({
    id: `n-low-${i}`,
    kind: "stock" as const,
    text: `${p.name} is running low`,
    detail: `${totalStock(p)} left in stock`,
    time: i ? "Yesterday" : "9:00 AM",
    unread: i === 0,
    to: { screen: "product" as const, id: p.id },
  })),
  {
    id: "n5",
    kind: "message",
    text: `${UNREAD} messages are waiting for a reply`,
    detail: "The oldest is from 11:12 AM",
    time: "11:12 AM",
    unread: false,
    to: { screen: "inbox", id: "" },
  },
]

/** "Today, 4:12 PM", "Yesterday, 9:05 AM", "Nov 24, 6:50 PM": when an order was placed. */
export const placedOn = (o: Order) => `${o.day === TODAY ? "Today" : o.day === TODAY - 1 ? "Yesterday" : dayLabel(o.day)}, ${o.time}`

/* Where an order goes, and how far it has got ------------------------------------------------- */

const STREETS = ["Alder St", "Birch Ave", "Cedar Ln", "Dogwood Ct", "Elm St", "Fern Way", "Garnet St", "Hawthorn Rd", "Juniper Ave", "Laurel St", "Maple Ave", "Orchard Rd"]
/** The first three digits of a ZIP code, by state. */
const ZIP: Record<string, string> = {
  OR: "972",
  WA: "981",
  TX: "787",
  CO: "802",
  NY: "112",
  IL: "606",
  CA: "946",
  MA: "021",
  MN: "554",
  NC: "288",
  ID: "837",
  NM: "875",
  WI: "537",
  VT: "054",
  GA: "303",
}
const hash = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7)

export type Address = { name: string; line: string; city: string; zip: string; country: string }
/** A customer's shipping address. The sample makes one up from their name, the same one every time. */
export function addressOf(c: Customer): Address {
  const h = hash(c.id)
  const state = c.city.split(", ")[1] ?? ""
  return {
    name: c.name,
    line: `${120 + (h % 880)} ${STREETS[h % STREETS.length]}${h % 3 === 0 ? `, Apt ${1 + (h % 12)}` : ""}`,
    city: c.city,
    zip: `${ZIP[state] ?? "100"}${String(h % 100).padStart(2, "0")}`,
    country: "United States",
  }
}

/** The parcel's tracking number, once an order has shipped. */
export const trackingOf = (o: Order, status: OrderStatus = o.status) =>
  status === "Shipped" || status === "Delivered" ? `HL${o.id}${String(hash(o.customer) % 100000).padStart(5, "0")}US` : undefined

export type Step = { label: string; at?: string; note?: string; state: "done" | "now" | "todo" }
/**
 * An order's way from the checkout to the door, as steps: what is done, where it is now, what is left.
 * Pass the status when the screen has changed it (state.ts); a refund adds its own steps at the end.
 */
export function timelineOf(o: Order, status: OrderStatus = o.status, refund: number | undefined = o.refund): Step[] {
  const placed = `${dayLabel(o.day)}, ${o.time}`
  const on = (days: number) => dayLabel(Math.min(TODAY, o.day + days))
  // A refund can come at any point. An order that is a few days old had arrived first; a fresh one is held back.
  const refunding = status === "Refund requested" || status === "Refunded"
  const at = refunding ? (TODAY - o.day >= 5 ? 3 : 1) : ["Paid", "To ship", "Shipped", "Delivered"].indexOf(status)
  const steps: Step[] = [
    { label: "Order placed", at: placed, note: o.channel, state: "done" },
    { label: "Payment received", at: placed, note: o.card, state: "done" },
  ]
  if (at >= 2) steps.push({ label: "Shipped", at: on(1), note: `${o.shipping} shipping`, state: "done" })
  else if (refunding) steps.push({ label: "Shipping on hold", note: "Held back while the refund is open", state: "todo" })
  else steps.push({ label: "Waiting to ship", note: at === 1 ? "Packed and ready for the carrier" : "Next: pack it and hand it to the carrier", state: "now" })
  if (at >= 2 || !refunding) steps.push({ label: "Delivered", at: at >= 3 ? on(o.shipping === "Express" ? 2 : 4) : undefined, state: at >= 3 ? "done" : at === 2 ? "now" : "todo" })
  if (refunding) {
    steps.push({ label: "Refund requested", at: on(at >= 3 ? 5 : 0), state: status === "Refunded" ? "done" : "now" })
    if (status === "Refunded") steps.push({ label: "Refunded", at: on(at >= 3 ? 6 : 1), note: refund ? `${money(refund, true)} back to ${o.card}` : undefined, state: "done" })
  }
  return steps
}

/* Settings: the store, the team, the plan and what you are told about ------------------------- */

export const STORE_PROFILE = {
  name: STORE.name,
  domain: STORE.domain,
  email: "hello@hollis.shop",
  about: "Good things for the house, made to be used every day.",
  street: "418 Alder St",
  city: "Portland, OR 97205",
  currency: "USD",
  timezone: "Pacific Time",
}
export const CURRENCIES = ["USD", "CAD", "EUR", "GBP"]
export const TIMEZONES = ["Pacific Time", "Mountain Time", "Central Time", "Eastern Time", "London", "Berlin"]

export type Role = "Owner" | "Admin" | "Staff"
export type Member = { id: string; name: string; email: string; role: Role; invited?: boolean; seen: string }
export const TEAM: Member[] = [
  { id: "dana", name: ME.name, email: ME.email, role: "Owner", seen: "Online now" },
  { id: "theo", name: "Theo Lang", email: "theo@hollis.shop", role: "Admin", seen: "Today, 3:40 PM" },
  { id: "ines", name: "Ines Moreau", email: "ines@hollis.shop", role: "Staff", seen: "Yesterday" },
  { id: "sam", name: "Sam Okafor", email: "sam@hollis.shop", role: "Staff", invited: true, seen: "Invited Dec 5" },
]
/** What each role may do, as the invite dialog says it. */
export const ROLES: { role: Role; can: string }[] = [
  { role: "Admin", can: "Everything except the plan and billing" },
  { role: "Staff", can: "Orders, products, customers and the inbox" },
]

export type Plan = { id: string; name: string; price: number; orders: number; seats: number }
export const PLANS: Plan[] = [
  { id: "starter", name: "Starter", price: 19, orders: 250, seats: 2 },
  { id: "standard", name: "Standard", price: 39, orders: 1000, seats: 5 },
  { id: "plus", name: "Plus", price: 99, orders: 5000, seats: 15 },
]
export const BILLING = { plan: "standard", renews: "Jan 1, 2027", card: "Visa ending 4242", expires: "08/28" }
/** Orders placed since the 1st of this month: what the plan's allowance is measured against. Dec 1 is day 22. */
export const ORDERS_THIS_MONTH = ORDERS.filter((o) => o.day >= 22).length
export const INVOICES = [
  { id: "HL-2026-12", date: "Dec 1, 2026", amount: 39 },
  { id: "HL-2026-11", date: "Nov 1, 2026", amount: 39 },
  { id: "HL-2026-10", date: "Oct 1, 2026", amount: 39 },
  { id: "HL-2026-09", date: "Sep 1, 2026", amount: 19 },
]

export type Alert = { id: string; label: string; detail: string; email: boolean; push: boolean }
export const ALERTS: Alert[] = [
  { id: "order", label: "New order", detail: "Every time someone checks out", email: false, push: true },
  { id: "refund", label: "Refund requested", detail: "A customer asks for their money back", email: true, push: true },
  { id: "stock", label: "Low stock", detail: `A product drops to ${LOW_STOCK} units or fewer`, email: true, push: false },
  { id: "message", label: "New message", detail: "A customer writes to the store", email: false, push: true },
  { id: "summary", label: "Daily summary", detail: "Yesterday's sales, every morning at 8:00", email: true, push: false },
]
