"use client"

// Overview: the money paid to you this month, as wide as the screen. The twelve bars under it are the last
// twelve months: point at one and the figure rolls to that month, click to keep it. One sentence carries the
// rest (what is on its way, what is late), and the lists start where the color ends.
import { BellRing, CircleDollarSign, Eye, FileText, TrendingDown, TrendingUp, Wallet } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { useOrbit } from "./context"
import { Head } from "./controls"
import { INVOICES, OPEN, OUTSTANDING, OVERDUE, PAID_MONTHS, PAID_NOV, PAYOUT, TODAY_DAY, clientById, listOf, money, moneyShort } from "./data"
import { Bars, Headline, InlineAction, usePick } from "./headline"
import { Body, ClientMark, Panel, StatusPill } from "./ui"

const NOW = PAID_MONTHS.length - 1
const BARS = PAID_MONTHS.map((m) => ({ key: `${m.short}${m.year}`, value: m.amount, label: `${m.long} ${m.year}, ${moneyShort(m.amount)}`, name: m.short, short: m.short[0] }))
// The late ones first, then by due date.
const COMING = [...OPEN].sort((a, b) => Number(b.status === "Overdue") - Number(a.status === "Overdue") || a.dueDay - b.dueDay)

export function OverviewScreen() {
  const { href } = useOrbit()
  const pick = usePick(NOW)
  const [reminded, setReminded] = useState(false)
  const at = pick.at ?? NOW
  const month = PAID_MONTHS[at]
  const before = PAID_MONTHS[at - 1]
  const change = before ? (month.amount / before.amount - 1) * 100 : null
  const late = OVERDUE.map((i) => ({ name: clientById(i.clientId).name, days: TODAY_DAY - i.dueDay })).sort((a, b) => a.days - b.days)

  return (
    <>
      <Headline
        title="Overview"
        size="full"
        live={at === NOW}
        label={
          <>
            Paid to you in {month.long}
            {at === NOW ? ", so far" : ` ${month.year}`}
          </>
        }
        aside={
          change !== null ? (
            <>
              {change >= 0 ? <TrendingUp aria-hidden="true" /> : <TrendingDown aria-hidden="true" />}
              {change >= 0 ? "Up" : "Down"} {Math.abs(change).toFixed(1)}% on {before.long}
            </>
          ) : (
            `${month.invoices} invoices`
          )
        }
        figure={moneyShort(month.amount)}
        strip={<Bars items={BARS} pick={pick} label="Paid to you, the last twelve months" />}
      >
        <b>{moneyShort(OUTSTANDING)}</b> more is on its way from <Link href={href("invoices", { status: "Due" })}>{OPEN.length} invoices</Link>.{" "}
        {reminded ? (
          <>
            <b>{late.length} reminders</b> went out just now, each with a payment link.
          </>
        ) : (
          <>
            <b>{late.length} are late</b>: {late.map((l, i) => `${l.name} by ${l.days}${i ? "" : " days"}`).join(" and ")}.{" "}
            <InlineAction
              onClick={() => {
                setReminded(true)
                toast.success(`${late.length} reminders sent`, { description: listOf(late.map((l) => l.name)) })
              }}
            >
              Remind both
            </InlineAction>
          </>
        )}
      </Headline>

      <Body>
        <div className="grid gap-x-[clamp(28px,5vw,80px)] gap-y-11 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <ComingIn />
          <JustIn />
          <RecentInvoices />
          <Activity />
        </div>
      </Body>
    </>
  )
}

