import { PERSON, type Project } from "../portfolio/data"

/** One photograph of the Shutter: the file, a narrow copy for phones, and where its subject sits. */
export type ShutterPhoto = {
  src: string
  /** A copy 768 pixels wide. Phones load this one. */
  small?: string
  /** How wide `src` is, in pixels. Only needed next to `small`, so the browser can pick between the two. */
  width?: number
  alt: string
  /** The subject's place as "x% y%". A strip or a band crops around this point. */
  focus?: string
  /**
   * Where a closed upright strip cuts the photo, in percent from the left edge. Leave it out and the
   * strip cuts through the subject. Set it when another slice reads better: an edge, a hand, a shadow.
   */
  slit?: number
}

const along = (focus: string | undefined, axis: 0 | 1) => {
  const n = parseFloat((focus ?? "").split(" ")[axis] ?? "")
  return Number.isFinite(n) ? n : 50
}

/** Where an upright strip cuts a photo, in percent from the left edge: its `slit`, or through its subject. */
export const slitOf = (photo: ShutterPhoto) => photo.slit ?? along(photo.focus, 0)

/** The same cut as an `object-position`, for a strip that is a plain picture box. */
export const slitPosition = (photo: ShutterPhoto) => `${slitOf(photo)}% ${along(photo.focus, 1)}%`

export const srcSetOf = (photo: ShutterPhoto) => (photo.small ? `${photo.small} 768w, ${photo.src} ${photo.width ?? 1536}w` : undefined)

/** Where the sample photographs are. An install reads them from dresscodeui.com. */
const SAMPLES = "https://dresscodeui.com/portfolio/shutter/"

const sample = (name: string, alt: string, focus: string, slit?: number): ShutterPhoto => ({
  src: `${SAMPLES}${name}.webp`,
  small: `${SAMPLES}${name}-768.webp`,
  width: 1264,
  alt,
  focus,
  slit,
})

/**
 * The sample photographs, one per sample project: one morning of hard sun, each subject two thirds of the
 * way across, so a strip always cuts through it. A strip shows its photo in the theme's two colors and in
 * full color once it is open. They were made for DressCode and load from dresscodeui.com.
 * Your own work: give a project an `image` in data.ts and the Shutter shows that one.
 */
export const SHUTTER_PHOTOS: Record<string, ShutterPhoto> = {
  fieldnotes: sample("fieldnotes", "A gloved hand holding a fern frond up against a sunlit wall", "69% 42%"),
  tidewater: sample("tidewater", "A striped mooring post on a pier, a white ferry behind it", "67.5% 48%"),
  kiln: sample("kiln", "A tall stack of unglazed bowls and two small vases on a workbench", "67% 50%", 71),
  "lumen-type": sample("lumen-type", "A large sheet of black letter curves pasted on a sunlit wall", "66.5% 50%"),
  northbound: sample("northbound", "Two hands holding an unfolded contour map above a coast road", "64% 48%", 82),
  "small-rooms": sample("small-rooms", "A small room with a tall window, a chair and a blanket in the sun", "64% 52%", 54),
}

/** The photograph of a project: its own `image`, or the sample. A new project without one gets its drawn cover. */
export const photoOf = (project: Project): ShutterPhoto | undefined =>
  project.image ? { src: project.image, alt: project.title } : SHUTTER_PHOTOS[project.slug]

/** Your portrait on the About page (PERSON.portrait in data.ts), or the sample one. */
export const SHUTTER_PORTRAIT: ShutterPhoto = {
  src: PERSON.portrait ?? `${SAMPLES}portrait.webp`,
  alt: `Portrait of ${PERSON.name}`,
  focus: PERSON.portrait ? "50% 30%" : "54% 40%",
}

/** The wide photograph that breaks up the home page and the About page. `null` leaves it out. */
export const SHUTTER_STUDIO: ShutterPhoto | null = sample("studio", "A desk by an open window, tiled roofs and the sea outside", "66% 52%")

/** A photograph for each post, by project slug. A post without one shows no picture. */
export const SHUTTER_POST_PHOTOS: Record<string, string> = {
  "design-for-gloves": "fieldnotes",
  "a-map-that-breathes": "tidewater",
  "variable-fonts-as-instruments": "lumen-type",
  "pricing-small-projects": "small-rooms",
}

/** A photograph beside an entry on the Now page: the entry's title, and the slug of the project it is about. */
export const SHUTTER_NOW_PHOTOS: Record<string, string> = {
  "Working on": "fieldnotes",
  Learning: "kiln",
}
