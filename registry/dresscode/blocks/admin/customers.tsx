"use client"

// The customers list. Segments along the top (New, Returning, At risk; the picked one lives in the URL as
// ?segment=), a search that reads the name, the email and the city, and a select that sorts the list.
// A row opens the customer; Export saves the list as it stands as a CSV file. On a narrow panel each row
// is two lines: who and what they spent, then where they are and which kind of customer.
import { Copy, Download, Eye, MessageSquare, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useMemo, useState, type CSSProperties, type MouseEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { useAdmin } from "./context"
import { CONVERSATIONS, CUSTOMER_STATS, STORES, money, type CustomerStat, type Segment } from "./data"
import { Pager, Param, Pick, SearchBox, Segmented, downloadCsv, writeParam, type Choice } from "./parts"
import { setStore } from "./store"
import { EmptyScene, Page, PersonMark, SegmentBadge, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Tab = "all" | "new" | "returning" | "at-risk"
const TABS: { value: Tab; label: string; segment?: Segment }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "New", segment: "New" },
  { value: "returning", label: "Returning", segment: "Returning" },
  { value: "at-risk", label: "At risk", segment: "At risk" },
]
const isTab = (v: string | null): v is Tab => TABS.some((t) => t.value === v)

type SortKey = "spent" | "orders" | "last" | "name"
const SORTS: Choice<SortKey>[] = [
  { value: "spent", label: "Most spent" },
  { value: "orders", label: "Most orders" },
  { value: "last", label: "Latest order" },
  { value: "name", label: "Name, A to Z" },
]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** "Dec 8, 2026" as a number that sorts: 20261208. */
const stamp = (date: string) => {
  const m = /^(\w{3}) (\d+), (\d{4})$/.exec(date)
  return m ? Number(m[3]) * 10000 + (MONTHS.indexOf(m[1]) + 1) * 100 + Number(m[2]) : 0
}
const BY: Record<SortKey, (a: CustomerStat, b: CustomerStat) => number> = {
  spent: (a, b) => b.spent - a.spent,
  orders: (a, b) => b.orders - a.orders || b.spent - a.spent,
  last: (a, b) => stamp(b.last) - stamp(a.last) || b.spent - a.spent,
  name: (a, b) => a.customer.name.localeCompare(b.customer.name, "en"),
}

const PER = 12
const NONE: CustomerStat[] = []
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

