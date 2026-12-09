"use client"

// One order (?id=1418; without an id, the newest). What was bought, with photographs; how far the parcel
// has got; who bought it, where it goes and how it was paid; and notes for the team. The button at the top
// is the order's next step, and Refund opens a dialog that checks the amount. OrderSheet is the same order
// in short, for the orders list to open beside itself.
import { Check, Copy, CreditCard, MapPin, MessageSquare, MoreHorizontal, Package, Printer, Route, StickyNote, Truck, Undo2, UserRound } from "lucide-react"
import Link from "next/link"
import { Suspense, useId, useState, type CSSProperties, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { useAdmin, useParam } from "./context"
import { CONVERSATIONS, ME, ORDERS, STORES, addressOf, customerById, customerStat, money, placedOn, productById, timelineOf, trackingOf, type Order } from "./data"
import { FormRow, Pick, choices } from "./parts"
import { refundOrder, setOrderStatus, useOrder } from "./state"
import { Card, DetailSkeleton, EmptyScene, Page, PersonMark, SegmentBadge, Shot, StatusBadge, Steps, flat, overlay } from "./ui"

const canShip = (o: Order) => o.status === "Paid" || o.status === "To ship"
const canRefund = (o: Order) => o.status !== "Refunded"
const units = (o: Order) => o.lines.reduce((n, l) => n + l.qty, 0)

export function OrderScreen() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <OrderFromUrl />
    </Suspense>
  )
}

function OrderFromUrl() {
  const { store, href } = useAdmin()
  const param = useParam("id")
  const order = useOrder(param ? Number(param.replace("#", "")) : ORDERS[ORDERS.length - 1].id)
  if (store !== STORES[0].id || !order) {
    return (
      <Page title="Order">
        <div className="ad-card">
          <EmptyScene
            cut="bottle-stone"
            title="That order is not on the shelf"
            body={
              param
                ? `There is no order ${param.startsWith("#") ? param : `#${param}`} in this store. The link may be old, or it belongs to another store.`
                : "This store has no orders yet."
            }
            actions={
              <Button nativeButton={false} render={<Link href={href("orders")} />}>
                Back to orders
              </Button>
            }
          />
        </div>
      </Page>
    )
  }
  return <OrderView key={order.id} order={order} />
}

