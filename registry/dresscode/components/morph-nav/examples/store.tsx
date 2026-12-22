"use client"

// A shop's navbar: the wordmark, four departments, search, account and a bag with a count. As the page scrolls it
// narrows into a floating capsule over the products. On phones the departments move into the menu.
import { Search, ShoppingBag, User } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MorphNav, MorphNavActions, MorphNavBrand, MorphNavLinks, MorphNavMenu } from "@/registry/dresscode/components/morph-nav/ui/morph-nav"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const LINKS = [
  { label: "New in", href: "#new" },
  { label: "Kitchen", href: "#kitchen" },
  { label: "Living", href: "#living" },
  { label: "Journal", href: "#journal" },
]

const PRODUCTS = [
  { name: "Stoneware mug", price: 24, tint: "var(--chart-1)" },
  { name: "Linen napkins, set of 4", price: 38, tint: "var(--chart-2)" },
  { name: "Oak serving board", price: 56, tint: "var(--chart-3)" },
  { name: "Wool throw", price: 120, tint: "var(--chart-4)" },
  { name: "Glass carafe", price: 42, tint: "var(--chart-5)" },
  { name: "Ceramic bowl", price: 28, tint: "var(--chart-2)" },
  { name: "Brass candle holder", price: 34, tint: "var(--chart-1)" },
  { name: "Cotton apron", price: 46, tint: "var(--chart-3)" },
]

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export default function MorphNavStore() {
  const [bag, setBag] = useState(2)
  return (
    <div className="bg-background text-foreground">
      <MorphNav>
        <MorphNavBrand>
          <a href="#top" aria-label="Hollis home" className={`rounded-md text-xl ${focus}`} style={display}>
            Hollis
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
          <Button variant="ghost" size="icon-lg" aria-label="Search" className="max-md:hidden">
            <Search className="size-5" />
          </Button>
          <Button variant="ghost" size="icon-lg" aria-label="Account" className="max-md:hidden">
            <User className="size-5" />
          </Button>
          <Button variant="ghost" size="icon-lg" aria-label={`Bag, ${bag} items`} className="relative">
            <ShoppingBag className="size-5" />
            <Badge className="absolute -top-0.5 -right-0.5 h-4.5 min-w-4.5 px-1 text-[11px] tabular-nums">{bag}</Badge>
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
              <Button variant="outline" className="gap-2">
                <Search />
                Search
              </Button>
              <Button variant="outline" className="gap-2">
                <User />
                Account
              </Button>
            </div>
          </MorphNavMenu>
        </MorphNavActions>
      </MorphNav>

      <main id="top" className="mx-auto max-w-6xl px-5 pb-24">
        <section
          id="new"
          className="mt-6 grid min-h-[300px] content-end rounded-[calc(var(--radius)+8px)] p-6 sm:min-h-[380px] sm:p-10"
          style={{ background: "var(--dc-band, var(--muted))", color: "var(--dc-band-fg, var(--foreground))" }}
        >
          <p className="text-sm opacity-80">New in</p>
          <h1 className="mt-2 max-w-[14ch] text-4xl leading-[1.05] sm:text-6xl" style={display}>
            The winter table.
          </h1>
          <div className="mt-6">
            <Button size="lg" className="px-4">
              Shop the edit
            </Button>
          </div>
        </section>

        <section id="kitchen" className="mt-12">
          <h2 className="text-2xl" style={display}>
            For the kitchen
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {PRODUCTS.map((p) => (
              <li key={p.name}>
                <div
                  className="aspect-[4/5] rounded-[var(--radius)]"
                  style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${p.tint} 55%, var(--card)), ${p.tint})` }}
                />
                <div className="mt-3 flex items-start justify-between gap-3 text-sm">
                  <span>{p.name}</span>
                  <span className="tabular-nums">${p.price}</span>
                </div>
                <Button variant="outline" size="sm" className="mt-2" onClick={() => setBag((b) => b + 1)}>
                  Add to bag
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section id="journal" className="mt-16 grid gap-3 border-t pt-8 sm:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl" style={display}>
            From the journal
          </h2>
          <p className="text-muted-foreground">How we pick the clay for the mugs, and why every one comes out a little different.</p>
        </section>
      </main>
    </div>
  )
}
