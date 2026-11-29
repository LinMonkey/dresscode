"use client"

// Local browser stores for the restaurant & cafe template: online ordering cart, slide-out drawer,
// placed orders (for /order/<id> status tracking) and saved reservations. On the server every store
// returns its empty fallback so initial paint and hydration always match.
import { useSyncExternalStore } from "react"

import { SAMPLE_ORDER, type PlacedOrder } from "./data"

function localStore<T>(key: string, fallback: T) {
  const empty = JSON.stringify(fallback)
  const listeners = new Set<() => void>()
  const read = () => {
    try {
      return localStorage.getItem(key) ?? empty
    } catch {
      return empty
    }
  }
  const subscribe = (on: () => void) => {
    listeners.add(on)
    const onStorage = (e: StorageEvent) => e.key === key && on()
    window.addEventListener("storage", onStorage)
    return () => {
      listeners.delete(on)
      window.removeEventListener("storage", onStorage)
    }
  }
  const decode = (raw: string): T => {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(fallback)) return (Array.isArray(parsed) ? parsed : fallback) as T
      return { ...(fallback as object), ...parsed } as T
    } catch {
      return fallback
    }
  }
  const get = () => decode(read())
  const set = (next: T | ((prev: T) => T)) => {
    const val = typeof next === "function" ? (next as (prev: T) => T)(get()) : next
    try {
      localStorage.setItem(key, JSON.stringify(val))
    } catch {}
    listeners.forEach((l) => l())
  }
  const use = (): T => decode(useSyncExternalStore(subscribe, read, () => empty))
  return { use, get, set }
}

/* Ordering Cart --------------------------------------------------------------------------------- */

export type CartLine = {
  slug: string
  name: string
  price: number
  photo?: string
  qty: number
}

export type CartState = {
  lines: CartLine[]
  locationSlug: string
  pickupTime: string
  fulfillment: "pickup" | "delivery"
  tipPct: number
  note: string
}

const DEFAULT_CART: CartState = {
  lines: [],
  locationSlug: "old-mill",
  pickupTime: "8:30 AM",
  fulfillment: "pickup",
  tipPct: 15,
  note: "",
}

const cartStore = localStore<CartState>("rc-cart", DEFAULT_CART)
export const useCart = cartStore.use

export const cart = {
  add(item: Omit<CartLine, "qty">, qty = 1, { open = false } = {}) {
    cartStore.set((s) => {
      const idx = s.lines.findIndex((l) => l.slug === item.slug)
      const lines = [...s.lines]
      if (idx >= 0) lines[idx] = { ...lines[idx], qty: Math.min(30, lines[idx].qty + qty) }
      else lines.push({ ...item, qty })
      return { ...s, lines }
    })
    if (open) cartDrawer.open()
  },
  setQty(slug: string, qty: number) {
    cartStore.set((s) => ({
      ...s,
      lines: qty <= 0 ? s.lines.filter((l) => l.slug !== slug) : s.lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(30, qty) } : l)),
    }))
  },
  remove(slug: string) {
    cartStore.set((s) => ({ ...s, lines: s.lines.filter((l) => l.slug !== slug) }))
  },
  setLocation(locationSlug: string, pickupTime?: string) {
    cartStore.set((s) => ({ ...s, locationSlug, pickupTime: pickupTime ?? s.pickupTime }))
  },
  setPickupTime(pickupTime: string) {
    cartStore.set((s) => ({ ...s, pickupTime }))
  },
  setFulfillment(fulfillment: "pickup" | "delivery") {
    cartStore.set((s) => ({ ...s, fulfillment }))
  },
  setTip(tipPct: number) {
    cartStore.set((s) => ({ ...s, tipPct }))
  },
  setNote(note: string) {
    cartStore.set((s) => ({ ...s, note }))
  },
  clear() {
    cartStore.set((s) => ({ ...s, lines: [], note: "" }))
  },
}

export function cartTotals(state: CartState) {
  const count = state.lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = Math.round(state.lines.reduce((n, l) => n + l.price * l.qty, 0) * 100) / 100
  const deliveryFee = state.fulfillment === "delivery" && subtotal > 0 ? 4.5 : 0
  const tip = Math.round(subtotal * (state.tipPct / 100) * 100) / 100
  const tax = Math.round(subtotal * 0.08 * 100) / 100
  const total = Math.round((subtotal + deliveryFee + tip + tax) * 100) / 100
  return { count, subtotal, deliveryFee, tip, tax, total }
}

/* Cart Drawer (ephemeral UI state) -------------------------------------------------------------- */

let drawerOpen = false
const drawerListeners = new Set<() => void>()
const emitDrawer = () => drawerListeners.forEach((l) => l())

export const cartDrawer = {
  open() {
    drawerOpen = true
    emitDrawer()
  },
  close() {
    drawerOpen = false
    emitDrawer()
  },
}

export function useCartDrawer() {
  return useSyncExternalStore(
    (on) => {
      drawerListeners.add(on)
      return () => drawerListeners.delete(on)
    },
    () => drawerOpen,
    () => false,
  )
}

/* Placed Orders (/order/<id>) ------------------------------------------------------------------- */

const ordersStore = localStore<PlacedOrder[]>("rc-orders", [SAMPLE_ORDER])
export const useOrders = ordersStore.use

export function saveOrder(order: PlacedOrder) {
  ordersStore.set((list) => [order, ...list.filter((o) => o.id !== order.id)])
}

export function updateOrderStatus(id: string, status: PlacedOrder["status"]) {
  ordersStore.set((list) => list.map((o) => (o.id === id ? { ...o, status } : o)))
}

export function nextOrderId(): string {
  const nums = ordersStore.get().map((o) => parseInt(o.id, 10)).filter((n) => !Number.isNaN(n))
  return String(Math.max(1042, ...nums) + 1)
}
