// Shutter: a portfolio whose first screen is a shutter of six tall strips, one per project, each a
// photograph in the theme's two colors. Point at a strip and it opens wide in full color; the others fold
// back. The same idea carries the rest of the site: pictures rest in the two colors and open to full
// color, the work page is the shutter lying down, and a project is its strip opened all the way with
// the other five waiting on the right.
// The content (projects, posts, prices) is the Portfolio template's, in components/portfolio/data.ts.
import type { Metadata } from "next"
import Link from "next/link"

import { cn } from "@/lib/utils"

import { PlateImage, ProjectCover } from "../portfolio/covers"
import { PERSON, POSTS, PROJECTS, TESTIMONIALS, type Project } from "../portfolio/data"
import { Gallery } from "../portfolio/gallery"
import { PortfolioRoot } from "../portfolio/shell"
import { formatDate, nextProject, pageMeta, resolve, to, type Route } from "../portfolio/site"
import { LocalTime } from "../portfolio/ui"

import { photoOf, SHUTTER_STUDIO } from "./assets"
import { SHUTTER_CSS, tintCss } from "./shutter-css"
import { EDGE, Label, nth, Opening, SectionHead, ShutterFrame, TintFilter, two } from "./shutter-frame"
import { Opens, Reveal, ShutterStrips, WorkBlinds } from "./shutter-motion"
import { ServiceRows, ShutterNotFound, ShutterNow, ShutterResume, ShutterServices, ShutterUses } from "./shutter-more"
import { ShutterAbout, ShutterContact, ShutterPost, ShutterWriting } from "./shutter-pages"
import { Photo, ProjectTint } from "./shutter-photo"

/** The case studies the home page shows at length, under the shutter: the first two projects with figures. */
const FEATURED = PROJECTS.filter((p) => p.metrics).slice(0, 2)

/** The intro in two parts: up to the colon it stays in ink, the rest goes quiet. */
function introParts(): [string, string] {
  const at = PERSON.intro.indexOf(":")
  return at < 0 ? [PERSON.intro, ""] : [PERSON.intro.slice(0, at + 1), PERSON.intro.slice(at + 1)]
}

