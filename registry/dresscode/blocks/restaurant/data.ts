// Everything the Restaurant & Cafe site says lives here: both brands (Halden and Morrow Bakehouse),
// their menus, dietary notes, hours, locations, reservation slots, drinks, team, private dining,
// events, journal, press, FAQs and careers. Swap these for yours; every page reads from this file.
// HOME picks the home page: "restaurant" (Halden, reservation-first) or "cafe" (Morrow Bakehouse,
// bakery schedule, locations and online ordering first).

export type Variant = "restaurant" | "cafe"
export const HOME: Variant = "restaurant"

export type DietaryTag = "Vegetarian" | "Vegan" | "Gluten-free" | "No nuts" | "No dairy"

export const DIETARY_FILTERS: DietaryTag[] = ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"]

export type DaySchedule = {
  /** 0 = Sunday ... 6 = Saturday */
  day: number
  label: string
  /** 24h minutes from midnight, or null when closed */
  open: number | null
  close: number | null
  display: string
}

export type LocationInfo = {
  slug: string
  brand: Variant
  name: string
  neighborhood: string
  address: string
  city: string
  phone: string
  email: string
  photo: string
  summary: string
  seating: string
  parking: string
  timezone: string
  hours: DaySchedule[]
  pickupTimes: string[]
}

export const BRANDS = {
  restaurant: {
    name: "Halden",
    legal: "Halden Harbor Point LLC",
    tagline: "Coastal wood-fire cooking in Port Avery.",
    shortLine: "64 seats · Wood-fire dinner, Tuesday through Sunday.",
    city: "Port Avery",
    since: 2022,
    seats: 64,
    chef: "Mara Quist",
    address: "22 Pierline Avenue, Harbor Point, Port Avery",
    phone: "(555) 284-1904",
    email: "reservations@halden.example",
    timezone: "America/New_York",
    openNote: "Open tonight from 5:30 · 22 Pierline Avenue",
    chefQuote: "We light the oak fire at two in the afternoon and let the boats coming into Harbor Point decide half the menu.",
  },
  cafe: {
    name: "Morrow Bakehouse",
    /** The name on the home page's masthead: the home is the front page of a morning paper. */
    paper: "The Morrow Morning",
    legal: "Morrow Bakehouse Co.",
    tagline: "Naturally leavened bread, laminated pastry and coffee across Port Avery.",
    shortLine: "Three neighborhood bakehouses · Doors at 7:00 every morning.",
    city: "Port Avery",
    since: 2019,
    seats: 38,
    chef: "Jonas Lind",
    address: "48 Millrace Lane, Old Mill, Port Avery",
    phone: "(555) 284-4410",
    email: "hello@morrowbakehouse.example",
    timezone: "America/New_York",
    openNote: "Fresh bakes from 7:00 daily · Three Port Avery locations",
    chefQuote: "Every loaf starts with grain milled forty miles inland and rests thirty-six hours before it ever sees the deck oven.",
  },
} as const

export const HALDEN_HOURS: DaySchedule[] = [
  { day: 0, label: "Sunday", open: 17 * 60 + 30, close: 21 * 60 + 30, display: "5:30 PM – 9:30 PM" },
  { day: 1, label: "Monday", open: null, close: null, display: "Closed" },
  { day: 2, label: "Tuesday", open: 17 * 60 + 30, close: 22 * 60, display: "5:30 PM – 10:00 PM" },
  { day: 3, label: "Wednesday", open: 17 * 60 + 30, close: 22 * 60, display: "5:30 PM – 10:00 PM" },
  { day: 4, label: "Thursday", open: 17 * 60 + 30, close: 22 * 60, display: "5:30 PM – 10:00 PM" },
  { day: 5, label: "Friday", open: 17 * 60 + 30, close: 22 * 60 + 30, display: "5:30 PM – 10:30 PM" },
  { day: 6, label: "Saturday", open: 17 * 60 + 30, close: 22 * 60 + 30, display: "5:30 PM – 10:30 PM" },
]

const daily = (openH: number, closeH: number, label: string): DaySchedule[] =>
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((name, day) => ({
    day,
    label: name,
    open: openH * 60,
    close: closeH * 60,
    display: label,
  }))

export const LOCATIONS: LocationInfo[] = [
  {
    slug: "harbor-point",
    brand: "restaurant",
    name: "Harbor Point",
    neighborhood: "Harbor Point",
    address: "22 Pierline Avenue",
    city: "Port Avery, ME 04109",
    phone: "(555) 284-1904",
    email: "reservations@halden.example",
    photo: "halden-exterior",
    summary: "Our 64-seat dining room overlooking the working pier, built around a twelve-foot oak hearth and a ten-seat stone bar.",
    seating: "64 dining room seats · 10 bar seats (walk-in) · 12-seat private room",
    parking: "Metered street parking along Pierline Avenue; complimentary valet Friday and Saturday from 5:15 PM.",
    timezone: "America/New_York",
    hours: HALDEN_HOURS,
    pickupTimes: ["5:45 PM", "6:15 PM", "6:45 PM", "7:15 PM", "7:45 PM", "8:15 PM"],
  },
  {
    slug: "old-mill",
    brand: "cafe",
    name: "Old Mill",
    neighborhood: "Old Mill",
    address: "48 Millrace Lane",
    city: "Port Avery, ME 04109",
    phone: "(555) 284-4410",
    email: "oldmill@morrowbakehouse.example",
    photo: "morrow-oldmill",
    summary: "Our original bakehouse and stone mill room inside the brick textile building. All country loaves and morning pastries are baked here.",
    seating: "24 indoor seats · Cobblestone courtyard",
    parking: "Bike racks outside the main arch; two-hour lot behind Millrace Lane.",
    timezone: "America/New_York",
    hours: daily(7, 15, "7:00 AM – 3:00 PM"),
    pickupTimes: ["7:30 AM", "8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:30 AM", "12:00 PM", "1:30 PM"],
  },
  {
    slug: "the-flats",
    brand: "cafe",
    name: "The Flats",
    neighborhood: "The Flats",
    address: "112 Foundry Street",
    city: "Port Avery, ME 04109",
    phone: "(555) 284-4418",
    email: "flats@morrowbakehouse.example",
    photo: "morrow-flats",
    summary: "High ceilings, tall industrial windows and our full espresso bar, with warm focaccia and soup served from eleven.",
    seating: "38 indoor seats · Long oak work table",
    parking: "Street parking on Foundry Street; three minutes from Flats Station.",
    timezone: "America/New_York",
    hours: daily(7, 16, "7:00 AM – 4:00 PM"),
    pickupTimes: ["7:30 AM", "8:00 AM", "8:30 AM", "9:00 AM", "10:00 AM", "11:30 AM", "12:30 PM", "2:00 PM"],
  },
  {
    slug: "westshore",
    brand: "cafe",
    name: "Westshore",
    neighborhood: "Westshore",
    address: "7 Boardwalk Way",
    city: "Port Avery, ME 04109",
    phone: "(555) 284-4425",
    email: "westshore@morrowbakehouse.example",
    photo: "morrow-westshore",
    summary: "A cedar-shingle walk-up window right off the wooden boardwalk for morning swimmers, dog walkers and beach loaves.",
    seating: "Walk-up window · 14 boardwalk benches",
    parking: "Public Westshore boardwalk lot directly across the dunes.",
    timezone: "America/New_York",
    hours: daily(8, 15, "8:00 AM – 3:00 PM"),
    pickupTimes: ["8:15 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:30 AM", "12:00 PM", "1:30 PM"],
  },
]

