"use client"

// What you change while you click around the sample: an order you mark as shipped or refund, a message you
// read or answer. It is kept in memory and shared by every screen, so the orders list, an order's page and
// the sidebar's counts agree; a reload brings the sample back. In your app these are calls to your API.
import { useMemo, useSyncExternalStore } from "react"

import { CONVERSATIONS, ORDERS, PRODUCTS, type Conversation, type Message, type Order, type OrderStatus, type Product, type ProductStatus } from "./data"

type State = {
  /** Orders whose status was changed here, by number. */
  status: Record<number, OrderStatus>
  /** Money sent back here, by order number. */
  refund: Record<number, number>
  /** Conversations opened here. */
  read: string[]
  /** Conversations marked as unread again here. */
  unread: string[]
  /** Answers written here, by conversation. */
  replies: Record<string, Message[]>
  /** Orders linked to a conversation here. */
  linked: Record<string, number>
  /** Products put on sale, taken off or archived here, by id. */
  shelf: Record<string, ProductStatus>
}

const START: State = { status: {}, refund: {}, read: [], unread: [], replies: {}, linked: {}, shelf: {} }
let state = START
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
function change(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

const useAdminState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => START,
  )

/** Every order, with what was changed here on top. */
export function useOrders(): Order[] {
  const s = useAdminState()
  return useMemo(
    () => ORDERS.map((o) => (s.status[o.id] || s.refund[o.id] != null ? { ...o, status: s.status[o.id] ?? o.status, refund: s.refund[o.id] ?? o.refund } : o)),
    [s.status, s.refund],
  )
}

export function useOrder(id: number): Order | undefined {
  const orders = useOrders()
  return useMemo(() => orders.find((o) => o.id === id), [orders, id])
}

/** Sets the status of some orders. Returns a function that puts them back, for an Undo button. */
export function setOrderStatus(ids: number[], status: OrderStatus): () => void {
  const before = state.status
  change({ status: { ...before, ...Object.fromEntries(ids.map((id) => [id, status])) } })
  return () => change({ status: before })
}

export function refundOrder(id: number, amount: number) {
  change({ status: { ...state.status, [id]: "Refunded" }, refund: { ...state.refund, [id]: amount } })
}

/** Every product, with the status it was given here. */
export function useProducts(): Product[] {
  const s = useAdminState()
  return useMemo(() => PRODUCTS.map((p) => (s.shelf[p.id] ? { ...p, status: s.shelf[p.id] } : p)), [s.shelf])
}

/** Puts some products on sale, back to draft or into the archive. Returns a function that undoes it. */
export function setProductStatus(ids: string[], status: ProductStatus): () => void {
  const before = state.shelf
  change({ shelf: { ...before, ...Object.fromEntries(ids.map((id) => [id, status])) } })
  return () => change({ shelf: before })
}

/** Every conversation, with the answers written here, newest activity first as in the sample. */
export function useConversations(): Conversation[] {
  const s = useAdminState()
  return useMemo(
    () =>
      CONVERSATIONS.map((c) => ({
        ...c,
        order: s.linked[c.id] ?? c.order,
        unread: s.unread.includes(c.id) || (c.unread && !s.read.includes(c.id)),
        messages: s.replies[c.id] ? [...c.messages, ...s.replies[c.id]] : c.messages,
      })),
    [s.read, s.unread, s.replies, s.linked],
  )
}

export function markRead(id: string) {
  if (state.read.includes(id) && !state.unread.includes(id)) return
  change({ read: state.read.includes(id) ? state.read : [...state.read, id], unread: state.unread.filter((x) => x !== id) })
}

export function markUnread(id: string) {
  change({ read: state.read.filter((x) => x !== id), unread: state.unread.includes(id) ? state.unread : [...state.unread, id] })
}

/** Adds your answer to a conversation, which counts as reading it. */
export function sendReply(id: string, text: string) {
  change({
    replies: { ...state.replies, [id]: [...(state.replies[id] ?? []), { from: "store", text, at: "Just now" }] },
    read: state.read.includes(id) ? state.read : [...state.read, id],
    unread: state.unread.filter((x) => x !== id),
  })
}

export function linkOrder(id: string, order: number) {
  change({ linked: { ...state.linked, [id]: order } })
}
