"use client"

// A photo from the DressCode library (lib/dresscode-photos.ts lists them), in the
// theme's photo treatment: its corner radius, color grade and grain (dresscode-motion.css, --dc-photo-*).
//
//   <Photo id="L01" sizes="(min-width: 1024px) 560px, 100vw" />          fills its box at the photo's own ratio
//   <Photo id="L04" ratio="16 / 9" reveal />                              wipes open when it scrolls into view
//   <Photo id="S01" ratio="4 / 5" frame />                                in the theme's mount (Klein: a gallery mat)
//   <Photo id="W02" zoom />                                               zooms slowly on hover (inside a link card)
//
// `alt` defaults to the library's description of the photo; write your own when the page gives it a meaning
// ("Ana teaching a Tuesday lesson"), or alt="" when the photo is only decoration. Always give `sizes` (how wide
// it shows); next/image picks the file size from it. `priority` for the one photo at the top of the page.
//
// The box always has the photo's ratio and, until the photo arrives, a blurred tiny copy of it, so nothing on
// the page moves while it loads and the first paint never shows an empty patch. A
// photo that is still loading when the page comes alive waits in its box and settles in once it has decoded
// (from 4% larger, fading in); one that is already there, or arrives within 0.3 s, just shows. Photos that
// become ready together come in a little apart, never all at once. Without JavaScript, or with less motion
// asked for, photos simply show.
//
// Where the files are: installed from the registry, the photos stay on dresscodeui.com (static files, cached for a
// year) in three widths, and photoLoader below picks one, so next.config needs no images.remotePatterns. To keep
// them in your own project instead, save them in public/dresscode/photos and point each src there: then Next's own
// image optimizer sizes them.
import "./dresscode-motion.css"

import Image from "next/image"
import { useEffect, useRef, type CSSProperties } from "react"

import { PHOTOS, type PhotoId } from "@/lib/dresscode-photos"
import { cn } from "@/lib/utils"

/** The widths each photo comes in on dresscodeui.com: the smallest one at least as wide as next/image asks for. */
const WIDTHS = [480, 800, 1200]
const photoLoader = ({ src, width }: { src: string; width: number }) =>
  src.replace(/\.webp$/, `-${WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1]}.webp`)

/**
 * The photo's tiny copy, blurred, as a background for its box: what shows on the first paint until the photo
 * itself arrives (an SVG blur, so the 16 px copy reads as soft color, not as blocks).
 */
function blurBackground(blur: string) {
  const [size, b64] = blur.split(":")
  const [w, h] = size.split("x")
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>` +
    `<filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='1'/>` +
    `<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter>` +
    `<image width='${w}' height='${h}' preserveAspectRatio='none' filter='url(#b)' href='data:image/webp;base64,${b64}'/></svg>`
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
}

/** When recent photos settled in: the next one waits 0, 220, 380 or 520 ms, so a row never arrives as one sweep. */
const recent: number[] = []
function settleDelay() {
  const now = performance.now()
  while (recent.length && now - recent[0] > 700) recent.shift()
  const delay = [0, 220, 380, 520][Math.min(recent.length, 3)]
  recent.push(now + delay)
  return delay
}

export function Photo({
  id,
  alt,
  ratio,
  sizes = "100vw",
  priority = false,
  reveal = false,
  zoom = false,
  frame = false,
  className,
  style,
}: {
  id: PhotoId
  alt?: string
  /** The box's ratio, e.g. "16 / 9". Defaults to the photo's own. */
  ratio?: string
  sizes?: string
  priority?: boolean
  /** Wipe open when it scrolls into view (one or two large photos per page). */
  reveal?: boolean
  /** Zoom slowly on hover: for a photo inside a link or a clickable card. */
  zoom?: boolean
  /** The theme's photo mount around it. */
  frame?: boolean
  className?: string
  style?: CSSProperties
}) {
  const p = PHOTOS[id]
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!reveal || !el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    el.setAttribute("data-photo-reveal", "hidden")
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        el.setAttribute("data-photo-reveal", "shown")
        io.disconnect()
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      el.setAttribute("data-photo-reveal", "")
    }
  }, [reveal])

  // Settling in once loaded (not for `reveal` photos: one effect per photo).
  useEffect(() => {
    const el = ref.current
    const img = el?.querySelector("img")
    if (reveal || !el || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (img.complete && img.naturalWidth) return
    const t0 = performance.now()
    let timer = 0
    let gone = false
    el.setAttribute("data-photo-load", "wait")
    // Shown at once, or settled in and then cleared, so a `zoom` photo gets its hover transition back.
    const show = (animate: boolean) => {
      if (gone) return
      if (!animate) return el.removeAttribute("data-photo-load")
      timer = window.setTimeout(() => {
        if (gone) return
        el.setAttribute("data-photo-load", "in")
        timer = window.setTimeout(() => el.removeAttribute("data-photo-load"), 1100)
      }, settleDelay())
    }
    const ready = () => {
      const quick = performance.now() - t0 < 300
      img.decode().then(
        () => show(!quick),
        () => show(false),
      )
    }
    const failed = () => show(false)
    img.addEventListener("load", ready, { once: true })
    img.addEventListener("error", failed, { once: true })
    return () => {
      gone = true
      window.clearTimeout(timer)
      img.removeEventListener("load", ready)
      img.removeEventListener("error", failed)
      el.removeAttribute("data-photo-load")
    }
  }, [reveal])

  const box = (
    <div
      ref={ref}
      className={cn("dc-photo", !frame && className)}
      style={{
        aspectRatio: ratio ?? p.aspect,
        ...(p.blur ? { backgroundImage: blurBackground(p.blur), backgroundSize: "cover", backgroundPosition: p.focus } : undefined),
        ...(frame ? undefined : style),
      }}
      data-photo-reveal={reveal ? "" : undefined}
      data-photo-zoom={zoom ? "" : undefined}
      // Which photo this is and where a card may lie over it (references/photos.md, "Quiet side").
      data-photo-id={id}
      data-photo-quiet={p.quiet}
    >
      <Image
        src={p.src}
        loader={/^https?:\/\//.test(p.src) ? photoLoader : undefined}
        alt={alt ?? p.alt}
        fill
        sizes={sizes}
        priority={priority}
        style={p.focus ? { objectPosition: p.focus } : undefined}
      />
    </div>
  )
  return frame ? (
    <div className={cn("dc-photo-frame", className)} style={style}>
      {box}
    </div>
  ) : (
    box
  )
}
