// The Shutter's pictures. A tinted picture is drawn twice, one copy on top of the other: the photograph
// as it is, and above it the same photograph in the theme's two colors (the filter is in
// shutter-frame.tsx). The two-color copy fades away when the picture opens: under the pointer, on
// keyboard focus, or in the middle of a touch screen (`sh-open` on a parent decides which).
import { cn } from "@/lib/utils"

import { ProjectCover } from "../portfolio/covers"
import type { Project } from "../portfolio/data"

import { photoOf, slitPosition, srcSetOf, type ShutterPhoto } from "./assets"

type TintProps = {
  photo: ShutterPhoto
  /** How wide the picture is on the page, for the browser to pick a file: "100vw", "(min-width: 768px) 50vw, 100vw". */
  sizes?: string
  /** The first picture of a page: loaded ahead of the rest. */
  first?: boolean
  /** The box is a narrow upright strip: it shows the photo's slit, not the middle of its subject. */
  strip?: boolean
  className?: string
}

/** A photograph in the theme's two colors that turns to full color when it opens. Fills its box. */
export function Tint({ photo, sizes = "100vw", first = false, strip = false, className }: TintProps) {
  const at = strip ? { objectPosition: slitPosition(photo) } : photo.focus ? { objectPosition: photo.focus } : undefined
  const set = srcSetOf(photo)
  return (
    <span className={cn("sh-tint", className)}>
      <span className="sh-tint-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sh-tint-img" src={photo.src} srcSet={set} sizes={sizes} alt={photo.alt} decoding="async" fetchPriority={first ? "high" : undefined} draggable={false} style={at} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sh-tint-img sh-tint-duo" src={photo.src} srcSet={set} sizes={sizes} alt="" aria-hidden="true" decoding="async" draggable={false} style={at} />
      </span>
    </span>
  )
}

/** A project's picture, tinted: its photograph, or its drawn cover when it has none. */
export function ProjectTint({ project, sizes, first, strip, className }: Omit<TintProps, "photo"> & { project: Project }) {
  const photo = photoOf(project)
  return photo ? <Tint photo={photo} sizes={sizes} first={first} strip={strip} className={className} /> : <ProjectCover project={project} className={cn("size-full", className)} />
}

/** A photograph in full color, filling its box, kept on its subject when the box crops it. */
export function Photo({ photo, sizes = "100vw", first = false, className }: TintProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={cn("size-full object-cover", className)}
      src={photo.src}
      srcSet={srcSetOf(photo)}
      sizes={sizes}
      alt={photo.alt}
      decoding="async"
      fetchPriority={first ? "high" : undefined}
      draggable={false}
      style={{ objectPosition: photo.focus }}
    />
  )
}
