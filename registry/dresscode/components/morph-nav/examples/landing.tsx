"use client"

// A landing page whose navbar narrows into a floating capsule once the page scrolls. The logo, the four links, sign
// in and the main call to action stay in it. On phones the links and sign in move into the menu.
import { Check, Orbit } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MorphNav, MorphNavActions, MorphNavBrand, MorphNavLinks, MorphNavMenu } from "@/registry/dresscode/components/morph-nav/ui/morph-nav"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const LINKS = [
  { label: "Product", href: "#product" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Changelog", href: "#changelog" },
]

const FEATURES = [
  { title: "Write", text: "Drafts save as you type, with a history you can step back through." },
  { title: "Review", text: "Comment on any line and settle it in the thread, not in a meeting." },
  { title: "Publish", text: "One click puts it live on your own domain, with search that works." },
]

const PLANS = [
  { name: "Starter", price: "$0", line: "For one writer", points: ["One space", "Public pages"] },
  { name: "Pro", price: "$24", line: "For a small team", points: ["Unlimited spaces", "Custom domain", "Reviews"], pick: true },
  { name: "Team", price: "$96", line: "For the whole company", points: ["Everything in Pro", "Roles", "Audit log"] },
]

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export default function MorphNavLanding() {
  return (
    <div className="bg-background text-foreground">
      <MorphNav>
        <MorphNavBrand>
          <a href="#top" aria-label="Acme home" className={`flex items-center gap-2 rounded-md ${focus}`}>
            <span className="grid size-7 place-items-center rounded-[calc(var(--radius)-2px)] bg-primary text-primary-foreground">
              <Orbit className="size-4" aria-hidden="true" />
            </span>
            <span className="text-base" style={display}>
              Acme
            </span>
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
          <Button variant="ghost" size="lg" className="px-3 max-md:hidden" nativeButton={false} render={<a href="#sign-in" />}>
            Sign in
          </Button>
          <Button size="lg" className="px-3.5" nativeButton={false} render={<a href="#start" />}>
            Start free
          </Button>
          <MorphNavMenu>
            <ul className="grid">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={`flex h-10 items-center rounded-md px-3 text-sm hover:bg-muted ${focus}`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-2">
              <Button variant="outline" nativeButton={false} render={<a href="#sign-in" />}>
                Sign in
              </Button>
              <Button nativeButton={false} render={<a href="#start" />}>
                Start free
              </Button>
            </div>
          </MorphNavMenu>
        </MorphNavActions>
      </MorphNav>

      <main id="top">
        <section className="mx-auto max-w-5xl px-5 pt-16 pb-14 text-center sm:pt-24">
          <Badge variant="outline">New: shared projects</Badge>
          <h1 className="mx-auto mt-5 max-w-[16ch] text-4xl leading-[1.05] text-balance sm:text-6xl" style={display}>
            Ship the docs on Friday.
          </h1>
          <p className="mx-auto mt-5 max-w-[48ch] text-base text-muted-foreground sm:text-lg">
            Write, review and publish in one place. Scroll down and the bar at the top turns into a capsule.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Button size="lg" className="px-4">
              Start free
            </Button>
            <Button size="lg" variant="outline" className="px-4">
              See a demo
            </Button>
          </div>
        </section>

        <section id="product" className="mx-auto max-w-5xl px-5 py-12">
          <div className="rounded-[calc(var(--radius)+8px)] p-6 sm:p-10" style={{ background: "var(--dc-band, var(--muted))", color: "var(--dc-band-fg, var(--foreground))" }}>
            <h2 className="text-2xl sm:text-3xl" style={display}>
              Everything in one place
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {FEATURES.map((f) => (
                <Card key={f.title} className="gap-2 p-5">
                  <span className="text-lg" style={display}>
                    {f.title}
                  </span>
                  <p className="text-sm text-muted-foreground">{f.text}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-5xl px-5 py-12">
          <h2 className="text-2xl sm:text-3xl" style={display}>
            Pricing
          </h2>
          <div className="mt-6 grid items-start gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <Card key={p.name} className="gap-0 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-lg" style={display}>
                    {p.name}
                  </span>
                  {p.pick ? <Badge>Most popular</Badge> : null}
                </div>
                <span className="mt-1 text-sm text-muted-foreground">{p.line}</span>
                <span className="mt-4 text-4xl tabular-nums" style={display}>
                  {p.price}
                </span>
                <ul className="mt-4 grid gap-2 text-sm">
                  {p.points.map((x) => (
                    <li key={x} className="flex items-center gap-2">
                      <Check className="size-4 text-primary" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
                <Button className="mt-6 w-full" variant={p.pick ? "default" : "outline"}>
                  Choose {p.name}
                </Button>
              </Card>
            ))}
          </div>
        </section>

        <section id="customers" className="mx-auto max-w-5xl px-5 py-12">
          <Card className="gap-3 p-8">
            <p className="text-xl leading-snug sm:text-2xl" style={display}>
              We used to ship the docs a week after the release. Now they go out with it.
            </p>
            <span className="text-sm text-muted-foreground">Head of product, a forty-person team</span>
          </Card>
        </section>

        <footer id="changelog" className="mx-auto flex max-w-5xl flex-wrap justify-between gap-4 border-t px-5 pt-8 pb-24 text-sm text-muted-foreground">
          <span>Acme</span>
          <span>Product · Pricing · Customers · Changelog</span>
        </footer>
      </main>
    </div>
  )
}
