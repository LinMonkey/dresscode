"use client"

// The landing page's motion, kept to a few precise moves:
// 1. Opening: the headline's two lines rise into place, the sentence fades in, the product slides up.
// 2. The statement under the hero lights up line by line as it scrolls through the screen.
// 3. Blocks marked data-reveal (the feature-row pictures, the four facts, the footer wordmark) rise
//    in as they come into view, a beat apart where they carry a --d delay.
// Visitors who ask for less motion get the finished page: nothing is hidden, nothing moves. Without
// JavaScript nothing is hidden either; only the CSS opening plays. The CSS is ORBIT_MOTION_CSS in
// landing.tsx; this file only watches the scroll.
import { useEffect, useRef } from "react"

/** Watches the data-reveal blocks below the fold and shows each one as it scrolls into view. */
export function OrbitMotion() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".dc-theme")
    if (!root || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Only what is still below the fold waits for the scroll; what is already on screen stays put.
    const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92)
    root.setAttribute("data-orbit-motion", "")
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          el.dataset.reveal = "shown"
          io.unobserve(el)
        }
      },
      // A sixth of the block in view is enough: the footer's wordmark sits on the page's bottom edge and is
      // partly cut off, so a margin at the bottom would never let it in.
      { threshold: 0.15 },
    )
    for (const el of items) {
      el.dataset.reveal = "hidden"
      io.observe(el)
    }
    return () => {
      io.disconnect()
      for (const el of items) el.dataset.reveal = ""
      root.removeAttribute("data-orbit-motion")
    }
  }, [])
  return <span ref={ref} hidden />
}
