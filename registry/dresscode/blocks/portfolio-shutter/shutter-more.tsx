// The Shutter's smaller pages: services and prices, the résumé, what I work with, what I am doing now,
// and the page for an address that leads nowhere. The same parts as the rest of the site: small labels,
// very large titles, hairlines, and photographs that rest in the theme's two colors.
import { Plus } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

import { EDUCATION, EXPERIENCE, FAQ, LANGUAGES, NOW, PACKAGES, PERSON, PROCESS, PROJECTS, RESUME_UPDATED, SERVICES, SKILLS, TALKS, TESTIMONIALS, USES } from "../portfolio/data"
import { formatDate, NAV, to } from "../portfolio/site"
import { PrintButton } from "../portfolio/ui"

import { SHUTTER_NOW_PHOTOS, SHUTTER_STUDIO } from "./assets"
import { EDGE, Label, nth, Opening, SectionHead, ShutterFrame, two } from "./shutter-frame"
import { Opens, Reveal } from "./shutter-motion"
import { ProjectTint, Tint } from "./shutter-photo"

/** "Field kit" -> "field-kit", for an address inside a page. */
const anchor = (words: string) => words.toLowerCase().replace(/[^a-z0-9]+/g, "-")

/** The project a client's words are about, found by the client's name in their role. */
const projectOf = (role: string) => PROJECTS.find((p) => role.includes(p.client))

