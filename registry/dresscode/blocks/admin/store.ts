"use client"

// Which store the switcher shows. It lives in the URL (?store=), so a reload or a shared link keeps it, and
// every screen can read it. The first store is the sample shop; any other is new and empty, which is how
// the template shows its empty states.
import { useSyncExternalStore } from "react"

import { STORES } from "./data"

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("popstate", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("popstate", listener)
  }
}

function read(): string {
  const id = new URLSearchParams(window.location.search).get("store")
  return STORES.some((s) => s.id === id) ? id! : STORES[0].id
}

export function useStore(): string {
  return useSyncExternalStore(subscribe, read, () => STORES[0].id)
}

export function setStore(id: string) {
  const url = new URL(window.location.href)
  if (id === STORES[0].id) url.searchParams.delete("store")
  else url.searchParams.set("store", id)
  window.history.replaceState(window.history.state, "", url)
  listeners.forEach((l) => l())
}
