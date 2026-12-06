// Proof without made-up proof: who Orbit is for, the product's terms in four numbers, and what
// customers say. No logo wall, no results nobody measured, no star ratings. The quotes are sample
// content for the template (the first two from Ruiz Studio, the sample studio of the hero and the dashboard);
// replace them with real ones from your customers, or leave the section out.
import { Quote } from "lucide-react"
import type { CSSProperties } from "react"

import { Avatar, Container, Kicker, Section, SectionHeading } from "./shared"

// Who it is for, said in one sentence instead of a wall of customer logos. Its first half names the
// trades, its second half (muted) says what they share. As it scrolls through the screen it lights up
// line by line (motion.tsx); with reduced motion it simply sits there in two tones.
const FOR_TRADES = "Orbit is for photographers, translators, architects, illustrators, developers and copywriters:"
const FOR_REST = "anyone who sends an invoice when the job is done, and would rather not write the reminder."

const words = (text: string, muted = false) =>
  text.split(" ").map((w, i) => (
    <span key={i} className={muted ? "text-muted-foreground" : undefined}>
      {w}{" "}
    </span>
  ))

/** The statement under the hero: who Orbit is for. */
export function MadeFor() {
  return (
    <Section labelledBy="madefor-title" space="airy">
      <Container>
        <Kicker as="h2" id="madefor-title">
          Who it is for
        </Kicker>
        <p className="orbit-words dc-h mt-6 max-w-[1060px] text-[28px] leading-[1.16] font-medium sm:text-[38px] lg:text-[44px]">
          {words(FOR_TRADES)}
          {words(FOR_REST, true)}
        </p>
      </Container>
    </Section>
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
    <section aria-labelledby="facts-title" className="py-12 sm:py-16">
      <Container>
        <h2 id="facts-title" className="sr-only">
          Orbit in four numbers
        </h2>
        <dl className="grid gap-px overflow-hidden rounded-[var(--dc-radius-card)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <div key={f.value} data-reveal="" style={{ "--d": `${i * 90}ms` } as CSSProperties} className="flex flex-col-reverse justify-end bg-background p-7">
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
    name: "Ada Ruiz",
    role: "Owner, Ruiz Studio",
    initials: "AR",
  },
  {
    quote: "The forecast alone is worth it. I know in the first week whether the month is fine.",
    name: "Marco Bell",
    role: "Partner, Ruiz Studio",
    initials: "MB",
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