function OrderView({ order: o }: { order: Order }) {
  const { href } = useAdmin()
  const [refunding, setRefunding] = useState(false)
  const customer = customerById(o.customer)
  const stat = customerStat(o.customer)
  const address = customer ? addressOf(customer) : null
  const tracking = trackingOf(o)
  const talk = CONVERSATIONS.find((c) => c.order === o.id) ?? CONVERSATIONS.find((c) => c.customer === o.customer)

  const move = (status: "Shipped" | "Delivered") => {
    const undo = setOrderStatus([o.id], status)
    toast.success(`Order #${o.id} marked as ${status.toLowerCase()}`, {
      description: status === "Shipped" ? "The customer gets an email with the tracking link." : undefined,
      action: { label: "Undo", onClick: undo },
    })
  }
  const copy = (text: string, what: string) => {
    void navigator.clipboard?.writeText(text)
    toast(`Copied the ${what}`)
  }

  return (
    <Page
      title={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          Order #{o.id} <StatusBadge status={o.status} className="h-6 text-[12.5px]" />
        </span>
      }
      sub={`${placedOn(o)} · ${o.channel} · ${o.shipping} shipping`}
      actions={
        <>
          {canRefund(o) && o.status !== "Refund requested" ? (
            <Button variant="outline" onClick={() => setRefunding(true)}>
              <Undo2 /> Refund
            </Button>
          ) : null}
          {canShip(o) ? (
            <Button onClick={() => move("Shipped")}>
              <Truck /> Mark as shipped
            </Button>
          ) : o.status === "Shipped" ? (
            <Button onClick={() => move("Delivered")}>
              <Check /> Mark as delivered
            </Button>
          ) : o.status === "Refund requested" ? (
            <Button onClick={() => setRefunding(true)}>
              <Undo2 /> Review the refund
            </Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => toast("1 label sent to print", { description: "Point this at your label printer or your carrier's API." })}>
                  <Printer /> Print the label
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => copy(window.location.href, "link to this order")}>
                  <Copy /> Copy the link
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <div className="ad-cols">
        <div className="ad-stack">
          <Card icon={Package} title="Items" side={`${units(o)} ${units(o) === 1 ? "item" : "items"}`}>
            <Lines order={o} />
            <Totals order={o} />
          </Card>
          <Card
            icon={Route}
            title="Progress"
            side={
              tracking ? (
                <Button variant="ghost" size="sm" className={cn(flat, "dc-num h-7 gap-1.5 px-2 text-[13px]")} onClick={() => copy(tracking, "tracking number")}>
                  {tracking} <Copy className="size-3.5" />
                  <span className="sr-only">Copy the tracking number</span>
                </Button>
              ) : null
            }
          >
            <Steps steps={timelineOf(o, o.status, o.refund)} />
          </Card>
          <Notes order={o} seed={customer?.note?.includes(`#${o.id}`) ? customer.note : undefined} />
        </div>

        <div className="ad-stack">
          <Card icon={UserRound} title="Customer">
            <div className="ad-body grid gap-3">
              <div className="flex items-center gap-3">
                <PersonMark name={customer?.name ?? "Customer"} className="size-10" />
                <div className="grid min-w-0 leading-snug">
                  {customer ? (
                    <Link href={href("customer", { id: customer.id })} className="ad-link w-fit max-w-full truncate text-[15px]">
                      {customer.name}
                    </Link>
                  ) : (
                    <span className="font-semibold">Customer</span>
                  )}
                  <span className="truncate text-[13px] text-muted-foreground">{customer?.email}</span>
                </div>
              </div>
              {stat ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px]">
                  <SegmentBadge segment={stat.segment} />
                  <span className="text-muted-foreground tabular-nums">
                    {stat.orders} {stat.orders === 1 ? "order" : "orders"} · {money(stat.spent)} spent
                  </span>
                </div>
              ) : null}
              <Button variant="outline" className="w-full" nativeButton={false} render={<Link href={href("inbox", talk ? { id: talk.id } : undefined)} />}>
                <MessageSquare /> {talk ? "Open the conversation" : "Send a message"}
              </Button>
            </div>
          </Card>
          {address ? (
            <Card
              icon={MapPin}
              title="Ship to"
              side={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={flat}
                  aria-label="Copy the address"
                  onClick={() => copy(`${address.name}\n${address.line}\n${address.city} ${address.zip}\n${address.country}`, "address")}
                >
                  <Copy />
                </Button>
              }
            >
              <address className="ad-body text-[14px] leading-relaxed not-italic">
                <span className="block font-semibold">{address.name}</span>
                {address.line}
                <br />
                {address.city} {address.zip}
                <br />
                {address.country}
              </address>
            </Card>
          ) : null}
          <Card icon={CreditCard} title="Payment">
            <dl className="ad-kv">
              <dt>Paid with</dt>
              <dd>{o.card}</dd>
              <dt>Charged</dt>
              <dd>{money(o.total, true)}</dd>
              {o.refund ? (
                <>
                  <dt>Refunded</dt>
                  <dd>−{money(o.refund, true)}</dd>
                  <dt>Kept</dt>
                  <dd className="font-semibold">{money(o.total - o.refund, true)}</dd>
                </>
              ) : null}
            </dl>
          </Card>
        </div>
      </div>
      <RefundDialog order={o} open={refunding} onOpenChange={setRefunding} />
    </Page>
  )
}

/* The parts the page and the sheet share ------------------------------------------------------ */