export function CustomersScreen() {
  const { store, href } = useAdmin()
  const router = useRouter()
  // A new store has no customers yet.
  const stats = store === STORES[0].id ? CUSTOMER_STATS : NONE

  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortKey>("spent")
  const [page, setPage] = useState(1)
  const fromUrl = useCallback((v: string | null) => setTab(isTab(v) ? v : "all"), [])

  const q = query.trim().toLowerCase()
  // Everything but the segment, so each tab can say how many it holds.
  const searched = useMemo(() => stats.filter((s) => !q || `${s.customer.name} ${s.customer.email} ${s.customer.city}`.toLowerCase().includes(q)), [stats, q])
  const rows = useMemo(() => {
    const segment = TABS.find((t) => t.value === tab)!.segment
    return searched.filter((s) => !segment || s.segment === segment).sort(BY[sort])
  }, [searched, tab, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const at = Math.min(page, pages)
  const shown = rows.slice((at - 1) * PER, at * PER)

  // A filter starts the list again at its first page.
  const refine =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setPage(1)
    }
  const pickTab = (t: Tab) => {
    refine(setTab)(t)
    writeParam("segment", t === "all" ? null : t)
  }
  const clear = () => {
    setQuery("")
    pickTab("all")
  }

  const talkOf = (id: string) => CONVERSATIONS.find((c) => c.customer === id)
  const openRow = (id: string) => (e: MouseEvent<HTMLTableRowElement>) => {
    // A click on the row opens the customer; a click on something in it (the name, the menu) does that thing.
    if (!(e.target as HTMLElement).closest("a, button, [role=menu]")) router.push(href("customer", { id }))
  }
  const exportCsv = () => {
    downloadCsv("customers.csv", [
      ["Name", "Email", "City", "Segment", "Orders", "Spent", "Last order", "Customer since"],
      ...rows.map((s) => [s.customer.name, s.customer.email, s.customer.city, s.segment, s.orders, s.spent.toFixed(2), s.last, s.customer.since]),
    ])
    toast.success("Saved customers.csv", { description: `${plural(rows.length, "customer")}, as the list shows them now.` })
  }

  return (
    <Page
      title="Customers"
      sub={
        stats.length
          ? `${stats.length.toLocaleString("en-US")} in all, ${stats.filter((s) => s.segment === "New").length} of them new in the last 30 days`
          : "Everyone who has bought from the store, and how they are doing"
      }
      actions={
        stats.length ? (
          <Button variant="outline" onClick={exportCsv}>
            <Download /> Export
          </Button>
        ) : null
      }
    >
      <style href="dc-admin-customers" precedence="default">
        {CSS}
      </style>
      <Param name="segment" onValue={fromUrl} />
      {!stats.length ? (
        <div className="ad-card">
          <EmptyScene
            cut="candle"
            effect="glow"
            title="We left a light on"
            body="No customers yet. The first person to check out shows up here, with what they bought and when. Come back and they get a place of their own under Returning."
            actions={
              <Button variant="outline" onClick={() => setStore(STORES[0].id)}>
                Back to {STORES[0].name}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="ad-bar">
            <Segmented
              label="Customer segment"
              value={tab}
              onValueChange={pickTab}
              options={TABS.map((t) => ({ value: t.value, label: t.label, count: searched.filter((s) => !t.segment || s.segment === t.segment).length }))}
            />
          </div>
          <div className="ad-bar">
            <SearchBox value={query} onChange={refine(setQuery)} placeholder="Search by name, email or city" label="Search customers" />
            <div className="ad-bar-end">
              <Pick label="Sort by" value={sort} onChange={refine(setSort)} options={SORTS} />
            </div>
          </div>

          <section className="ad-card" aria-label="Customers">
            {shown.length ? (
              <>
                <Table className="ad-table ad-cu-table">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead colSpan={2}>Customer</TableHead>
                      <TableHead>Segment</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead data-num="">Orders</TableHead>
                      <TableHead data-num="">Spent</TableHead>
                      <TableHead>Last order</TableHead>
                      <TableHead className="w-10">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  {/* Keyed by what the list shows, so its rows come in again when that changes. */}
                  <TableBody key={`${tab} ${q} ${sort} ${at}`}>
                    {shown.map((s, i) => {
                      const c = s.customer
                      const talk = talkOf(c.id)
                      return (
                        <TableRow key={c.id} data-click="" style={vars({ "--i": i })} onClick={openRow(c.id)}>
                          <TableCell data-at="lead" className="ad-cu-lead">
                            <PersonMark name={c.name} className="size-9" />
                          </TableCell>
                          <TableCell data-at="title">
                            <Link href={href("customer", { id: c.id })} className="ad-link">
                              {c.name}
                            </Link>
                            <span className="ad-wide block max-w-[280px] truncate text-[13px] font-normal text-muted-foreground">{c.email}</span>
                          </TableCell>
                          <TableCell data-at="aside">
                            <SegmentBadge segment={s.segment} />
                          </TableCell>
                          <TableCell>{c.city}</TableCell>
                          {/* Only on a narrow panel: the row's second line. */}
                          <TableCell data-at="sub" className="ad-narrow">
                            {c.city} · {plural(s.orders, "order")}
                          </TableCell>
                          <TableCell data-num="">{s.orders}</TableCell>
                          <TableCell data-at="end" data-num="" className="font-semibold">
                            {money(s.spent)}
                          </TableCell>
                          <TableCell className="text-muted-foreground tabular-nums">{s.last}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className={flat} aria-label={`Actions for ${c.name}`} />}>
                                <MoreHorizontal />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuGroup>
                                  <DropdownMenuItem onClick={() => router.push(href("customer", { id: c.id }))}>
                                    <Eye /> View the customer
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => router.push(href("inbox", talk ? { id: talk.id } : undefined))}>
                                    <MessageSquare /> {talk ? "Open the conversation" : "Send a message"}
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => {
                                    void navigator.clipboard?.writeText(c.email)
                                    toast(`Copied ${c.email}`)
                                  }}
                                >
                                  <Copy /> Copy the email
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
                <Pager page={at} per={PER} total={rows.length} noun="customers" onPage={setPage} />
              </>
            ) : (
              <EmptyScene
                cut="napkins-sage"
                title="Not a crumb"
                body={
                  q
                    ? `No customer matches “${query.trim()}”${tab !== "all" ? " in this segment" : ""}. Try a name, an email or a city.`
                    : "No customer is in this segment right now."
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
    </Page>
  )
}

// What only this screen needs. The shell's styles (styles.ts) do the rest.
const CSS = `
.ad-cu-table .ad-cu-lead {
  width: 50px;
  padding-right: 0;
}
/* On a narrow panel the row has its own padding, so the mark's cell gives up the table's. */
@container ad (width < 760px) {
  .ad-cu-table td.ad-cu-lead {
    width: auto;
    padding-left: 0;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-cu-table [data-slot="avatar"] {
    transition: scale 0.3s var(--ad-ease);
  }
  .ad-cu-table tbody tr:hover [data-slot="avatar"] {
    scale: 1.1;
  }
}
`
