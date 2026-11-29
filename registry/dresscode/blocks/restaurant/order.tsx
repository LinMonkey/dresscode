"use client"

// Online ordering flow (matching R-O):
// - CartDrawer: slide-out drawer mounted on every page via PageFrame.
// - OrderPage (/order): location & pickup time picker, orderable menu with small square photos,
//   live cart sidebar on desktop.
// - CartPage (/cart): full-page bag review.
// - CheckoutPage (/checkout): contact details, pickup or delivery, tip selector, pay-at-counter
//   with a clearly documented payment hook (`submitOrder`) for Stripe / Toast / Square.
// - OrderStatusPage (/order/<id>): confirmation & live progress (Received -> Baking/Cooking -> Ready).
import { ArrowLeft, Check, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import {
  BRANDS,
  HALDEN_CATEGORIES,
  LOCATIONS,
  MENU_ITEMS,
  MORROW_CATEGORIES,
  SAMPLE_ORDER,
  type OrderStatusStep,
  type PlacedOrder,
  type Variant,
} from "./data"
import { PageFrame, PageIntro, WRAP } from "./shell"
import { itemCountLabel, locationOf, locationsFor, money, moneyExact, to } from "./site"
import {
  cart,
  cartDrawer,
  cartTotals,
  nextOrderId,
  saveOrder,
  updateOrderStatus,
  useCart,
  useCartDrawer,
  useOrders,
} from "./store"
import { Photo, Stepper } from "./ui"

/**
 * HOOK: Replace this function with your payment & POS provider (e.g. Stripe PaymentIntent,
 * Toast, Square, or your own backend API). Currently stores the order locally as pay-at-counter.
 */
async function submitOrder(order: PlacedOrder): Promise<{ id: string }> {
  await new Promise((r) => setTimeout(r, 350))
  saveOrder(order)
  return { id: order.id }
}

const INPUT =
  "h-11 w-full rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-[color:var(--ring)] focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)]/20"

/* Cart Drawer (mounted in PageFrame) ------------------------------------------------------------ */

export function CartDrawer({ base, variant }: { base: string; variant: Variant }) {
  const open = useCartDrawer()
  const state = useCart()
  const t = cartTotals(state)
  const loc = locationOf(state.locationSlug)

  return (
    <Sheet open={open} onOpenChange={(v) => (v ? cartDrawer.open() : cartDrawer.close())}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 data-[side=right]:sm:max-w-[420px]" showCloseButton={false}>
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-baseline gap-2.5">
            <SheetTitle className="dc-h text-[24px] leading-none">Your order</SheetTitle>
            {t.count > 0 ? <span className="dc-num text-[13px] text-muted-foreground">{itemCountLabel(t.count)}</span> : null}
          </div>
          <button
            type="button"
            onClick={() => cartDrawer.close()}
            aria-label="Close order drawer"
            className="grid size-8 cursor-pointer place-items-center rounded-[var(--radius)] text-[20px] hover:bg-muted"
          >
            ×
          </button>
        </div>

        {state.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="dc-h mt-4 text-[22px]">Your bag is empty</p>
            <p className="mt-2 max-w-[24em] text-[13px] text-muted-foreground">
              {variant === "cafe"
                ? "Add croissants, loaves or coffee for pickup at Old Mill, The Flats or Westshore."
                : "Add wood-fired dishes or desserts for evening takeaway from Harbor Point."}
            </p>
            <Button
              size="sm"
              className="mt-6 h-10 px-5"
              nativeButton={false}
              render={<Link href={to(base, "order")} onClick={() => cartDrawer.close()} />}
            >
              Start an order
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <p className="border-b border-border pb-3 text-[13px] text-muted-foreground">
                Pick up at <strong className="font-medium text-foreground">{loc.name}</strong> · {state.pickupTime}
              </p>
              <ul className="divide-y divide-border">
                {state.lines.map((line) => (
                  <li key={line.slug} className="flex items-center gap-3.5 py-4">
                    <div className="size-14 shrink-0 overflow-hidden rounded-[var(--radius)] bg-muted">
                      {line.photo ? (
                        <Photo src={line.photo} alt="" />
                      ) : (
                        <span className="dc-h grid size-full place-items-center text-[16px] text-muted-foreground" aria-hidden="true">
                          {line.name.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[14px] font-medium text-foreground">{line.name}</span>
                        <span className="dc-num shrink-0 text-[14px] text-foreground">
                          {moneyExact(line.price * line.qty)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <Stepper value={line.qty} onChange={(n) => cart.setQty(line.slug, n)} label={line.name} />
                        <button
                          type="button"
                          onClick={() => cart.remove(line.slug)}
                          className="cursor-pointer text-[12px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border px-6 py-5">
              <div className="flex items-baseline justify-between text-[15px]">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="dc-num font-medium text-foreground">{moneyExact(t.subtotal)}</span>
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">Pick up at {state.pickupTime} · Taxes & tip at checkout</p>
              <Button
                size="lg"
                className="mt-4 h-11 w-full text-[14px]"
                nativeButton={false}
                render={<Link href={to(base, "checkout")} onClick={() => cartDrawer.close()} />}
              >
                Checkout · <span className="dc-num">{moneyExact(t.subtotal)}</span>
              </Button>
              <Link
                href={to(base, "cart")}
                onClick={() => cartDrawer.close()}
                className="mt-3 block text-center text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Review full bag
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/* Order Ahead Page (/order — matching R-O) ------------------------------------------------------ */

export function OrderPage({ base, variant }: { base: string; variant: Variant }) {
  const state = useCart()
  const t = cartTotals(state)
  const brandLocs = locationsFor(variant)
  const activeLoc = brandLocs.find((l) => l.slug === state.locationSlug) ?? brandLocs[0]
  const pickupTime = activeLoc.pickupTimes.includes(state.pickupTime)
    ? state.pickupTime
    : activeLoc.pickupTimes[Math.min(2, activeLoc.pickupTimes.length - 1)]

  const categories = variant === "cafe" ? MORROW_CATEGORIES : HALDEN_CATEGORIES
  const orderableItems = MENU_ITEMS.filter((m) => m.brand === variant && m.orderable)
  const [cat, setCat] = useState<string>("All")
  const visibleItems = cat === "All" ? orderableItems : orderableItems.filter((m) => m.category === cat)

  return (
    <PageFrame base={base} variant={variant} current="order">
      <section className={cn(WRAP, "pt-10 pb-24 sm:pt-14")}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* Left: Location & time selector + Menu */}
          <div>
            <h1 className="dc-h text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.98]">
              {variant === "cafe" ? "Order ahead" : "Order takeaway"}
            </h1>

            {/* Pickup bar: Pick up at Old Mill · 8:30 */}
            <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-border py-4 text-[13px]">
              <label className="inline-flex items-center gap-2">
                <span className="text-muted-foreground">Pick up at</span>
                <select
                  value={activeLoc.slug}
                  onChange={(e) => {
                    const nextLoc = LOCATIONS.find((l) => l.slug === e.target.value)
                    cart.setLocation(e.target.value, nextLoc?.pickupTimes[2] ?? nextLoc?.pickupTimes[0])
                  }}
                  aria-label="Pickup location"
                  className="h-9 cursor-pointer rounded-[var(--radius)] border border-border bg-card px-2.5 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--ring)]"
                >
                  {brandLocs.map((l) => (
                    <option key={l.slug} value={l.slug}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="inline-flex items-center gap-2">
                <span className="text-muted-foreground">Time</span>
                <select
                  value={pickupTime}
                  onChange={(e) => cart.setPickupTime(e.target.value)}
                  aria-label="Pickup time"
                  className="dc-num h-9 cursor-pointer rounded-[var(--radius)] border border-border bg-card px-2.5 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--ring)]"
                >
                  {activeLoc.pickupTimes.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Category filter */}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px]" role="tablist" aria-label="Order categories">
              {["All", ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={cat === c}
                  onClick={() => setCat(c)}
                  className={cn(
                    "cursor-pointer pb-1.5 transition-colors",
                    cat === c
                      ? "border-b-2 border-foreground font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Item grid with small square photos, aligned top & height */}
            <ul className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              {visibleItems.map((item) => {
                const inBag = state.lines.find((l) => l.slug === item.slug)
                return (
                  <li
                    key={item.slug}
                    className="flex items-start gap-4 border-b border-border pb-6"
                  >
                    <Link
                      href={to(base, "menu", item.slug)}
                      className="size-20 shrink-0 overflow-hidden rounded-[var(--radius)] border border-border/60 bg-muted"
                    >
                      {item.photo ? (
                        <Photo src={item.photo} alt={item.name} />
                      ) : (
                        <span className="dc-h grid size-full place-items-center text-[18px] text-muted-foreground" aria-hidden="true">
                          {item.name.slice(0, 2)}
                        </span>
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          href={to(base, "menu", item.slug)}
                          className="text-[15px] font-medium text-foreground underline-offset-4 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <span className="dc-num shrink-0 text-[14px] text-foreground">{money(item.price)}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">{item.ingredients}</p>
                      <div className="mt-3">
                        {inBag ? (
                          <Stepper
                            value={inBag.qty}
                            onChange={(n) => cart.setQty(item.slug, n)}
                            label={item.name}
                          />
                        ) : (
                          <button
                            type="button"
                            aria-label={`Add ${item.name} to order`}
                            onClick={() =>
                              cart.add({ slug: item.slug, name: item.name, price: item.price, photo: item.photo }, 1)
                            }
                            className="cursor-pointer text-[13px] font-medium text-foreground underline underline-offset-4 hover:opacity-75"
                          >
                            + Add to order
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Right: Hairline-bordered sticky cart sidebar (matching R-O) */}
          <aside aria-label="Order summary" className="border-t border-border pt-6 lg:sticky lg:top-24 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="flex items-baseline justify-between">
              <h2 className="dc-h text-[22px] leading-none">Your order</h2>
              <span className="dc-num text-[13px] text-muted-foreground">{itemCountLabel(t.count)}</span>
            </div>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Pick up at {activeLoc.name} · {pickupTime}
            </p>

            {state.lines.length === 0 ? (
              <p className="mt-8 border-y border-border py-10 text-[13px] text-muted-foreground">
                Select items from the menu to start your pickup order.
              </p>
            ) : (
              <>
                <ul className="mt-5 divide-y divide-border border-y border-border">
                  {state.lines.map((l) => (
                    <li key={l.slug} className="flex items-center justify-between gap-3 py-3.5 text-[14px]">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          <span className="dc-num text-muted-foreground">{l.qty} × </span>
                          {l.name}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="dc-num text-foreground">{moneyExact(l.price * l.qty)}</span>
                        <button
                          type="button"
                          onClick={() => cart.remove(l.slug)}
                          aria-label={`Remove ${l.name}`}
                          className="cursor-pointer text-[12px] text-muted-foreground hover:text-foreground"
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-baseline justify-between text-[15px]">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="dc-num font-medium text-foreground">{moneyExact(t.subtotal)}</span>
                </div>
                <p className="mt-1 text-[12px] text-muted-foreground">Pick up at {pickupTime}</p>

                <Button
                  size="lg"
                  className="mt-5 h-11 w-full text-[14px]"
                  nativeButton={false}
                  render={<Link href={to(base, "checkout")} />}
                >
                  Checkout
                </Button>
                <Link
                  href={to(base, "cart")}
                  className="mt-3 block text-center text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  Edit full bag
                </Link>
              </>
            )}
          </aside>
        </div>
      </section>
    </PageFrame>
  )
}

/* Full Cart Page (/cart) ------------------------------------------------------------------------ */

export function CartPage({ base, variant }: { base: string; variant: Variant }) {
  const state = useCart()
  const t = cartTotals(state)
  const loc = locationOf(state.locationSlug)

  return (
    <PageFrame base={base} variant={variant} current="cart">
      <PageIntro
        title="Your order"
        lead={`Pick up at ${loc.name} · ${state.pickupTime}`}
        aside={
          <Link href={to(base, "order")} className="text-[13px] underline underline-offset-4">
            Continue adding items →
          </Link>
        }
      />

      <section className={cn(WRAP, "pb-24")}>
        {state.lines.length === 0 ? (
          <div className="border-b border-border py-14">
            <p className="text-[15px] text-muted-foreground">There are no items in your bag yet.</p>
            <Button size="lg" className="mt-6 h-11 px-6" nativeButton={false} render={<Link href={to(base, "order")} />}>
              Browse order menu
            </Button>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <ul className="divide-y divide-border border-b border-border">
              {state.lines.map((line) => (
                <li key={line.slug} className="flex items-center gap-5 py-6">
                  <div className="size-20 shrink-0 overflow-hidden rounded-[var(--radius)] border border-border/60 bg-muted">
                    {line.photo ? (
                      <Photo src={line.photo} alt={line.name} />
                    ) : (
                      <span className="dc-h grid size-full place-items-center text-[18px] text-muted-foreground" aria-hidden="true">
                        {line.name.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <Link href={to(base, "menu", line.slug)} className="dc-h text-[22px] hover:underline underline-offset-4">
                        {line.name}
                      </Link>
                      <span className="dc-num text-[16px] font-medium">{moneyExact(line.price * line.qty)}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-4">
                      <Stepper value={line.qty} onChange={(n) => cart.setQty(line.slug, n)} label={line.name} />
                      <button
                        type="button"
                        onClick={() => cart.remove(line.slug)}
                        className="cursor-pointer text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="border-t border-border pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <dl className="grid gap-2.5 text-[14px]">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="dc-num">{moneyExact(t.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Estimated tax (8%)</dt>
                  <dd className="dc-num">{moneyExact(t.tax)}</dd>
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-3 text-[16px] font-medium">
                  <dt>Estimated total</dt>
                  <dd className="dc-num">{moneyExact(t.subtotal + t.tax)}</dd>
                </div>
              </dl>
              <Button size="lg" className="mt-6 h-11 w-full text-[14px]" nativeButton={false} render={<Link href={to(base, "checkout")} />}>
                Proceed to checkout
              </Button>
            </aside>
          </div>
        )}
      </section>
    </PageFrame>
  )
}

/* Checkout Page (/checkout) --------------------------------------------------------------------- */

export function CheckoutPage({ base, variant }: { base: string; variant: Variant }) {
  const router = useRouter()
  const state = useCart()
  const t = cartTotals(state)
  const loc = locationOf(state.locationSlug)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!state.lines.length) {
      setError("Add at least one item before checking out.")
      return
    }
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter your name and a valid email address.")
      return
    }
    if (state.fulfillment === "delivery" && !address.trim()) {
      setError("Please enter a Port Avery delivery address.")
      return
    }
    setError("")
    setBusy(true)
    const id = nextOrderId()
    const order: PlacedOrder = {
      id,
      createdAt: new Date().toISOString(),
      brand: variant,
      locationSlug: state.locationSlug,
      pickupTime: state.pickupTime,
      fulfillment: state.fulfillment,
      customerName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      deliveryAddress: state.fulfillment === "delivery" ? address.trim() : undefined,
      items: state.lines.map((l) => ({ slug: l.slug, name: l.name, price: l.price, qty: l.qty })),
      subtotal: t.subtotal,
      tip: t.tip,
      tax: t.tax,
      total: t.total,
      status: "Received",
      note: state.note.trim() || undefined,
    }
    const res = await submitOrder(order)
    cart.clear()
    router.push(`${to(base, "order", "confirmation")}?id=${encodeURIComponent(res.id)}`)
  }

  return (
    <PageFrame base={base} variant={variant} current="checkout">
      <PageIntro
        title="Checkout"
        lead={`Pay at the counter when you arrive. ${BRANDS[variant].name} · ${loc.name}.`}
        aside={
          <Link href={to(base, "order")} className="inline-flex items-center gap-1.5 text-[13px] underline underline-offset-4">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to order menu
          </Link>
        }
      />

      <section className={cn(WRAP, "pb-24")}>
        {state.lines.length === 0 ? (
          <div className="border-b border-border py-14">
            <p className="text-[15px] text-muted-foreground">Your bag is empty. Add items before checking out.</p>
            <Button size="lg" className="mt-6 h-11 px-6" nativeButton={false} render={<Link href={to(base, "order")} />}>
              Back to order menu
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <div className="grid gap-10">
              {/* Fulfillment */}
              <fieldset className="grid gap-4">
                <legend className="text-[13px] font-medium text-foreground">Fulfillment</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ["pickup", `Pick up at ${loc.name}`, `Ready at ${state.pickupTime}`],
                      ["delivery", "Local Port Avery delivery", "$4.50 courier fee"],
                    ] as const
                  ).map(([val, title, sub]) => {
                    const selected = state.fulfillment === val
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => cart.setFulfillment(val)}
                        aria-pressed={selected}
                        className={cn(
                          "cursor-pointer rounded-[var(--dc-radius-card)] p-4 text-left transition-colors",
                          selected
                            ? "bg-muted shadow-[inset_0_0_0_2px_var(--foreground)]"
                            : "shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted/50",
                        )}
                      >
                        <p className="text-[14px] font-medium text-foreground">{title}</p>
                        <p className="mt-1 text-[12px] text-muted-foreground">{sub}</p>
                      </button>
                    )
                  })}
                </div>
                {state.fulfillment === "delivery" ? (
                  <div>
                    <label htmlFor="co-address" className="block text-[12px] text-muted-foreground">
                      Delivery street address
                    </label>
                    <input
                      id="co-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street address in Port Avery"
                      className={cn(INPUT, "mt-1.5")}
                    />
                  </div>
                ) : null}
              </fieldset>

              {/* Contact */}
              <fieldset className="grid gap-4 border-t border-border pt-8">
                <legend className="text-[13px] font-medium text-foreground">Contact details</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="co-name" className="block text-[12px] text-muted-foreground">
                      Full name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className={cn(INPUT, "mt-1.5")}
                    />
                  </div>
                  <div>
                    <label htmlFor="co-phone" className="block text-[12px] text-muted-foreground">
                      Phone number
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number (optional)"
                      className={cn(INPUT, "mt-1.5")}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-[12px] text-muted-foreground">
                    Email for receipt & status updates
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={cn(INPUT, "mt-1.5")}
                  />
                </div>
                <div>
                  <label htmlFor="co-note" className="block text-[12px] text-muted-foreground">
                    Kitchen / barista note (optional)
                  </label>
                  <input
                    id="co-note"
                    type="text"
                    value={state.note}
                    onChange={(e) => cart.setNote(e.target.value)}
                    placeholder="Oat milk, slice sourdough loaf, extra napkins…"
                    className={cn(INPUT, "mt-1.5")}
                  />
                </div>
              </fieldset>

              {/* Tip */}
              <fieldset className="grid gap-3 border-t border-border pt-8">
                <legend className="text-[13px] font-medium text-foreground">Team tip</legend>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 10, 15, 20].map((pct) => {
                    const selected = state.tipPct === pct
                    return (
                      <button
                        key={pct}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => cart.setTip(pct)}
                        className={cn(
                          "dc-num h-10 cursor-pointer rounded-[var(--radius)] text-[14px] transition-colors",
                          selected
                            ? "bg-foreground text-background font-medium shadow-[inset_0_0_0_2px_var(--foreground)]"
                            : "shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted",
                        )}
                      >
                        {pct}%
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {/* Payment — Pay at counter + integration hook note */}
              <fieldset className="grid gap-2 border-t border-border pt-8">
                <legend className="text-[13px] font-medium text-foreground">Payment</legend>
                <div className="rounded-[var(--dc-radius-card)] border border-border bg-card p-4">
                  <p className="text-[14px] font-medium text-foreground">Pay at counter on pickup</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    No card is charged online in this template. Wire Stripe, Toast or Square inside{" "}
                    <code className="font-mono text-[12px]">submitOrder</code> in <code className="font-mono text-[12px]">order.tsx</code>.
                  </p>
                </div>
              </fieldset>

              {error ? (
                <p role="alert" className="text-[13px] text-[color:var(--dc-danger)]">
                  {error}
                </p>
              ) : null}
            </div>

            {/* Summary */}
            <aside className="border-t border-border pt-6 lg:sticky lg:top-24 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <h2 className="dc-h text-[22px]">Order summary</h2>
              <ul className="mt-4 divide-y divide-border border-y border-border text-[14px]">
                {state.lines.map((l) => (
                  <li key={l.slug} className="flex justify-between gap-3 py-3">
                    <span>
                      <span className="dc-num text-muted-foreground">{l.qty} × </span>
                      {l.name}
                    </span>
                    <span className="dc-num">{moneyExact(l.price * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 grid gap-2 text-[14px]">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="dc-num">{moneyExact(t.subtotal)}</dd>
                </div>
                {t.deliveryFee > 0 ? (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="dc-num">{moneyExact(t.deliveryFee)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tip ({state.tipPct}%)</dt>
                  <dd className="dc-num">{moneyExact(t.tip)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="dc-num">{moneyExact(t.tax)}</dd>
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-3 text-[17px] font-medium">
                  <dt>Total due at pickup</dt>
                  <dd className="dc-num">{moneyExact(t.total)}</dd>
                </div>
              </dl>
              <Button type="submit" size="lg" disabled={busy} className="mt-6 h-11 w-full text-[14px]">
                {busy ? "Placing order…" : "Place order"}
              </Button>
            </aside>
          </form>
        )}
      </section>
    </PageFrame>
  )
}

/* Order Confirmation & Live Status (/order/<id>) ------------------------------------------------ */

const STEPS: OrderStatusStep[] = ["Received", "Preparing", "Ready"]

function OrderStatusInner({ base, variant, id }: { base: string; variant: Variant; id: string }) {
  const searchParams = useSearchParams()
  const lookupId = searchParams.get("id") ?? id
  const orders = useOrders()
  const order =
    orders.find((o) => o.id === lookupId) ??
    (lookupId === "confirmation" ? orders[0] : null) ??
    (lookupId === SAMPLE_ORDER.id ? SAMPLE_ORDER : null)

  useEffect(() => {
    if (!order) return
    const nextTitle = `Order #${order.id} · ${BRANDS[variant].name}`
    document.title = nextTitle
    const raf = window.requestAnimationFrame(() => {
      document.title = nextTitle
    })
    return () => window.cancelAnimationFrame(raf)
  }, [order, variant])

  if (!order) {
    return (
      <>
        <PageIntro title={`Order #${lookupId}`} lead="We couldn't find an order with that number on this device." />
        <div className={cn(WRAP, "pb-24")}>
          <Link href={to(base, "order")} className="text-[14px] underline underline-offset-4">
            Start a new order →
          </Link>
        </div>
      </>
    )
  }

  const loc = locationOf(order.locationSlug)
  const stepIdx = STEPS.indexOf(order.status)
  const stepLabel = (s: OrderStatusStep) =>
    s === "Preparing" ? (order.brand === "cafe" ? "Baking" : "Cooking") : s

  return (
    <section className={cn(WRAP, "pt-12 pb-24 sm:pt-16")}>
        <div className="mx-auto max-w-[680px]">
          <p className="dc-num text-[13px] text-muted-foreground">Order #{order.id}</p>
          <h1 className="dc-h mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[0.98]">
            {order.status === "Ready"
              ? `Ready at ${loc.name}.`
              : `Thank you, ${order.customerName.split(" ")[0]}.`}
          </h1>
          <p className="mt-3 text-[15px] text-muted-foreground">
            {order.fulfillment === "delivery"
              ? `Delivering to ${order.deliveryAddress}`
              : `Pick up at ${loc.name} (${loc.address}) · ${order.pickupTime}`}
          </p>

          {/* 3-step live status tracker */}
          <ol className="mt-10 grid grid-cols-3 gap-4 border-y border-border py-8" aria-label="Order progress">
            {STEPS.map((s, i) => {
              const done = i <= stepIdx
              return (
                <li key={s} className="flex flex-col gap-2">
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-full text-[12px] font-medium",
                      done
                        ? "bg-primary text-primary-foreground"
                        : "border border-border text-muted-foreground",
                    )}
                  >
                    {i < stepIdx ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                  <span className={cn("text-[14px]", done ? "font-medium text-foreground" : "text-muted-foreground")}>
                    {stepLabel(s)}
                  </span>
                </li>
              )
            })}
          </ol>

          {/* Demo control to advance status interactively */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted-foreground">
            <span>Demo status preview:</span>
            <div className="flex gap-3">
              {STEPS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateOrderStatus(order.id, s)}
                  className={cn(
                    "cursor-pointer underline-offset-4 hover:text-foreground",
                    order.status === s ? "font-medium text-foreground underline" : "hover:underline",
                  )}
                >
                  {stepLabel(s)}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-10 divide-y divide-border border-y border-border text-[14px]">
            {order.items.map((item) => (
              <li key={item.slug} className="flex justify-between py-3.5">
                <span>
                  <span className="dc-num text-muted-foreground">{item.qty} × </span>
                  {item.name}
                </span>
                <span className="dc-num">{moneyExact(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 grid gap-2 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="dc-num">{moneyExact(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tip</dt>
              <dd className="dc-num">{moneyExact(order.tip)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="dc-num">{moneyExact(order.tax)}</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-3 text-[16px] font-medium">
              <dt>Total (pay at counter)</dt>
              <dd className="dc-num">{moneyExact(order.total)}</dd>
            </div>
          </dl>

          {order.note ? <p className="mt-4 text-[13px] text-muted-foreground">Note: {order.note}</p> : null}

          <div className="mt-10 flex flex-wrap gap-6 text-[13px]">
            <Link href={to(base, "order")} className="underline underline-offset-4 hover:opacity-75">
              Place another order →
            </Link>
            <Link href={to(base)} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Back to home
            </Link>
          </div>
        </div>
      </section>
  )
}

export function OrderStatusPage({ base, variant, id }: { base: string; variant: Variant; id: string }) {
  return (
    <PageFrame base={base} variant={variant} current="order-status">
      <Suspense fallback={<div className={cn(WRAP, "py-16 text-[14px] text-muted-foreground")}>Loading order status…</div>}>
        <OrderStatusInner base={base} variant={variant} id={id} />
      </Suspense>
    </PageFrame>
  )
}