/** What I do, one row each: a number, the service, a sentence, and what you get. The home page shows it too. */
export function ServiceRows() {
  return (
    <ol className="mt-10 sm:mt-14">
      {SERVICES.map((s, i) => (
        <li key={s.title} className="sh-rise grid gap-x-8 gap-y-3 border-t border-border py-7 last:border-b md:grid-cols-12 md:py-9" style={nth(i)}>
          <span className="text-[13px] text-muted-foreground tabular-nums md:col-span-1 md:pt-2">({two(i + 1)})</span>
          <h3 className="dc-h sh-big leading-[1.04] [--sh-size:clamp(1.7rem,2.7vw,2.5rem)] md:col-span-4">{s.title}</h3>
          <p className="text-[16px] leading-relaxed text-muted-foreground md:col-span-4">{s.body}</p>
          <ul className="grid content-start gap-1.5 text-[14px] md:col-span-3">
            {s.gets.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/** Services: what I do, three ways to hire me with prices, how a project runs, two clients' words and the first questions. */
export function ShutterServices({ base }: { base: string }) {
  // The home page quotes the first client; this page lets the next two speak, each beside their project.
  const said = TESTIMONIALS.slice(1, 3)
  return (
    <ShutterFrame base={base} current="services">
      <Opening
        label="Services"
        title="One product at a time."
        lead="From the first interview to the front-end that ships. Here is what that can look like, and what it costs."
        aside={
          <div className="grid gap-3 border-t border-border pt-3">
            <p className="flex items-center gap-2.5">
              <span className="sh-dot sh-dot-live" aria-hidden="true" /> {PERSON.available}
            </p>
            <p>
              <Link href={to(base, "contact")} className="sh-link">
                Tell me about your project
              </Link>
            </p>
          </div>
        }
      />

      <Reveal as="section" aria-labelledby="sh-what" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-what">What I do</SectionHead>
        <ServiceRows />
      </Reveal>

      {/* Three ways in, side by side like strips. The one most people book is the open one: it wears the band color and stands a little taller. */}
      <Reveal as="section" aria-labelledby="sh-prices" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-prices">Ways to work together</SectionHead>
        <ul className="mt-10 grid sm:mt-16 lg:grid-cols-3">
          {PACKAGES.map((p, i) => (
            <li
              key={p.name}
              className={cn(
                "sh-rise relative flex flex-col border border-border px-6 py-9 max-lg:-mt-px sm:px-9 sm:py-11 lg:-ml-px",
                p.featured && "dc-band z-[1] border-[color:var(--dc-band)] lg:-my-5 lg:py-16",
              )}
              style={nth(i)}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-[17px] font-medium">{p.name}</h3>
                {p.featured ? <Label>Most booked</Label> : null}
              </div>
              <p className="mt-1 text-[14px] text-muted-foreground">{p.length}</p>
              <p className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="dc-h sh-big leading-none tabular-nums [--sh-size:clamp(2.3rem,3.3vw,3.2rem)]">{p.price}</span>
                <span className="text-[14px] text-muted-foreground">{p.per}</span>
              </p>
              <p className="mt-6 text-[15px] leading-relaxed text-pretty text-muted-foreground">{p.body}</p>
              <ul className="mt-8 mb-10 text-[14px]">
                {p.includes.map((x) => (
                  <li key={x} className="border-t border-border py-2.5 last:border-b">
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-auto text-[15px]">
                {p.featured ? (
                  <Button size="lg" className="h-11 px-5 text-[15px]" nativeButton={false} render={<Link href={to(base, "contact")} />}>
                    Start a conversation
                  </Button>
                ) : (
                  <Link href={to(base, "contact")} className="sh-link">
                    Start a conversation
                  </Link>
                )}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-[14px] text-muted-foreground">Prices are before VAT. Not-for-profits and studios of fewer than five people pay a quarter less.</p>
      </Reveal>

      <Reveal as="section" aria-labelledby="sh-steps" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-steps">How a project runs</SectionHead>
        <ol className="mt-10 grid gap-x-8 gap-y-12 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((s, i) => (
            <li key={s.title} className="sh-rise border-t border-border pt-4" style={nth(i)}>
              <span className="text-[13px] text-muted-foreground tabular-nums">({two(i + 1)})</span>
              <h3 className="dc-h sh-big mt-9 leading-[1.04] [--sh-size:clamp(1.6rem,2.2vw,2.1rem)]">{s.title}</h3>
              <p className="mt-3 max-w-[26em] text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      {said.length ? (
        <section aria-labelledby="sh-said" className={cn("pb-24 sm:pb-36", EDGE)}>
          <SectionHead id="sh-said">In their words</SectionHead>
          <div className="mt-10 grid gap-y-16 sm:mt-14 sm:gap-y-24">
            {said.map((t, k) => {
              const project = projectOf(t.role)
              const flip = k % 2 === 1
              return (
                <Reveal key={t.name} as="figure" className="grid items-end gap-y-7 md:grid-cols-12 md:gap-x-8">
                  {project ? (
                    <Opens className={cn("sh-rise aspect-[4/3] md:col-span-4", flip && "md:order-2 md:col-start-9")}>
                      <Link href={to(base, "work", project.slug)} className="sh-ring relative block size-full" aria-label={`${project.title}: read the case study`}>
                        <ProjectTint project={project} sizes="(min-width: 768px) 34vw, 100vw" />
                      </Link>
                    </Opens>
                  ) : null}
                  <div className={cn("sh-rise md:col-span-7", flip ? "md:order-1" : project ? "md:col-start-6" : "md:col-start-4")} style={nth(1)}>
                    <blockquote className="dc-h sh-big leading-[1.1] [--sh-size:clamp(1.6rem,2.7vw,2.5rem)]">“{t.text}”</blockquote>
                    <figcaption className="mt-6 text-[15px] text-muted-foreground">
                      <cite className="text-foreground not-italic">{t.name}</cite>, {t.role}
                    </figcaption>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="sh-asked" className={cn("grid gap-y-8 pb-24 sm:pb-36 md:grid-cols-12 md:gap-x-8", EDGE)}>
        <h2 id="sh-asked" className="dc-h sh-big leading-none [--sh-size:clamp(2.2rem,4.2vw,4rem)] md:col-span-4">
          Questions
        </h2>
        <div className="md:col-span-8">
          {FAQ.map((f) => (
            <Collapsible key={f.q} className="group border-t border-border last:border-b">
              <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-[18px] sm:text-[20px]">
                {f.q}
                <Plus className="size-[18px] shrink-0 transition-transform duration-300 group-data-open:rotate-45" aria-hidden="true" />
              </CollapsibleTrigger>
              {/* A closed answer stays in the page, so find-in-page still reaches it and opens it. */}
              <CollapsibleContent hiddenUntilFound>
                <p className="max-w-[38em] pb-7 text-[16px] leading-relaxed text-muted-foreground">{f.a}</p>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </section>
    </ShutterFrame>
  )
}

/** One part of the résumé: its name on the left, what it holds on the right. On paper the parts close up. */
function ResumePart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid break-inside-avoid gap-y-4 border-t border-border py-8 md:grid-cols-12 md:gap-x-8 md:py-10 print:grid-cols-12 print:gap-x-5 print:py-2.5">
      <h2 className="text-[13px] text-muted-foreground sm:text-[14px] md:col-span-3 md:pt-1 print:col-span-2 print:pt-0 print:text-[10.5px]">{title}</h2>
      <div className="md:col-span-9 print:col-span-10">{children}</div>
    </section>
  )
}

/** The résumé. On screen it is a page like the others; printed (or saved as a PDF) it is one sheet of A4. */
export function ShutterResume({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="resume">
      <article className={cn("pt-16 pb-24 sm:pt-24 sm:pb-36 print:p-0", EDGE)}>
        <header className="sh-page-in grid gap-y-7 pb-14 sm:pb-20 md:grid-cols-12 md:gap-x-8 print:grid-cols-12 print:gap-x-5 print:gap-y-1 print:pb-4">
          <p className="md:col-span-12 print:hidden">
            <Label className="text-muted-foreground">Résumé</Label>
          </p>
          <h1 className="dc-h sh-big leading-[0.92] [--sh-size:clamp(3.2rem,9.4vw,9.25rem)] md:col-span-12 print:col-span-12 print:leading-none print:[--sh-size:30px]">
            {PERSON.name}
          </h1>
          <div className="text-[17px] leading-relaxed sm:text-[19px] md:col-span-7 print:col-span-12 print:text-[12px] print:leading-snug">
            <p className="text-muted-foreground">{PERSON.role}</p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[15px] print:mt-1 print:gap-x-4 print:text-[11px]">
              <li>
                <a href={`mailto:${PERSON.email}`} className="sh-link print:no-underline">
                  {PERSON.email}
                </a>
              </li>
              <li>{PERSON.site}</li>
              <li className="text-muted-foreground">
                {PERSON.city}, {PERSON.country}
              </li>
            </ul>
          </div>
          <div className="grid gap-4 text-[14px] md:col-span-4 md:col-start-9 md:self-end print:hidden">
            <p className="border-t border-border pt-3 text-muted-foreground">
              Updated <time dateTime={RESUME_UPDATED}>{formatDate(RESUME_UPDATED)}</time>. It prints on one sheet of A4.
            </p>
            <PrintButton className="w-fit" />
          </div>
        </header>

        <div className="text-[15px] leading-relaxed print:text-[11px] print:leading-snug">
          <ResumePart title="Profile">
            <p className="dc-h sh-big max-w-[30em] leading-[1.28] [--sh-size:clamp(1.3rem,1.9vw,1.75rem)] print:max-w-none print:leading-snug print:[--sh-size:11.5px]">
              {PERSON.intro} <span className="text-muted-foreground">{PERSON.bio[0]}</span>
            </p>
          </ResumePart>

          <ResumePart title="Experience">
            <ol className="grid gap-9 print:gap-2.5">
              {EXPERIENCE.map((e) => (
                <li key={e.org} className="grid gap-x-8 gap-y-2 md:grid-cols-9 print:grid-cols-10 print:gap-x-5 print:gap-y-0">
                  <p className="text-[13px] text-muted-foreground tabular-nums md:col-span-2 md:pt-1.5 print:col-span-2 print:pt-0 print:text-[10.5px]">
                    {e.years}
                    <span className="block">{e.place}</span>
                  </p>
                  <div className="md:col-span-7 print:col-span-8">
                    <h3 className="dc-h sh-big leading-[1.12] [--sh-size:clamp(1.35rem,1.9vw,1.75rem)] print:[--sh-size:12.5px]">
                      {e.role}
                      <span className="text-muted-foreground">, {e.org}</span>
                    </h3>
                    <ul className="mt-3 grid max-w-[44em] list-disc gap-1 pl-[1.15em] text-muted-foreground marker:text-border print:mt-0.5 print:max-w-none print:gap-0">
                      {e.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </ResumePart>

          <ResumePart title="Selected work">
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 print:grid-cols-2 print:gap-y-1">
              {PROJECTS.slice(0, 4).map((p) => (
                <li key={p.slug}>
                  <Link href={to(base, "work", p.slug)} className="sh-link print:no-underline">
                    {p.title}
                  </Link>
                  <span className="text-muted-foreground tabular-nums"> · {p.year}</span>
                  <span className="mt-0.5 block text-muted-foreground print:mt-0">
                    {p.role}, {p.client}
                  </span>
                </li>
              ))}
            </ul>
          </ResumePart>

          <ResumePart title="Skills">
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3 print:grid-cols-3 print:gap-y-1">
              {SKILLS.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd className="mt-0.5 text-muted-foreground print:mt-0">{s.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </ResumePart>

          <ResumePart title="Education">
            {EDUCATION.map((e) => (
              <p key={e.title}>
                {e.title}, {e.org}
                <span className="text-muted-foreground tabular-nums"> · {e.years}</span>
              </p>
            ))}
          </ResumePart>

          <ResumePart title="Talks">
            <ul className="grid gap-1.5 print:gap-0">
              {TALKS.map((t) => (
                <li key={t.title} className="grid grid-cols-[3.25rem_1fr] gap-x-3 print:grid-cols-[2.4rem_1fr]">
                  <span className="text-muted-foreground tabular-nums">{t.year}</span>
                  <span>
                    {t.title}
                    <span className="text-muted-foreground">, {t.where}</span>
                  </span>
                </li>
              ))}
            </ul>
          </ResumePart>

          <ResumePart title="Languages">
            <p>{LANGUAGES.join(", ")}</p>
          </ResumePart>
        </div>
      </article>
    </ShutterFrame>
  )
}

/** Uses: the desk, the software and the kit, group by group, under a photograph of where it all sits. */
export function ShutterUses({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="uses">
      <Opening
        label="Uses"
        title="What I work with"
        lead="The desk, the software and the field kit, for anyone who asked. Nothing here is sponsored."
        aside={
          <nav aria-label="On this page" className="border-t border-border pt-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {USES.map((g) => (
                <li key={g.group}>
                  <a href={`#uses-${anchor(g.group)}`} className="sh-link">
                    {g.group}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      {SHUTTER_STUDIO ? (
        <Opens className="h-[clamp(240px,38vw,580px)]">
          <Tint photo={SHUTTER_STUDIO} first />
        </Opens>
      ) : null}

      <div className={cn("py-16 sm:py-24", EDGE)}>
        {USES.map((g, k) => (
          <Reveal key={g.group} as="section" aria-labelledby={`uses-${anchor(g.group)}`} className="grid gap-y-7 border-t border-border py-10 md:grid-cols-12 md:gap-x-8 md:py-14">
            <div className="md:col-span-4">
              <div className="sh-rise md:sticky md:top-24">
                <p className="text-[13px] text-muted-foreground tabular-nums">({two(k + 1)})</p>
                <h2 id={`uses-${anchor(g.group)}`} className="dc-h sh-big mt-4 scroll-mt-24 leading-none [--sh-size:clamp(2.2rem,4.2vw,4rem)]">
                  {g.group}
                </h2>
              </div>
            </div>
            <dl className="md:col-span-8">
              {g.items.map((it, i) => (
                <div
                  key={it.name}
                  className="sh-rise grid gap-x-8 gap-y-1.5 border-t border-border py-5 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
                  style={nth(i + 1)}
                >
                  <dt className="text-[17px] sm:text-[18px]">{it.name}</dt>
                  <dd className="text-[15px] leading-relaxed text-muted-foreground">{it.note}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ))}
      </div>
    </ShutterFrame>
  )
}

/** Now: what I am doing this month, one line each. An entry about a project shows that project's photograph. */
export function ShutterNow({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="now">
      <Opening
        label="Now"
        title="Right now"
        lead={`What I am working on, learning and reading, written from ${PERSON.city}.`}
        aside={
          <div className="grid gap-3 border-t border-border pt-3">
            <p>
              Updated <time dateTime={NOW.updated}>{formatDate(NOW.updated)}</time>
            </p>
            <p className="text-muted-foreground">
              A now page says what you are focused on at this point in your life. The idea comes from{" "}
              <a href="https://nownownow.com/about" className="sh-link text-foreground">
                nownownow.com
              </a>
              .
            </p>
          </div>
        }
      />
      <ol className={cn("pb-24 sm:pb-36", EDGE)}>
        {NOW.items.map((it) => {
          const project = PROJECTS.find((p) => p.slug === SHUTTER_NOW_PHOTOS[it.title])
          return (
            <li key={it.title} className="border-t border-border last:border-b">
              <Reveal className="grid gap-x-8 gap-y-6 py-9 md:grid-cols-12 md:items-start md:py-12">
                <h2 className="sh-rise md:col-span-3 md:pt-2">
                  <Label className="text-muted-foreground">{it.title}</Label>
                </h2>
                <p className={cn("sh-rise dc-h sh-big leading-[1.12] [--sh-size:clamp(1.6rem,2.9vw,2.7rem)]", project ? "md:col-span-6" : "md:col-span-8")} style={nth(1)}>
                  {it.body}
                </p>
                {project ? (
                  <Opens className="sh-rise aspect-[3/2] md:col-span-3">
                    <Link href={to(base, "work", project.slug)} className="sh-ring relative block size-full" aria-label={`${project.title}: read the case study`}>
                      <ProjectTint project={project} sizes="(min-width: 768px) 25vw, 100vw" />
                    </Link>
                  </Opens>
                ) : null}
              </Reveal>
            </li>
          )
        })}
      </ol>
    </ShutterFrame>
  )
}

/** Page not found: a strip with nothing behind it. Every project still waits on the right. */
export function ShutterNotFound({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="not-found">
      <section className="sh-lost">
        <div className={cn("sh-page-in flex flex-1 flex-col justify-end gap-y-7 py-16 sm:py-24", EDGE)}>
          <p>
            <Label className="text-muted-foreground">Page not found</Label>
          </p>
          <h1 className="dc-h sh-big max-w-[9em] leading-[0.92] [--sh-size:clamp(3.2rem,8.2vw,8rem)]">Nothing behind this one.</h1>
          <p className="max-w-[30em] text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">The link may be old, or the page has moved. These are still open:</p>
          <ul className="flex flex-wrap gap-x-7 gap-y-2 text-[15px]">
            {NAV.map((n) => (
              <li key={n.path}>
                <Link href={to(base, n.path)} className="sh-link">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Button size="lg" className="h-11 px-5 text-[15px]" nativeButton={false} render={<Link href={to(base)} />}>
              Back to the home page
            </Button>
          </p>
        </div>
        <nav aria-label="Projects" className="sh-spines">
          {PROJECTS.map((o, k) => (
            <Link key={o.slug} href={to(base, "work", o.slug)} className="sh-spine sh-open" style={nth(k)} aria-label={o.title}>
              <ProjectTint project={o} sizes="(min-width: 1024px) 8vw, 17vw" strip />
              <span className="sh-spine-shade" aria-hidden="true" />
              <span className="sh-spine-text" aria-hidden="true">
                <span className="sh-strip-num">{two(k + 1)}</span>
                <span className="sh-strip-vert">{o.title}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </ShutterFrame>
  )
}
