"use client"

// A designer's site with variant="tuck": a name, four links and a button to book a call. Once the work starts to
// scroll by, the bar shrinks to the name and a menu button so the projects get the whole screen.
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MorphNav, MorphNavActions, MorphNavBrand, MorphNavLinks, MorphNavMenu } from "@/registry/dresscode/components/morph-nav/ui/morph-nav"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Notes", href: "#notes" },
  { label: "Contact", href: "#contact" },
]

const WORK = [
  { year: "2026", title: "A bank app people open on purpose", tags: ["Product", "iOS"], tint: "var(--chart-1)" },
  { year: "2026", title: "The new look for a city's buses", tags: ["Identity", "Wayfinding"], tint: "var(--chart-2)" },
  { year: "2025", title: "A checkout with one less step", tags: ["Web", "Research"], tint: "var(--chart-3)" },
  { year: "2025", title: "Packaging for a tea shop", tags: ["Print"], tint: "var(--chart-4)" },
]

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export default function MorphNavPortfolio() {
  return (
    <div className="bg-background text-foreground">
      <MorphNav variant="tuck">
        <MorphNavBrand>
          <a href="#top" className={`flex items-center gap-2 rounded-md text-base ${focus}`} style={display}>
            <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
            Mara Lind
          </a>
        </MorphNavBrand>
        <MorphNavLinks>
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${focus}`}
            >
              {l.label}
            </a>
          ))}
        </MorphNavLinks>
        <MorphNavActions>
          <Button size="lg" className="px-3.5 max-md:hidden" nativeButton={false} render={<a href="#contact" />}>
            Book a call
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
            <Button className="mt-2 w-full" nativeButton={false} render={<a href="#contact" />}>
              Book a call
            </Button>
          </MorphNavMenu>
        </MorphNavActions>
      </MorphNav>

      <main id="top" className="mx-auto max-w-5xl px-5 pb-24">
        <section className="pt-16 pb-12 sm:pt-24">
          <h1 className="max-w-[18ch] text-4xl leading-[1.08] sm:text-6xl" style={display}>
            I design products and the words inside them.
          </h1>
          <p className="mt-5 max-w-[46ch] text-muted-foreground sm:text-lg">Ten years of apps, signs and packaging. Taking two new projects for the spring.</p>
        </section>

        <section id="work" className="grid gap-10">
          {WORK.map((w) => (
            <a key={w.title} href="#work" className={`group grid gap-4 rounded-[calc(var(--radius)+6px)] ${focus}`}>
              <div
                className="aspect-[16/8] rounded-[calc(var(--radius)+6px)]"
                style={{ background: `linear-gradient(135deg, ${w.tint}, color-mix(in oklab, ${w.tint} 40%, var(--card)))` }}
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-sm text-muted-foreground tabular-nums">{w.year}</span>
                  <h2 className="mt-1 text-xl underline-offset-4 group-hover:underline sm:text-2xl" style={display}>
                    {w.title}
                  </h2>
                </div>
                <div className="flex gap-1.5">
                  {w.tags.map((t) => (
                    <Badge key={t} variant="outline">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </section>

        <section id="about" className="mt-16 grid gap-4 border-t pt-8 sm:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl" style={display}>
            About
          </h2>
          <p className="text-muted-foreground">
            Before going on my own I led design at two startups. I work best on the first version of something, when the words and the screens are still being decided.
          </p>
        </section>

        <section id="contact" className="mt-16 grid gap-4 border-t pt-8 sm:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl" style={display}>
            Contact
          </h2>
          <div>
            <p className="text-muted-foreground">Tell me what you are making and when it needs to be out.</p>
            <Button className="mt-4">Book a call</Button>
          </div>
        </section>
      </main>
    </div>
  )
}