/* Menu ------------------------------------------------------------------------------------------ */

export type HaldenCategory = "Snacks" | "Small plates" | "Large plates" | "Dessert" | "Drinks"
export type MorrowCategory = "Pastry" | "Bread" | "Coffee" | "Lunch"

export const HALDEN_CATEGORIES: HaldenCategory[] = ["Snacks", "Small plates", "Large plates", "Dessert", "Drinks"]
export const MORROW_CATEGORIES: MorrowCategory[] = ["Pastry", "Bread", "Coffee", "Lunch"]

export type MenuItem = {
  slug: string
  brand: Variant
  category: HaldenCategory | MorrowCategory
  name: string
  /** Concise ingredient line shown next to the dish name. */
  ingredients: string
  price: number
  /** Photo key in assets.ts; omit if the dish does not have its own photograph yet. */
  photo?: string
  description: string
  dietary: DietaryTag[]
  allergens: string[]
  pairing: { title: string; note: string }
  /** A house favorite, for your own lists; the pages do not use it. */
  featured?: boolean
  orderable?: boolean
}

export const MENU_ITEMS: MenuItem[] = [
  // Halden — Snacks
  {
    slug: "wood-fired-flatbread",
    brand: "restaurant",
    category: "Snacks",
    name: "Wood-fired flatbread",
    ingredients: "whipped ricotta, honey",
    price: 14,
    photo: "dish-flatbread",
    description: "Naturally leavened dough stretched to order and blistered directly on the oak hearth floor, finished with cold-whipped sheep's milk ricotta, coastal wildflower honey and flaky sea salt.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy"],
    pairing: { title: "Skin-contact Pinot Gris", note: "Bright orchard acidity cuts cleanly through the warm honey and ricotta." },
    featured: true,
    orderable: true,
  },
  {
    slug: "warm-castelvetrano-olives",
    brand: "restaurant",
    category: "Snacks",
    name: "Warm castelvetrano olives",
    ingredients: "charred lemon, fennel seed, rosemary",
    price: 9,
    photo: "dish-olives",
    description: "Green Sicilian olives gently warmed in cast iron near the embers with charred Meyer lemon peel, toasted wild fennel seed and coastal rosemary.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Harbor martini", note: "Briny olives and crisp coastal gin belong together from the first sip." },
    orderable: true,
  },
  // Halden — Small plates
  {
    slug: "charred-leeks",
    brand: "restaurant",
    category: "Small plates",
    name: "Charred leeks",
    ingredients: "hazelnut, brown butter",
    price: 16,
    photo: "dish-leeks",
    description: "Whole winter leeks buried in oak embers until tender inside, stripped of their blackened outer skin and dressed with nutty brown butter, crushed roasted hazelnuts and cider vinegar.",
    dietary: ["Vegetarian", "Gluten-free"],
    allergens: ["Dairy", "Tree nuts (hazelnuts)"],
    pairing: { title: "Chablis Premier Cru", note: "Chalky minerality lifts the toasted hazelnut and brown butter." },
    featured: true,
    orderable: true,
  },
  {
    slug: "raw-scallops",
    brand: "restaurant",
    category: "Small plates",
    name: "Raw scallops",
    ingredients: "green apple, buttermilk",
    price: 22,
    photo: "dish-scallops",
    description: "Day-boat sea scallops sliced thinly to order, set in chilled cultured buttermilk broken with chive oil and topped with crisp julienned green apple and sea lettuce.",
    dietary: ["Gluten-free", "No nuts"],
    allergens: ["Shellfish", "Dairy"],
    pairing: { title: "Dry coastal cider", note: "Crisp orchard fruit mirrors the green apple without overpowering the sweet scallop." },
    featured: true,
  },
  {
    slug: "smoked-carrots",
    brand: "restaurant",
    category: "Small plates",
    name: "Smoked carrots",
    ingredients: "labneh, dukkah",
    price: 18,
    photo: "dish-carrots",
    description: "Sweet overwintered carrots slow-smoked over applewood, glazed in carrot reduction and plated over strained salted labneh with warm coriander-hazelnut dukkah.",
    dietary: ["Vegetarian", "Gluten-free"],
    allergens: ["Dairy", "Tree nuts", "Sesame"],
    pairing: { title: "Skin-contact Pinot Gris", note: "Subtle tannin and warm spice echo the toasted dukkah." },
    featured: true,
    orderable: true,
  },
  // Halden — Large plates
  {
    slug: "halibut-mussels",
    brand: "restaurant",
    category: "Large plates",
    name: "Halibut",
    ingredients: "mussels, saffron broth",
    price: 38,
    photo: "dish-halibut",
    description: "Thick-cut North Atlantic halibut seared in cast iron until golden, served in a deep stoneware bowl with rope-grown Harbor Point mussels and an aromatic roasted fennel and saffron broth.",
    dietary: ["Gluten-free", "No nuts", "No dairy"],
    allergens: ["Fish", "Shellfish"],
    pairing: { title: "White Burgundy", note: "Silky texture meets the golden saffron broth with lingering salinity." },
    featured: true,
    orderable: true,
  },
  {
    slug: "dry-aged-duck",
    brand: "restaurant",
    category: "Large plates",
    name: "Dry-aged duck",
    ingredients: "cherries, chicory",
    price: 42,
    photo: "dish-duck",
    description: "Crown-roasted duck aged fourteen days in our cellar for crisp bronze skin and rosy meat, carved beside pickled late-summer cherries, bitter hearth-wilted chicory and duck jus.",
    dietary: ["Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Jura Trousseau", note: "Wild red berry fruit and earthy spice frame the crisp duck skin." },
    featured: true,
    orderable: true,
  },
  {
    slug: "ember-roasted-squash",
    brand: "restaurant",
    category: "Large plates",
    name: "Ember-roasted squash",
    ingredients: "smoked mushroom broth, sage, pepitas",
    price: 29,
    photo: "dish-squash",
    description: "Delicata squash roasted directly in hearth coals, served in a clear smoked shiitake broth with crisp fried sage leaves and toasted green pumpkin seeds.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Smoked quince spritz", note: "Aromatic quince and rosemary balance the sweet roasted squash." },
    orderable: true,
  },
  // Halden — Dessert
  {
    slug: "burnt-honey-tart",
    brand: "restaurant",
    category: "Dessert",
    name: "Burnt honey tart",
    ingredients: "crème fraîche",
    price: 12,
    photo: "dish-tart",
    description: "Caramelized buckwheat honey custard baked in a tender brown-butter crust until deeply amber, paired with a cool quenelle of house-cultured crème fraîche.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy", "Eggs"],
    pairing: { title: "Late-harvest Chenin Blanc", note: "Honeysuckle sweetness balanced by bright coastal acidity." },
    featured: true,
    orderable: true,
  },
  {
    slug: "dark-chocolate-olive-oil",
    brand: "restaurant",
    category: "Dessert",
    name: "Dark chocolate",
    ingredients: "olive oil, sea salt",
    price: 13,
    photo: "dish-chocolate",
    description: "Dense single-origin 72% dark chocolate ganache set without dairy, finished at the table with peppery green Sicilian olive oil and flaky Maine sea salt.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Banyuls Rimage", note: "Velvety dark fruit and cocoa notes deepen the bitter chocolate." },
    featured: true,
    orderable: true,
  },
  // Halden — Drinks
  {
    slug: "harbor-martini",
    brand: "restaurant",
    category: "Drinks",
    name: "Harbor martini",
    ingredients: "coastal gin, dry vermouth, lemon oil",
    price: 17,
    photo: "halden-drinks",
    description: "Stirred ice-cold to order with botanical coastal gin, dry alpine vermouth and expressed Meyer lemon oil in a frozen Nick & Nora glass.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Raw scallops", note: "The cleanest way to open dinner at the bar." },
  },
  {
    slug: "smoked-quince-spritz",
    brand: "restaurant",
    category: "Drinks",
    name: "Smoked quince spritz",
    ingredients: "hearth quince, verjus, rosemary, soda",
    price: 11,
    photo: "drink-quince-spritz",
    description: "Zero-proof aperitif built from wood-roasted quince cordial, tart green grape verjus, fresh rosemary and crisp seltzer.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Wood-fired flatbread", note: "Bright, dry and botanical alongside warm sourdough." },
    orderable: true,
  },

  // Morrow Bakehouse — Pastry
  {
    slug: "butter-croissant",
    brand: "cafe",
    category: "Pastry",
    name: "Butter croissant",
    ingredients: "cultured butter, 72-hour laminated dough",
    price: 4.5,
    photo: "morrow-croissants",
    description: "Hand-laminated over three days with high-fat cultured Vermont butter and stone-milled pastry flour, baked dark-gold for a shattering crust and honeycomb crumb.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy", "Eggs"],
    pairing: { title: "Flat white", note: "Steamed whole milk and sweet espresso echo the caramelized butter." },
    featured: true,
    orderable: true,
  },
  {
    slug: "pain-au-chocolat",
    brand: "cafe",
    category: "Pastry",
    name: "Pain au chocolat",
    ingredients: "70% dark chocolate batons, laminated pastry",
    price: 5,
    photo: "morrow-painchoc",
    description: "Our signature three-day croissant dough folded around two batons of bittersweet 70% dark chocolate, pulled warm from the deck oven every morning.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy", "Eggs"],
    pairing: { title: "Filter coffee", note: "Clean washed Ethiopian batch brew keeps the dark chocolate bright." },
    featured: true,
    orderable: true,
  },
  {
    slug: "cardamom-bun",
    brand: "cafe",
    category: "Pastry",
    name: "Cardamom bun",
    ingredients: "freshly ground green cardamom, pearl sugar",
    price: 5.5,
    photo: "morrow-cardamom",
    description: "Brioche-style twisted Swedish knot layered with freshly mortar-ground green cardamom seeds and brown butter, brushed with simple syrup and pearl sugar.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy", "Eggs"],
    pairing: { title: "Filter coffee", note: "Black filter coffee brings out the warm citrus notes of green cardamom." },
    featured: true,
    orderable: true,
  },
  // Morrow Bakehouse — Bread
  {
    slug: "country-sourdough-loaf",
    brand: "cafe",
    category: "Bread",
    name: "Country sourdough loaf",
    ingredients: "stone-milled wheat, 36-hour cold proof",
    price: 11,
    photo: "morrow-sourdough",
    description: "Our everyday 900g miche made from local organic red fife and bread wheat, naturally leavened with our 2019 starter and baked dark on hearth stone.",
    dietary: ["Vegetarian", "Vegan", "No nuts", "No dairy"],
    allergens: ["Wheat"],
    pairing: { title: "Cultured butter & sea salt", note: "Needs nothing more than good butter on day one and toast on day three." },
    featured: true,
    orderable: true,
  },
  {
    slug: "seeded-rye",
    brand: "cafe",
    category: "Bread",
    name: "Seeded rye",
    ingredients: "whole rye, sunflower, flax, pumpkin, sesame",
    price: 10,
    photo: "morrow-rye",
    description: "Dense, deeply aromatic Danish-inspired pan loaf packed with soaked cracked rye berries and rolled in toasted sunflower, golden flax, pumpkin and sesame seeds.",
    dietary: ["Vegetarian", "Vegan", "No nuts", "No dairy"],
    allergens: ["Wheat", "Rye", "Sesame"],
    pairing: { title: "Smoked coastal trout", note: "Slice thinly for open-faced lunches all week." },
    featured: true,
    orderable: true,
  },
  {
    slug: "focaccia-slice",
    brand: "cafe",
    category: "Bread",
    name: "Focaccia slice",
    ingredients: "olive oil, rosemary, flaky sea salt",
    price: 6,
    photo: "morrow-focaccia",
    description: "High-hydration sourdough focaccia dimpled with extra virgin olive oil, fresh rosemary needles and crisp flaky sea salt; golden-crisp bottom and airy crumb.",
    dietary: ["Vegetarian", "Vegan", "No nuts", "No dairy"],
    allergens: ["Wheat"],
    pairing: { title: "Flat white or midday soup", note: "Warm from the oven at ten o'clock every morning." },
    featured: true,
    orderable: true,
  },
  // Morrow Bakehouse — Coffee
  {
    slug: "flat-white",
    brand: "cafe",
    category: "Coffee",
    name: "Flat white",
    ingredients: "double espresso, micro-foamed milk or oat",
    price: 5,
    photo: "morrow-coffee",
    description: "A 6oz stoneware cup built on a double ristretto of our seasonal washed espresso and silky micro-foamed local pasture milk (oat milk available at no charge).",
    dietary: ["Vegetarian", "Gluten-free", "No nuts"],
    allergens: ["Dairy (oat option available)"],
    pairing: { title: "Butter croissant", note: "The classic 7:40 Old Mill morning pairing." },
    orderable: true,
  },
  {
    slug: "filter-coffee",
    brand: "cafe",
    category: "Coffee",
    name: "Filter coffee",
    ingredients: "single-origin batch brew, washed Ethiopian",
    price: 3.75,
    photo: "morrow-filter-coffee",
    description: "Freshly brewed every thirty minutes from lightly roasted single-origin beans: floral bergamot, peach and clean cocoa finish.",
    dietary: ["Vegetarian", "Vegan", "Gluten-free", "No nuts", "No dairy"],
    allergens: [],
    pairing: { title: "Cardamom bun", note: "Clean black coffee lets the freshly crushed spice sing." },
    orderable: true,
  },
  // Morrow Bakehouse — Lunch
  {
    slug: "rosemary-focaccia-sandwich",
    brand: "cafe",
    category: "Lunch",
    name: "Roasted carrot & labneh focaccia",
    ingredients: "smoked carrots, herb labneh, olive oil",
    price: 13,
    photo: "morrow-carrot-focaccia",
    description: "Split slab of morning rosemary focaccia filled with roasted heirloom carrots, salted herb labneh, pickled red onion and peppery arugula.",
    dietary: ["Vegetarian", "No nuts"],
    allergens: ["Wheat", "Dairy"],
    pairing: { title: "Filter coffee or sparkling water", note: "Served daily from 11:00 AM until sold out." },
    orderable: true,
  },
  {
    slug: "smoked-trout-rye-tartine",
    brand: "cafe",
    category: "Lunch",
    name: "Smoked trout on seeded rye",
    ingredients: "coastal trout, dill, capers, pickled shallot",
    price: 14.5,
    photo: "morrow-trout-rye",
    description: "Two thick slices of toasted seeded rye topped with flaked cold-smoked coastal trout, lemon oil, fried capers, shaved fennel and fresh dill.",
    dietary: ["No nuts", "No dairy"],
    allergens: ["Wheat", "Rye", "Fish", "Sesame"],
    pairing: { title: "Filter coffee", note: "Bright, savory and built for a quick lunch at The Flats." },
    orderable: true,
  },
]

