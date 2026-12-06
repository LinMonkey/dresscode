"use client"

// Use cases: one tab each for freelancers, studios and agencies, with what Orbit does for them and
// one number on a photograph of that kind of work.
import { Check } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { Photo, type PhotoName } from "./photos"
import { Container, Section, SectionHeading } from "./shared"

const CASES: { id: string; label: string; title: string; body: string; points: string[]; stat: { value: string; label: string }; photo: PhotoName }[] = [
  {
    id: "freelancers",
    label: "Freelancers",
    title: "Stop being your own accounts department",
    body: "Send the invoice from your phone when the job is done, and let Orbit do the chasing while you start the next one.",
    points: ["Invoices in a minute, even on your phone", "Reminders that keep the client relationship warm", "A tax-ready export every quarter"],
    stat: { value: "3 reminders", label: "before, on and after the due date, in your words" },
    photo: "workshop",
  },
  {
    id: "studios",
    label: "Studios",
    title: "One place for every client and retainer",
    body: "Recurring invoices bill your retainers, the forecast shows the month ahead, and everyone on the team sees the same numbers.",
    points: ["Recurring invoices for retainers", "Roles for partners and your bookkeeper", "A forecast you can plan hiring on"],
    stat: { value: "$9,860", label: "still on its way in November, from five open invoices" },
    photo: "receipt",
  },
  {
    id: "agencies",
    label: "Agencies",
    title: "Bill many clients in many currencies",
    body: "Separate brands, currencies and payment terms per client, with approvals before anything goes out.",
    points: ["Multiple brands and invoice designs", "30 currencies with local payment methods", "Approvals and an audit log"],
    stat: { value: "30", label: "currencies, paid out in yours" },
    photo: "street",
  },
]

export function UseCases() {
  return (
    <Section labelledBy="cases-title">
      <Container>
        <SectionHeading id="cases-title" kicker="Use cases" title="Built for people who bill for their time" />
        <Tabs defaultValue="studios" className="mt-12 items-start">
          <TabsList className="h-11! p-1">
            {CASES.map((c) => (
              <TabsTrigger key={c.id} value={c.id} className="h-full px-4 text-[15px] text-foreground/75">
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {CASES.map((c) => (
            <TabsContent key={c.id} value={c.id} className="mt-8 w-full">
              <div className="dc-card grid gap-8 p-4 sm:p-6 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-12 lg:p-6 lg:pl-12">
                <div>
                  <h3 className="dc-h text-[26px] leading-tight sm:text-[32px]">{c.title}</h3>
                  <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{c.body}</p>
                  <ul className="mt-6 space-y-3">
                    {c.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <Check className="mt-0.5 size-5 shrink-0 text-[color:var(--dc-accent)]" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                {/* The number on the tab's photograph, white on a dark fade so it reads on any theme. */}
                <div className="relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-[var(--dc-radius-card)] p-7 text-white lg:aspect-[5/4]">
                  <div className="absolute inset-0 -z-10">
                    <Photo name={c.photo} sizes="(min-width: 1024px) 40vw, 100vw" />
                  </div>
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div>
                    <p className="dc-h text-[48px] leading-none tabular-nums">{c.stat.value}</p>
                    <p className="mt-3 max-w-[280px] text-[16px] text-white/90">{c.stat.label}</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </Container>
    </Section>
  )
}
