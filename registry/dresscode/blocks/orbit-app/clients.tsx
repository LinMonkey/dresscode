"use client"

// Clients: everything you have billed, over a bar for each of the 24 clients who bring in the most (point at one
// and the figure is theirs), then the list (type tabs, search, "owes money" filter, sortable columns, pages, row
// menu). One client's page opens with what you have billed them over their invoices, then their invoices,
// payments and notes, contact, billing preferences and how fast they pay.
import { FilePlus2, FileText, Mail, MoreHorizontal, Pencil, Archive, Upload, UserPlus, Eye, Send, Link2, StickyNote } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Suspense, useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { useOrbit, useParam } from "./context"
import { Head, Pager, SearchBox, SimpleSelect, SortHead, opts, type Sort } from "./controls"
import { CLIENTS, PAYMENTS, TODAY_DAY, clientById, clientInvoices, listOf, money, moneyBig, moneyShort, type Client } from "./data"
import { Bars, Headline, InlineAction, usePick } from "./headline"
import { Body, ChartTip, ClientMark, EmptyState, Field, Panel, Pill, StatusPill, flat } from "./ui"

const BILLED = CLIENTS.reduce((s, c) => s + c.billed, 0)
const OWING = CLIENTS.filter((c) => c.outstanding > 0)
const OWED = OWING.reduce((s, c) => s + c.outstanding, 0)
// The 24 clients who bring in the most, biggest first: the strip under the figure.
const BIGGEST = [...CLIENTS].sort((a, b) => b.billed - a.billed).slice(0, 24)
const BIGGEST_BARS = BIGGEST.map((c) => ({ key: c.id, value: c.billed, label: `${c.name}, ${moneyShort(c.billed)} billed` }))
const TOP3 = BIGGEST.slice(0, 3)
const TOP3_SHARE = Math.round((TOP3.reduce((s, c) => s + c.billed, 0) / BILLED) * 100)
const FASTEST = [...CLIENTS].sort((a, b) => a.daysToPay - b.daysToPay)[0]
const SLOWEST = [...CLIENTS].sort((a, b) => b.daysToPay - a.daysToPay)[0]

type Col = "name" | "invoices" | "billed" | "outstanding" | "days"
type Kind = "All" | "Retainer" | "Project"
const compare: Record<Col, (a: Client, b: Client) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  invoices: (a, b) => a.invoices - b.invoices,
  billed: (a, b) => a.billed - b.billed,
  outstanding: (a, b) => a.outstanding - b.outstanding,
  days: (a, b) => a.daysToPay - b.daysToPay,
}

function PayDays({ days }: { days: number }) {
  const tone = days <= 10 ? "bg-[color:var(--chart-1)]" : days >= 20 ? "bg-[color:var(--dc-danger)]" : "bg-[color:var(--chart-2)]"
  return (
    <span className="flex items-center justify-end gap-2">
      <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-muted xl:block" aria-hidden="true">
        <span className={cn("block h-full rounded-full", tone)} style={{ width: `${Math.min(100, (days / 30) * 100)}%` }} />
      </span>
      <span className="dc-num w-14 text-right">{days} days</span>
    </span>
  )
}