/* Morrow's oven (the home page's front page) ---------------------------------------------------- */

export type OvenBake = {
  /** Minutes after midnight in Port Avery. */
  at: number
  /** "7:40" */
  time: string
  /** What comes out, as a sentence says it. */
  what: string
  /** The front page's headline for it. */
  headline: string
  /** The menu items it brings, each a link to its dish page. */
  items: string[]
  photo: string
  alt: string
  caption: string
}

/** The morning's oven, in order. 7:40, 8:15 and 9:00 are the FAQ's bake times; 10:00 is the focaccia's own note
 *  ("warm from the oven at ten o'clock"); 11:00 is when lunch is served from. */
export const MORROW_OVEN: OvenBake[] = [
  {
    at: 7 * 60 + 40,
    time: "7:40",
    what: "butter croissants and pain au chocolat",
    headline: "Croissants out at 7:40.",
    items: ["butter-croissant", "pain-au-chocolat"],
    photo: "morrow-croissants",
    alt: "A tray of butter croissants cooling on a floured bench",
    caption: "Butter croissants and pain au chocolat, three days in the making.",
  },
  {
    at: 8 * 60 + 15,
    time: "8:15",
    what: "cardamom buns",
    headline: "Cardamom buns at 8:15.",
    items: ["cardamom-bun"],
    photo: "morrow-cardamom",
    alt: "Cardamom buns on baking paper, scattered with pearl sugar",
    caption: "Knotted buns with green cardamom, shelled and cracked by hand that morning.",
  },
  {
    at: 9 * 60,
    time: "9:00",
    what: "country sourdough and seeded rye",
    headline: "Sourdough and rye at nine.",
    items: ["country-sourdough-loaf", "seeded-rye"],
    photo: "morrow-sourdough",
    alt: "Three dark-crusted country sourdough loaves on a wooden bench",
    caption: "Country loaves and seeded rye, baked dark on the hearth stone.",
  },
  {
    at: 10 * 60,
    time: "10:00",
    what: "rosemary focaccia",
    headline: "Focaccia, warm at ten.",
    items: ["focaccia-slice"],
    photo: "morrow-focaccia",
    alt: "A slab of rosemary focaccia on a stoneware plate",
    caption: "Rosemary focaccia, warm from the oven at ten o'clock every morning.",
  },
  {
    at: 11 * 60,
    time: "11:00",
    what: "focaccia sandwiches and rye tartines",
    headline: "Lunch from eleven, until it runs out.",
    items: ["rosemary-focaccia-sandwich", "smoked-trout-rye-tartine"],
    photo: "morrow-carrot-focaccia",
    alt: "A roasted carrot and labneh focaccia sandwich cut in half",
    caption: "Focaccia sandwiches and rye tartines, served from eleven until sold out.",
  },
]