function Lines({ order: o, links = true }: { order: Order; links?: boolean }) {
  const { href } = useAdmin()
  return (
    <ul className="ad-lines">
      {o.lines.map((l, i) => {
        const p = productById(l.product)
        return (
          <li key={`${l.product}-${l.variant}`} className="flex items-center gap-3 border-b border-border px-3.5 py-2.5" style={{ "--i": i } as CSSProperties}>
            <Shot photo={p?.photo ?? ""} alt="" className="size-12 rounded-[calc(var(--radius)-2px)]" />
            <div className="grid min-w-0 flex-1 leading-snug">
              {p && links ? (
                <Link href={href("product", { id: p.id })} className="ad-link w-fit max-w-full truncate">
                  {p.name}
                </Link>
              ) : (
                <span className="truncate font-semibold">{p?.name ?? l.product}</span>
              )}
              <span className="truncate text-[13px] text-muted-foreground">{[l.variant, `${l.qty} × ${money(l.price, true)}`].filter(Boolean).join(" · ")}</span>
            </div>
            <span className="font-semibold tabular-nums">{money(l.qty * l.price, true)}</span>
          </li>
        )
      })}
    </ul>
  )
}

function Totals({ order: o }: { order: Order }) {
  return (
    <dl className="ad-kv grid-cols-[minmax(0,1fr)_auto]! [&_dd]:text-right">
      <dt>Subtotal</dt>
      <dd>{money(o.total, true)}</dd>
      <dt>Shipping ({o.shipping})</dt>
      <dd>Free</dd>
      {o.refund ? (
        <>
          <dt>Refunded</dt>
          <dd>−{money(o.refund, true)}</dd>
        </>
      ) : null}
      <dt className="pt-1 font-semibold text-foreground!">Total</dt>
      <dd className="dc-h pt-1 text-[19px]">{money(o.total - (o.refund ?? 0), true)}</dd>
    </dl>
  )
}

type Note = { text: string; by: string; at: string }

