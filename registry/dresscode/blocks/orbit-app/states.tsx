"use client"

// Two screens for when there is nothing to show yet. Recurring invoices before the first retainer: the money
// you still bill by hand every month, over the three clients it comes from. Set one up and the figure drops.
// And the 404 page: the figure is 404 until you point at a place to go, then it is how much is waiting there.
import { ArrowLeft, FileText, Repeat, Search, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { useOrbit } from "./context"
import { FormField, SimpleSelect, opts } from "./controls"
import { dialogCard, dialogFooter } from "./dialogs"
import { CLIENTS, INVOICES, PAYMENTS, clientById, listOf, money, moneyBig } from "./data"
import { Headline, Parts, usePick } from "./headline"
import { Body, ClientMark, LogoMark, Panel, Pill, StatusPill, accentRadio, choiceLabel } from "./ui"

const SUGGESTED = [
  { id: "fernwood-studio", amount: 4200, pattern: "8 of the last 9 months" },
  { id: "halcyon", amount: 1500, pattern: "Every month since Nov 2024" },
  { id: "alder-coffee", amount: 1050, pattern: "Every month since Dec 2024" },
]

export function RecurringScreen() {
  const [open, setOpen] = useState(false)
  const [preset, setPreset] = useState(SUGGESTED[0])
  // The clients whose retainer is set up in this visit.
  const [running, setRunning] = useState<string[]>([])
  const pick = usePick()
  const start = (s = SUGGESTED.find((x) => !running.includes(x.id)) ?? SUGGESTED[0]) => {
    setPreset(s)
    setOpen(true)
  }
  const left = SUGGESTED.filter((s) => !running.includes(s.id))
  const done = SUGGESTED.filter((s) => running.includes(s.id))
  const pointed = pick.at === null ? null : SUGGESTED[pick.at]
  const names = (list: typeof SUGGESTED) => listOf(list.map((s) => clientById(s.id).name))
  const sum = (list: typeof SUGGESTED) => list.reduce((t, s) => t + s.amount, 0)

  return (
    <>
      <Headline
        title="Recurring invoices"
        label={
          pointed
            ? `${clientById(pointed.id).name}, ${pointed.pattern.toLowerCase()}`
            : left.length
              ? "You still bill this by hand every month"
              : "Left to bill by hand every month"
        }
        aside={
          pointed
            ? running.includes(pointed.id)
              ? "Bills itself from Dec 1"
              : "Not set up"
            : done.length
              ? `${done.length} of ${SUGGESTED.length} bill themselves`
              : "No retainers yet"
        }
        figure={moneyBig(pointed ? pointed.amount : sum(left))}
        strip={
          <Parts
            items={SUGGESTED.map((s) => {
              const on = running.includes(s.id)
              const name = clientById(s.id).name
              return {
                key: s.id,
                value: s.amount,
                name,
                sum: `${moneyBig(s.amount)} a month`,
                label: `${name}, ${moneyBig(s.amount)} a month, ${on ? "bills itself" : "not set up"}`,
                tone: on ? undefined : ("draft" as const),
              }
            })}
            pick={pick}
            label="The clients you bill the same amount every month"
            onOpen={(i) => start(SUGGESTED[i])}
          />
        }
        actions={
          <>
            <Button className="font-semibold" onClick={() => start()}>
              <Repeat /> New retainer
            </Button>
            <Button variant="outline" onClick={() => toast("Upload a CSV from your old tool.", { description: "We match clients, amounts and schedules." })}>
              <Upload /> Import from another tool
            </Button>
          </>
        }
      >
        {done.length === 0 ? (
          <>
            <b>{names(left)}</b> get the same invoice from you each month. Make them retainers and Orbit writes, sends and chases them for you.
          </>
        ) : left.length ? (
          <>
            <b>{moneyBig(sum(done))}</b> a month bills itself from Dec 1. <b>{names(left)}</b> still {left.length === 1 ? "waits" : "wait"} for you.
          </>
        ) : (
          <>
            <b>All three</b> bill themselves from Dec 1: {moneyBig(sum(done))} a month you no longer write by hand.
          </>
        )}
      </Headline>

      <Body>
        <Panel title="The same invoice, every month" description="Orbit found these in what you already send." flush>
          <ul>
            {SUGGESTED.map((s) => {
              const c = clientById(s.id)
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 border-b border-border py-3.5">
                  <ClientMark name={c.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{c.name}</span>
                    <span className="block text-[13px] text-muted-foreground">{s.pattern}</span>
                  </span>
                  <span className="dc-num text-[15px] font-semibold">
                    {money(s.amount)}
                    <span className="font-sans text-[13px] font-normal text-muted-foreground"> a month</span>
                  </span>
                  {running.includes(s.id) ? (
                    <Pill tone="hl">Bills itself from Dec 1</Pill>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => start(s)}>
                      Set up
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="How a retainer works">
          <ol className="oa-steps">
            {[
              { t: "Pick a client and an amount", b: "Line items, tax and notes, like any invoice. Change them later and the next one follows." },
              { t: "Choose when it goes out", b: "Monthly on the 1st, every two weeks, or each quarter. Pause it any time." },
              { t: "Orbit does the rest", b: "Sends it, runs your reminder plan, and charges the card on file if the client allowed it." },
            ].map((s, i) => (
              <li key={s.t}>
                <b className="dc-h">{i + 1}</b>
                <p className="mt-3 text-[15px] font-semibold">{s.t}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{s.b}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </Body>

      <RetainerDialog
        key={preset.id + String(open)}
        open={open}
        onOpenChange={setOpen}
        preset={preset}
        onStart={(id) => setRunning((all) => (SUGGESTED.some((s) => s.id === id) && !all.includes(id) ? [...all, id] : all))}
      />
    </>
  )
}

function RetainerDialog({
  open,
  onOpenChange,
  preset,
  onStart,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  preset: (typeof SUGGESTED)[number]
  onStart: (clientId: string) => void
}) {
  const [clientId, setClientId] = useState(preset.id)
  const [amount, setAmount] = useState(preset.amount.toFixed(2))
  const [every, setEvery] = useState("Month")
  const [day, setDay] = useState("1st")
  const [first, setFirst] = useState("Dec 1, 2026")
  const [mode, setMode] = useState<"send" | "draft">("send")
  const valid = Number(amount) > 0
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogCard}>
        <DialogHeader>
          <DialogTitle className="dc-h text-[19px]">Set up a retainer</DialogTitle>
          <DialogDescription>Orbit creates this invoice on schedule until you stop it.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <FormField label="Client" htmlFor="rt-client">
            <SimpleSelect id="rt-client" value={clientId} onChange={setClientId} options={CLIENTS.slice(0, 14).map((c) => ({ value: c.id, label: c.name }))} className="w-full" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Amount" htmlFor="rt-amount" error={valid ? null : "Enter an amount above zero."}>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground">$</span>
                <Input id="rt-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="dc-num pl-6" aria-invalid={!valid} />
              </div>
            </FormField>
            <FormField label="First invoice" htmlFor="rt-first">
              <Input id="rt-first" value={first} onChange={(e) => setFirst(e.target.value)} />
            </FormField>
            <FormField label="Every" htmlFor="rt-every">
              <SimpleSelect id="rt-every" value={every} onChange={setEvery} options={opts("Week", "Two weeks", "Month", "Quarter")} className="w-full" />
            </FormField>
            <FormField label="On the" htmlFor="rt-day">
              <SimpleSelect id="rt-day" value={day} onChange={setDay} options={opts("1st", "15th", "Last day")} className="w-full" />
            </FormField>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-[13px] font-medium">Each time</legend>
            <RadioGroup name="retainer-mode" value={mode} onValueChange={(v) => setMode(v as typeof mode)} aria-label="Each time" className="gap-2">
              {(
                [
                  ["send", "Send it automatically", "Best when the amount never changes."],
                  ["draft", "Create a draft for me to check", "You get an email to review and send."],
                ] as const
              ).map(([v, t, b]) => (
                <Label
                  key={v}
                  className={cn(
                    choiceLabel,
                    "flex cursor-pointer items-start gap-3 rounded-[calc(var(--radius)+2px)] border border-border px-3 py-2.5 has-data-checked:border-[color:var(--dc-accent)] has-data-checked:bg-[color:color-mix(in_oklab,var(--dc-accent)_6%,transparent)]",
                  )}
                >
                  <RadioGroupItem value={v} className={cn(accentRadio, "mt-1")} />
                  <span>
                    <span className="block text-[14px] font-medium">{t}</span>
                    <span className="block text-[12px] text-muted-foreground">{b}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </fieldset>
        </div>
        <DialogFooter className={dialogFooter}>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button
            className="font-semibold"
            disabled={!valid}
            onClick={() => {
              onOpenChange(false)
              onStart(clientId)
              toast.success(`Retainer for ${clientById(clientId).name} set up`, {
                description: `${money(Number(amount))} every ${every.toLowerCase()} on the ${day}, starting ${first}.`,
              })
            }}
          >
            Start retainer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function NotFoundScreen() {
  const { href } = useOrbit()
  const router = useRouter()
  const pick = usePick()
  const [q, setQ] = useState("")
  const query = q.trim().toLowerCase()
  const invoices = query ? INVOICES.filter((i) => `${i.id} ${clientById(i.clientId).name}`.toLowerCase().includes(query)).slice(0, 4) : []
  const clients = query ? CLIENTS.filter((c) => `${c.name} ${c.contact}`.toLowerCase().includes(query)).slice(0, 3) : []
  // Where to go instead. Point at one and the figure is how much is waiting there.
  const places = [
    { key: "invoices", name: "Invoices", count: INVOICES.length, to: href("invoices") },
    { key: "clients", name: "Clients", count: CLIENTS.length, to: href("clients") },
    { key: "payments", name: "Payments", count: PAYMENTS.length, to: href("payments") },
  ]
  const place = pick.at === null ? null : places[pick.at]
  return (
    <>
      <header className="oa-top oa-band dc-band">
        <Link href={href("overview")} className="oa-brand">
          <LogoMark /> <span className="dc-h">Orbit</span>
        </Link>
        <div className="oa-tools">
          <Button variant="outline" nativeButton={false} render={<Link href={href("overview")} />}>
            <ArrowLeft /> Back to Orbit
          </Button>
        </div>
      </header>
      <Headline
        title="Page not found"
        size="full"
        label={place ? `${place.name} you can open instead` : "This page is not here"}
        aside={place ? "It may be one of them" : "Error 404"}
        figure={place ? String(place.count) : "404"}
        strip={
          <Parts
            items={places.map((p) => ({ key: p.key, value: 1, name: p.name, sum: `${p.count} to look through`, label: `${p.name}: ${p.count} to look through` }))}
            pick={pick}
            label="Places to go instead"
            onOpen={(i) => router.push(places[i].to)}
          />
        }
        actions={
          <>
            <Button className="font-semibold" nativeButton={false} render={<Link href={href("overview")} />}>
              Go to overview
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href={href("invoices")} />}>
              See all invoices
            </Button>
          </>
        }
      >
        The link may be old, or the invoice it pointed to was deleted. <b>Search for it</b> below, or point at a place to start from.
      </Headline>

      <Body>
        <Panel title="Search for it" description="By invoice number or client name">
          <div className="relative w-full max-w-[520px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search invoices and clients"
              placeholder="INV-1041, or Kato"
              className="h-11 bg-[color:var(--card)] pl-9 text-[16px]"
            />
          </div>
          {query ? (
            invoices.length + clients.length === 0 ? (
              <p className="pt-4 text-[15px] text-muted-foreground">Nothing for “{q}”.</p>
            ) : (
              <ul className="max-w-[520px] pt-2">
                {invoices.map((i) => (
                  <li key={i.id} className="border-b border-border">
                    <Link href={href("invoice", { id: i.id })} className="flex items-center gap-3 py-3 text-[15px] hover:bg-muted">
                      <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                      <span className="dc-num font-semibold">{i.id}</span>
                      <span className="min-w-0 flex-1 truncate text-muted-foreground">{clientById(i.clientId).name}</span>
                      <StatusPill status={i.status} />
                    </Link>
                  </li>
                ))}
                {clients.map((c) => (
                  <li key={c.id} className="border-b border-border">
                    <Link href={href("client", { id: c.id })} className="flex items-center gap-3 py-3 text-[15px] hover:bg-muted">
                      <ClientMark name={c.name} className="size-6 text-[9px]" />
                      <span className="font-semibold">{c.name}</span>
                      <span className="truncate text-muted-foreground">{c.contact}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </Panel>
      </Body>
    </>
  )
}
