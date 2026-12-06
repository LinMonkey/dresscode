// The two home pages. Both open on the store's shelf, standing on the theme's colored band under the
// header: point at a thing and it lifts, press it and it goes in the cart (shelf.tsx).
// DepartmentHome: a long shelf of everything, two offers, a shelf per department behind tabs, the
// store's promises, "Shop the room", the new things' shelf and the journal; for a store with many lines.
// BrandHome: a headline over a short shelf, rooms, best sellers, the material, a product story,
// customers' words and the makers; for a brand that makes its own things.
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { cutOf } from "./assets"
import { Dot, Photo, Section } from "./cards"
import { HOME_BRAND, HOME_DEPARTMENT, POSTS, PRODUCTS, REVIEWS, type Post } from "./data"
import { DepartmentShelves, ShopTheRoom } from "./home-client"
import { PageFrame } from "./shell"
import { Shelf } from "./shelf"
import { bestSelling, formatDate, fromPrice, productOf, to } from "./site"
import { PRIMARY, WRAP } from "./styles"

export function JournalCard({ base, post, look = "department" }: { base: string; post: Post; look?: "department" | "brand" | "stack" }) {
  if (look === "stack")
    return (
      <article className="group relative">
        <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)]">
          <Photo src={post.photo} alt="" imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>
        <p className="mt-3 text-[13px] font-medium text-[color:var(--dc-accent)]">{post.tag}</p>
        <h3 className="dc-h mt-1 text-[21px] leading-snug">
          <Link href={to(base, "journal", post.slug)} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-[15px] text-muted-foreground">{post.summary}</p>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {formatDate(post.date)} · {post.minutes} min read
        </p>
      </article>
    )
  return (
    <article className="dc-card group relative flex overflow-hidden">
      <div className="w-[42%] shrink-0 overflow-hidden">
        <Photo src={post.photo} alt="" className="aspect-[4/3] h-full" imgClassName="transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="flex min-w-0 flex-col p-4">
        <span className="dc-pill dc-pill-hl self-start">{post.tag}</span>
        <h3 className="dc-h mt-2 text-[17px] leading-snug">
          <Link href={to(base, "journal", post.slug)} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-auto pt-2 text-[12px] text-muted-foreground">
          {formatDate(post.date)} · {post.minutes} min read
        </p>
      </div>
    </article>
  )
}

/** A link under a section's heading: the shelf's "See all". */
function More({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="text-[15px] font-medium whitespace-nowrap underline underline-offset-4 hover:no-underline">
      {children}
    </Link>
  )
}

