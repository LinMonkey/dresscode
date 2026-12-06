// The sample photographs, by key. Point a key at your own photo (a path under public/ or a URL), or
// give a product new keys in data.ts. Installed, the samples load from dresscodeui.com.
// Product shots are on pure white: the cards blend them into the theme's card color.
const SHOTS = [
  "apron-natural", "board-oak", "bottle-lineup", "bottle-stone", "bowls-oat", "candle", "duvet-oat", "jars", "kettle-black",
  "napkins-sage", "nonstick-cream", "pant-grey", "plates-sage", "plates-trio", "sheets-sage", "sheets-white", "skillet-clay", "soap",
  "sweater-charcoal", "sweater-moss", "sweater-oat", "tee-oat", "tee-white", "throw-rust", "towel-sand", "weekender-olive",
] as const
const KEYS = [
  ...SHOTS,
  "model-front", "model-back", "knit-detail", "model-kitchen",
  "hero-table", "room-bedroom", "story-skillet", "story-workshop",
  "dept-kitchen", "dept-bedding", "dept-bath", "dept-apparel", "dept-bags", "dept-gifts",
  "post-linen-wash", "post-cast-iron", "post-linen-guide",
] as const

export const PHOTOS: Record<string, string> = Object.fromEntries(KEYS.map((k) => [k, `https://dresscodeui.com/ecommerce/${k}.webp`]))

/** Photos that are product shots on white (blended into the card), not scenes. */
export const ON_WHITE = new Set<string>(SHOTS)

export const photo = (key: string) => PHOTOS[key] ?? key

// The same product shots with the white taken out, so a thing can stand on the shelf in any theme's color.
// [width, height, how tall it stands: 1 is the shelf's full height]. Each has a small copy in cut/sm for
// thumbnails. A product whose cover has no cut-out (the white tee and the white sheets here, or your own
// photos until you cut them) stands on the shelf as a framed photo instead.
const CUTS: Record<string, [number, number, number]> = {
  "apron-natural": [545, 692, 0.6],
  "board-oak": [435, 779, 0.78],
  "bottle-lineup": [421, 279, 0.5],
  "bottle-stone": [240, 696, 0.74],
  "bowls-oat": [763, 762, 0.5],
  candle: [703, 561, 0.4],
  "duvet-oat": [800, 522, 0.58],
  jars: [800, 640, 0.62],
  "kettle-black": [782, 538, 0.5],
  "napkins-sage": [779, 535, 0.36],
  "nonstick-cream": [800, 190, 0.21],
  "pant-grey": [613, 723, 0.6],
  "plates-sage": [759, 434, 0.38],
  "plates-trio": [463, 116, 0.2],
  "sheets-sage": [800, 537, 0.5],
  "skillet-clay": [800, 192, 0.22],
  soap: [315, 739, 0.62],
  "sweater-charcoal": [442, 378, 0.8],
  "sweater-moss": [602, 718, 0.62],
  "sweater-oat": [443, 356, 0.8],
  "tee-oat": [606, 721, 0.6],
  "throw-rust": [800, 546, 0.58],
  "towel-sand": [769, 631, 0.56],
  "weekender-olive": [800, 621, 0.72],
}

export type Cut = { src: string; small: string; w: number; h: number; tall: number }

/** The cut-out of a photo key, when there is one. */
export function cutOf(key: string): Cut | undefined {
  const c = CUTS[key]
  return c ? { src: `https://dresscodeui.com/ecommerce/cut/${key}.webp`, small: `https://dresscodeui.com/ecommerce/cut/sm/${key}.webp`, w: c[0], h: c[1], tall: c[2] } : undefined
}