/* Reservations (Halden) ------------------------------------------------------------------------- */

export const ALL_RESERVATION_SLOTS = ["5:30", "6:00", "6:15", "6:45", "7:00", "7:30", "8:00", "8:15", "8:45", "9:15"]

/**
 * Simulated booked slots keyed by day-of-week (0=Sun..6=Sat) so the demo feels alive on every date.
 * Replace this lookup with your reservation backend (Resy, SevenRooms, OpenTable or your own API).
 */
export const BOOKED_SLOTS_BY_DOW: Record<number, string[]> = {
  0: ["6:00", "7:00", "8:00"],
  1: ALL_RESERVATION_SLOTS, // Closed Monday
  2: ["6:45", "8:00"],
  3: ["6:00", "7:00"],
  4: ["6:00", "6:45", "8:00"],
  5: ["5:30", "6:00", "6:45", "7:00", "8:00", "8:15"], // Leaves 6:15, 7:30, 8:45, 9:15 open!
  6: ["5:30", "6:00", "6:45", "7:00", "8:15"],
}

/* Drinks Program (/drinks) ---------------------------------------------------------------------- */

export type DrinkGroup = {
  title: string
  note?: string
  items: { name: string; detail: string; price: string }[]
}

export const DRINKS_LIST: Record<Variant, DrinkGroup[]> = {
  restaurant: [
    {
      title: "House cocktails",
      items: [
        { name: "Harbor martini", detail: "Coastal gin, alpine dry vermouth, expressed Meyer lemon oil", price: "$17" },
        { name: "Ember negroni", detail: "Oak-rested gin, bitter aperitivo, sweet vermouth, charred orange", price: "$16" },
        { name: "Cider house highball", detail: "Aged apple brandy, dry coastal cider, ginger, lemon", price: "$15" },
        { name: "Salt air boulevardier", detail: "Rye whiskey, gentian amaro, sweet vermouth, saline", price: "$17" },
      ],
    },
    {
      title: "Wine by the glass",
      note: "Low-intervention coastal and mountain producers; bottle list available in the dining room.",
      items: [
        { name: "2023 Domaine de l'Ecu Muscadet", detail: "Loire Valley · crisp sea spray, green pear", price: "$16 / $64" },
        { name: "2022 Johan Vineyards Skin-Contact Pinot Gris", detail: "Willamette Valley · apricot skin, dry tannin", price: "$18 / $72" },
        { name: "2022 Domaine de la Tournelle Trousseau", detail: "Jura · red cherry, white pepper, bright earth", price: "$19 / $76" },
        { name: "2021 Occhipinti SP68 Rosso", detail: "Sicily · Frappato & Nero d'Avola, served slightly chilled", price: "$17 / $68" },
      ],
    },
    {
      title: "Zero-proof",
      items: [
        { name: "Smoked quince spritz", detail: "Wood-roasted quince, green verjus, rosemary, soda", price: "$11" },
        { name: "Chilled roasted barley tea", detail: "Toasted Maine barley, charred Meyer lemon peel", price: "$8" },
        { name: "Tart cherry shrub", detail: "Late-summer cherry vinegar, thyme, sparkling water", price: "$10" },
      ],
    },
  ],
  cafe: [
    {
      title: "Espresso & milk",
      note: "Local pasture whole milk or oat milk at no extra charge.",
      items: [
        { name: "Espresso", detail: "Double shot, washed seasonal blend", price: "$3.75" },
        { name: "Cortado", detail: "Equal parts double espresso and warm steamed milk", price: "$4.50" },
        { name: "Flat white", detail: "Double ristretto, silky micro-foam in stoneware", price: "$5.00" },
        { name: "Cardamom honey latte", detail: "House green cardamom syrup, wildflower honey, espresso", price: "$5.75" },
      ],
    },
    {
      title: "Brewed coffee & tea",
      items: [
        { name: "Filter coffee", detail: "Single-origin batch brew, refreshed every thirty minutes", price: "$3.75" },
        { name: "Cold brew", detail: "18-hour cold extraction, clean dark chocolate finish", price: "$4.75" },
        { name: "Roasted hojicha", detail: "Stone-roasted green tea steeped to order", price: "$4.50" },
        { name: "Fresh mint & lemon verbena", detail: "Whole leaf coastal herbal infusion", price: "$4.25" },
      ],
    },
  ],
}

