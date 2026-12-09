// The frame every page sits in: Halden (solid "Reserve" button) and Morrow Bakehouse (live bag trigger and solid
// "Order" button). On Halden's home the header stands on the theme's band, above the candlelit wall of dishes; on
// Morrow's it stands on the page above the morning paper; on inner pages it is a sticky hairline header. Also hosts the shared footer and CartDrawer, and injects the template's
// own styles (signature.ts holds the wall's, the booking sentence's and the pastry box's).
import { Menu } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

import { BRANDS, type Variant } from "./data"
import { CartDrawer } from "./order"
import { HALDEN_NAV, MORROW_NAV, to, type PageId } from "./site"
import { SIGNATURE_CSS } from "./signature"
import { CartTrigger, ModeToggle, ThisYear } from "./ui"

export const WRAP = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10"

const CSS = `
@media (prefers-reduced-motion: no-preference) {
  .rc-rise { animation: rc-rise 0.75s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  .rc-flap {
    transform-origin: 50% 50%;
    animation: rc-flap 0.56s cubic-bezier(0.22, 0.72, 0.24, 1) both;
  }
  .rc-slide-in { animation: rc-slide-in 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
}
@keyframes rc-rise { from { opacity: 0; transform: translateY(14px); } }
@keyframes rc-flap {
  0% { opacity: 0; transform: perspective(480px) rotateX(-86deg); }
  65% { opacity: 1; transform: perspective(480px) rotateX(10deg); }
  100% { opacity: 1; transform: perspective(480px) rotateX(0deg); }
}
@keyframes rc-slide-in {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}
.rc-root .dc-h { text-wrap: balance; }
@media print {
  @page { margin: 14mm 16mm; }
  .rc-root {
    --background: #ffffff;
    --foreground: #111111;
    --card: #ffffff;
    --muted: #f5f5f5;
    --muted-foreground: #555555;
    --border: #d4d4d4;
    background: #ffffff !important;
    color: #111111 !important;
  }
  .rc-root *, .rc-root *::before, .rc-root *::after {
    animation: none !important;
    transition: none !important;
    box-shadow: none !important;
  }
}
`

export function RestaurantRoot({
  theme,
  brutal,
  children,
}: {
  theme?: string
  brutal?: boolean
  children: ReactNode
}) {
  return (
    <div
      data-rc-theme={theme}
      className={cn(
        "rc-root dc-theme flex flex-col bg-background text-foreground",
        brutal && "dc-brutal",
      )}
    >
      <style>{CSS + SIGNATURE_CSS}</style>
      {children}
    </div>
  )
}

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-[var(--radius)] bg-background px-3 py-2 text-[13px] text-[color:var(--dc-ink)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:outline-2 focus:outline-[color:var(--ring)]"
    >
      Skip to content
    </a>
  )
}

