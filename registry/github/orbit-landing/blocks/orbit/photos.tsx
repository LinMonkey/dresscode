// The landing page's sample photographs: one world of freelancers at work in the same warm late
// light, so the product screens have somewhere to sit. Point a key at your own photo (a path under
// public/ or a URL) and drop the -768 copy if you have no small one. Installed, the samples load from
// dresscodeui.com.
import { cn } from "@/lib/utils"

/** Each photo: its file and its width. A copy at half the width sits beside it, named <file>-768. */
export const PHOTOS = {
  /** A photographer packing up on a rooftop at dusk: the hero. */
  rooftop: { src: "https://dresscodeui.com/orbit/rooftop.webp", w: 1536 },
  /** The same rooftop, upright, for phones. */
  "rooftop-tall": { src: "https://dresscodeui.com/orbit/rooftop-tall.webp", w: 1024 },
  /** A café table by the window, an open notebook and a coffee: sending an invoice. */
  cafe: { src: "https://dresscodeui.com/orbit/cafe.webp", w: 1536 },
  /** A train window late in the day: reminders going out while you travel. */
  train: { src: "https://dresscodeui.com/orbit/train.webp", w: 1536 },
  /** A bare desk by a window with a notebook: planning the month. */
  desk: { src: "https://dresscodeui.com/orbit/desk.webp", w: 1536 },
  /** Hands finishing a walnut stool in a workshop: a freelancer's job, done. */
  workshop: { src: "https://dresscodeui.com/orbit/workshop.webp", w: 1536 },
  /** A hand flattening a receipt by a coffee cup: a studio's paperwork. */
  receipt: { src: "https://dresscodeui.com/orbit/receipt.webp", w: 1536 },
  /** A cyclist on an empty street at dawn: work in another city. */
  street: { src: "https://dresscodeui.com/orbit/street.webp", w: 1536 },
} as const

export type PhotoName = keyof typeof PHOTOS

const half = (src: string) => src.replace(/\.webp$/, "-768.webp")

const srcSetOf = (name: PhotoName) => `${half(PHOTOS[name].src)} ${PHOTOS[name].w / 2}w, ${PHOTOS[name].src} ${PHOTOS[name].w}w`

/**
 * A sample photograph that fills its box. Decorative unless it gets an alt. `narrow` swaps in an
 * upright crop on phones (below 768px).
 */
export function Photo({
  name,
  narrow,
  alt = "",
  sizes = "100vw",
  priority = false,
  className,
}: {
  name: PhotoName
  narrow?: PhotoName
  alt?: string
  sizes?: string
  priority?: boolean
  className?: string
}) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={PHOTOS[name].src}
      srcSet={srcSetOf(name)}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={cn("size-full object-cover", className)}
    />
  )
  if (!narrow) return img
  return (
    <picture className="block size-full">
      <source media="(max-width: 767px)" srcSet={srcSetOf(narrow)} sizes={sizes} />
      {img}
    </picture>
  )
}
