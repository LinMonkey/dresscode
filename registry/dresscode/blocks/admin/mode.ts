"use client"

// Light or dark: the mode lives on <html class="dark">, as in shadcn/ui. useMode() follows it; setMode()
// flips it, writes ?mode= into the URL (so a reload or a shared link keeps it) and remembers it under
// the key next-themes uses, so a ThemeProvider in your app follows the switch. The user menu uses these.
import { useSyncExternalStore } from "react"

import type { Mode } from "@/registry/dresscode/themes"

export type { Mode }

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => {
    listeners.delete(listener)
    observer.disconnect()
  }
}

const read = (): Mode => (document.documentElement.classList.contains("dark") ? "dark" : "light")

export function useMode(fallback: Mode = "light"): Mode {
  return useSyncExternalStore(subscribe, read, () => fallback)
}

export function setMode(mode: Mode) {
  const html = document.documentElement
  html.classList.toggle("dark", mode === "dark")
  html.dataset.dcMode = mode
  const url = new URL(window.location.href)
  url.searchParams.set("mode", mode)
  window.history.replaceState(window.history.state, "", url)
  try {
    localStorage.setItem("theme", mode)
    // next-themes listens for this, and takes the new mode as its own.
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: mode }))
  } catch {}
  listeners.forEach((l) => l())
}

/** The mode a page should open in: ?mode=light|dark, else the theme's own. */
export function initialMode(fallback: Mode): Mode {
  const m = new URLSearchParams(window.location.search).get("mode")
  return m === "light" || m === "dark" ? m : fallback
}