function PhoneMenu({ base, items }: { base: string; items: { label: string; path: string }[] }) {
  return (
    // A disclosure, as the details element it replaced: no open/close animation, the links stay in the page.
    <Collapsible className="group relative lg:hidden">
      <CollapsibleTrigger
        className="grid size-9 cursor-pointer place-items-center rounded-[var(--radius)] border border-border text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
        aria-label="Open navigation menu"
      >
        <Menu className="size-4" aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent
        keepMounted
        render={<nav aria-label="Mobile navigation" />}
        className="dc-card absolute top-11 right-0 z-50 grid w-56 rounded-[var(--dc-radius-card)] border border-border bg-card p-2 text-[14px] text-foreground"
      >
        {items.map((n) => (
          <Link
            key={n.path}
            href={to(base, n.path)}
            className="rounded-[var(--radius)] px-3 py-2 transition-colors hover:bg-muted"
          >
            {n.label}
          </Link>
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

/** The header's look: on the band (the home pages, edge to edge like the wall under it) or a sticky hairline bar. */
const headerClass = (band: boolean) =>
  cn("z-40 print:hidden", band ? "dc-band relative" : "sticky top-0 border-b border-border bg-background/95 text-foreground backdrop-blur")
const headerRow = (band: boolean) => cn(band ? "px-[var(--rc-pad)]" : WRAP, "flex h-[72px] items-center gap-2 sm:gap-6")

export function HaldenHeader({ base, current, band = false }: { base: string; current: PageId; band?: boolean }) {
  return (
    <header className={headerClass(band)}>
      <SkipLink />
      <div className={headerRow(band)}>
        <Link
          href={to(base)}
          className="dc-h min-w-0 truncate text-[22px] leading-none tracking-tight sm:text-[26px]"
          aria-current={current === "home" ? "page" : undefined}
        >
          {BRANDS.restaurant.name}
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 text-[13px] lg:flex">
          {HALDEN_NAV.map((n) => (
            <Link
              key={n.path}
              href={to(base, n.path)}
              aria-current={current === n.page ? "page" : undefined}
              className="underline-offset-[6px] opacity-85 transition-opacity hover:underline hover:opacity-100 aria-[current=page]:underline aria-[current=page]:opacity-100"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-4">
          <ModeToggle />
          <Button
            size="sm"
            className="h-8 px-3 text-[12px] font-medium sm:h-9 sm:px-4 sm:text-[13px]"
            nativeButton={false}
            render={<Link href={to(base, "reserve")} />}
          >
            Reserve
          </Button>
          <PhoneMenu
            base={base}
            items={[
              ...HALDEN_NAV,
              { label: "Drinks", path: "drinks" },
              { label: "Events", path: "events" },
              { label: "Journal", path: "journal" },
              { label: "Order takeaway", path: "order" },
              { label: "Contact & hours", path: "contact" },
            ]}
          />
        </div>
      </div>
    </header>
  )
}

/** Morrow's header. `paper`: the home page's, standing on the page above the morning paper's masthead, which carries
 *  the name, so the wordmark is kept for screen readers only and the navigation starts at the left. */
export function MorrowHeader({ base, current, band = false, paper = false }: { base: string; current: PageId; band?: boolean; paper?: boolean }) {
  return (
    <header className={paper ? "relative z-40 text-foreground print:hidden" : headerClass(band)}>
      <SkipLink />
      <div className={paper ? cn("px-[var(--rc-pad)]", "flex h-[72px] items-center gap-2 sm:gap-6") : headerRow(band)}>
        <Link
          href={to(base)}
          className={paper ? "sr-only" : "dc-h min-w-0 truncate text-[18px] leading-none tracking-tight sm:text-[24px]"}
          aria-current={current === "home" ? "page" : undefined}
        >
          {BRANDS.cafe.name}
        </Link>
        <nav aria-label="Main" className={cn("hidden items-center gap-7 text-[13px] lg:flex", paper ? "ml-0" : "ml-auto")}>
          {MORROW_NAV.map((n) => (
            <Link
              key={n.path}
              href={to(base, n.path)}
              aria-current={current === n.page ? "page" : undefined}
              className="underline-offset-[6px] opacity-85 transition-opacity hover:underline hover:opacity-100 aria-[current=page]:underline aria-[current=page]:opacity-100"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className={cn("ml-auto flex shrink-0 items-center gap-1 sm:gap-2", !paper && "lg:ml-4")}>
          <CartTrigger />
          <ModeToggle />
          <Button
            size="sm"
            className="h-8 px-3 text-[12px] font-medium sm:h-9 sm:px-4 sm:text-[13px]"
            nativeButton={false}
            render={<Link href={to(base, "order")} />}
          >
            Order
          </Button>
          <PhoneMenu
            base={base}
            items={[
              ...MORROW_NAV,
              { label: "Coffee & drinks", path: "drinks" },
              { label: "Events", path: "events" },
              { label: "Journal", path: "journal" },
              { label: "About", path: "about" },
              { label: "Contact", path: "contact" },
            ]}
          />
        </div>
      </div>
    </header>
  )
}

export function SiteFooter({ base, variant }: { base: string; variant: Variant }) {
  const b = BRANDS[variant]
  const cols: [string, [string, string][]][] =
    variant === "restaurant"
      ? [
          [
            "Dining",
            [
              ["Menu", "menu"],
              ["Drinks", "drinks"],
              ["Reserve a table", "reserve"],
              ["Private dining", "private-dining"],
              ["Order takeaway", "order"],
            ],
          ],
          [
            "House",
            [
              ["Our story", "about"],
              ["Chef & team", "team"],
              ["Gallery", "gallery"],
              ["Journal", "journal"],
              ["Events", "events"],
            ],
          ],
          [
            "Visit",
            [
              ["Contact & hours", "contact"],
              ["Gift cards", "gift-cards"],
              ["Press", "press"],
              ["FAQ", "faq"],
              ["Careers", "careers"],
            ],
          ],
        ]
      : [
          [
            "Bakehouse",
            [
              ["Menu", "menu"],
              ["Coffee & drinks", "drinks"],
              ["Order ahead", "order"],
              ["Gift cards", "gift-cards"],
              ["Catering", "private-dining"],
            ],
          ],
          [
            "Shops",
            [
              ["All locations", "locations"],
              ["Events & classes", "events"],
              ["Gallery", "gallery"],
              ["Journal", "journal"],
              ["Our story", "about"],
            ],
          ],
          [
            "Info",
            [
              ["Team", "team"],
              ["Press", "press"],
              ["FAQ", "faq"],
              ["Careers", "careers"],
              ["Contact", "contact"],
            ],
          ],
        ]

  return (
    <footer className="mt-auto border-t border-border bg-background text-foreground print:hidden">
      <div className={cn(WRAP, "grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)] md:items-start")}>
        <div>
          <Link href={to(base)} className="dc-h text-[26px] leading-none">
            {b.name}
          </Link>
          <p className="mt-3 max-w-[26em] text-[14px] leading-relaxed text-muted-foreground">{b.shortLine}</p>
          <p className="mt-4 text-[13px] text-muted-foreground">
            {b.address}
            <br />
            {b.phone}
          </p>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <p className="text-[13px] font-medium text-foreground">{title}</p>
            <ul className="mt-3 grid gap-2 text-[13px] text-muted-foreground">
              {links.map(([label, path]) => (
                <li key={label}>
                  <Link href={to(base, path)} className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className={cn(WRAP, "flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-6 text-center text-[12px] text-muted-foreground")}>
          <span>
            © <ThisYear /> {b.legal} · {b.city}
          </span>
          <span aria-hidden="true">·</span>
          <Link href={to(base, "privacy")} className="underline-offset-4 hover:text-foreground hover:underline">
            Privacy
          </Link>
          <span aria-hidden="true">·</span>
          <Link href={to(base, "terms")} className="underline-offset-4 hover:text-foreground hover:underline">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  )
}

export function PageFrame({
  base,
  variant,
  current,
  children,
}: {
  base: string
  variant: Variant
  current: PageId
  children: ReactNode
}) {
  return (
    <>
      {variant === "cafe" ? (
        <MorrowHeader base={base} current={current} />
      ) : (
        <HaldenHeader base={base} current={current} />
      )}
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter base={base} variant={variant} />
      <CartDrawer base={base} variant={variant} />
    </>
  )
}

export function PageIntro({
  title,
  lead,
  aside,
  className,
}: {
  title: ReactNode
  lead?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <section className={cn(WRAP, "pt-12 pb-8 sm:pt-16 sm:pb-12", className)}>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
        <div>
          <h1 className="rc-rise dc-h max-w-[16em] text-[clamp(2.4rem,5.2vw,4.4rem)] leading-[0.98]">{title}</h1>
          {lead ? (
            <p className="rc-rise mt-4 max-w-[38em] text-[15px] leading-relaxed text-muted-foreground">{lead}</p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </section>
  )
}