/* Team (/team) ---------------------------------------------------------------------------------- */

export type TeamMember = {
  name: string
  role: string
  brand: Variant
  bio: string
  photo?: string
}

export const TEAM: TeamMember[] = [
  {
    name: "Mara Quist",
    role: "Chef & Co-Founder",
    brand: "restaurant",
    photo: "halden-chef",
    bio: "Raised twenty miles north of Port Avery, Mara cooked over wood fires in Copenhagen and Portland before returning home to open Halden on Pierline Avenue in 2022.",
  },
  {
    name: "Sora Takahashi",
    role: "Beverage Director",
    brand: "restaurant",
    photo: "team-sora",
    bio: "Sora curates Halden's cellar of coastal growers, orchard ciders and hearth-driven zero-proof pairings.",
  },
  {
    name: "Caleb Novak",
    role: "General Manager & Private Dining",
    brand: "restaurant",
    photo: "team-caleb",
    bio: "Caleb runs the dining room floor at Halden and coordinates twelve-seat Cedar Room dinners and full buyouts on Harbor Point.",
  },
  {
    name: "Jonas Lind",
    role: "Head Baker & Founder",
    brand: "cafe",
    photo: "team-jonas",
    bio: "Jonas started Morrow in 2019 with a single second-hand deck oven in the Old Mill building, milling regional grains every morning before sunrise.",
  },
  {
    name: "Tessa Okafor",
    role: "Head of Coffee",
    brand: "cafe",
    photo: "team-tessa",
    bio: "Tessa oversees espresso calibration and direct-trade seasonal filter roasts across Old Mill, The Flats and Westshore.",
  },
  {
    name: "Maya Solis",
    role: "Bakery Manager & Morning Catering",
    brand: "cafe",
    photo: "team-maya",
    bio: "Maya coordinates daily bakehouse deliveries from Old Mill to The Flats and Westshore along with morning pastry tables for local offices and gatherings.",
  },
]

/* Private Dining (/private-dining) -------------------------------------------------------------- */

export type PrivateSpace = {
  brand: Variant
  name: string
  capacity: string
  minimum: string
  photo: string
  description: string
  includes: string[]
}

export const PRIVATE_SPACES: PrivateSpace[] = [
  {
    brand: "restaurant",
    name: "The Cedar Room",
    capacity: "Up to 12 guests",
    minimum: "$1,600 food & beverage minimum",
    photo: "halden-private",
    description: "Separated from the main dining room by frosted glass and oiled oak panels, centered around one twelve-foot solid timber table lit by beeswax tapers. Served family-style from the hearth.",
    includes: ["Dedicated server and sommelier", "Four-course seasonal hearth menu", "Printed keepsake menus", "Custom wine or zero-proof pairings"],
  },
  {
    brand: "restaurant",
    name: "Full Dining Room Buyout",
    capacity: "Up to 64 seated · 80 standing",
    minimum: "Inquire for evening dates",
    photo: "halden-room-dusk",
    description: "Exclusive use of Halden's entire Harbor Point dining room, stone bar and open hearth for weddings, rehearsal dinners and milestone gatherings.",
    includes: ["Custom four- or five-course menu with Chef Mara Quist", "Welcome oysters and aperitifs at the stone bar", "Full cellar access and acoustic music setup"],
  },
  {
    brand: "cafe",
    name: "Morning Table & Pastry Catering",
    capacity: "15 to 120 guests",
    minimum: "48 hours advance notice",
    photo: "morrow-counter",
    description: "Warm boxes of croissants, cardamom buns, rosemary focaccia slabs and thermal carafes of batch-brewed filter coffee delivered from Old Mill.",
    includes: ["Baked the morning of your gathering", "Compostable cups, milk and oat milk", "Pickup at Old Mill or local Port Avery delivery"],
  },
  {
    brand: "cafe",
    name: "The Flats Evening Gatherings",
    capacity: "Up to 28 guests",
    minimum: "Available after 4:30 PM",
    photo: "morrow-flats",
    description: "Host private sourdough workshops, book launches or informal coastal aperitivo gatherings around our long oak table on Foundry Street.",
    includes: ["Seasonal focaccia, seeded rye tartines and pastry boards", "Espresso bar and herbal tea service", "Dedicated baker or barista host"],
  },
]

