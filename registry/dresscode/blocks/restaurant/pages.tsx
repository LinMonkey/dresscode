"use client"

// All remaining pages of the Restaurant & Cafe template, each filtered strictly to the current
// brand (`variant`: Halden or Morrow Bakehouse):
// About, Contact (hours + live open/closed + contact form), Gallery (keyboard-accessible Lightbox),
// Journal & Post, Private Dining / Catering, Team, Drinks, Gift Cards, Locations, Events (with RSVP),
// Press (fictional only), FAQ, Careers, Privacy, Terms, and 404.
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import {
  BRANDS,
  DRINKS_LIST,
  EVENTS,
  FAQS,
  GALLERY_ITEMS,
  GIFT_AMOUNTS,
  JOURNAL_POSTS,
  OPEN_ROLES,
  PRESS_QUOTES,
  PRIVATE_SPACES,
  TEAM,
  type Variant,
} from "./data"
import { PageFrame, PageIntro, WRAP } from "./shell"
import { formatDate, locationsFor, postOf, to } from "./site"
import { OpenStatusInline, Photo } from "./ui"

const INPUT =
  "h-11 w-full rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-[color:var(--ring)] focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)]/20"

/* About / Our Story (/about) -------------------------------------------------------------------- */

export function AboutPage({ base, variant }: { base: string; variant: Variant }) {
  const b = BRANDS[variant]
  const isCafe = variant === "cafe"

  return (
    <PageFrame base={base} variant={variant} current="about">
      <PageIntro
        title={isCafe ? "Stone-milled grain and thirty-six hours of patience." : "Cooked over white oak on Pierline Avenue."}
        lead={b.tagline}
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="aspect-[16/9] max-h-[580px] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
          <Photo
            src={isCafe ? "morrow-counter" : "halden-fire"}
            alt={isCafe ? "Morrow Bakehouse morning pastry counter" : "Open wood-fire hearth at Halden"}
            priority
          />
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <p className="text-[13px] text-muted-foreground">
              Since {b.since} · {b.city}
            </p>
            <blockquote className="dc-h mt-4 text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.12]">“{b.chefQuote}”</blockquote>
          </div>

          <div className="grid gap-5 text-[15px] leading-relaxed text-foreground/90">
            {isCafe ? (
              <>
                <p>
                  Morrow Bakehouse started in 2019 in a brick corner of the Old Mill building with a single second-hand stone deck oven and two sacks of organic red fife wheat. We still mill grain every morning before sunrise and ferment every loaf for thirty-six hours.
                </p>
                <p>
                  Today we bake out of Old Mill for three neighborhood rooms across Port Avery—Old Mill on Millrace Lane, The Flats on Foundry Street, and our cedar walk-up window on Westshore. Everything is baked the morning you buy it and served alongside washed single-origin coffee.
                </p>
              </>
            ) : (
              <>
                <p>
                  Halden opened on Harbor Point in 2022 around a twelve-foot white oak hearth and sixty-four seats overlooking the working pier. There are no gas burners on the line—every fish, root vegetable and flatbread is cooked directly over wood embers or cast iron heated on the hearth ledge.
                </p>
                <p>
                  Chef Mara Quist writes our twelve-dish dinner menu every afternoon based on what comes off three small Harbor Point day-boats and what farmers bring in from inland valleys. Ten seats at the stone bar stay open for walk-ins every night we serve.
                </p>
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-6 border-t border-border pt-6 text-[13px]">
              <Link href={to(base, "team")} className="underline underline-offset-4 hover:opacity-75">
                Meet the team →
              </Link>
              <Link href={to(base, "journal")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Read the journal
              </Link>
              <Link href={to(base, "gallery")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                View gallery
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  )
}

/* Contact & Hours (/contact) -------------------------------------------------------------------- */

export function ContactPage({ base, variant }: { base: string; variant: Variant }) {
  const b = BRANDS[variant]
  const locs = locationsFor(variant)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [topic, setTopic] = useState("General inquiry")
  const [message, setMessage] = useState("")
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    // HOOK: Replace with your contact form endpoint (e.g. Resend / Formspree / Next.js Route Handler).
    setSent(true)
  }

  return (
    <PageFrame base={base} variant={variant} current="contact">
      <PageIntro title="Contact & hours" lead={`${b.address} · ${b.phone}`} />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Hours & Live Status */}
          <div className="grid gap-10">
            {locs.map((loc) => (
              <div key={loc.slug} className="border-b border-border pb-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="dc-h text-[26px] leading-none">{loc.name}</h2>
                  <OpenStatusInline hours={loc.hours} timezone={loc.timezone} showLabel />
                </div>
                <p className="mt-3 text-[14px] text-muted-foreground">
                  {loc.address}, {loc.city} · {loc.phone}
                </p>
                <p className="mt-1 text-[13px] text-muted-foreground">{loc.parking}</p>

                <dl className="mt-5 divide-y divide-border border-t border-border text-[13px]">
                  {loc.hours.map((row) => (
                    <div key={row.label} className="flex justify-between py-2.5">
                      <dt className="text-muted-foreground">{row.label}</dt>
                      <dd className="dc-num text-foreground">{row.display}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="dc-h text-[26px] leading-none">Write to us</h2>
            <p className="mt-3 text-[14px] text-muted-foreground">
              {variant === "cafe"
                ? "For morning catering, wholesale loaves, allergies or general questions."
                : "For dietary questions, lost items, press or general inquiries. We answer messages Tuesday through Sunday before service."}
            </p>
            {sent ? (
              <div className="mt-8 border-y border-border py-10" aria-live="polite">
                <p className="dc-h text-[24px]">Message received.</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Thank you, {name}. Someone on our team will reply to {email} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false)
                    setMessage("")
                  }}
                  className="mt-5 cursor-pointer text-[13px] underline underline-offset-4"
                >
                  Send another note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                <div>
                  <label htmlFor="ct-name" className="block text-[12px] text-muted-foreground">
                    Name
                  </label>
                  <input id="ct-name" required value={name} onChange={(e) => setName(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="Your full name" />
                </div>
                <div>
                  <label htmlFor="ct-email" className="block text-[12px] text-muted-foreground">
                    Email
                  </label>
                  <input id="ct-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="you@example.com" />
                </div>
                <div>
                  <label htmlFor="ct-topic" className="block text-[12px] text-muted-foreground">
                    Topic
                  </label>
                  <select id="ct-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={cn(INPUT, "mt-1.5")}>
                    <option>General inquiry</option>
                    <option>Allergies & menu question</option>
                    <option>{variant === "cafe" ? "Catering & wholesale" : "Private dining & events"}</option>
                    <option>Press</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ct-msg" className="block text-[12px] text-muted-foreground">
                    Message
                  </label>
                  <textarea id="ct-msg" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className={cn(INPUT, "mt-1.5 h-auto py-2.5")} placeholder="How can we help?" />
                </div>
                <Button type="submit" size="lg" className="mt-2 h-11 w-fit px-6 text-[14px]">
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageFrame>
  )
}

/* Gallery (/gallery) — Strictly current brand, Lightbox with ArrowLeft / ArrowRight / Escape ---- */

export function GalleryPage({ base, variant }: { base: string; variant: Variant }) {
  const items = GALLERY_ITEMS.filter((g) => g.brand === variant)
  const [openIdx, setOpenIdx] = useState<number | null>(null)

  useEffect(() => {
    if (openIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null)
      else if (e.key === "ArrowRight") setOpenIdx((i) => (i === null ? null : (i + 1) % items.length))
      else if (e.key === "ArrowLeft") setOpenIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openIdx, items.length])

  const active = openIdx !== null ? items[openIdx] : null

  return (
    <PageFrame base={base} variant={variant} current="gallery">
      <PageIntro
        title="Gallery"
        lead={
          variant === "cafe"
            ? "Mornings at Old Mill, The Flats and the Westshore boardwalk."
            : "Photographs from the wood-fire hearth, kitchen and dining room on Harbor Point."
        }
      />

      <section className={cn(WRAP, "pb-24")}>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <li key={item.photo}>
              <button
                type="button"
                onClick={() => setOpenIdx(idx)}
                className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ring)]"
              >
                <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                  <Photo src={item.photo} alt={item.caption} className="transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-2.5 text-[13px] text-muted-foreground">{item.caption}</p>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {active && openIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.caption}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/92 p-6 text-white"
        >
          <button
            type="button"
            onClick={() => setOpenIdx(null)}
            aria-label="Close photo viewer"
            className="fixed top-5 right-5 grid size-10 cursor-pointer place-items-center rounded-full border border-white/25 text-white hover:bg-white/10"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          <div className="flex w-full max-w-[1040px] items-center gap-4">
            <button
              type="button"
              onClick={() => setOpenIdx((openIdx - 1 + items.length) % items.length)}
              aria-label="Previous photo"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 hover:bg-white/10"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <figure className="min-w-0 flex-1">
              <div className="mx-auto aspect-[3/2] max-h-[680px] overflow-hidden rounded-[var(--dc-radius-card)] bg-black">
                <Photo src={active.photo} alt={active.caption} priority className="object-contain" />
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4 text-[13px] text-white/80">
                <span>{active.caption}</span>
                <span className="dc-num shrink-0 text-white/60">
                  {openIdx + 1} / {items.length}
                </span>
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={() => setOpenIdx((openIdx + 1) % items.length)}
              aria-label="Next photo"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 hover:bg-white/10"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </PageFrame>
  )
}

/* Journal (/journal) & Article (/journal/<slug>) — Filtered by brand ---------------------------- */

export function JournalPage({ base, variant }: { base: string; variant: Variant }) {
  const posts = JOURNAL_POSTS.filter((p) => p.brand === variant)
  return (
    <PageFrame base={base} variant={variant} current="journal">
      <PageIntro
        title="Journal"
        lead={
          variant === "cafe"
            ? "Notes from the stone mill, the deck ovens and our three neighborhood rooms."
            : "Notes from the oak hearth, the Harbor Point boats and our coastal cellar."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <ul className="divide-y divide-border border-b border-border">
          {posts.map((post) => (
            <li key={post.slug} className="grid gap-8 py-10 md:grid-cols-[280px_minmax(0,1fr)] md:items-center">
              <Link href={to(base, "journal", post.slug)} className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                <Photo src={post.photo} alt={post.title} />
              </Link>
              <div>
                <p className="text-[12px] text-muted-foreground">
                  {formatDate(post.date)} · {post.author} · {post.readTime}
                </p>
                <h2 className="dc-h mt-2 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">
                  <Link href={to(base, "journal", post.slug)} className="underline-offset-4 hover:underline">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 max-w-[44em] text-[14px] leading-relaxed text-muted-foreground">{post.summary}</p>
                <Link
                  href={to(base, "journal", post.slug)}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-foreground underline underline-offset-4 hover:opacity-75"
                >
                  Read article
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </PageFrame>
  )
}

export function JournalPostPage({ base, variant, slug }: { base: string; variant: Variant; slug: string }) {
  const post = postOf(slug)
  if (!post) return null
  const brandPosts = JOURNAL_POSTS.filter((p) => p.brand === variant)
  const idx = brandPosts.findIndex((p) => p.slug === slug)
  const next = brandPosts[(idx + 1 + brandPosts.length) % brandPosts.length]

  return (
    <PageFrame base={base} variant={variant} current="post">
      <article className={cn(WRAP, "pt-10 pb-24 sm:pt-14")}>
        <div className="mx-auto max-w-[780px]">
          <Link href={to(base, "journal")} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All journal notes
          </Link>
          <p className="mt-8 text-[13px] text-muted-foreground">
            {formatDate(post.date)} · {post.author} · {post.readTime}
          </p>
          <h1 className="dc-h mt-3 text-[clamp(2.2rem,4.8vw,3.8rem)] leading-[1.0]">{post.title}</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{post.summary}</p>

          <div className="mt-10 aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
            <Photo src={post.photo} alt={post.title} priority />
          </div>

          <blockquote className="dc-h my-10 border-l-2 border-foreground pl-6 text-[clamp(1.3rem,2.4vw,1.9rem)] leading-snug">
            “{post.quote}”
          </blockquote>

          <div className="grid gap-5 text-[16px] leading-relaxed text-foreground/90">
            {post.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {next ? (
            <div className="mt-14 border-t border-border pt-8">
              <p className="text-[12px] text-muted-foreground">Next in the journal</p>
              <Link href={to(base, "journal", next.slug)} className="dc-h mt-2 inline-block text-[26px] underline-offset-4 hover:underline">
                {next.title} →
              </Link>
            </div>
          ) : null}
        </div>
      </article>
    </PageFrame>
  )
}

/* Private Dining & Catering (/private-dining) — Filtered by brand ------------------------------- */

export function PrivateDiningPage({ base, variant }: { base: string; variant: Variant }) {
  const spaces = PRIVATE_SPACES.filter((s) => s.brand === variant)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [guests, setGuests] = useState(variant === "cafe" ? "24" : "12")
  const [date, setDate] = useState("")
  const [space, setSpace] = useState(spaces[0]?.name ?? "")
  const [notes, setNotes] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    // HOOK: Replace with your private dining CRM / Tripleseat / email endpoint.
    setSubmitted(true)
  }

  return (
    <PageFrame base={base} variant={variant} current="private-dining">
      <PageIntro
        title={variant === "cafe" ? "Catering & gatherings" : "Private dining & buyouts"}
        lead={
          variant === "cafe"
            ? "Warm morning pastry tables, focaccia slabs and evening gatherings at The Flats."
            : "Twelve seats around a single oak table in the Cedar Room, or full buyouts of the dining room."
        }
      />

      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-14">
          {spaces.map((s) => (
            <div key={s.name} className="grid gap-8 border-b border-border pb-14 lg:grid-cols-2 lg:items-center lg:gap-14">
              <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                <Photo src={s.photo} alt={s.name} />
              </div>
              <div>
                <p className="text-[13px] text-muted-foreground">
                  {s.capacity} · {s.minimum}
                </p>
                <h2 className="dc-h mt-2 text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight">{s.name}</h2>
                <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{s.description}</p>
                <ul className="mt-5 grid gap-2 border-t border-border pt-4 text-[13px] text-foreground">
                  {s.includes.map((inc) => (
                    <li key={inc}>— {inc}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 max-w-[640px]">
          <h2 className="dc-h text-[clamp(1.8rem,3.2vw,2.6rem)]">Inquire about a date</h2>
          <p className="mt-2 text-[14px] text-muted-foreground">
            {variant === "cafe"
              ? "Maya Solis responds within one business day with seasonal pastry and coffee menus."
              : "Caleb Novak responds within one business day with seasonal sample hearth menus."}
          </p>

          {submitted ? (
            <div className="mt-8 border-y border-border py-10" aria-live="polite">
              <p className="dc-h text-[24px]">Inquiry sent.</p>
              <p className="mt-2 text-[14px] text-muted-foreground">
                Thank you, {name}. We&apos;ll send sample menus for {space} ({guests} guests) to {email}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pd-name" className="block text-[12px] text-muted-foreground">
                    Your name
                  </label>
                  <input id="pd-name" required value={name} onChange={(e) => setName(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="Your full name" />
                </div>
                <div>
                  <label htmlFor="pd-email" className="block text-[12px] text-muted-foreground">
                    Email
                  </label>
                  <input id="pd-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="you@example.com" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pd-space" className="block text-[12px] text-muted-foreground">
                    Room or service
                  </label>
                  <select id="pd-space" value={space} onChange={(e) => setSpace(e.target.value)} className={cn(INPUT, "mt-1.5")}>
                    {spaces.map((s) => (
                      <option key={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pd-guests" className="block text-[12px] text-muted-foreground">
                    Estimated guests
                  </label>
                  <input id="pd-guests" type="number" min={6} max={120} value={guests} onChange={(e) => setGuests(e.target.value)} className={cn(INPUT, "mt-1.5")} />
                </div>
                <div>
                  <label htmlFor="pd-date" className="block text-[12px] text-muted-foreground">
                    Preferred date
                  </label>
                  <input id="pd-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(INPUT, "mt-1.5")} />
                </div>
              </div>
              <div>
                <label htmlFor="pd-notes" className="block text-[12px] text-muted-foreground">
                  Tell us about the occasion
                </label>
                <textarea id="pd-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={cn(INPUT, "mt-1.5 h-auto py-2.5")} placeholder="Occasion, timing, dietary notes" />
              </div>
              <Button type="submit" size="lg" className="mt-2 h-11 w-fit px-6 text-[14px]">
                Send inquiry
              </Button>
            </form>
          )}
        </div>
      </section>
    </PageFrame>
  )
}

/* Chef & Team (/team) — Filtered by brand ------------------------------------------------------- */

export function TeamPage({ base, variant }: { base: string; variant: Variant }) {
  const members = TEAM.filter((m) => m.brand === variant)
  return (
    <PageFrame base={base} variant={variant} current="team">
      <PageIntro
        title={variant === "cafe" ? "Bakers & team" : "Chef & team"}
        lead={
          variant === "cafe"
            ? "The bakers, roasters and hosts behind Morrow Bakehouse."
            : "The cooks, sommeliers and hosts behind Halden."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <ul className="divide-y divide-border border-b border-border">
          {members.map((m) => (
            <li key={m.name} className="grid gap-8 py-10 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
              {m.photo ? (
                <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                  <Photo src={m.photo} alt={m.name} />
                </div>
              ) : (
                <div className="flex aspect-[3/2] items-center justify-center rounded-[var(--dc-radius-card)] border border-border bg-muted/40">
                  <span className="dc-h text-[28px] text-muted-foreground">
                    {m.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </span>
                </div>
              )}
              <div>
                <p className="text-[13px] text-muted-foreground">{m.role}</p>
                <h2 className="dc-h mt-1 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">{m.name}</h2>
                <p className="mt-3 max-w-[44em] text-[14px] leading-relaxed text-muted-foreground">{m.bio}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-[14px] text-muted-foreground">
          Interested in joining the {variant === "cafe" ? "bakehouse" : "kitchen or dining room"}?{" "}
          <Link href={to(base, "careers")} className="text-foreground underline underline-offset-4">
            See open roles →
          </Link>
        </p>
      </section>
    </PageFrame>
  )
}

/* Drinks (/drinks) ------------------------------------------------------------------------------ */

export function DrinksPage({ base, variant }: { base: string; variant: Variant }) {
  const groups = DRINKS_LIST[variant]
  return (
    <PageFrame base={base} variant={variant} current="drinks">
      <PageIntro
        title={variant === "cafe" ? "Coffee & tea" : "Drinks & cellar"}
        lead={
          variant === "cafe"
            ? "Seasonal washed espresso, batch filter coffee brewed every thirty minutes and loose-leaf coastal teas."
            : "Coastal cocktails, low-intervention grower wines and house-made zero-proof aperitifs."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
          <div className="grid gap-12">
            {groups.map((g) => (
              <div key={g.title}>
                <h2 className="dc-h border-b border-border pb-3 text-[28px]">{g.title}</h2>
                {g.note ? <p className="mt-3 text-[13px] text-muted-foreground">{g.note}</p> : null}
                <ul className="mt-4 divide-y divide-border">
                  {g.items.map((item) => (
                    <li key={item.name} className="flex items-baseline justify-between gap-4 py-4">
                      <div>
                        <p className="text-[16px] font-medium text-foreground">{item.name}</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{item.detail}</p>
                      </div>
                      <span className="dc-num shrink-0 text-[14px] text-foreground">{item.price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted lg:sticky lg:top-28">
            <Photo
              src={variant === "cafe" ? "morrow-coffee" : "halden-drinks"}
              alt={variant === "cafe" ? "Steamed milk poured into stoneware cup" : "Dry martini and glass of natural wine on the bar"}
            />
          </div>
        </div>
      </section>
    </PageFrame>
  )
}

/* Gift Cards (/gift-cards) ---------------------------------------------------------------------- */

export function GiftCardsPage({ base, variant }: { base: string; variant: Variant }) {
  const b = BRANDS[variant]
  const [amount, setAmount] = useState<number>(100)
  const [custom, setCustom] = useState("")
  const [recipient, setRecipient] = useState("")
  const [recipientEmail, setRecipientEmail] = useState("")
  const [from, setFrom] = useState("")
  const [message, setMessage] = useState("")
  const [done, setDone] = useState(false)

  const finalAmount = custom ? Math.max(15, Number(custom) || amount) : amount

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!recipient.trim() || !recipientEmail.trim()) return
    // HOOK: Replace with your gift card checkout (Stripe Checkout, Toast Gift Cards, or Square).
    setDone(true)
  }

  return (
    <PageFrame base={base} variant={variant} current="gift-cards">
      <PageIntro
        title="Gift cards"
        lead={
          variant === "cafe"
            ? "Redeemable for morning bakes, loaves and coffee at Old Mill, The Flats and Westshore. Never expires."
            : "Redeemable for dinner, cellar pairings and private dining at Halden on Harbor Point. Never expires."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
          {done ? (
            <div className="border-y border-border py-12" aria-live="polite">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <h2 className="dc-h mt-5 text-[32px]">Gift card prepared.</h2>
              <p className="mt-3 text-[14px] text-muted-foreground">
                A ${finalAmount} digital card for {recipient} ({recipientEmail}) is ready to issue. Connect your payment provider in{" "}
                <code className="font-mono text-[12px]">GiftCardsPage</code> to charge and email automatically.
              </p>
              <button type="button" onClick={() => setDone(false)} className="mt-6 cursor-pointer text-[13px] underline underline-offset-4">
                Create another gift card
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-6">
              <fieldset>
                <legend className="text-[12px] text-muted-foreground">Choose amount</legend>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {GIFT_AMOUNTS.map((amt) => {
                    const selected = !custom && amount === amt
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setAmount(amt)
                          setCustom("")
                        }}
                        className={cn(
                          "dc-num h-11 cursor-pointer rounded-[var(--radius)] text-[15px] transition-colors",
                          selected
                            ? "bg-foreground text-background font-medium shadow-[inset_0_0_0_2px_var(--foreground)]"
                            : "shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted",
                        )}
                      >
                        ${amt}
                      </button>
                    )
                  })}
                </div>
                <div className="mt-3">
                  <label htmlFor="gc-custom" className="block text-[12px] text-muted-foreground">
                    Or enter custom amount ($15–$1,000)
                  </label>
                  <input
                    id="gc-custom"
                    type="number"
                    min={15}
                    max={1000}
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                    placeholder="Custom amount"
                    className={cn(INPUT, "mt-1.5")}
                  />
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gc-to" className="block text-[12px] text-muted-foreground">
                    Recipient name
                  </label>
                  <input id="gc-to" required value={recipient} onChange={(e) => setRecipient(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="Recipient's name" />
                </div>
                <div>
                  <label htmlFor="gc-email" className="block text-[12px] text-muted-foreground">
                    Recipient email
                  </label>
                  <input id="gc-email" type="email" required value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="recipient@example.com" />
                </div>
              </div>

              <div>
                <label htmlFor="gc-from" className="block text-[12px] text-muted-foreground">
                  From
                </label>
                <input id="gc-from" value={from} onChange={(e) => setFrom(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="Your name" />
              </div>

              <div>
                <label htmlFor="gc-note" className="block text-[12px] text-muted-foreground">
                  Personal message (optional)
                </label>
                <textarea id="gc-note" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={cn(INPUT, "mt-1.5 h-auto py-2.5")} placeholder="Add a personal note" />
              </div>

              <Button type="submit" size="lg" className="h-11 w-fit px-6 text-[14px]">
                Continue · ${finalAmount}
              </Button>
            </form>
          )}

          {/* Printed card preview */}
          <div className="dc-band flex aspect-[16/10] flex-col justify-between rounded-[var(--dc-radius-card)] p-8">
            <div className="flex items-baseline justify-between">
              <span className="dc-h text-[28px] leading-none">{b.name}</span>
              <span className="dc-num text-[24px]">${finalAmount}</span>
            </div>
            <div>
              <p className="text-[13px] opacity-80">{recipient ? `For ${recipient}` : "Digital & printed gift card"}</p>
              <p className="mt-1 text-[12px] opacity-65">{b.address}</p>
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  )
}

/* Locations (/locations) ------------------------------------------------------------------------ */

export function LocationsPage({ base, variant }: { base: string; variant: Variant }) {
  const locs = locationsFor(variant)
  return (
    <PageFrame base={base} variant={variant} current="locations">
      <PageIntro
        title={variant === "cafe" ? "Three Port Avery bakehouses" : "Harbor Point"}
        lead={
          variant === "cafe"
            ? "Baked every morning at Old Mill and served warm across Old Mill, The Flats and Westshore."
            : "22 Pierline Avenue overlooking the working harbor."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-14">
          {locs.map((loc) => (
            <article key={loc.slug} className="grid gap-8 border-b border-border pb-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
              <div className="aspect-[2/3] max-h-[480px] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                <Photo src={loc.photo} alt={`${loc.name} storefront`} />
              </div>
              <div>
                <OpenStatusInline hours={loc.hours} timezone={loc.timezone} showLabel />
                <h2 className="dc-h mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-none">{loc.name}</h2>
                <p className="mt-3 text-[15px] text-foreground">
                  {loc.address}, {loc.city} · {loc.phone}
                </p>
                <p className="mt-4 max-w-[38em] text-[14px] leading-relaxed text-muted-foreground">{loc.summary}</p>
                <p className="mt-3 text-[13px] text-muted-foreground">{loc.seating}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{loc.parking}</p>

                <dl className="mt-6 divide-y divide-border border-y border-border text-[13px]">
                  {loc.hours.map((row) => (
                    <div key={row.label} className="flex justify-between py-2">
                      <dt className="text-muted-foreground">{row.label}</dt>
                      <dd className="dc-num text-foreground">{row.display}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex flex-wrap gap-6 text-[13px]">
                  {variant === "cafe" ? (
                    <Link href={to(base, "order")} className="font-medium text-foreground underline underline-offset-4">
                      Order from {loc.name} →
                    </Link>
                  ) : (
                    <Link href={to(base, "reserve")} className="font-medium text-foreground underline underline-offset-4">
                      Reserve a table →
                    </Link>
                  )}
                  <Link href={to(base, "contact")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Contact
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PageFrame>
  )
}

/* Events (/events) — Filtered by brand with interactive RSVP ------------------------------------ */

export function EventsPage({ base, variant }: { base: string; variant: Variant }) {
  const events = EVENTS.filter((e) => e.brand === variant)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [guestName, setGuestName] = useState("")
  const [guestEmail, setGuestEmail] = useState("")
  const [seats, setSeats] = useState("2")
  const [registered, setRegistered] = useState<Record<string, boolean>>({})

  const submitRsvp = (e: FormEvent, slug: string) => {
    e.preventDefault()
    if (!guestName.trim() || !guestEmail.trim()) return
    setRegistered((r) => ({ ...r, [slug]: true }))
    setSelectedSlug(null)
  }

  return (
    <PageFrame base={base} variant={variant} current="events">
      <PageIntro
        title={variant === "cafe" ? "Classes & tastings" : "Dinners & events"}
        lead={
          variant === "cafe"
            ? "Hands-on sourdough afternoons and seasonal coffee cuppings in Port Avery."
            : "Orchard cider suppers and seasonal solstice tables around the hearth."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <ul className="divide-y divide-border border-b border-border">
          {events.map((ev) => {
            const isOpen = selectedSlug === ev.slug
            const isDone = !!registered[ev.slug]
            return (
              <li key={ev.slug} className="py-10">
                <div className="grid gap-8 md:grid-cols-[260px_minmax(0,1fr)] md:items-start">
                  <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                    <Photo src={ev.photo} alt={ev.title} />
                  </div>
                  <div>
                    <p className="dc-num text-[13px] text-muted-foreground">
                      {formatDate(ev.date)} · {ev.time} · {ev.location}
                    </p>
                    <h2 className="dc-h mt-2 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">{ev.title}</h2>
                    <p className="mt-3 max-w-[44em] text-[14px] leading-relaxed text-muted-foreground">{ev.summary}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-5 text-[13px]">
                      <span className="dc-num font-medium text-foreground">{ev.price}</span>
                      <span className="text-muted-foreground">{ev.seatsLeft} seats remaining</span>
                      {isDone ? (
                        <span className="font-medium text-[color:var(--dc-accent)]">Registered · Confirmation emailed</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedSlug(isOpen ? null : ev.slug)}
                          className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:opacity-75"
                        >
                          {isOpen ? "Close form" : "Reserve a seat →"}
                        </button>
                      )}
                    </div>

                    {isOpen ? (
                      <form onSubmit={(e) => submitRsvp(e, ev.slug)} className="mt-6 grid max-w-[520px] gap-3 border-t border-border pt-5">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input required placeholder="Your full name" value={guestName} onChange={(e) => setGuestName(e.target.value)} className={INPUT} aria-label="Full name" />
                          <input type="email" required placeholder="you@example.com" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} className={INPUT} aria-label="Email address" />
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-[13px] text-muted-foreground">
                            Seats:
                            <select value={seats} onChange={(e) => setSeats(e.target.value)} className="ml-2 h-9 rounded-[var(--radius)] border border-border bg-card px-2 text-foreground">
                              {[1, 2, 3, 4].map((n) => (
                                <option key={n} value={String(n)}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </label>
                          <Button type="submit" size="sm" className="ml-auto h-9 px-5">
                            Confirm RSVP
                          </Button>
                        </div>
                      </form>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </PageFrame>
  )
}

/* Press (/press) — Fictional publications only, filtered by brand ------------------------------- */

export function PressPage({ base, variant }: { base: string; variant: Variant }) {
  const quotes = PRESS_QUOTES.filter((p) => p.brand === variant)
  return (
    <PageFrame base={base} variant={variant} current="press">
      <PageIntro title="Press" lead={`Selected regional notes about ${BRANDS[variant].name}.`} />
      <section className={cn(WRAP, "pb-24")}>
        <ul className="divide-y divide-border border-b border-border">
          {quotes.map((p) => (
            <li key={p.title} className="grid gap-4 py-10 md:grid-cols-[220px_minmax(0,1fr)] md:items-baseline">
              <div>
                <p className="text-[14px] font-medium text-foreground">{p.publication}</p>
                <p className="mt-1 text-[12px] text-muted-foreground">{p.date}</p>
              </div>
              <div>
                <blockquote className="dc-h text-[clamp(1.4rem,2.6vw,2.1rem)] leading-snug">“{p.quote}”</blockquote>
                <p className="mt-3 text-[13px] text-muted-foreground">{p.title}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </PageFrame>
  )
}

/* FAQ (/faq) — Filtered by brand ---------------------------------------------------------------- */

export function FaqPage({ base, variant }: { base: string; variant: Variant }) {
  const faqs = FAQS.filter((f) => f.brand === variant)
  return (
    <PageFrame base={base} variant={variant} current="faq">
      <PageIntro
        title="Questions"
        lead={
          variant === "cafe"
            ? "Bake times, loaf pre-orders, dietary options, catering and locations."
            : "Reservations, allergies, private dining, corkage and parking."
        }
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="max-w-[760px] divide-y divide-border border-b border-border">
          {faqs.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 text-[17px] font-medium text-foreground [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-[54em] text-[14px] leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </PageFrame>
  )
}

/* Careers (/careers) — Filtered by brand -------------------------------------------------------- */

export function CareersPage({ base, variant }: { base: string; variant: Variant }) {
  const roles = OPEN_ROLES.filter((r) => r.brand === variant)
  const [role, setRole] = useState(roles[0]?.title ?? "")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSent(true)
  }

  return (
    <PageFrame base={base} variant={variant} current="careers">
      <PageIntro
        title="Careers"
        lead={`Open roles at ${BRANDS[variant].name}. Four-day full-time schedules, health benefits and pooled team tips.`}
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          <ul className="divide-y divide-border border-b border-border">
            {roles.map((r) => (
              <li key={r.slug} className="py-7">
                <p className="text-[12px] text-muted-foreground">
                  {r.where} · {r.type}
                </p>
                <h2 className="dc-h mt-1.5 text-[26px]">{r.title}</h2>
                <p className="mt-2 text-[14px] text-muted-foreground">{r.summary}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                  <span className="dc-num text-foreground">{r.pay}</span>
                  <button
                    type="button"
                    onClick={() => setRole(r.title)}
                    className="cursor-pointer underline underline-offset-4 hover:opacity-75"
                  >
                    Apply for this role →
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-border pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <h2 className="dc-h text-[26px]">Introduce yourself</h2>
            <p className="mt-2 text-[13px] text-muted-foreground">
              No cover letter needed—just tell us what you like to cook, bake or pour.
            </p>
            {sent ? (
              <div className="mt-6 border-y border-border py-8" aria-live="polite">
                <p className="dc-h text-[22px]">Application received.</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Thanks, {name}. We&apos;ll reach out to {email} about {role}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                <div>
                  <label htmlFor="cr-role" className="block text-[12px] text-muted-foreground">
                    Role
                  </label>
                  <select id="cr-role" value={role} onChange={(e) => setRole(e.target.value)} className={cn(INPUT, "mt-1.5")}>
                    {roles.map((r) => (
                      <option key={r.slug}>{r.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cr-name" className="block text-[12px] text-muted-foreground">
                    Full name
                  </label>
                  <input id="cr-name" required value={name} onChange={(e) => setName(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="Your full name" />
                </div>
                <div>
                  <label htmlFor="cr-email" className="block text-[12px] text-muted-foreground">
                    Email
                  </label>
                  <input id="cr-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={cn(INPUT, "mt-1.5")} placeholder="you@example.com" />
                </div>
                <div>
                  <label htmlFor="cr-note" className="block text-[12px] text-muted-foreground">
                    Brief background
                  </label>
                  <textarea id="cr-note" rows={4} value={note} onChange={(e) => setNote(e.target.value)} className={cn(INPUT, "mt-1.5 h-auto py-2.5")} placeholder="Kitchens, bakeries or cafes you've worked in" />
                </div>
                <Button type="submit" size="lg" className="mt-2 h-11 w-fit px-6 text-[14px]">
                  Send application
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageFrame>
  )
}

/* Legal: Privacy & Terms (/privacy, /terms) ----------------------------------------------------- */

export function LegalPage({ base, variant, kind }: { base: string; variant: Variant; kind: "privacy" | "terms" }) {
  const b = BRANDS[variant]
  const isPrivacy = kind === "privacy"
  return (
    <PageFrame base={base} variant={variant} current={kind}>
      <PageIntro
        title={isPrivacy ? "Privacy policy" : "Terms of use"}
        lead={`Last updated November 29, 2026 · ${b.legal}`}
      />
      <section className={cn(WRAP, "pb-24")}>
        <div className="grid max-w-[680px] gap-6 text-[15px] leading-relaxed text-foreground/90">
          {isPrivacy ? (
            <>
              <p>
                {b.legal} collects only the information you provide directly when requesting a reservation, placing a pickup order, inquiring about private dining or sending us a message: your name, email address, phone number and any dietary notes you share.
              </p>
              <p>
                We never sell guest data or share it with advertising brokers. Order bag state and recent order receipts in this template are stored locally in your browser&apos;s storage.
              </p>
              <p>To update or remove any personal details you have shared with us, email {b.email}.</p>
            </>
          ) : (
            <>
              <p>
                {variant === "cafe"
                  ? "Online pickup orders at Morrow Bakehouse are baked fresh for the time slot selected at checkout. Menu items reflect daily morning availability in Port Avery."
                  : "Reservations at Halden may be modified or cancelled without fee up to 24 hours before your seating time. Parties arriving more than 15 minutes late without notice may have their table released to walk-in guests."}
              </p>
              <p>Gift cards issued by {b.legal} do not expire and carry no inactivity fees.</p>
            </>
          )}
        </div>
      </section>
    </PageFrame>
  )
}

/* 404 Not Found --------------------------------------------------------------------------------- */

export function NotFoundPage({ base, variant }: { base: string; variant: Variant }) {
  return (
    <PageFrame base={base} variant={variant} current="not-found">
      <section className={cn(WRAP, "py-24 sm:py-32")}>
        <p className="dc-num text-[13px] text-muted-foreground">404</p>
        <h1 className="dc-h mt-3 text-[clamp(2.6rem,6vw,5rem)] leading-[0.96]">This table isn&apos;t on the floor plan.</h1>
        <p className="mt-4 max-w-[34em] text-[15px] text-muted-foreground">
          The page you looked for doesn&apos;t exist or moved with the season&apos;s menu.
        </p>
        <div className="mt-8 flex flex-wrap gap-6 text-[14px]">
          <Link href={to(base)} className="font-medium text-foreground underline underline-offset-4">
            Return home →
          </Link>
          <Link href={to(base, "menu")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            View the menu
          </Link>
          <Link href={to(base, variant === "cafe" ? "order" : "reserve")} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {variant === "cafe" ? "Order ahead" : "Reserve a table"}
          </Link>
        </div>
      </section>
    </PageFrame>
  )
}