export function ShutterHome({ base }: { base: string }) {
  const [lead, rest] = introParts()
  const words = TESTIMONIALS[0]
  return (
    <ShutterFrame base={base} current="home">
      <section className="sh-hero" aria-label="Selected work">
        <h1 className="sr-only">
          {PERSON.name}, {PERSON.role}
        </h1>
        <ShutterStrips base={base} />
        <div className="sh-hero-band dc-band">
          <p className="sh-hero-line">{PERSON.tagline}</p>
          <p className="sh-status">
            <span className="sh-dot sh-dot-live" aria-hidden="true" /> {PERSON.available}
          </p>
        </div>
      </section>

      <Reveal as="section" aria-labelledby="sh-about" className={cn("grid gap-y-10 py-24 sm:py-36 md:grid-cols-12 md:gap-x-8", EDGE)}>
        <h2 id="sh-about" className="md:col-span-3">
          <Label className="text-muted-foreground">About</Label>
        </h2>
        <div className="md:col-span-9">
          <p className="sh-rise dc-h sh-big leading-[1.06] [--sh-size:clamp(2rem,4.3vw,4rem)]">
            {lead} <span className="text-muted-foreground">{rest.trimStart()}</span>
          </p>
          <dl className="sh-rise mt-14 grid gap-x-8 gap-y-6 border-t border-border pt-5 text-[14px] sm:mt-20 sm:grid-cols-3" style={nth(1)}>
            <div>
              <dt className="text-muted-foreground">Based in</dt>
              <dd className="mt-1.5">
                {PERSON.city}, {PERSON.country} · <LocalTime />
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Open for</dt>
              <dd className="mt-1.5">{PERSON.available}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Before</dt>
              <dd className="mt-1.5">{PERSON.previously.join(", ")}</dd>
            </div>
          </dl>
          <p className="sh-rise mt-10 text-[15px]" style={nth(2)}>
            <Link href={to(base, "about")} className="sh-link">
              More about me
            </Link>
          </p>
        </div>
      </Reveal>

      <section aria-labelledby="sh-cases" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-cases" link={{ href: to(base, "work"), label: `All ${PROJECTS.length} projects` }}>
          Case studies
        </SectionHead>
        <div className="mt-10 grid gap-y-20 sm:mt-14 sm:gap-y-32">
          {FEATURED.map((p, k) => (
            <CaseStudy key={p.slug} base={base} project={p} flip={k % 2 === 1} />
          ))}
        </div>
      </section>

      <Reveal as="section" aria-labelledby="sh-services" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-services" link={{ href: to(base, "services"), label: "How I work and what it costs" }}>
          Services
        </SectionHead>
        <ServiceRows />
      </Reveal>

      {SHUTTER_STUDIO ? (
        <Reveal as="figure" className="relative h-[clamp(380px,54vw,820px)] overflow-hidden bg-[color:var(--sh-duo-dark)] text-white">
          <Photo photo={SHUTTER_STUDIO} />
          <div className="sh-photo-shade" aria-hidden="true" />
          <Slats />
          <figcaption className={cn("absolute inset-x-0 bottom-0 z-[4] grid gap-y-3 pb-8 sm:pb-11 md:grid-cols-12 md:gap-x-8", EDGE)}>
            <Label className="md:col-span-3">Now</Label>
            <p className="max-w-[32em] text-[17px] leading-relaxed sm:text-[19px] md:col-span-6">{PERSON.now}</p>
            <p className="text-[15px] md:col-span-3 md:self-end md:text-right">
              <Link href={to(base, "now")} className="sh-link">
                What I am doing now
              </Link>
            </p>
          </figcaption>
        </Reveal>
      ) : null}

      <Reveal as="section" aria-labelledby="sh-writing" className={cn("py-24 sm:py-36", EDGE)}>
        <SectionHead id="sh-writing" link={{ href: to(base, "writing"), label: "All posts" }}>
          Writing
        </SectionHead>
        <ol className="mt-10 sm:mt-14">
          {POSTS.slice(0, 3).map((post, i) => (
            <li key={post.slug} className="sh-rise" style={nth(i)}>
              <Link href={to(base, "writing", post.slug)} className="sh-post relative grid gap-x-8 gap-y-2 border-t border-border py-6 md:grid-cols-12 md:items-baseline md:py-8">
                <span className="sh-post-bar" aria-hidden="true" />
                <time dateTime={post.date} className="text-[13px] text-muted-foreground tabular-nums md:col-span-2">
                  {formatDate(post.date)}
                </time>
                <span className="sh-post-move dc-h sh-big leading-[1.06] [--sh-size:clamp(1.6rem,2.9vw,2.7rem)] md:col-span-8">{post.title}</span>
                <span className="text-[13px] text-muted-foreground md:col-span-2 md:text-right">
                  {post.tags[0]} · {post.minutes} min
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Reveal>

      {words ? (
        <Reveal as="section" aria-label="What a client said" className={cn("bg-[color:var(--dc-highlight)] py-24 text-[color:var(--dc-highlight-fg)] sm:py-36", EDGE)}>
          <figure className="grid gap-y-8 md:grid-cols-12 md:gap-x-8">
            <Label className="self-start md:col-span-3">In their words</Label>
            <blockquote className="sh-rise dc-h sh-big leading-[1.06] [--sh-size:clamp(1.9rem,3.7vw,3.5rem)] md:col-span-9">“{words.text}”</blockquote>
            <figcaption className="sh-rise text-[15px] md:col-span-9 md:col-start-4" style={nth(1)}>
              {words.name}, {words.role}
            </figcaption>
          </figure>
        </Reveal>
      ) : null}
    </ShutterFrame>
  )
}

/** The slats that lift off a photograph when the page reaches it. */
function Slats({ count = 6 }: { count?: number }) {
  return (
    <div className="sh-slats" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="sh-slat" style={nth(i)} />
      ))}
    </div>
  )
}