function ComingIn() {
  const { href } = useOrbit()
  const router = useRouter()
  return (
    <Panel
      id="oa-coming"
      title="Coming in"
      description={`${money(OUTSTANDING)} across ${OPEN.length} invoices`}
      flush
      action={
        <Link href={href("invoices", { status: "Due" })} className="text-[14px] underline underline-offset-4">
          All open invoices
        </Link>
      }
    >
      <ul className="oa-rows">
        {COMING.map((inv) => {
          const c = clientById(inv.clientId)
          const late = inv.status === "Overdue"
          return (
            <li key={inv.id} data-late={late}>
              <Link href={href("invoice", { id: inv.id })} className="oa-who">
                {c.name}
              </Link>
              <span className="oa-id">{inv.id}</span>
              <span className="oa-note">{late ? inv.note : `Due ${inv.due}`}</span>
              <span className="oa-sum">{money(inv.amount)}</span>
              {late ? (
                <Button variant="outline" size="sm" onClick={() => toast.success(`Reminder sent to ${c.contact}`, { description: `${inv.id}, ${money(inv.amount)}` })}>
                  Remind
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => router.push(href("invoice", { id: inv.id }))}>
                  Open
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

function JustIn() {
  const { href } = useOrbit()
  return (
    <Panel id="oa-in" title="Just in" description="The last five payments" flush bodyClassName="flex h-full flex-col">
      <ul className="oa-rows" data-cols="3">
        {PAID_NOV.slice(0, 5).map((inv) => (
          <li key={inv.id}>
            <Link href={href("invoice", { id: inv.id })} className="oa-who">
              {clientById(inv.clientId).name}
            </Link>
            <span className="oa-note">{inv.paidOn === "Nov 24" ? "Today" : inv.paidOn}</span>
            <span className="oa-sum">{money(inv.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2.5 pt-4 text-[14px] text-muted-foreground">
        <Wallet className="size-4" aria-hidden="true" />
        <span>
          <span className="font-semibold text-foreground tabular-nums">{money(PAYOUT.amount)}</span> reaches {PAYOUT.bank} on {PAYOUT.date}
        </span>
      </p>
    </Panel>
  )
}

function RecentInvoices() {
  const { href } = useOrbit()
  const router = useRouter()
  const recent = [...INVOICES].sort((a, b) => b.issuedDay - a.issuedDay || b.id.localeCompare(a.id)).slice(0, 6)
  return (
    <Panel
      id="oa-recent"
      title="Recent invoices"
      description="The last six you created"
      flush
      action={
        <Link href={href("invoices")} className="text-[14px] underline underline-offset-4">
          All invoices
        </Link>
      }
    >
      <Table className="text-[14px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <Head>Invoice</Head>
            <Head>Client</Head>
            <Head className="hidden sm:table-cell">Due</Head>
            <Head>Status</Head>
            <Head className="text-right">Amount</Head>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recent.map((inv) => {
            const c = clientById(inv.clientId)
            return (
              <TableRow key={inv.id} className="cursor-pointer" onClick={() => router.push(href("invoice", { id: inv.id }))}>
                <TableCell>
                  <Link href={href("invoice", { id: inv.id })} className="dc-num font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                    {inv.id}
                  </Link>
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-2.5">
                    <ClientMark name={c.name} className="size-7 text-[10px]" />
                    <span className="max-w-[160px] truncate">{c.name}</span>
                  </span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{inv.due}</TableCell>
                <TableCell>
                  <StatusPill status={inv.status} />
                </TableCell>
                <TableCell className="dc-num text-right font-medium">{money(inv.amount)}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Panel>
  )
}

const EVENTS = [
  { icon: CircleDollarSign, text: "Tidewater Co. paid INV-1028", meta: "$2,480.00 by card", time: "2h ago", tone: "paid" },
  { icon: Eye, text: "Kato & Lee opened INV-1041", meta: "Third time this week", time: "5h ago" },
  { icon: FileText, text: "You drafted INV-1033 for Mossgrove Architects", meta: "$3,900.00, not sent", time: "Nov 21" },
  { icon: BellRing, text: "Reminder sent to Halcyon", meta: "INV-1037, due Dec 2", time: "Nov 23" },
  { icon: Wallet, text: "Payout of $6,214.40 started", meta: `To ${PAYOUT.bank}`, time: "Nov 23" },
]

function Activity() {
  return (
    <Panel id="oa-activity" title="Activity" description="What happened on your invoices">
      <ol className="relative grid gap-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-border">
        {EVENTS.map((e) => (
          <li key={e.text} className="relative flex gap-3">
            <span
              className={cn(
                "z-10 grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground",
                e.tone === "paid" && "border-transparent bg-[color:var(--dc-highlight)] text-[color:var(--dc-highlight-fg)]",
              )}
            >
              <e.icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-[14px] leading-snug font-medium">{e.text}</p>
              <p className="text-[12px] text-muted-foreground">
                {e.meta} · {e.time}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