/* Events (/events) ------------------------------------------------------------------------------ */

export type EventItem = {
  slug: string
  brand: Variant
  date: string
  time: string
  title: string
  location: string
  price: string
  seatsLeft: number
  photo: string
  summary: string
}

export const EVENTS: EventItem[] = [
  {
    slug: "winter-cider-hearth-dinner",
    brand: "restaurant",
    date: "2026-12-10",
    time: "6:30 PM",
    title: "Orchard Cider & Hearth Supper",
    location: "Halden · Cedar Room",
    price: "$115 per guest",
    seatsLeft: 4,
    photo: "halden-private",
    summary: "Five wood-fired courses paired with wild-fermented heritage ciders poured by orchardist Clara Boone.",
  },
  {
    slug: "solstice-seafood-table",
    brand: "restaurant",
    date: "2026-12-21",
    time: "6:00 PM",
    title: "Winter Solstice Shellfish Table",
    location: "Halden · Harbor Point",
    price: "$135 per guest",
    seatsLeft: 8,
    photo: "dish-halibut",
    summary: "The longest night of the year celebrated with raw Harbor Point scallops, ember-roasted mussels, saffron halibut broth and burnt honey tart.",
  },
  {
    slug: "sunday-sourdough-workshop",
    brand: "cafe",
    date: "2026-12-13",
    time: "3:30 PM",
    title: "Country Sourdough Workshop",
    location: "Morrow Bakehouse · Old Mill",
    price: "$85 per guest",
    seatsLeft: 6,
    photo: "morrow-sourdough",
    summary: "A three-hour hands-on afternoon with Jonas Lind covering starter care, hand-mixing, shaping and scoring. Take home a banneton, starter jar and loaf to bake.",
  },
  {
    slug: "espresso-tasting-the-flats",
    brand: "cafe",
    date: "2026-12-27",
    time: "1:00 PM",
    title: "Winter Harvest Coffee Cupping",
    location: "Morrow Bakehouse · The Flats",
    price: "$25 per guest",
    seatsLeft: 10,
    photo: "morrow-coffee",
    summary: "Taste five newly arrived washed Ethiopian and Colombian lots alongside warm cardamom buns.",
  },
]

/* Journal (/journal) — 5 editorial articles ----------------------------------------------------- */

export type JournalPost = {
  slug: string
  brand: Variant
  date: string
  readTime: string
  author: string
  title: string
  summary: string
  photo: string
  quote: string
  body: string[]
}

export const JOURNAL_POSTS: JournalPost[] = [
  {
    slug: "lighting-the-hearth-at-two",
    brand: "restaurant",
    date: "2026-11-18",
    readTime: "4 min read",
    author: "Mara Quist",
    title: "Lighting the oak hearth at two o'clock",
    summary: "Why three hours of patience before dinner service decides the flavor of every vegetable and fish that leaves our kitchen.",
    photo: "halden-fire",
    quote: "Good wood-fire cooking is rarely about flame; it is about the quiet heat of white oak coals at six-thirty.",
    body: [
      "Every afternoon at two o'clock, before a single leek is trimmed or a mussel scrubbed, we stack split white oak at the back of the hearth and set it alight. For the first hour the fire is loud and bright, useful for nothing except turning logs into deep, even coals.",
      "By four-thirty we rake a bed of glowing embers forward under the grill grates. That is when the carrots go into the cooler side to take on gentle applewood smoke, and the cast-iron pans start warming on the hearth ledge.",
      "Cooking exclusively with wood removes the certainty of a dial, which is the point. Humidity off the harbor changes how fast the oak burns; a gusty night pulls harder up the flue. The kitchen has to stay awake to the weather outside.",
    ],
  },
  {
    slug: "day-boats-of-harbor-point",
    brand: "restaurant",
    date: "2026-11-04",
    readTime: "5 min read",
    author: "Mara Quist",
    title: "The morning text from Pier Four",
    summary: "How three small day-boats shape our evening menu six hours before the first reservation arrives.",
    photo: "halden-boats",
    quote: "When scallops come off the boat cold and sweet at eleven, the best thing a cook can do is stay out of their way.",
    body: [
      "Most mornings around ten-thirty, a short text arrives from Ben on the Sarah K: twenty pounds of hand-dived scallops, or a single forty-pound halibut, or nothing at all because the swell outside the breakwater kept everyone tied to the pier.",
      "That uncertainty is why our printed menu stays short, twelve dishes in all, and why we print it fresh every afternoon at four. If the water was rough, we lean harder into the dry-aged duck resting in our cellar and the winter roots from inland farms.",
      "Dining by the water should taste like that specific Tuesday in late November, not like a menu written in a boardroom six months earlier.",
    ],
  },
  {
    slug: "thirty-six-hours-to-seven-forty",
    brand: "cafe",
    date: "2026-11-12",
    readTime: "4 min read",
    author: "Jonas Lind",
    title: "Thirty-six hours to 7:40 AM",
    summary: "Inside the slow fermentation and cold lamination behind our morning croissants and country loaves.",
    photo: "morrow-counter",
    quote: "Fast bread tastes of yeast; patient bread tastes of the field it grew in.",
    body: [
      "People often assume a bakery's hardest work happens in the dark hours right before dawn. In truth, the croissants you buy at 7:40 on Friday began on Tuesday afternoon, when we mixed the preferment and folded local cultured butter into chilled dough.",
      "Cold fermentation gives wheat enzymes time to break complex starches into subtle sugars, which is why our crusts blister mahogany-dark without tasting bitter and why a country loaf keeps its tender crumb for four days on your counter.",
      "When you see the bake times chalked on our wall (7:40 croissants, 8:15 cardamom buns, 9:00 sourdough), it is simply the last quiet hour of a three-day rhythm.",
    ],
  },
  {
    slug: "three-neighborhoods-one-oven",
    brand: "cafe",
    date: "2026-10-24",
    readTime: "3 min read",
    author: "Tessa Okafor",
    title: "Three neighborhoods, one bakehouse",
    summary: "How Old Mill, The Flats and Westshore each grew their own morning regulars while sharing a single stone mill.",
    photo: "morrow-oldmill",
    quote: "A neighborhood bakery should belong to the rhythm of its block: early commuters at the mill, ocean swimmers at the boardwalk.",
    body: [
      "When we opened our second room in The Flats and then the walk-up window on Westshore, we never wanted three copies of the same shop. Old Mill stays the engine room, warm with deck ovens and sacks of rye.",
      "The Flats became our daylight dining room, where people linger over a flat white and smoked trout on seeded rye. Westshore is salt air and wet dogs: a cedar window handing hot filter coffee over the sill at eight o'clock sharp.",
      "All of it still rolls out of the Old Mill ovens in wooden crates every morning before the streetlights switch off.",
    ],
  },
  {
    slug: "notes-on-a-quiet-cellar",
    brand: "restaurant",
    date: "2026-10-09",
    readTime: "4 min read",
    author: "Sora Takahashi",
    title: "Notes on a small coastal cellar",
    summary: "Building a wine and zero-proof program around salinity, bitter greens and wood smoke.",
    photo: "halden-cellar",
    quote: "Smoke asks for freshness, not weight. We pour wines that lift a dish rather than compete with the fire.",
    body: [
      "Wood-fired food can easily overwhelm heavy oak-aged wines. When we put together Halden's cellar list, we looked instead to cool-climate coastal vineyards, mountain reds from the Jura and dry orchard ciders made an hour inland.",
      "We give the same care to our zero-proof list: roasting quince in the hearth embers after service, steeping toasted barley and balancing everything with tart green verjus so a non-alcoholic pairing feels just as adult and dry at the dinner table.",
    ],
  },
  {
    slug: "dry-aging-duck-in-salt-air",
    brand: "restaurant",
    date: "2026-09-22",
    readTime: "4 min read",
    author: "Mara Quist",
    title: "Fourteen days in the cold room",
    summary: "How patient air-drying turns a crown of duck into our crispest autumn plate.",
    photo: "dish-duck",
    quote: "Dry-aging is simply giving moisture time to leave so the hearth can blister the skin without rushing the meat.",
    body: [
      "Every week we hang whole pasture-raised ducks on stainless hooks in our cold cellar with gentle airflow and strict humidity control for fourteen days.",
      "When the crown finally goes over oak coals, the skin renders glass-crisp in minutes while the breast stays rosy and tender. We slice it beside late-summer cherries preserved in cider vinegar and bitter hearth-wilted chicory.",
    ],
  },
  {
    slug: "milling-red-fife-before-dawn",
    brand: "cafe",
    date: "2026-10-03",
    readTime: "4 min read",
    author: "Jonas Lind",
    title: "Milling red fife before dawn",
    summary: "Why freshly stone-milled whole wheat changes the smell and shelf life of a country loaf.",
    photo: "morrow-sourdough",
    quote: "Once you smell grain that was still a whole kernel twenty minutes ago, bagged commodity flour feels silent.",
    body: [
      "At four-fifteen in the morning the granite millstones in the back room of Old Mill start humming. We mill only what goes into that day's country sourdough and seeded rye mixes.",
      "Keeping the wheat germ intact brings warm toasted-hazelnut sweetness to the crust and gives our loaves enough moisture to stay tender on a kitchen counter for four days.",
    ],
  },
  {
    slug: "why-we-mortar-grind-cardamom",
    brand: "cafe",
    date: "2026-09-14",
    readTime: "3 min read",
    author: "Jonas Lind",
    title: "Green pods, mortar-ground",
    summary: "The small morning step behind our 8:15 AM cardamom buns.",
    photo: "morrow-cardamom",
    quote: "Pre-ground spice loses its eucalyptus brightness within days; cracking whole green pods right before mixing wakes up the entire street.",
    body: [
      "Every morning at six, our pastry bakers shell whole green cardamom pods and crack the dark seeds coarsely rather than grinding them to dust.",
      "Folded into brown-butter brioche and twisted by hand, those tiny coarse specks release bursts of citrus and floral warmth the moment a bun comes off the sheet pan at eight-fifteen.",
    ],
  },
]

