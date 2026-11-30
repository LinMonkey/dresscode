// Proof without made-up proof: who Orbit is for, the product's terms in four numbers, and what
// customers say. No logo wall, no results nobody measured, no star ratings. The quotes are sample
// content for the template; replace them with real ones from your customers, or leave the section out.
import { Quote } from "lucide-react"

import { Avatar, Container, Section, SectionHeading } from "./shared"

const MADE_FOR = ["Photographers", "Translators", "Architects", "Illustrators", "Developers", "Copywriters", "Consultants"]

/** Who it is for: the trades that bill for their time, in place of a wall of customer logos. */
export function MadeFor() {
  return (
    <section aria-labelledby="madefor-title" className="py-12">
      <Container>
        <h2 id="madefor-title" className="text-center text-[15px] text-balance text-muted-foreground">
          For anyone who sends an invoice when the job is done
        </h2>
        {/* Dots only where the line fits on one row (xl); where it wraps, a dot would end a line. */}
        <ul className="dc-h mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[19px] text-foreground/80 sm:text-[22px] xl:gap-x-3">
          {MADE_FOR.map((m, i) => (
            <li key={m} className="inline-flex items-center gap-3">
              {m}
              {i < MADE_FOR.length - 1 ? (
                <span aria-hidden="true" className="hidden text-muted-foreground xl:inline">
                  ·
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

// Facts about the product itself (its plans, fees and payouts), so nothing here claims a result.
const FACTS = [
  { value: "$0", label: "for your first three clients, with no time limit" },
  { value: "2.9% + 30¢", label: "per card payment; bank transfers 0.8%, capped at $5" },
  { value: "2 days", label: "for a payment to reach your bank, on working days" },
  { value: "30", label: "currencies to bill in, paid out in yours" },
]

/** The product's terms in four numbers. */
export function Facts() {
  return (
    <section aria-labelledby="facts-title" className="py-16 sm:py-20">
      <Container>
        <h2 id="facts-title" className="sr-only">
          Orbit in four numbers
        </h2>
        <dl className="grid gap-px overflow-hidden rounded-[var(--dc-radius-card)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.value} className="flex flex-col-reverse justify-end bg-background p-7">
              <dt className="mt-3 text-[15px] leading-snug text-muted-foreground">{f.label}</dt>
              <dd className="dc-h text-[40px] leading-none text-[color:var(--dc-accent)] tabular-nums sm:text-[44px]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}

const QUOTES = [
  {
    quote: "I used to spend Friday afternoons chasing invoices. Now Orbit does it in a tone I would actually use, and clients pay faster.",
    name: "Maya Lindqvist",
    role: "Founder, Fernwood Studio",
    initials: "ML",
  },
  {
    quote: "The forecast alone is worth it. I know in the first week whether the month is fine.",
    name: "Tom Okafor",
    role: "Partner, Kato & Lee",
    initials: "TO",
  },
  {
    quote: "Setting it up took one coffee. Every invoice since has taken about a minute.",
    name: "Priya Raman",
    role: "Freelance product designer",
    initials: "PR",
  },
]

export function Testimonials() {
  const [lead, ...rest] = QUOTES
  return (
    <Section id="customers" labelledBy="quotes-title">
      <Container>
        <SectionHeading id="quotes-title" kicker="Customers" title="Fewer awkward emails, more paid invoices" />
        <div className="mt-14 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <figure className="dc-card flex flex-col justify-between p-8">
            <div>
              <Quote className="size-8 text-[color:var(--dc-accent)]" aria-hidden="true" />
              <blockquote className="dc-h mt-5 text-[24px] leading-snug sm:text-[28px]">“{lead.quote}”</blockquote>
            </div>
            <figcaption className="mt-8 flex items-center gap-3">
              <Avatar initials={lead.initials} />
              <span>
                <span className="block font-semibold">{lead.name}</span>
                <span className="block text-sm text-muted-foreground">{lead.role}</span>
              </span>
            </figcaption>
          </figure>
          <div className="grid gap-4">
            {rest.map((q) => (
              <figure key={q.name} className="dc-card p-6">
                <blockquote className="text-[16px] leading-relaxed">“{q.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Avatar initials={q.initials} />
                  <span>
                    <span className="block font-semibold">{q.name}</span>
                    <span className="block text-sm text-muted-foreground">{q.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
