// The sample photographs, by key. They are the Hollis store's own (the E-commerce template uses the same ones),
// so the admin and the storefront read as one shop. Point a key at your own photo (a path under public/ or a
// URL), or give a product new keys in data.ts. Installed, the samples load from dresscodeui.com.
const SHOTS = [
  "apron-natural",
  "board-oak",
  "bottle-stone",
  "bowls-oat",
  "candle",
  "duvet-oat",
  "jars",
  "kettle-black",
  "napkins-sage",
  "nonstick-cream",
  "pant-grey",
  "plates-sage",
  "sheets-sage",
  "skillet-clay",
  "soap",
  "sweater-oat",
  "tee-oat",
  "throw-rust",
  "towel-sand",
  "weekender-olive",
] as const
const SCENES = ["room-bedroom", "dept-bath", "model-kitchen", "story-skillet", "dept-bags"] as const

/** Product shots on pure white, 512 px square, and the scenes the overview's window shows. */
export const PHOTOS: Record<string, string> = Object.fromEntries([...SHOTS, ...SCENES].map((k) => [k, `https://dresscodeui.com/ecommerce/${k}.webp`]))

export const photo = (key: string) => PHOTOS[key] ?? key

// The same product shots with the white taken out, so a thing can stand on a block of the theme's color
// (the product editor's header, and the window when a product has no scene). [width, height] in pixels.
const CUTS: Record<string, [number, number]> = {
  "apron-natural": [545, 692],
  "board-oak": [435, 779],
  "bottle-stone": [240, 696],
  "bowls-oat": [763, 762],
  candle: [703, 561],
  "duvet-oat": [800, 522],
  jars: [800, 640],
  "kettle-black": [782, 538],
  "napkins-sage": [779, 535],
  "nonstick-cream": [800, 190],
  "pant-grey": [613, 723],
  "plates-sage": [759, 434],
  "sheets-sage": [800, 537],
  "skillet-clay": [800, 192],
  soap: [315, 739],
  "sweater-oat": [443, 356],
  "tee-oat": [606, 721],
  "throw-rust": [800, 546],
  "towel-sand": [769, 631],
  "weekender-olive": [800, 621],
}

export type Cut = { src: string; small: string; w: number; h: number }

/** The cut-out of a photo key, when there is one. */
export function cutOf(key: string): Cut | undefined {
  const c = CUTS[key]
  return c ? { src: `https://dresscodeui.com/ecommerce/cut/${key}.webp`, small: `https://dresscodeui.com/ecommerce/cut/sm/${key}.webp`, w: c[0], h: c[1] } : undefined
}