/* Gallery (/gallery) ---------------------------------------------------------------------------- */

export type GalleryItem = {
  photo: string
  caption: string
  brand: Variant
  orientation: "landscape" | "portrait"
}

export const GALLERY_ITEMS: GalleryItem[] = [
  { photo: "halden-room-dusk", caption: "The dining room at dusk before five-thirty service.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-fire", caption: "White oak embers and cast iron at the open hearth.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-chef", caption: "Chef Mara Quist tending the fire before dinner.", brand: "restaurant", orientation: "portrait" },
  { photo: "dish-duck", caption: "Fourteen-day dry-aged duck with cherries and chicory.", brand: "restaurant", orientation: "landscape" },
  { photo: "dish-halibut", caption: "North Atlantic halibut, Harbor Point mussels and saffron broth.", brand: "restaurant", orientation: "landscape" },
  { photo: "dish-scallops", caption: "Day-boat raw scallops, green apple and chilled buttermilk.", brand: "restaurant", orientation: "landscape" },
  { photo: "dish-leeks", caption: "Ember-charred leeks, toasted hazelnut and brown butter.", brand: "restaurant", orientation: "landscape" },
  { photo: "dish-tart", caption: "Burnt buckwheat honey tart and house crème fraîche.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-private", caption: "The twelve-seat Cedar Room set for evening service.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-boats", caption: "Day-boats moored along the Harbor Point pier at dawn.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-cellar", caption: "Our small stone cellar below Pierline Avenue.", brand: "restaurant", orientation: "landscape" },
  { photo: "dish-squash", caption: "Ember-roasted delicata squash in smoked mushroom broth.", brand: "restaurant", orientation: "landscape" },
  { photo: "halden-exterior", caption: "22 Pierline Avenue at twilight.", brand: "restaurant", orientation: "portrait" },
  { photo: "morrow-croissants", caption: "7:40 AM butter croissants cooling on the flour bench.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-cardamom", caption: "Twisted green cardamom buns glazed warm.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-sourdough", caption: "Country sourdough loaves fresh off the stone deck.", brand: "cafe", orientation: "landscape" },
  { photo: "team-jonas", caption: "Scoring naturally leavened loaves before the morning bake.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-coffee", caption: "Morning flat white poured at The Flats espresso bar.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-filter-coffee", caption: "Single-origin washed filter coffee poured to order.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-carrot-focaccia", caption: "Midday roasted carrot and herb labneh focaccia.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-trout-rye", caption: "Smoked coastal trout on toasted seeded rye.", brand: "cafe", orientation: "landscape" },
  { photo: "morrow-oldmill", caption: "Our original red-brick bakehouse on Millrace Lane.", brand: "cafe", orientation: "portrait" },
  { photo: "morrow-westshore", caption: "The Westshore boardwalk window in morning mist.", brand: "cafe", orientation: "portrait" },
]

/* Press (/press) — Strictly FICTIONAL publications & quotes ------------------------------------- */