export function DepartmentHome({ base }: { base: string }) {
  const h = HOME_DEPARTMENT
  const shelf = h.hero.shelf.map((s) => productOf(s)!)
  const fresh = PRODUCTS.filter((p) => p.badge === "New").sort((a, b) => a.rank - b.rank)
  const order = ["gooseneck-kettle", "merino-crew-sweater", "linen-napkins", "canvas-weekender"]
  fresh.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
  return (
    <PageFrame base={base} look="department" current="home" band>
      {/* The first screen: on a wide screen it fills what the header leaves (capped); on a phone it is as
          tall as what it holds, so the shelf follows the button with no gap. */}
      <section aria-labelledby="ec-hero" className="dc-band pt-6 pb-7 sm:pt-10 sm:pb-10 lg:flex lg:min-h-[min(calc(100svh-156px),800px)] lg:flex-col lg:justify-center">
        <Shelf
          base={base}
          products={shelf}
          size="hero"
          enter
          eager={7}
          label="The shelf"
          headClassName="gap-y-5"
          head={
            <h1 id="ec-hero" className="ec-rise dc-h text-[clamp(2.6rem,7.4vw,6.6rem)] leading-[0.94]">
              {h.hero.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
          }
          aside={
            <div className="ec-rise max-w-[25rem]" style={{ animationDelay: "120ms" }}>
              <p className="text-[clamp(15px,1.25vw,18px)] leading-snug text-muted-foreground">{h.hero.text}</p>
              <Button nativeButton={false} render={<Link href={to(base, h.hero.href)} />} className={cn(PRIMARY, "mt-5 h-12 px-6 text-[16px]")}>
                {h.hero.cta} {PRODUCTS.length}
              </Button>
            </div>
          }
        />
      </section>

      <ul className={cn(WRAP, "mt-10 grid gap-4 md:grid-cols-2")}>
        {h.promos.map((p, i) => {
          const cut = cutOf(p.photo)
          return (
            <li key={p.title}>
              <Link href={to(base, p.href)} className="dc-card group grid h-full grid-cols-[minmax(0,1fr)_40%] overflow-hidden">
                <span className="flex flex-col p-5 sm:p-7">
                  {p.kicker ? <span className="text-[14px] font-semibold">{p.kicker}</span> : null}
                  <span className={cn("dc-h block leading-[1.05]", i === 1 ? "mt-1 text-[clamp(2rem,3.4vw,2.6rem)]" : "text-[clamp(1.4rem,2.2vw,1.75rem)]")}>
                    {i === 1 ? <span className="dc-mark-highlighter">{p.title}</span> : p.title}
                  </span>
                  <span className="mt-2 block text-[14px] text-muted-foreground">{p.text}</span>
                  <span className="mt-auto pt-4 text-[15px] font-semibold text-[color:var(--dc-accent)] underline underline-offset-4 group-hover:no-underline">{p.cta}</span>
                </span>
                <span className="ec-mini min-h-[190px]">
                  {cut ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cut.src} alt="" width={cut.w} height={cut.h} loading="lazy" decoding="async" />
                  ) : (
                    <Photo src={p.photo} alt="" className="absolute inset-0" />
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="mt-14">
        <DepartmentShelves base={base} />
      </div>

      <div className={cn(WRAP, "mt-10")}>
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-b border-border py-4 text-[15px]">
          {h.promises.map((p, i) => (
            <li key={p} className="flex items-center gap-6">
              {i ? <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" /> : null}
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className={cn(WRAP, "mt-12")}>
        <ShopTheRoom base={base} />
      </div>

      <section aria-labelledby="ec-new" className="mt-14">
        <Shelf
          base={base}
          products={fresh}
          label="New arrivals"
          head={
            <h2 id="ec-new" className="dc-h text-[clamp(1.5rem,2.4vw,1.9rem)] leading-tight">
              New arrivals
            </h2>
          }
          aside={<More href={to(base, "shop/new")}>See all</More>}
        />
      </section>

      <Section id="ec-journal" title="From the journal" link={{ href: to(base, "journal"), label: "All stories" }} className={cn(WRAP, "mt-14")}>
        <ul className="grid gap-4 md:grid-cols-3">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <JournalCard base={base} post={p} />
            </li>
          ))}
        </ul>
      </Section>
    </PageFrame>
  )
}

export function BrandHome({ base }: { base: string }) {
  const h = HOME_BRAND
  const shelf = h.hero.shelf.map((s) => productOf(s)!)
  const best = bestSelling(PRODUCTS.filter((p) => !h.hero.shelf.includes(p.slug))).slice(0, 8)
  const skillet = productOf(h.story.slug)!
  const words = REVIEWS.filter((r) => r.featured)
  return (
    <PageFrame base={base} look="brand" current="home" band>
      <section aria-labelledby="ec-hero" className="dc-band pt-8 pb-8 sm:pt-12 sm:pb-10">
        <div className={cn(WRAP, "text-center")}>
          <h1 id="ec-hero" className="ec-rise dc-h mx-auto max-w-[11em] text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.98]">
            {h.hero.title}
          </h1>
          <p className="ec-rise mx-auto mt-4 max-w-[30em] text-[17px] text-muted-foreground sm:text-[19px]" style={{ animationDelay: "80ms" }}>
            {h.hero.text}
          </p>
          <div className="ec-rise mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" style={{ animationDelay: "140ms" }}>
            <Button nativeButton={false} render={<Link href={to(base, h.hero.href)} />} className={cn(PRIMARY, "dc-h h-12 px-6 text-[17px]")}>
              {h.hero.cta}
            </Button>
            <Link href={to(base, h.hero.linkHref)} className="text-[16px] underline underline-offset-4 hover:no-underline">
              {h.hero.link}
            </Link>
          </div>
        </div>
        <Shelf base={base} products={shelf} look="brand" center fill enter eager={5} label="On the shelf" className="mt-4 sm:mt-6" />
      </section>

      <Section id="ec-rooms" title="Shop by room" className={cn(WRAP, "mt-12")}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {h.rooms.map((r) => (
            <li key={r.name}>
              <Link href={to(base, r.href)} className="group relative block aspect-[16/9] overflow-hidden rounded-[var(--dc-radius-card)]">
                <Photo src={r.photo} alt="" imgClassName="transition-transform duration-700 group-hover:scale-[1.05]" />
                <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.55),transparent_55%)]" aria-hidden="true" />
                <span className="dc-h absolute bottom-4 left-5 text-[24px] text-white underline-offset-4 group-hover:underline">{r.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <section aria-labelledby="ec-best" className="mt-14">
        <Shelf
          base={base}
          products={best}
          look="brand"
          label="Our best sellers"
          head={
            <h2 id="ec-best" className="dc-h text-[clamp(1.5rem,2.4vw,1.9rem)] leading-tight">
              Our best sellers
            </h2>
          }
          aside={<More href={to(base, "shop")}>Shop all</More>}
        />
      </section>

      <section aria-labelledby="ec-band" className="mt-14 border-y border-border">
        <div className={cn(WRAP, "grid gap-10 py-12 lg:grid-cols-2 lg:items-center lg:gap-14")}>
          <div>
            <h2 id="ec-band" className="dc-h max-w-[12em] text-[clamp(2rem,3.6vw,3rem)] leading-[1.02]">
              {h.band.title}
            </h2>
            <p className="mt-4 max-w-[34em] text-[17px] text-muted-foreground">{h.band.text}</p>
            <Button nativeButton={false} render={<Link href={to(base, h.band.href)} />} className={cn(PRIMARY, "mt-6 h-11 px-5 text-[15px]")}>
              {h.band.cta}
            </Button>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-8 lg:border-l lg:border-border lg:pl-12">
            {h.band.facts.map(([v, k], i) => (
              <div key={k} className="contents">
                <dt className={cn("dc-h py-4 text-[clamp(1.8rem,3vw,2.5rem)] leading-none whitespace-nowrap", i ? "border-t border-border" : "pt-0")}>{v}</dt>
                <dd className={cn("py-4 text-[16px] text-muted-foreground", i ? "border-t border-border" : "pt-0")}>{k}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="ec-story" className={cn(WRAP, "mt-14 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14")}>
        <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)]">
          <Photo src={h.story.photo} alt="A clay enameled cast iron skillet on a gas stove with two fried eggs and kale" />
        </div>
        <div>
          <p className="dc-h text-[16px] italic">{h.story.kicker}</p>
          <h2 id="ec-story" className="dc-h mt-1 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.05]">
            {h.story.title}
          </h2>
          <p className="mt-3 max-w-[32em] text-[17px] text-muted-foreground">{h.story.text}</p>
          <div className="mt-5 flex items-center gap-2.5" aria-label="Colors">
            {skillet.colors.map((c, i) => (
              <Link
                key={c.name}
                href={`${to(base, "products", skillet.slug)}?color=${encodeURIComponent(c.name)}`}
                aria-label={c.name}
                title={c.name}
                className={cn("grid size-9 place-items-center rounded-full", i === 0 && "ring-2 ring-foreground ring-offset-2 ring-offset-background")}
              >
                <Dot color={c} className="size-8" />
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[16px]">{fromPrice(skillet)}</p>
          <Button nativeButton={false} render={<Link href={to(base, "products", skillet.slug)} />} className={cn(PRIMARY, "mt-4 h-11 px-5 text-[15px]")}>
            Shop the skillet
          </Button>
        </div>
      </section>

      <Section id="ec-words" title="In their words" className={cn(WRAP, "mt-14")}>
        <ul className="grid gap-4 md:grid-cols-3">
          {words.map((r) => {
            const p = productOf(r.product)!
            return (
              <li key={r.name} className="dc-card flex flex-col p-6">
                <blockquote className="dc-h text-[19px] leading-snug">&ldquo;{r.body}&rdquo;</blockquote>
                <p className="mt-auto pt-4 text-[14px] font-semibold">
                  {r.name}
                  {r.city ? `, ${r.city}` : ""}
                </p>
                <Link href={to(base, "products", p.slug)} className="text-[14px] text-muted-foreground hover:underline">
                  {p.name} in {r.variant.split(",")[0]}
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>

      <section aria-labelledby="ec-maker" className={cn(WRAP, "mt-14 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-14")}>
        <div>
          <h2 id="ec-maker" className="dc-h text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.05]">
            {h.maker.title}
          </h2>
          <p className="mt-3 max-w-[30em] text-[17px] text-muted-foreground">{h.maker.text}</p>
          <Link href={to(base, "about")} className="mt-4 inline-block text-[16px] font-medium text-[color:var(--dc-accent)] underline underline-offset-4 hover:no-underline">
            Our story
          </Link>
        </div>
        <div className="aspect-[16/9] overflow-hidden rounded-[var(--dc-radius-card)]">
          <Photo src={h.maker.photo} alt="A seamstress sewing linen at a sewing machine in a small workshop" imgClassName="object-[50%_40%]" />
        </div>
      </section>
    </PageFrame>
  )
}
