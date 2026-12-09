"use client"

// The orders list. Filters by status along the top (the picked one lives in the URL as ?status=), a search
// that reads the number, the customer and what is in the order, two more filters, and columns that sort.
// Tick some rows and a bar offers what to do with them; a row opens the order in a sheet without leaving
// the list. On a narrow panel each row is two lines. Copy this file to start a new list page.
import { Download, Eye, Hash, MoreHorizontal, Printer, Truck, X } from "lucide-react"
import Link from "next/link"
import { useMemo, useState, type CSSProperties, type MouseEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { useAdmin } from "./context"
import { CHANNELS, STORES, TODAY, customerById, lineName, money, placedOn, productById, type Channel, type Order, type OrderStatus } from "./data"
import { OrderSheet } from "./order"
import { Pager, Param, Pick, SearchBox, Segmented, SortHead, downloadCsv, writeParam, type Choice, type Sort } from "./parts"
import { setOrderStatus, useOrders } from "./state"
import { setStore } from "./store"
import { EmptyScene, Page, Shot, StatusBadge, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Tab = "all" | "paid" | "to-ship" | "shipped" | "delivered" | "refunds"
const TABS: { value: Tab; label: string; has: (s: OrderStatus) => boolean }[] = [
  { value: "all", label: "All", has: () => true },
  { value: "paid", label: "Paid", has: (s) => s === "Paid" },
  { value: "to-ship", label: "To ship", has: (s) => s === "To ship" },
  { value: "shipped", label: "Shipped", has: (s) => s === "Shipped" },
  { value: "delivered", label: "Delivered", has: (s) => s === "Delivered" },
  { value: "refunds", label: "Refunds", has: (s) => s === "Refund requested" || s === "Refunded" },
]
const isTab = (v: string | null): v is Tab => TABS.some((t) => t.value === v)

type ChannelPick = "all" | Channel
const CHANNEL_CHOICES: Choice<ChannelPick>[] = [{ value: "all", label: "All channels" }, ...CHANNELS.map((c) => ({ value: c, label: c }))]
type When = "any" | "today" | "week"
const WHEN_CHOICES: Choice<When>[] = [
  { value: "any", label: "Last 30 days" },
  { value: "week", label: "Last 7 days" },
  { value: "today", label: "Today" },
]

const PER = 12
const canShip = (o: Order) => o.status === "Paid" || o.status === "To ship"
const nameOf = (o: Order) => customerById(o.customer)?.name ?? "Test customer"
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

/** An order for a store that has none, so you can see how one moves through the screens. */
const TEST_ORDER: Order = {
  id: 1001,
  day: TODAY,
  minutes: 1000,
  time: "4:40 PM",
  customer: "test",
  lines: [{ product: "canvas-weekender", variant: "Olive", qty: 1, price: 168 }],
  total: 168,
  status: "To ship",
  shipping: "Standard",
  channel: "Online store",
  card: "Visa ending 4242",
}

export function OrdersScreen() {
  const { store, href } = useAdmin()
  const live = store === STORES[0].id
  const every = useOrders()
  // A new store has no orders until you place a test one.
  const [tests, setTests] = useState<Order[]>([])
  const orders = live ? every : tests

  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")
  const [channel, setChannel] = useState<ChannelPick>("all")
  const [when, setWhen] = useState<When>("any")
  const [sort, setSort] = useState<Sort<"placed" | "total">>({ key: "placed", dir: "desc" })
  const [page, setPage] = useState(1)
  const [picked, setPicked] = useState<number[]>([])
  const [open, setOpen] = useState<Order | null>(null)

  const q = query.trim().toLowerCase()
  // Everything but the status, so each tab can say how many it holds.
  const narrowed = useMemo(
    () =>
      orders.filter(
        (o) =>
          (channel === "all" || o.channel === channel) &&
          (when === "any" || o.day >= TODAY - (when === "today" ? 0 : 6)) &&
          (!q || `#${o.id} ${nameOf(o)} ${o.lines.map(lineName).join(" ")}`.toLowerCase().includes(q)),
      ),
    [orders, channel, when, q],
  )
  const rows = useMemo(() => {
    const has = TABS.find((t) => t.value === tab)!.has
    const list = narrowed.filter((o) => has(o.status))
    const dir = sort.dir === "asc" ? 1 : -1
    return list.sort((a, b) => dir * (sort.key === "total" ? a.total - b.total || a.id - b.id : a.id - b.id))
  }, [narrowed, tab, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const at = Math.min(page, pages)
  const shown = rows.slice((at - 1) * PER, at * PER)
  const filtered = tab !== "all" || q !== "" || channel !== "all" || when !== "any"

  // A filter starts the list again at its first page with nothing ticked.
  const refine =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setPage(1)
      setPicked([])
    }
  const pickTab = (t: Tab) => {
    refine(setTab)(t)
    writeParam("status", t === "all" ? null : t)
  }
  const clear = () => {
    setQuery("")
    setChannel("all")
    setWhen("any")
    pickTab("all")
  }

  const onPage = shown.map((o) => o.id)
  const allOnPage = onPage.length > 0 && onPage.every((id) => picked.includes(id))
  const someOnPage = onPage.some((id) => picked.includes(id))
  const toggle = (id: number, on: boolean) => setPicked((all) => (on ? [...all, id] : all.filter((x) => x !== id)))

  const ship = (list: Order[]) => {
    const ready = list.filter(canShip)
    if (!ready.length) {
      toast("Nothing here is waiting to ship.", { description: "Only paid orders that have not left yet can be marked as shipped." })
      return
    }
    if (live) {
      const undo = setOrderStatus(
        ready.map((o) => o.id),
        "Shipped",
      )
      toast.success(`${plural(ready.length, "order")} marked as shipped`, {
        description: "Each customer gets an email with the tracking link.",
        action: { label: "Undo", onClick: undo },
      })
    } else {
      setTests((all) => all.map((o) => (ready.some((r) => r.id === o.id) ? { ...o, status: "Shipped" } : o)))
      toast.success("The test order is marked as shipped")
    }
    setPicked([])
  }
  const print = (list: Order[]) => toast(`${plural(list.length, "label")} sent to print`, { description: "Point this at your label printer or your carrier's API." })
  const exportCsv = () => {
    downloadCsv("orders.csv", [
      ["Order", "Placed", "Customer", "Items", "Channel", "Status", "Total"],
      ...rows.map((o) => [`#${o.id}`, placedOn(o), nameOf(o), o.lines.map((l) => `${l.qty} x ${lineName(l)}`).join("; "), o.channel, o.status, o.total.toFixed(2)]),
    ])
    toast.success(`Saved orders.csv`, { description: `${plural(rows.length, "order")}, as the list shows them now.` })
  }
  const openRow = (o: Order) => (e: MouseEvent<HTMLTableRowElement>) => {
    // A click on the row opens the order; a click on something in it (the box, the number, the menu) does that thing.
    if (!(e.target as HTMLElement).closest("a, button, [role=checkbox], [role=menu]")) setOpen(o)
  }

  const chosen = orders.filter((o) => picked.includes(o.id))

  return (
    <Page
      title="Orders"
      sub={
        orders.length
          ? `${orders.length.toLocaleString("en-US")} in the last 30 days, ${plural(orders.filter((o) => o.status === "To ship").length, "order")} waiting to ship`
          : "Every order the store takes, newest first"
      }
      actions={
        orders.length ? (
          <Button variant="outline" onClick={exportCsv}>
            <Download /> Export
          </Button>
        ) : null
      }
    >
      <Param name="status" onValue={(v) => setTab(isTab(v) ? v : "all")} />
      {!orders.length ? (
        <div className="ad-card">
          <EmptyScene
            cut="kettle-black"
            effect="steam"
            title="The kettle is on"
            body="No orders yet. The first one lands here the moment someone checks out, ready to pack. Until then, place a test order and follow it through the store."
            actions={
              <>
                <Button
                  onClick={() => {
                    setTests([TEST_ORDER])
                    toast.success("Test order #1001 placed", { description: "It is waiting to ship. Open it, or tick it and mark it as shipped." })
                  }}
                >
                  Place a test order
                </Button>
                <Button variant="outline" onClick={() => setStore(STORES[0].id)}>
                  Back to {STORES[0].name}
                </Button>
              </>
            }
          />
        </div>
      ) : (
        <>
          <div className="ad-bar">
            <Segmented
              label="Order status"
              value={tab}
              onValueChange={pickTab}
              options={TABS.map((t) => ({ value: t.value, label: t.label, count: narrowed.filter((o) => t.has(o.status)).length }))}
            />
          </div>
          <div className="ad-bar">
            <SearchBox value={query} onChange={refine(setQuery)} placeholder="Search by number, customer or product" label="Search orders" />
            <div className="ad-bar-end">
              <Pick label="Channel" value={channel} onChange={refine(setChannel)} options={CHANNEL_CHOICES} />
              <Pick label="Placed" value={when} onChange={refine(setWhen)} options={WHEN_CHOICES} />
            </div>
          </div>

          <section className="ad-card" aria-label="Orders">
            {shown.length ? (
              <>
                {chosen.length ? (
                  <div className="ad-bulk" role="toolbar" aria-label="Selected orders">
                    <span>{chosen.length} selected</span>
                    <Button size="sm" data-main="" onClick={() => ship(chosen)}>
                      <Truck /> Mark as shipped
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => print(chosen)}>
                      <Printer /> Print labels
                    </Button>
                    <Button size="icon-sm" variant="ghost" aria-label="Clear the selection" onClick={() => setPicked([])}>
                      <X />
                    </Button>
                  </div>
                ) : null}
                <Table className="ad-table">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-10">
                        <Checkbox
                          checked={allOnPage}
                          indeterminate={someOnPage && !allOnPage}
                          onCheckedChange={(on) => setPicked((all) => (on ? [...new Set([...all, ...onPage])] : all.filter((id) => !onPage.includes(id))))}
                          aria-label="Select every order on this page"
                        />
                      </TableHead>
                      <SortHead sort={sort} by="placed" onSort={setSort}>
                        Order
                      </SortHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Status</TableHead>
                      <SortHead sort={sort} by="total" onSort={setSort} num>
                        Total
                      </SortHead>
                      <TableHead className="w-10">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  {/* Keyed by what the list shows, so its rows come in again when that changes. */}
                  <TableBody key={`${tab} ${q} ${channel} ${when} ${sort.key} ${sort.dir} ${at}`}>
                    {shown.map((o, i) => {
                      const first = o.lines[0]
                      const more = o.lines.length - 1
                      const on = picked.includes(o.id)
                      return (
                        <TableRow key={o.id} data-click="" data-state={on ? "selected" : undefined} style={vars({ "--i": i })} onClick={openRow(o)}>
                          <TableCell data-at="lead">
                            <Checkbox checked={on} onCheckedChange={(v) => toggle(o.id, v)} aria-label={`Select order #${o.id}`} />
                          </TableCell>
                          <TableCell data-at="title">
                            {live ? (
                              <Link href={href("order", { id: String(o.id) })} className="ad-link dc-num">
                                #{o.id}
                              </Link>
                            ) : (
                              <span className="dc-num font-semibold">#{o.id}</span>
                            )}
                            <span className="ad-narrow font-normal"> · {nameOf(o)}</span>
                            <span className="ad-wide block text-[13px] text-muted-foreground">{placedOn(o)}</span>
                          </TableCell>
                          <TableCell>{nameOf(o)}</TableCell>
                          <TableCell data-at="sub">
                            <span className="ad-cell">
                              <Shot photo={productById(first.product)?.photo ?? ""} className="ad-wide" />
                              <span className="ad-cell-text">
                                <span className="max-w-[280px] font-normal!">
                                  {productById(first.product)?.name ?? first.product}
                                  <span className="ad-narrow">{first.variant ? `, ${first.variant}` : ""}</span>
                                </span>
                                <span className="ad-wide">
                                  {[first.variant, first.qty > 1 ? `${first.qty} of them` : "", more ? `and ${plural(more, "more item")}` : ""].filter(Boolean).join(" · ") ||
                                    "One size"}
                                </span>
                              </span>
                            </span>
                          </TableCell>
                          <TableCell>{o.channel}</TableCell>
                          <TableCell data-at="aside">
                            <StatusBadge status={o.status} />
                          </TableCell>
                          <TableCell data-at="end" data-num="" className="font-semibold">
                            {money(o.total, true)}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className={flat} aria-label={`Actions for order #${o.id}`} />}>
                                <MoreHorizontal />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuGroup>
                                  <DropdownMenuItem onClick={() => setOpen(o)}>
                                    <Eye /> Quick view
                                  </DropdownMenuItem>
                                  {canShip(o) ? (
                                    <DropdownMenuItem onClick={() => ship([o])}>
                                      <Truck /> Mark as shipped
                                    </DropdownMenuItem>
                                  ) : null}
                                  <DropdownMenuItem onClick={() => print([o])}>
                                    <Printer /> Print label
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => {
                                    void navigator.clipboard?.writeText(`#${o.id}`)
                                    toast(`Copied #${o.id}`)
                                  }}
                                >
                                  <Hash /> Copy the number
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
                <Pager page={at} per={PER} total={rows.length} noun="orders" onPage={setPage} />
              </>
            ) : (
              <EmptyScene
                cut="skillet-clay"
                title="Nothing in the pan"
                body={
                  q
                    ? `No order matches “${query.trim()}”${filtered && (tab !== "all" || channel !== "all" || when !== "any") ? " with these filters" : ""}. Try a number, a name or a product.`
                    : "No order matches these filters."
                }
                actions={
                  <Button variant="outline" onClick={clear}>
                    Clear the filters
                  </Button>
                }
              />
            )}
          </section>
        </>
      )}
      <OrderSheet order={open ? (orders.find((o) => o.id === open.id) ?? open) : null} onClose={() => setOpen(null)} linked={live} onShip={(o) => ship([o])} />
    </Page>
  )
}
