"use client"

// One customer (?id=grace-huang; without an id, the sample's Grace Huang). Who they are and which kind of
// customer; four figures for their whole time with the store; their orders in the last 30 days, each a
// link to the order; what happened, in the order it happened; how to reach them; notes for the team; and
// what they buy most. The figures and the orders follow what you do elsewhere (a refund, a parcel shipped).
import { AtSign, Copy, Download, History, MessageSquare, MoreHorizontal, Package, ShoppingBasket, StickyNote } from "lucide-react"
import Link from "next/link"
import { Suspense, useMemo, useState, type CSSProperties, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { useAdmin, useParam } from "./context"
import {
  ME,
  STORES,
  TOTALS,
  addressOf,
  customerStat,
  dayLabel,
  lineName,
  money,
  placedOn,
  productById,
  type Conversation,
  type CustomerStat,
  type Order,
  type Product,
  type Step,
} from "./data"
import { downloadCsv } from "./parts"
import { useConversations, useOrders } from "./state"
import { Card, DetailSkeleton, EmptyScene, Page, PersonMark, SegmentBadge, Shot, StatusBadge, Steps, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

export function CustomerScreen() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CustomerFromUrl />
    </Suspense>
  )
}

function CustomerFromUrl() {
  const { store, href } = useAdmin()
  const param = useParam("id")
  const stat = customerStat(param ?? "grace-huang")
  if (store !== STORES[0].id || !stat) {
    return (
      <Page title="Customer">
        <style href="dc-admin-customer" precedence="default">
          {CSS}
        </style>
        <div className="ad-card">
          <EmptyScene
            cut="sweater-oat"
            title="Nobody is wearing this one"
            body={param ? "There is no customer behind that link in this store. The link may be old, or they shop at another store." : "This store has no customers yet."}
            actions={
              <Button nativeButton={false} render={<Link href={href("customers")} />}>
                Back to customers
              </Button>
            }
          />
        </div>
      </Page>
    )
  }
  return <CustomerView key={stat.customer.id} stat={stat} />
}