function Notes({ order: o, seed }: { order: Order; seed?: string }) {
  const [notes, setNotes] = useState<Note[]>(seed ? [{ text: seed, by: ME.name, at: placedOn(o) }] : [])
  const [draft, setDraft] = useState("")
  const add = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setNotes((all) => [...all, { text, by: ME.name, at: "Just now" }])
    setDraft("")
  }
  return (
    <Card icon={StickyNote} title="Notes" side={notes.length ? `${notes.length}` : "Only your team sees these"}>
      {notes.length ? (
        <ul className="grid gap-2.5 px-3.5 pt-3.5">
          {notes.map((n, i) => (
            <li key={i} className="ad-in-row rounded-[var(--radius)] bg-[color:var(--dc-highlight)] px-3 py-2.5 text-[color:var(--dc-highlight-fg)]">
              <p className="text-[14px] leading-relaxed">{n.text}</p>
              <p className="mt-1 text-[12.5px] opacity-75">
                {n.by} · {n.at}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={add} className="ad-body grid gap-2">
        <Label htmlFor={`note-${o.id}`} className="sr-only">
          Add a note
        </Label>
        <Textarea
          id={`note-${o.id}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(e)
          }}
          placeholder="Leave a note for the team: a call, a promise, a reason"
          className="min-h-[68px] bg-card"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12.5px] text-muted-foreground">Ctrl Enter saves it</span>
          <Button type="submit" variant="outline" size="sm" disabled={!draft.trim()}>
            Add the note
          </Button>
        </div>
      </form>
    </Card>
  )
}

/* The refund ---------------------------------------------------------------------------------- */

const REASONS = choices("Wrong size or color", "Arrived damaged", "Changed their mind", "Never arrived", "Something else")

function RefundDialog({ order: o, open, onOpenChange }: { order: Order; open: boolean; onOpenChange: (open: boolean) => void }) {
  const id = useId()
  const left = o.total - (o.refund ?? 0)
  const [amount, setAmount] = useState(left.toFixed(2))
  const [reason, setReason] = useState(REASONS[0].value)
  const [restock, setRestock] = useState(true)
  const [note, setNote] = useState("")
  const [tried, setTried] = useState(false)

  const value = Number(amount)
  const error =
    amount.trim() === "" || Number.isNaN(value)
      ? "Enter an amount."
      : value <= 0
        ? "The amount must be more than zero."
        : value > left
          ? `At most ${money(left, true)}: that is what was charged.`
          : null
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (error) return
    refundOrder(o.id, (o.refund ?? 0) + value)
    onOpenChange(false)
    toast.success(`${money(value, true)} refunded on #${o.id}`, {
      description: `It goes back to ${o.card}, usually within 5 to 10 days.${restock ? " The items are back in stock." : ""}`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(overlay, "sm:max-w-[460px]")}>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <DialogHeader>
            <DialogTitle className="dc-h text-[20px]">Refund order #{o.id}</DialogTitle>
            <DialogDescription>
              {customerById(o.customer)?.name ?? "The customer"} paid {money(o.total, true)} with {o.card}. The money goes back the way it came.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5">
            <FormRow label="Amount" htmlFor={`${id}-amount`} error={tried ? error : null} hint={`Up to ${money(left, true)}`}>
              <InputGroup className="h-9 bg-card">
                <InputGroupAddon>
                  <InputGroupText>$</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id={`${id}-amount`}
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-invalid={tried && error ? true : undefined}
                  className="tabular-nums"
                />
              </InputGroup>
            </FormRow>
            <FormRow label="Reason" htmlFor={`${id}-reason`}>
              <Pick id={`${id}-reason`} value={reason} onChange={setReason} options={REASONS} className="h-9 w-full" />
            </FormRow>
            <FormRow label="A line for the customer" htmlFor={`${id}-note`} hint="Goes into the refund email. You can leave it empty.">
              <Textarea id={`${id}-note`} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-[64px] bg-card" />
            </FormRow>
            <Label className="flex items-center gap-2.5 text-[14px] font-normal">
              <Checkbox checked={restock} onCheckedChange={(v) => setRestock(v)} />
              Put the {units(o) === 1 ? "item" : `${units(o)} items`} back in stock
            </Label>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit">Refund {error ? "" : money(value, true)}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* The order in short, beside the list ---------------------------------------------------------- */

export function OrderSheet({ order, onClose, linked = true, onShip }: { order: Order | null; onClose: () => void; linked?: boolean; onShip?: (order: Order) => void }) {
  const { href } = useAdmin()
  // The sheet keeps the order it showed while it slides away.
  const [last, setLast] = useState(order)
  if (order && order !== last) setLast(order)
  const o = order ?? last
  const customer = o ? customerById(o.customer) : undefined
  return (
    <Sheet open={!!order} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className={cn(overlay, "gap-0 rounded-none! border-y-0! border-r-0! data-[side=right]:w-full data-[side=right]:sm:max-w-[440px]")}>
        {o ? (
          <>
            <SheetHeader className="border-b border-border pr-12">
              <SheetTitle className="dc-h flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[20px]">
                Order #{o.id} <StatusBadge status={o.status} />
              </SheetTitle>
              <SheetDescription>
                {placedOn(o)} · {o.channel}
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="flex items-center gap-3 border-b border-border px-3.5 py-3">
                <PersonMark name={customer?.name ?? "Test customer"} className="size-9" />
                <div className="grid min-w-0 leading-snug">
                  <span className="truncate font-semibold">{customer?.name ?? "Test customer"}</span>
                  <span className="truncate text-[13px] text-muted-foreground">{customer ? `${customer.email} · ${customer.city}` : "A sample order, placed by you"}</span>
                </div>
              </div>
              <Lines order={o} links={false} />
              <Totals order={o} />
              <div className="border-t border-border">
                <Steps steps={timelineOf(o, o.status, o.refund)} />
              </div>
            </div>
            <SheetFooter className="flex-row border-t border-border">
              {linked ? (
                <Button variant="outline" className="flex-1" nativeButton={false} render={<Link href={href("order", { id: String(o.id) })} />}>
                  Open the order
                </Button>
              ) : null}
              {canShip(o) && onShip ? (
                <Button className="flex-1" onClick={() => onShip(o)}>
                  <Truck /> Mark as shipped
                </Button>
              ) : null}
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