export const PRESS_QUOTES = [
  {
    publication: "Port Avery Chronicle",
    date: "October 2026",
    title: "At Halden, the harbor writes half the menu",
    quote: "Mara Quist's twelve-dish dinner room feels less like fine dining theater and more like an invitation to the warmest table on Pierline Avenue.",
    brand: "restaurant" as Variant,
  },
  {
    publication: "North Coast Table",
    date: "September 2026",
    title: "The quiet discipline of Morrow Bakehouse",
    quote: "Stand outside Old Mill at 7:40 AM and you understand why a bakery needs no signage at all: the smell of cultured butter and dark crust does the talking.",
    brand: "cafe" as Variant,
  },
  {
    publication: "Salt & Timber",
    date: "July 2026",
    title: "Wood fire without the spectacle",
    quote: "The charred leeks with hazelnut brown butter and the burnt honey tart alone justify the coastal drive north.",
    brand: "restaurant" as Variant,
  },
  {
    publication: "Grain Quarterly",
    date: "May 2026",
    title: "Three rooms, one stone mill",
    quote: "Jonas Lind's seeded rye and rosemary focaccia prove that regional grain baking belongs in everyday neighborhood shops, not only weekend markets.",
    brand: "cafe" as Variant,
  },
]

/* FAQs (/faq) ----------------------------------------------------------------------------------- */

export const FAQS: { brand: Variant; q: string; a: string }[] = [
  {
    brand: "restaurant",
    q: "How far in advance do reservations open?",
    a: "Tables open thirty days in advance at 10:00 AM Eastern. We always hold our ten-seat stone bar for walk-in guests starting at 5:30 PM.",
  },
  {
    brand: "restaurant",
    q: "Can you accommodate dietary restrictions and food allergies?",
    a: "Yes. Every dish on our menu lists allergens clearly, and our kitchen adapts gladly for vegetarian, vegan, gluten-free, dairy-free and nut-free guests. Please note allergies when booking so the kitchen can prepare.",
  },
  {
    brand: "restaurant",
    q: "How do I book for nine or more guests?",
    a: "Parties of nine to twelve dine in our private Cedar Room around a single oak table with a seasonal family-style hearth menu. Send an inquiry through our Private Dining page.",
  },
  {
    brand: "restaurant",
    q: "What is your corkage and cancellation policy?",
    a: "Corkage is $35 per 750ml bottle (limit two bottles not currently represented on our cellar list). Reservations may be changed or cancelled without fee up to 24 hours before service.",
  },
  {
    brand: "restaurant",
    q: "Is parking available near Pierline Avenue?",
    a: "Metered street parking runs along Pierline Avenue and Quay Street. On Friday and Saturday evenings we offer complimentary valet right outside the front door from 5:15 PM.",
  },
  {
    brand: "cafe",
    q: "Can I pre-order loaves and pastries for pickup?",
    a: "Yes. Order online for same-day pickup at Old Mill, The Flats or Westshore, choosing a time slot that matches our morning oven schedule.",
  },
  {
    brand: "cafe",
    q: "When do croissants and sourdough come out of the oven?",
    a: "Butter croissants and pain au chocolat hit the racks at 7:40 AM, cardamom buns at 8:15 AM, and country sourdough and seeded rye loaves at 9:00 AM daily.",
  },
  {
    brand: "cafe",
    q: "Do you offer vegan pastries or oat milk?",
    a: "Country sourdough, seeded rye and rosemary focaccia are naturally vegan and dairy-free. All espresso drinks are available with oat milk at no extra charge.",
  },
  {
    brand: "cafe",
    q: "Do you cater office mornings or private gatherings?",
    a: "Yes. With 48 hours notice we prepare warm pastry boxes, focaccia slabs and thermal coffee carafes for 15 to 120 guests through our Catering page.",
  },
  {
    brand: "cafe",
    q: "Which location has indoor seating?",
    a: "Old Mill has 24 indoor seats plus a courtyard, The Flats has 38 seats and a long oak work table, and Westshore is a walk-up boardwalk window with outdoor benches.",
  },
]

/* Careers (/careers) ---------------------------------------------------------------------------- */

export const OPEN_ROLES: { slug: string; brand: Variant; title: string; where: string; type: string; pay: string; summary: string }[] = [
  {
    slug: "line-cook-hearth",
    brand: "restaurant",
    title: "Hearth Line Cook",
    where: "Halden · Harbor Point",
    type: "Full-time · Tue–Sat evenings",
    pay: "$24–$28 / hr + kitchen tip share",
    summary: "Work directly on the wood-fired hearth station preparing seasonal seafood, dry-aged poultry and ember-roasted vegetables.",
  },
  {
    slug: "dining-room-server",
    brand: "restaurant",
    title: "Dining Room Server",
    where: "Halden · Harbor Point",
    type: "Part-time or Full-time · Evenings",
    pay: "$18 / hr + full dining room tips",
    summary: "Warm, attentive table service in a 64-seat room with deep curiosity about coastal wines, ciders and seasonal produce.",
  },
  {
    slug: "morning-laminator",
    brand: "cafe",
    title: "Pastry & Lamination Baker",
    where: "Morrow Bakehouse · Old Mill",
    type: "Full-time · 4:30 AM – 12:30 PM",
    pay: "$23–$26 / hr + pooled tips",
    summary: "Shape and bake morning croissants, pain au chocolat and cardamom buns alongside our small early-morning pastry team.",
  },
  {
    slug: "barista-the-flats",
    brand: "cafe",
    title: "Barista & Counter Lead",
    where: "Morrow Bakehouse · The Flats",
    type: "Full-time · 6:30 AM – 2:30 PM",
    pay: "$20 / hr + pooled tips",
    summary: "Dial in seasonal single-origin espresso, pour clean milk drinks and welcome neighborhood regulars at our Foundry Street bar.",
  },
]

/* Gift Cards (/gift-cards) ---------------------------------------------------------------------- */

export const GIFT_AMOUNTS = [50, 100, 150, 250]

/* Sample pre-seeded order so /order/1042 renders cleanly in static builds ----------------------- */

export type OrderStatusStep = "Received" | "Preparing" | "Ready"

export type PlacedOrder = {
  id: string
  createdAt: string
  brand: Variant
  locationSlug: string
  pickupTime: string
  fulfillment: "pickup" | "delivery"
  customerName: string
  email: string
  phone: string
  deliveryAddress?: string
  items: { slug: string; name: string; price: number; qty: number }[]
  subtotal: number
  tip: number
  tax: number
  total: number
  status: OrderStatusStep
  note?: string
}

export const SAMPLE_ORDER: PlacedOrder = {
  id: "1042",
  createdAt: "2026-11-29T08:12:00Z",
  brand: "cafe",
  locationSlug: "old-mill",
  pickupTime: "8:30 AM",
  fulfillment: "pickup",
  customerName: "Alex Rivera",
  email: "alex@example.com",
  phone: "(555) 204-8821",
  items: [
    { slug: "butter-croissant", name: "Butter croissant", price: 4.5, qty: 2 },
    { slug: "flat-white", name: "Flat white", price: 5, qty: 1 },
  ],
  subtotal: 14,
  tip: 2.1,
  tax: 1.12,
  total: 17.22,
  status: "Preparing",
  note: "Oat milk for the flat white, please.",
}
