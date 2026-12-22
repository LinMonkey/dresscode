"use client"

// A docs page with variant="tuck": once you start reading, the links and buttons fold away and the bar shrinks to the
// logo and a menu button, leaving the page to the text. The menu opens the links again.
import { BookOpen, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MorphNav, MorphNavActions, MorphNavBrand, MorphNavLinks, MorphNavMenu } from "@/registry/dresscode/components/morph-nav/ui/morph-nav"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const LINKS = [
  { label: "Guides", href: "#guides" },
  { label: "API", href: "#api" },
  { label: "Changelog", href: "#changelog" },
  { label: "Support", href: "#support" },
]

const SECTIONS = [
  {
    id: "create",
    title: "Create an endpoint",
    text: [
      "An endpoint is a URL on your server that accepts POST requests. Add it under Settings, then Webhooks, and pick the events it should hear about: a payment that went through, a refund, a plan that changed.",
      "Each event arrives as JSON with a type, an id and the object it is about. Answer with a 2xx status within ten seconds; anything else counts as a failure.",
    ],
    code: `export async function POST(req: Request) {
  const event = await req.json()
  if (event.type === "payment.succeeded") await markPaid(event.data.id)
  return new Response(null, { status: 204 })
}`,
  },
  {
    id: "verify",
    title: "Check the signature",
    text: [
      "Every request carries a signature header made with your endpoint's secret. Check it before you trust the body, and reject anything older than five minutes so an old request cannot be played again.",
      "The secret is shown once when you create the endpoint. Keep it in your environment, never in the code.",
    ],
  },
  {
    id: "retries",
    title: "Retries",
    text: [
      "A failed delivery is tried again after one minute, then ten, then an hour, for up to three days. Each try carries the same event id, so store the ids you have handled and skip the ones you have seen.",
      "When an endpoint fails for three days in a row it is paused, and the owner of the account gets an email.",
    ],
  },
  {
    id: "testing",
    title: "Testing on your machine",
    text: ["Run the CLI with listen and it forwards events to a local port, so you can work without a public URL. Send a test event from the dashboard and watch it arrive."],
  },
]

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export default function MorphNavDocs() {
  return (
    <div className="bg-background text-foreground">
      <MorphNav variant="tuck">
        <MorphNavBrand>
          <a href="#top" aria-label="Ledger docs home" className={`flex items-center gap-2 rounded-md ${focus}`}>
            <BookOpen className="size-5 text-primary" aria-hidden="true" />
            <span className="text-base" style={display}>
              Ledger
            </span>
            <Badge variant="secondary" className="max-sm:hidden">
              Docs
            </Badge>
          </a>
        </MorphNavBrand>
        <MorphNavLinks>
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={i === 0 ? "page" : undefined}
              className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground ${focus}`}
            >
              {l.label}
            </a>
          ))}
        </MorphNavLinks>
        <MorphNavActions>
          <Button variant="outline" size="lg" className="gap-2 px-3 text-muted-foreground max-md:hidden">
            <Search />
            Search
          </Button>
          <Button size="lg" className="px-3.5" nativeButton={false} render={<a href="#create" />}>
            Get started
          </Button>
          <MorphNavMenu>
            <Button variant="outline" className="mb-2 w-full justify-start gap-2 text-muted-foreground">
              <Search />
              Search the docs
            </Button>
            <ul className="grid">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={`flex h-10 items-center rounded-md px-3 text-sm hover:bg-muted ${focus}`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </MorphNavMenu>
        </MorphNavActions>
      </MorphNav>

      <main id="top" className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-10 px-5 pt-12 pb-24 lg:grid-cols-[minmax(0,1fr)_200px]">
        <article id="guides" className="max-w-[68ch]">
          <p className="text-sm text-muted-foreground">Guides / Payments</p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl" style={display}>
            Webhooks
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Webhooks tell your server when something happens in your account, so you can update an order, send a receipt or unlock a feature without asking.
          </p>
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="mt-12 scroll-mt-20">
              <h2 className="text-2xl" style={display}>
                {s.title}
              </h2>
              {s.text.map((t) => (
                <p key={t.slice(0, 24)} className="mt-4 leading-7">
                  {t}
                </p>
              ))}
              {s.code ? (
                <pre className="mt-5 overflow-x-auto rounded-[var(--radius)] border bg-muted p-4 font-mono text-[13px] leading-6">
                  <code>{s.code}</code>
                </pre>
              ) : null}
            </section>
          ))}
          <p id="support" className="mt-12 border-t pt-6 text-sm text-muted-foreground">
            Stuck? Write to support and quote the event id.
          </p>
        </article>
        <aside className="max-lg:hidden">
          <nav aria-label="On this page" className="sticky top-24 grid gap-2 text-sm">
            <span className="font-medium">On this page</span>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={`rounded-sm text-muted-foreground hover:text-foreground ${focus}`}>
                {s.title}
              </a>
            ))}
          </nav>
        </aside>
      </main>
    </div>
  )
}