/** One case study on the home page: the product's own picture, three figures, and the way in. */
function CaseStudy({ base, project: p, flip }: { base: string; project: Project; flip: boolean }) {
  const href = to(base, "work", p.slug)
  const plate = p.plates[0]
  return (
    <Reveal as="article" className="grid items-end gap-y-8 md:grid-cols-12 md:gap-x-8">
      <Link href={href} className={cn("sh-rise group block overflow-hidden md:col-span-7", flip && "md:order-2 md:col-start-6")} aria-label={`${p.title}: read the case study`}>
        <div className="aspect-[4/3] transition-transform duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.03]">{plate ? <PlateImage project={p} plate={plate} /> : <ProjectCover project={p} />}</div>
      </Link>
      <div className={cn("sh-rise md:col-span-4", flip ? "md:order-1 md:col-start-1" : "md:col-start-9")} style={nth(1)}>
        <p className="text-[13px] sm:text-[14px] text-muted-foreground">
          {p.tags[0]} · {p.client} · <span className="tabular-nums">{p.year}</span>
        </p>
        <h3 className="dc-h sh-big mt-4 leading-[0.98] [--sh-size:clamp(2.3rem,4.2vw,4rem)]">
          <Link href={href}>{p.title}</Link>
        </h3>
        <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{p.summary}</p>
        {p.metrics ? (
          <dl className="mt-9 grid grid-cols-3 border-t border-border">
            {p.metrics.map(([figure, label], k) => (
              <div key={label} className={cn("pt-4 pr-3", k > 0 && "border-l border-border pl-4")}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="dc-h sh-big block leading-none tabular-nums [--sh-size:clamp(1.6rem,2.3vw,2.2rem)]">{figure}</span>
                  <span className="mt-2 block text-[12.5px] leading-snug text-muted-foreground">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="mt-9 text-[15px]">
          <Link href={href} className="sh-link">
            Read the case study
          </Link>
        </p>
      </div>
    </Reveal>
  )
}

/** The work page: the shutter lying down. Every project is a wide band that opens under the pointer. */
export function ShutterWork({ base }: { base: string }) {
  const from = PROJECTS.at(-1)?.year
  const until = PROJECTS[0]?.year
  return (
    <ShutterFrame base={base} current="work">
      <Opening
        label="Work"
        title="Selected work"
        lead={
          <>
            {PROJECTS.length} projects, {from} to {until}: products, brands, type and print. Each one opens into its story.
          </>
        }
      />
      <WorkBlinds base={base} />
      <div className="h-24 sm:h-36" aria-hidden="true" />
    </ShutterFrame>
  )
}

/** A project: its photograph across the first screen, then the brief, the figures, the story and the next one. */
export function ShutterProject({ base, slug }: { base: string; slug: string }) {
  const p = PROJECTS.find((x) => x.slug === slug)
  if (!p) return null
  const photo = photoOf(p)
  const next = nextProject(p.slug)
  const others = PROJECTS.filter((x) => x.slug !== p.slug)
  const basics: [string, string][] = [["Client", p.client], ["Role", p.role], ["Year", p.year]]
  const facts = [...basics, ...p.facts.filter(([name]) => !basics.some(([basic]) => basic === name))]
  return (
    <ShutterFrame base={base} current="project">
      <article>
        <header className="sh-phero">
          <div className="sh-phero-main">
            {photo ? <Photo photo={photo} first className="sh-phero-img" /> : <ProjectCover project={p} />}
            <div className="sh-phero-shade" aria-hidden="true" />
            <div className={cn("sh-phero-text absolute inset-x-0 bottom-0 z-[3] pb-8 sm:pb-11", EDGE)}>
              <p className="text-[13px] sm:text-[14px]">
                <Link href={to(base, "work")} className="sh-link">
                  Work
                </Link>
                <span className="ml-3 tabular-nums opacity-80">
                  {two(PROJECTS.indexOf(p) + 1)} of {two(PROJECTS.length)}
                </span>
              </p>
              <h1 className="dc-h sh-big mt-4 leading-[0.9] break-words [--sh-size:clamp(3.4rem,9.6vw,9.5rem)]">{p.title}</h1>
              <div className="mt-7 grid gap-y-6 md:grid-cols-12 md:items-end md:gap-x-8">
                <p className="max-w-[34em] text-[16px] leading-relaxed sm:text-[17px] md:col-span-6">{p.summary}</p>
                <dl className="flex flex-wrap gap-x-9 gap-y-3 text-[13px] sm:text-[14px] md:col-span-6 md:justify-end">
                  {facts.slice(0, 3).map(([k, v]) => (
                    <div key={k}>
                      <dt className="opacity-75">{k}</dt>
                      <dd className="mt-1">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
          <nav aria-label="Other projects" className="sh-spines">
            {others.map((o, k) => (
              <Link key={o.slug} href={to(base, "work", o.slug)} className="sh-spine sh-open" style={nth(k)} aria-label={o.title}>
                <ProjectTint project={o} sizes="6vw" strip />
                <span className="sh-spine-shade" aria-hidden="true" />
                <span className="sh-spine-text" aria-hidden="true">
                  <span className="sh-strip-num">{two(PROJECTS.indexOf(o) + 1)}</span>
                  <span className="sh-strip-vert">{o.title}</span>
                </span>
              </Link>
            ))}
          </nav>
        </header>

        <Reveal as="section" aria-label="The brief" className={cn("grid gap-y-10 py-24 sm:py-36 md:grid-cols-12 md:gap-x-8", EDGE)}>
          <h2 className="md:col-span-3">
            <Label className="text-muted-foreground">The brief</Label>
          </h2>
          <p className="sh-rise dc-h sh-big leading-[1.1] [--sh-size:clamp(1.7rem,3.3vw,3rem)] md:col-span-9">{p.brief}</p>
          <dl className="sh-rise grid grid-cols-2 gap-x-8 gap-y-6 border-t border-border pt-5 text-[14px] sm:grid-cols-3 md:col-span-9 md:col-start-4" style={nth(1)}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-1.5">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {p.metrics ? (
          <Reveal as="section" aria-label="In figures" className={cn("pb-24 sm:pb-36", EDGE)}>
            <dl className="grid sm:grid-cols-3">
              {p.metrics.map(([figure, label], k) => (
                <div key={label} className={cn("sh-rise border-t border-border py-6 sm:pr-8", k > 0 && "sm:border-l sm:pl-8")} style={nth(k)}>
                  <dt className="sr-only">{label}</dt>
                  <dd>
                    <span className="dc-h sh-big block leading-[0.88] tabular-nums [--sh-size:clamp(3.4rem,7.4vw,7rem)]">{figure}</span>
                    <span className="mt-4 block text-[14px] text-muted-foreground">{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}

        {p.layout === "gallery" ? (
          <div className={cn("pb-24 sm:pb-36", EDGE)}>
            {p.sections.map((s) => (
              <div key={s.title} className="mb-14 grid gap-y-5 sm:mb-20 md:grid-cols-12 md:gap-x-8">
                <h2 className="md:col-span-3">
                  <Label className="text-muted-foreground">{s.title}</Label>
                </h2>
                <div className="grid max-w-[40em] gap-4 text-[17px] leading-relaxed md:col-span-7">
                  {s.body.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                </div>
              </div>
            ))}
            <Gallery project={p} />
          </div>
        ) : (
          <Story project={p} />
        )}

        {p.quote ? (
          <Reveal as="section" aria-label="What the client said" className={cn("bg-[color:var(--dc-highlight)] py-24 text-[color:var(--dc-highlight-fg)] sm:py-32", EDGE)}>
            <figure className="grid gap-y-8 md:grid-cols-12 md:gap-x-8">
              <Label className="self-start md:col-span-3">In their words</Label>
              <blockquote className="sh-rise dc-h sh-big leading-[1.06] [--sh-size:clamp(1.9rem,3.7vw,3.5rem)] md:col-span-9">“{p.quote.text}”</blockquote>
              <figcaption className="sh-rise text-[15px] md:col-span-9 md:col-start-4" style={nth(1)}>
                {p.quote.name}, {p.quote.role}
              </figcaption>
            </figure>
          </Reveal>
        ) : null}

        <section aria-label="Credits" className={cn("grid gap-y-8 py-20 sm:py-28 md:grid-cols-12 md:gap-x-8", EDGE)}>
          <h2 className="md:col-span-3">
            <Label className="text-muted-foreground">Credits</Label>
          </h2>
          <dl className="grid gap-x-8 gap-y-5 border-t border-border pt-5 text-[14px] sm:grid-cols-3 md:col-span-9">
            {p.credits.map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-1.5">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      <nav aria-label="Next project">
        <Opens className="relative h-[clamp(300px,42vw,580px)] overflow-hidden text-white">
          <Link href={to(base, "work", next.slug)} className="sh-ring absolute inset-0 block">
            <ProjectTint project={next} />
            <span className="sh-photo-shade" aria-hidden="true" />
            <span className={cn("absolute inset-x-0 bottom-0 z-[3] grid gap-3 pb-8 sm:pb-11", EDGE)}>
              <Label>Next project</Label>
              <span className="dc-h sh-big leading-[0.9] [--sh-size:clamp(3rem,8.4vw,8.25rem)]">{next.title}</span>
            </span>
          </Link>
        </Opens>
      </nav>
    </ShutterFrame>
  )
}

/** A case study's parts, each beside its picture, taking turns left and right. */
function Story({ project: p }: { project: Project }) {
  return (
    <div className={cn("grid gap-y-24 pb-24 sm:gap-y-36 sm:pb-36", EDGE)}>
      {p.sections.map((s, k) => {
        const plate = p.plates[k]
        const flip = k % 2 === 1
        return (
          <Reveal key={s.title} as="section" className="grid items-start gap-y-8 md:grid-cols-12 md:gap-x-8">
            <div className={cn("sh-rise md:col-span-4", flip && "md:order-2 md:col-start-9")}>
              <p className="text-[13px] text-muted-foreground tabular-nums">({two(k + 1)})</p>
              <h2 className="dc-h sh-big mt-4 leading-[1.04] [--sh-size:clamp(1.8rem,2.9vw,2.7rem)]">{s.title}</h2>
              {s.body.map((b) => (
                <p key={b} className="mt-5 text-[16px] leading-relaxed text-muted-foreground">
                  {b}
                </p>
              ))}
            </div>
            {plate ? (
              <figure className={cn("sh-rise md:col-span-7", flip ? "md:order-1" : "md:col-start-6")} style={nth(1)}>
                <div className="overflow-hidden" style={{ aspectRatio: plate.ratio }}>
                  <PlateImage project={p} plate={plate} />
                </div>
                <figcaption className="mt-3 text-[13px] text-pretty text-muted-foreground">{plate.caption}</figcaption>
              </figure>
            ) : null}
          </Reveal>
        )
      })}
    </div>
  )
}


function page(route: Route, base: string) {
  switch (route.page) {
    case "home":
      return <ShutterHome base={base} />
    case "work":
      return <ShutterWork base={base} />
    case "project":
      return <ShutterProject base={base} slug={route.slug} />
    case "about":
      return <ShutterAbout base={base} />
    case "writing":
      return <ShutterWriting base={base} />
    case "post":
      return <ShutterPost base={base} slug={route.slug} />
    case "contact":
      return <ShutterContact base={base} />
    case "resume":
      return <ShutterResume base={base} />
    case "services":
      return <ShutterServices base={base} />
    case "uses":
      return <ShutterUses base={base} />
    case "now":
      return <ShutterNow base={base} />
    case "not-found":
      return <ShutterNotFound base={base} />
  }
}

type Props = {
  /** The path under the base: [] is the home page, ["work", "kiln"] a project. */
  path?: string[]
  /** Where the site lives, e.g. "/portfolio". */
  base: string
  /** The installed DressCode theme's id: it picks the two colors the photographs are tinted with. */
  theme?: string
  /** Pop's ink outlines (dresscode.layout.brutal). */
  brutal?: boolean
}

export function ShutterSite({ path, base, theme, brutal }: Props) {
  const route = resolve(path) ?? { page: "not-found" }
  return (
    <PortfolioRoot theme={theme} brutal={brutal}>
      <style>{SHUTTER_CSS + tintCss(theme)}</style>
      <TintFilter />
      {page(route, base)}
    </PortfolioRoot>
  )
}

export function shutterMetadata(path?: string[]): Metadata {
  const { title, description } = pageMeta(resolve(path))
  return { title, description }
}