function CustomerView({ stat }: { stat: CustomerStat }) {
  const { href } = useAdmin()
  const c = stat.customer
  const every = useOrders()
  const talks = useConversations()
  // Their orders in the last 30 days, oldest first, with what was changed here on top.
  const mine = useMemo(() => every.filter((o) => o.customer === c.id), [every, c.id])
  const talk = useMemo(() => talks.find((t) => t.customer === c.id), [talks, c.id])
  const bought = useMemo(() => mostBought(mine), [mine])
  const steps = useMemo(() => activityOf(stat, mine, talk), [stat, mine, talk])
  const address = addressOf(c)

  const newest = mine[mine.length - 1]
  const count = c.before.orders + mine.length
  const spent = c.before.spent + mine.reduce((n, o) => n + o.total - (o.refund ?? 0), 0)
  const figures: { label: string; value: string; note: string }[] = [
    { label: "Lifetime spend", value: money(spent), note: `Since ${c.since}` },
    { label: "Orders", value: String(count), note: mine.length ? `${mine.length} in the last 30 days` : "None in the last 30 days" },
    { label: "Average order", value: count ? money(spent / count, true) : money(0), note: `Store average ${money(TOTALS.average, true)}` },
    { label: "Last order", value: stat.last.replace(/, \d{4}$/, "") || "None yet", note: newest ? `Order #${newest.id}` : `${stat.last.slice(-4)}, before the last 30 days` },
  ]

  const copy = (text: string, what: string) => {
    void navigator.clipboard?.writeText(text)
    toast(`Copied the ${what}`)
  }
  const exportOrders = () => {
    downloadCsv(`${c.id}-orders.csv`, [
      ["Order", "Placed", "Items", "Status", "Total"],
      ...mine.map((o) => [`#${o.id}`, placedOn(o), o.lines.map((l) => `${l.qty} x ${lineName(l)}`).join("; "), o.status, o.total.toFixed(2)]),
    ])
    toast.success(`Saved ${c.id}-orders.csv`, { description: `${plural(mine.length, "order")} from the last 30 days.` })
  }

  return (
    <div className="ad-page">
      <style href="dc-admin-customer" precedence="default">
        {CSS}
      </style>
      <header className="ad-head">
        <div className="ad-cu-who">
          <PersonMark name={c.name} className="ad-cu-mark" />
          <div className="min-w-0">
            <h1 className="dc-h ad-title flex flex-wrap items-center gap-x-3 gap-y-1">
              {c.name} <SegmentBadge segment={stat.segment} className="h-6 text-[12.5px]" />
            </h1>
            <p className="ad-sub">
              {c.city} · Customer since {c.since}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button nativeButton={false} render={<Link href={href("inbox", talk ? { id: talk.id } : undefined)} />}>
            <MessageSquare /> {talk ? "Open the conversation" : "Send a message"}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => copy(c.email, "email")}>
                  <Copy /> Copy the email
                </DropdownMenuItem>
                {mine.length ? (
                  <DropdownMenuItem onClick={exportOrders}>
                    <Download /> Export their orders
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <dl className="ad-card ad-figs ad-figs-row ad-cu-figs" aria-label={`${c.name} in figures`}>
        {figures.map((f) => (
          <div key={f.label} className="ad-fig">
            <dt>{f.label}</dt>
            <dd className="contents">
              <span className="dc-h ad-fig-value">{f.value}</span>
              <span className="ad-fig-change" data-dir="flat">
                {f.note}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="ad-cols">
        <div className="ad-stack">
          <Card icon={Package} title="Orders" side={mine.length ? `${mine.length} in the last 30 days` : null}>
            {mine.length ? (
              <ul className="ad-rows">
                {[...mine].reverse().map((o, i) => {
                  const first = o.lines[0]
                  const more = o.lines.length - 1
                  return (
                    <li key={o.id} style={vars({ "--i": i })}>
                      <Link href={href("order", { id: String(o.id) })} className="ad-row">
                        <Shot photo={productById(first.product)?.photo ?? ""} className="ad-thumb" />
                        <span className="ad-row-id">#{o.id}</span>
                        <span className="ad-row-who">
                          {placedOn(o)} · {lineName(first)}
                          {more ? ` and ${plural(more, "more item")}` : ""}
                        </span>
                        <StatusBadge status={o.status} className="ad-row-status" />
                        <span className="ad-row-sum">{money(o.total, true)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="px-4 py-9 text-center text-[14px] text-muted-foreground">No orders in the last 30 days.</p>
            )}
            <p className="ad-cu-before">
              {c.before.orders
                ? `${plural(c.before.orders, "earlier order")} before ${dayLabel(0)}, ${money(c.before.spent)} in all.${c.before.last ? ` The last of them was on ${c.before.last}.` : ""}`
                : `Their first order was on ${mine.length ? `${dayLabel(mine[0].day)}, 2026` : stat.last}: nothing before that.`}
            </p>
          </Card>
          <Card icon={History} title="Activity">
            <Steps steps={steps} />
          </Card>
        </div>

        <div className="ad-stack">
          <Card icon={AtSign} title="Contact">
            <div className="ad-body grid gap-3">
              <div className="flex items-center gap-2">
                <a href={`mailto:${c.email}`} className="ad-link min-w-0 truncate">
                  {c.email}
                </a>
                <Button variant="ghost" size="icon-sm" className={cn(flat, "ml-auto shrink-0")} aria-label="Copy the email" onClick={() => copy(c.email, "email")}>
                  <Copy />
                </Button>
              </div>
              <div className="flex items-start gap-2 border-t border-border pt-3">
                <address className="min-w-0 text-[14px] leading-relaxed not-italic">
                  <span className="block text-[13px] text-muted-foreground">Ships to</span>
                  {address.line}
                  <br />
                  {address.city} {address.zip}
                  <br />
                  {address.country}
                </address>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={cn(flat, "ml-auto shrink-0")}
                  aria-label="Copy the address"
                  onClick={() => copy(`${address.name}\n${address.line}\n${address.city} ${address.zip}\n${address.country}`, "address")}
                >
                  <Copy />
                </Button>
              </div>
            </div>
          </Card>
          <Notes id={c.id} seed={c.note} />
          <Card icon={ShoppingBasket} title="Most bought" side="Last 30 days">
            {bought.length ? (
              <ul>
                {bought.map((b, i) => (
                  <li key={b.product.id} className="ad-cu-buy ad-in-row" style={vars({ "--i": i })}>
                    <Shot photo={b.product.photo} className="size-11 rounded-[calc(var(--radius)-2px)]" />
                    <div className="grid min-w-0 flex-1 leading-snug">
                      <Link href={href("product", { id: b.product.id })} className="ad-link w-fit max-w-full truncate">
                        {b.product.name}
                      </Link>
                      <span className="text-[13px] text-muted-foreground tabular-nums">
                        {b.units} bought · {money(b.spent, true)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-7 text-center text-[14px] text-muted-foreground">Nothing in the last 30 days.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

/* What they bought, and what happened ---------------------------------------------------------- */

/** The three products a customer bought most of in these orders. */
function mostBought(orders: Order[]): { product: Product; units: number; spent: number }[] {
  const by = new Map<string, { units: number; spent: number }>()
  for (const o of orders) {
    for (const l of o.lines) {
      const sum = by.get(l.product) ?? { units: 0, spent: 0 }
      by.set(l.product, { units: sum.units + l.qty, spent: sum.spent + l.qty * l.price })
    }
  }
  return [...by]
    .flatMap(([id, sum]) => {
      const product = productById(id)
      return product ? [{ product, ...sum }] : []
    })
    .sort((a, b) => b.units - a.units || b.spent - a.spent)
    .slice(0, 3)
}

/** How many of a customer's orders the activity lists one by one. */
const LISTED = 5

/** A customer's time with the store as steps, oldest first: what is settled is done, what waits for you is "now". */
function activityOf(stat: CustomerStat, orders: Order[], talk: Conversation | undefined): Step[] {
  const c = stat.customer
  const steps: Step[] = []
  if (c.before.orders)
    steps.push({ label: "First order", at: c.since, note: `${plural(c.before.orders, "order")} before ${dayLabel(0)}, ${money(c.before.spent)} in all`, state: "done" })
  const skipped = Math.max(0, orders.length - LISTED)
  if (skipped) steps.push({ label: `${plural(skipped, "order")} in between`, at: `${dayLabel(orders[0].day)} to ${dayLabel(orders[skipped - 1].day)}`, state: "done" })
  const open: Step[] = []
  orders.slice(skipped).forEach((o, i) => {
    const first = !c.before.orders && !skipped && i === 0
    steps.push({
      label: `${first ? "First order," : "Ordered"} #${o.id}`,
      at: dayLabel(o.day),
      note: `${lineName(o.lines[0])}${o.lines.length > 1 ? ` and ${plural(o.lines.length - 1, "more item")}` : ""} · ${money(o.total, true)}`,
      state: "done",
    })
    if (o.status === "Refunded") steps.push({ label: `Refunded #${o.id}`, note: o.refund ? `${money(o.refund, true)} back to ${o.card}` : undefined, state: "done" })
    if (o.status === "Refund requested") open.push({ label: `Asked for a refund on #${o.id}`, at: dayLabel(o.day), note: "Open the order to review it", state: "now" })
  })
  if (talk) {
    const last = talk.messages[talk.messages.length - 1]
    steps.push({
      label: `Wrote in: ${talk.subject}`,
      at: [...talk.messages].reverse().find((m) => m.from === "customer")?.at,
      note: talk.unread ? "Waiting for a reply" : last?.from === "store" ? "Answered" : "Read, not answered yet",
      state: talk.unread ? "now" : "done",
    })
  }
  steps.push(...open)
  if (!orders.length) steps.push({ label: "Nothing in the last 30 days", note: stat.last ? `The last order was on ${stat.last}` : undefined, state: "todo" })
  return steps
}

/* Notes ---------------------------------------------------------------------------------------- */

type Note = { text: string; by: string; at: string }

function Notes({ id, seed }: { id: string; seed?: string }) {
  const [notes, setNotes] = useState<Note[]>(seed ? [{ text: seed, by: ME.name, at: "Earlier" }] : [])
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
        <Label htmlFor={`note-${id}`} className="sr-only">
          Add a note
        </Label>
        <Textarea
          id={`note-${id}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(e)
          }}
          placeholder="What the team should know: a size, a promise, a preference"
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

// What only this screen needs. The shell's styles (styles.ts) do the rest.
const CSS = `
.ad-cu-who {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.ad-cu-mark.ad-cu-mark {
  width: 56px;
  height: 56px;
  font-family: var(--dc-font-body, inherit);
  letter-spacing: normal;
}
.ad-cu-mark [data-slot="avatar-fallback"] {
  font-size: 19px;
}
.dc-brutal .ad-cu-mark {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 2px 2px 0 var(--dc-ink);
}
/* A figure here is three lines: what it is, the number, and a quiet line under it. */
.ad-cu-figs .ad-fig-value,
.ad-cu-figs .ad-fig-change {
  grid-column: 1 / -1;
}
.ad-cu-figs .ad-fig-change {
  padding-bottom: 0;
  white-space: normal;
}
.ad-cu-before {
  padding: 11px 14px 12px;
  border-top: 1px solid var(--border);
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-wrap: pretty;
}
.ad-cu-buy {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid var(--border);
}
.ad-cu-buy:last-child {
  border-bottom: 0;
}
@container ad (width < 760px) {
  .ad-cu-who {
    gap: 12px;
  }
  .ad-cu-mark.ad-cu-mark {
    width: 46px;
    height: 46px;
  }
  .ad-cu-mark [data-slot="avatar-fallback"] {
    font-size: 16px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-cu-mark {
    animation: ad-disc 0.5s var(--ad-ease) 0.08s backwards;
  }
  .ad-cu-buy:hover .ad-shot img {
    scale: 1.1;
  }
}
`