export function ClientsScreen() {
  const { href, openDialog } = useOrbit()
  const router = useRouter()
  const [kind, setKind] = useState<Kind>("All")
  const [query, setQuery] = useState("")
  const [owing, setOwing] = useState(false)
  const [sort, setSort] = useState<Sort<Col>>({ key: "billed", dir: "desc" })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [firm, setFirm] = useState(false)
  const pick = usePick()
  const pointed = pick.at === null ? null : BIGGEST[pick.at]

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const dir = sort.dir === "asc" ? 1 : -1
    return CLIENTS.filter(
      (c) => (kind === "All" || c.kind === kind) && (!owing || c.outstanding > 0) && (!q || `${c.name} ${c.contact} ${c.email} ${c.city}`.toLowerCase().includes(q)),
    ).sort((a, b) => compare[sort.key](a, b) * dir)
  }, [kind, query, owing, sort])
  const pages = Math.max(1, Math.ceil(list.length / pageSize))
  const current = Math.min(page, pages - 1)
  const shown = list.slice(current * pageSize, (current + 1) * pageSize)
  const count = (k: Kind) => (k === "All" ? CLIENTS.length : CLIENTS.filter((c) => c.kind === k).length)

  return (
    <>
      <Headline
        title="Clients"
        label={pointed ? `Billed to ${pointed.name} since ${pointed.since}` : `Billed to your ${CLIENTS.length} clients, all time`}
        aside={pointed ? `${pointed.invoices} invoices, paid in ${pointed.daysToPay} days` : `${OWING.length} owe you ${money(OWED)} now`}
        figure={moneyBig(pointed ? pointed.billed : BILLED)}
        strip={
          <Bars
            items={BIGGEST_BARS}
            pick={pick}
            dense
            label="The 24 clients you have billed the most, biggest first"
            onOpen={(i) => router.push(href("client", { id: BIGGEST[i].id }))}
          />
        }
        actions={
          <>
            <Button className="font-semibold" onClick={() => openDialog("client")}>
              <UserPlus /> Add client
            </Button>
            <Button variant="outline" onClick={() => toast("Choose a CSV with name and email columns.", { description: "Orbit matches the rest for you." })}>
              <Upload /> Import
            </Button>
          </>
        }
      >
        <b>{listOf(TOP3.map((c) => c.name))}</b> are {TOP3_SHARE}% of it. <b>{FASTEST.name}</b> pays fastest, in {FASTEST.daysToPay} days.{" "}
        {firm ? (
          <>
            <b>{SLOWEST.name}</b> takes {SLOWEST.daysToPay}, and now gets a nudge every 3 days.
          </>
        ) : (
          <>
            <b>{SLOWEST.name}</b> takes {SLOWEST.daysToPay}.{" "}
            <InlineAction
              onClick={() => {
                setFirm(true)
                toast.success(`Firmer reminders for ${SLOWEST.name}`, { description: "One 3 days before the due date, then every 3 days." })
              }}
            >
              Remind them sooner
            </InlineAction>
          </>
        )}
      </Headline>

      <Body>
        <Panel flush>
          <div className="flex flex-col gap-3 border-b border-border py-3 lg:flex-row lg:items-center">
            <Tabs
              value={kind}
              onValueChange={(v) => {
                setKind(v as Kind)
                setPage(0)
              }}
            >
              <TabsList className="h-9">
                {(["All", "Retainer", "Project"] as Kind[]).map((k) => (
                  <TabsTrigger key={k} value={k} className="h-full px-3 text-[13px]">
                    {k === "All" ? "All" : `${k}s`}
                    <span className="dc-num rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] px-1.5 text-[11px] leading-4 text-muted-foreground">
                      {count(k)}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
              <SearchBox
                value={query}
                onChange={(v) => {
                  setQuery(v)
                  setPage(0)
                }}
                placeholder="Search name, contact or city"
                label="Search clients"
                className="w-full sm:w-64"
              />
              <label className="flex items-center gap-2 text-[13px] font-medium">
                <Switch
                  checked={owing}
                  onCheckedChange={(v) => {
                    setOwing(v)
                    setPage(0)
                  }}
                />
                Owes money
              </label>
            </div>
          </div>
          {shown.length === 0 ? (
            <EmptyState
              icon={UserPlus}
              title="No clients match"
              body="Try another name, or add them as a new client."
              actions={<Button onClick={() => openDialog("client")}>Add client</Button>}
            />
          ) : (
            <>
              <div className="hidden sm:block">
                <Table className="text-[14px]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <SortHead label="Client" column="name" sort={sort} onSort={setSort} />
                      <Head className="hidden lg:table-cell">Type</Head>
                      <SortHead label="Invoices" column="invoices" sort={sort} onSort={setSort} align="right" className="hidden md:table-cell" />
                      <SortHead label="Billed" column="billed" sort={sort} onSort={setSort} align="right" />
                      <SortHead label="Owes" column="outstanding" sort={sort} onSort={setSort} align="right" />
                      <SortHead label="Pays in" column="days" sort={sort} onSort={setSort} align="right" className="hidden md:table-cell" />
                      <Head className="hidden xl:table-cell">Last invoice</Head>
                      <Head className="w-12">
                        <span className="sr-only">Actions</span>
                      </Head>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shown.map((c) => (
                      <TableRow key={c.id} className="cursor-pointer" onClick={() => router.push(href("client", { id: c.id }))}>
                        <TableCell>
                          <span className="flex items-center gap-3">
                            <ClientMark name={c.name} />
                            <span className="min-w-0">
                              <Link href={href("client", { id: c.id })} onClick={(e) => e.stopPropagation()} className="block max-w-[220px] truncate font-medium hover:underline">
                                {c.name}
                              </Link>
                              <span className="block max-w-[220px] truncate text-[12px] text-muted-foreground">
                                {c.contact} · {c.email}
                              </span>
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Pill tone={c.kind === "Retainer" ? "line" : "muted"}>{c.kind}</Pill>
                        </TableCell>
                        <TableCell className="dc-num hidden text-right md:table-cell">{c.invoices}</TableCell>
                        <TableCell className="dc-num text-right">{moneyShort(c.billed)}</TableCell>
                        <TableCell className={cn("dc-num text-right", c.outstanding ? "font-semibold" : "text-muted-foreground")}>
                          {c.outstanding ? money(c.outstanding) : "—"}
                        </TableCell>
                        <TableCell className="hidden text-right md:table-cell">
                          <PayDays days={c.daysToPay} />
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground xl:table-cell">{c.lastInvoice}</TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <ClientMenu c={c} onView={() => router.push(href("client", { id: c.id }))} onInvoice={() => router.push(href("invoice-new"))} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ul className="divide-y divide-border sm:hidden">
                {shown.map((c) => (
                  <li key={c.id}>
                    <Link href={href("client", { id: c.id })} className="flex items-center gap-3 py-3 active:bg-muted">
                      <ClientMark name={c.name} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium">{c.name}</span>
                        <span className="block truncate text-[12px] text-muted-foreground">
                          {c.invoices} invoices · pays in {c.daysToPay} days
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="dc-num block text-[14px] font-semibold">{moneyShort(c.billed)}</span>
                        {c.outstanding ? <span className="dc-num block text-[12px] text-[color:var(--dc-danger)]">owes {money(c.outstanding)}</span> : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pager
                page={current}
                pageSize={pageSize}
                total={list.length}
                onPage={setPage}
                onPageSize={(n) => {
                  setPageSize(n)
                  setPage(0)
                }}
                noun="clients"
              />
            </>
          )}
        </Panel>
      </Body>
    </>
  )
}

function ClientMenu({ c, onView, onInvoice }: { c: Client; onView: () => void; onInvoice: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className={cn(flat, "text-muted-foreground")} aria-label={`Actions for ${c.name}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={onView}>
          <Eye /> View client
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onInvoice}>
          <FilePlus2 /> New invoice
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => toast.success(`Statement sent to ${c.email}`, { description: "Every invoice this year, with what is still open." })}>
          <Send /> Send statement
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => toast(`${c.name} archived`, { description: "Their invoices stay in your reports." })}>
          <Archive /> Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ClientDetailScreen() {
  return (
    <Suspense fallback={<ClientDetail c={clientById("fernwood-studio")} />}>
      <ClientFromQuery />
    </Suspense>
  )
}

function ClientFromQuery() {
  const c = clientById(useParam("id") ?? "fernwood-studio")
  return <ClientDetail key={c.id} c={c} />
}

const daysConfig = { days: { label: "Days to pay", color: "var(--chart-1)" } } satisfies ChartConfig

function ClientDetail({ c }: { c: Client }) {
  const { href } = useOrbit()
  const router = useRouter()
  const invoices = [...clientInvoices(c)].sort((a, b) => b.issuedDay - a.issuedDay)
  const payments = PAYMENTS.filter((p) => p.clientId === c.id)
  const [remind, setRemind] = useState(true)
  const [autopay, setAutopay] = useState(c.kind === "Retainer")
  const [ccAccounts, setCcAccounts] = useState(false)
  const [terms, setTerms] = useState("Net 14")
  const [note, setNote] = useState("")
  const [notes, setNotes] = useState([
    { text: "Prefers invoices on the 1st. Send to Mara, cc accounts for anything over $5k.", when: "Oct 2" },
    { text: "Agreed to a 5% rate rise from January.", when: "Sep 14" },
  ])
  const paidHistory = invoices
    .filter((i) => i.status === "Paid" && i.paidOn)
    .slice(0, 6)
    .reverse()
    .map((i, n) => ({ id: i.id, days: Math.max(2, c.daysToPay + ((n * 5) % 7) - 3) }))
  // A week-based scale that always shows the 14-day terms line.
  const daysTop = Math.max(21, Math.ceil(Math.max(0, ...paidHistory.map((p) => p.days)) / 7) * 7)

  // The strip: their invoices, oldest on the left. Point at one and the figure is that invoice.
  const strip = [...invoices].reverse()
  const pick = usePick()
  const pointed = pick.at === null ? null : strip[pick.at]
  const open = invoices.filter((i) => i.status === "Due" || i.status === "Overdue")
  const late = open.find((i) => i.status === "Overdue")
  const [reminded, setReminded] = useState(false)
  const pace =
    c.daysToPay <= 14 ? (c.daysToPay === 14 ? "right on your 14-day terms" : `${14 - c.daysToPay} inside your 14-day terms`) : `${c.daysToPay - 14} past your 14-day terms`

  return (
    <>
      <Headline
        title={c.name}
        back={{ label: "Clients", href: href("clients") }}
        label={
          pointed
            ? `${pointed.id} to ${c.name}, ${pointed.status === "Paid" ? `paid ${pointed.paidOn ?? ""}`.trim() : pointed.note.toLowerCase()}`
            : `Billed to ${c.name} since ${c.since}`
        }
        aside={pointed ? `Sent ${pointed.issued}` : `${c.kind}, ${c.invoices} invoices`}
        figure={moneyBig(pointed ? pointed.amount : c.billed)}
        strip={
          <Bars
            items={strip.map((i) => ({ key: i.id, value: i.amount, label: `${i.id}, ${money(i.amount)}, ${i.status.toLowerCase()}`, name: i.id.slice(4) }))}
            pick={pick}
            slots={12}
            label={`The last ${strip.length} invoices to ${c.name}, oldest first`}
            onOpen={(i) => router.push(href("invoice", { id: strip[i].id }))}
          />
        }
        actions={
          <>
            <Button className="font-semibold" nativeButton={false} render={<Link href={href("invoice-new")} />}>
              <FilePlus2 /> New invoice
            </Button>
            <Button variant="outline" onClick={() => toast("Edit opens the client form with these details.")}>
              <Pencil /> Edit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => toast.success(`Statement sent to ${c.email}`)}>
                  <Send /> Send statement
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success("Client portal link copied")}>
                  <Link2 /> Copy portal link
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast(`${c.name} archived`)}>
                  <Archive /> Archive client
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      >
        {c.outstanding ? (
          <>
            <b>Owes you {money(c.outstanding)}</b> now
            {open[0] ? (
              <>
                , on <Link href={href("invoice", { id: open[0].id })}>{open[0].id}</Link>
                {late ? `, ${TODAY_DAY - late.dueDay} days late` : `, due ${open[0].due}`}
              </>
            ) : null}
            .{" "}
          </>
        ) : (
          <>
            <b>All paid up.</b>{" "}
          </>
        )}
        Pays in <b>{c.daysToPay} days</b> on average, {pace}.{" "}
        {late ? (
          reminded ? (
            <>A reminder went to {c.contact} just now.</>
          ) : (
            <InlineAction
              onClick={() => {
                setReminded(true)
                toast.success(`Reminder sent to ${c.contact}`, { description: `${late.id}, ${money(late.amount)}` })
              }}
            >
              Send a reminder
            </InlineAction>
          )
        ) : null}
      </Headline>

      <Body>
        <div className="grid items-start gap-x-[clamp(28px,5vw,80px)] gap-y-11 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Panel flush>
            <Tabs defaultValue="invoices" className="gap-0">
              <div className="border-b border-border py-3">
                <TabsList className="h-9">
                  <TabsTrigger value="invoices" className="h-full px-3 text-[13px]">
                    <FileText /> Invoices
                  </TabsTrigger>
                  <TabsTrigger value="payments" className="h-full px-3 text-[13px]">
                    Payments
                  </TabsTrigger>
                  <TabsTrigger value="notes" className="h-full px-3 text-[13px]">
                    <StickyNote /> Notes
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="invoices">
                <Table className="text-[14px]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <Head>Invoice</Head>
                      <Head className="hidden sm:table-cell">Issued</Head>
                      <Head>Status</Head>
                      <Head className="text-right">Amount</Head>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((inv) => (
                      <TableRow key={inv.id} className="cursor-pointer" onClick={() => router.push(href("invoice", { id: inv.id }))}>
                        <TableCell>
                          <span className="dc-num block font-medium">{inv.id}</span>
                          <span className={cn("block text-[12px]", inv.status === "Overdue" ? "text-[color:var(--dc-danger)]" : "text-muted-foreground")}>{inv.note}</span>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">{inv.issued}</TableCell>
                        <TableCell>
                          <StatusPill status={inv.status} />
                        </TableCell>
                        <TableCell className="dc-num text-right font-medium">{money(inv.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex items-center justify-between gap-3 border-t border-border py-3 text-[13px] text-muted-foreground">
                  <span>
                    Last {invoices.length} of {c.invoices} invoices
                  </span>
                  <Link href={href("invoices", { client: c.id })} className="font-medium text-foreground hover:underline">
                    See them all in Invoices
                  </Link>
                </div>
              </TabsContent>
              <TabsContent value="payments">
                {payments.length ? (
                  <ul className="divide-y divide-border">
                    {payments.map((p) => (
                      <li key={p.id} className="flex items-center gap-3 py-3 text-[14px]">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">
                            {p.method} <span className="font-normal text-muted-foreground">· {p.detail}</span>
                          </span>
                          <span className="block text-[12px] text-muted-foreground">
                            {p.date} · {p.invoiceId}
                          </span>
                        </span>
                        <Pill tone={p.status === "Succeeded" ? "hl" : p.status === "Pending" ? "line" : "muted"}>{p.status}</Pill>
                        <span className="dc-num w-24 text-right font-medium">{money(p.amount)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={FileText}
                    title="No payments through Orbit yet"
                    body={`${c.name} paid by bank transfer outside Orbit. Record those payments so reports stay right.`}
                  />
                )}
              </TabsContent>
              <TabsContent value="notes" className="pt-5">
                <form
                  className="grid gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!note.trim()) return
                    setNotes((n) => [{ text: note.trim(), when: "Just now" }, ...n])
                    setNote("")
                  }}
                >
                  <Textarea aria-label="New note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Something to remember about ${c.name}…`} rows={3} />
                  <Button type="submit" variant="outline" size="sm" className="justify-self-end" disabled={!note.trim()}>
                    Add note
                  </Button>
                </form>
                <ul className="mt-4 grid gap-3">
                  {notes.map((n, i) => (
                    <li key={i} className="rounded-[calc(var(--radius)+2px)] bg-muted/60 px-3 py-2.5 text-[14px]">
                      <p>{n.text}</p>
                      <p className="mt-1 text-[12px] text-muted-foreground">Ada Ruiz · {n.when}</p>
                    </li>
                  ))}
                </ul>
              </TabsContent>
            </Tabs>
          </Panel>

          <aside className="grid gap-9">
            <Panel title="Contact">
              <dl className="divide-y divide-border">
                <Field label="Person">{c.contact}</Field>
                <Field label="Email">
                  <a href={`mailto:${c.email}`} className="inline-flex max-w-[180px] items-center gap-1 truncate hover:underline">
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" /> {c.email}
                  </a>
                </Field>
                <Field label="City">{c.city}</Field>
                <Field label="Billed in">{c.currency}</Field>
                <Field label="Client since">{c.since}</Field>
              </dl>
            </Panel>
            <Panel title="Billing preferences">
              <div className="grid gap-3 text-[14px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Payment terms</span>
                  <SimpleSelect
                    label="Payment terms"
                    size="sm"
                    value={terms}
                    onChange={setTerms}
                    options={opts("Due on receipt", "Net 7", "Net 14", "Net 30")}
                    className="w-[132px]"
                  />
                </div>
                <label className="flex items-center justify-between gap-3">
                  <span>Automatic reminders</span>
                  <Switch checked={remind} onCheckedChange={setRemind} />
                </label>
                <label className="flex items-center justify-between gap-3">
                  <span>Charge card on file</span>
                  <Switch checked={autopay} onCheckedChange={setAutopay} />
                </label>
                <label className="flex items-center justify-between gap-3">
                  <span>Copy accounts on invoices</span>
                  <Switch checked={ccAccounts} onCheckedChange={setCcAccounts} />
                </label>
              </div>
            </Panel>
            {paidHistory.length > 1 ? (
              <Panel title="How fast they pay" description="Days from sending to paid, last invoices">
                <ChartContainer config={daysConfig} className="aspect-auto h-[150px] w-full">
                  <BarChart data={paidHistory} margin={{ left: -12, right: 4, top: 8 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="id" tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(4)} tickMargin={6} />
                    <YAxis tickLine={false} axisLine={false} width={36} domain={[0, daysTop]} ticks={[0, 7, 14, 21, 28].filter((t) => t <= daysTop)} />
                    <ReferenceLine
                      y={14}
                      stroke="var(--muted-foreground)"
                      strokeDasharray="4 4"
                      label={{ value: "Terms", position: "insideTopRight", fontSize: 11, fill: "var(--muted-foreground)" }}
                    />
                    <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTip format={(v) => `${v} days`} />} />
                    <Bar dataKey="days" name="Paid in" fill="var(--color-days)" radius={[3, 3, 0, 0]} maxBarSize={22} animationDuration={500} />
                  </BarChart>
                </ChartContainer>
              </Panel>
            ) : null}
          </aside>
        </div>
      </Body>
    </>
  )
}
