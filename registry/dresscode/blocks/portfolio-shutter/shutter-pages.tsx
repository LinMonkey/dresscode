// The Shutter's own inner pages: About, Writing, a post and Contact. They follow the home page: small
// labels, very large titles, hairlines, and photographs that rest in the theme's two colors.
import { CalendarDays } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { ContactForm } from "../portfolio/contact-form"
import { EDUCATION, EXPERIENCE, LANGUAGES, PERSON, POSTS, PRINCIPLES, PROJECTS, SKILLS, TALKS } from "../portfolio/data"
import { formatDate, to } from "../portfolio/site"
import { CopyEmail, LocalTime, NewsletterForm } from "../portfolio/ui"
import { Prose } from "../portfolio/writing"

import { SHUTTER_PORTRAIT, SHUTTER_POST_PHOTOS, SHUTTER_STUDIO } from "./assets"
import { EDGE, Label, nth, Opening, SectionHead, ShutterFrame, two } from "./shutter-frame"
import { Opens, Reveal } from "./shutter-motion"
import { Photo, ProjectTint, Tint } from "./shutter-photo"

/** The project whose photograph a post borrows, if it has one. */
const photoProject = (slug: string) => PROJECTS.find((p) => p.slug === SHUTTER_POST_PHOTOS[slug])

export function ShutterAbout({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="about">
      <Opening
        label="About"
        title={`Hello, I am ${PERSON.first}.`}
        lead={PERSON.intro}
        aside={
          <dl className="grid gap-4">
            <div className="flex justify-between gap-6 border-t border-border pt-3">
              <dt className="text-muted-foreground">Based in</dt>
              <dd>
                {PERSON.city}, {PERSON.country} · <LocalTime />
              </dd>
            </div>
            <div className="flex justify-between gap-6 border-t border-border pt-3">
              <dt className="text-muted-foreground">Open for</dt>
              <dd>{PERSON.available}</dd>
            </div>
          </dl>
        }
      />

      <Reveal as="section" aria-label="Who I am" className={cn("grid gap-y-10 pb-24 sm:pb-36 md:grid-cols-12 md:gap-x-8", EDGE)}>
        <Opens className="sh-rise aspect-[4/5] md:col-span-4">
          <Tint photo={SHUTTER_PORTRAIT} sizes="(min-width: 768px) 34vw, 100vw" />
        </Opens>
        <div className="grid content-end gap-6 md:col-span-7 md:col-start-6">
          {PERSON.bio.map((b, i) => (
            <p key={b} className={cn("sh-rise sh-big leading-[1.3] [--sh-size:clamp(1.3rem,1.9vw,1.75rem)]", i > 0 && "text-muted-foreground")} style={nth(i + 1)}>
              {b}
            </p>
          ))}
          <p className="sh-rise mt-4 flex flex-wrap gap-x-7 gap-y-2 text-[15px]" style={nth(3)}>
            <Link href={to(base, "resume")} className="sh-link">
              Read the résumé
            </Link>
            <Link href={to(base, "uses")} className="sh-link">
              What I work with
            </Link>
          </p>
        </div>
      </Reveal>

      <Reveal as="section" aria-labelledby="sh-how" className={cn("pb-24 sm:pb-36", EDGE)}>
        <SectionHead id="sh-how">How I work</SectionHead>
        <ol className="mt-10 sm:mt-14">
          {PRINCIPLES.map((x, i) => (
            <li key={x.title} className="sh-rise grid gap-x-8 gap-y-3 border-t border-border py-7 last:border-b md:grid-cols-12 md:py-9" style={nth(i)}>
              <span className="text-[13px] text-muted-foreground tabular-nums md:col-span-1 md:pt-2">({two(i + 1)})</span>
              <h3 className="dc-h sh-big leading-[1.04] [--sh-size:clamp(1.7rem,2.7vw,2.5rem)] md:col-span-5">{x.title}</h3>
              <p className="max-w-[34em] text-[16px] leading-relaxed text-muted-foreground md:col-span-6">{x.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      {SHUTTER_STUDIO ? (
        <Reveal as="figure" className="relative h-[clamp(360px,50vw,760px)] overflow-hidden bg-[color:var(--sh-duo-dark)] text-white">
          <Photo photo={SHUTTER_STUDIO} />
          <div className="sh-photo-shade" aria-hidden="true" />
          <div className="sh-slats" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="sh-slat" style={nth(i)} />
            ))}
          </div>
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

      <Reveal as="section" aria-labelledby="sh-path" className={cn("py-24 sm:py-36", EDGE)}>
        <SectionHead id="sh-path" link={{ href: to(base, "resume"), label: "The full résumé" }}>
          Experience
        </SectionHead>
        <ol className="mt-10 sm:mt-14">
          {EXPERIENCE.map((e, i) => (
            <li key={e.org} className="sh-rise grid gap-x-8 gap-y-2 border-t border-border py-6 last:border-b md:grid-cols-12 md:items-baseline md:py-7" style={nth(i)}>
              <span className="text-[13px] text-muted-foreground tabular-nums md:col-span-2">{e.years}</span>
              <h3 className="dc-h sh-big leading-[1.08] [--sh-size:clamp(1.35rem,1.9vw,1.75rem)] md:col-span-4">{e.role}</h3>
              <p className="text-[15px] md:col-span-2">
                {e.org}
                <span className="block text-muted-foreground">{e.place}</span>
              </p>
              <p className="text-[15px] leading-relaxed text-muted-foreground md:col-span-4">{e.note}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal as="section" aria-label="Skills, talks and education" className={cn("grid gap-x-8 gap-y-14 pb-24 sm:pb-36 md:grid-cols-12", EDGE)}>
        <div className="sh-rise md:col-span-6">
          <SectionHead>Skills</SectionHead>
          <dl className="mt-8 grid gap-8 sm:grid-cols-3">
            {SKILLS.map((g) => (
              <div key={g.group}>
                <dt className="text-[13px] text-muted-foreground">{g.group}</dt>
                <dd className="mt-3">
                  <ul className="grid gap-1.5 text-[15px]">
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="sh-rise md:col-span-5 md:col-start-8" style={nth(1)}>
          <SectionHead>Talks</SectionHead>
          <ul className="mt-8 grid gap-4 text-[15px]">
            {TALKS.map((t) => (
              <li key={t.title} className="grid grid-cols-[3.5rem_1fr] gap-x-4">
                <span className="text-muted-foreground tabular-nums">{t.year}</span>
                <span>
                  {t.title}
                  <span className="block text-muted-foreground">{t.where}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <SectionHead>Education and languages</SectionHead>
            <ul className="mt-8 grid gap-4 text-[15px]">
              {EDUCATION.map((ed) => (
                <li key={ed.title} className="grid grid-cols-[3.5rem_1fr] gap-x-4">
                  <span className="text-muted-foreground tabular-nums">{ed.years.slice(-4)}</span>
                  <span>
                    {ed.title}
                    <span className="block text-muted-foreground">{ed.org}</span>
                  </span>
                </li>
              ))}
              <li className="grid grid-cols-[3.5rem_1fr] gap-x-4">
                <span className="text-muted-foreground">I speak</span>
                <span>{LANGUAGES.join(", ")}</span>
              </li>
            </ul>
          </div>
        </div>
      </Reveal>
    </ShutterFrame>
  )
}

export function ShutterWriting({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="writing">
      <Opening
        label="Writing"
        title="Notes from the work"
        lead="On design, maps, type and running a studio of one. A new one about once a month."
        aside={
          <div>
            <p className="text-muted-foreground">Get the next one by email.</p>
            <NewsletterForm className="mt-3" />
          </div>
        }
      />
      <section aria-label="All posts" className={cn("pb-24 sm:pb-36", EDGE)}>
        <Reveal as="ol">
          {POSTS.map((post, i) => {
            const project = photoProject(post.slug)
            return (
              <li key={post.slug} className="sh-rise" style={nth(i)}>
                <Opens>
                  <Link href={to(base, "writing", post.slug)} className="sh-post relative grid gap-x-8 gap-y-4 border-t border-border py-7 md:grid-cols-12 md:items-center md:py-9">
                    <span className="sh-post-bar" aria-hidden="true" />
                    <time dateTime={post.date} className="text-[13px] text-muted-foreground tabular-nums md:col-span-2">
                      {formatDate(post.date)}
                    </time>
                    <span className="sh-post-move md:col-span-6">
                      <span className="dc-h sh-big block leading-[1.04] [--sh-size:clamp(1.7rem,3.1vw,2.9rem)]">{post.title}</span>
                      <span className="mt-3 block max-w-[36em] text-[16px] leading-relaxed text-muted-foreground">{post.summary}</span>
                    </span>
                    <span className="text-[13px] text-muted-foreground md:col-span-2">
                      {post.tags.join(", ")}
                      <span className="block tabular-nums">{post.minutes} min</span>
                    </span>
                    {project ? (
                      <span className="block aspect-[3/2] md:col-span-2">
                        <ProjectTint project={project} sizes="(min-width: 768px) 17vw, 100vw" />
                      </span>
                    ) : null}
                  </Link>
                </Opens>
              </li>
            )
          })}
        </Reveal>
      </section>
    </ShutterFrame>
  )
}

export function ShutterPost({ base, slug }: { base: string; slug: string }) {
  const i = POSTS.findIndex((p) => p.slug === slug)
  const post = POSTS[i]
  if (!post) return null
  const project = photoProject(post.slug)
  const newer = POSTS[i - 1]
  const older = POSTS[i + 1]
  return (
    <ShutterFrame base={base} current="post">
      <article>
        <header className={cn("sh-page-in grid gap-y-7 pt-16 pb-14 sm:pt-24 sm:pb-20 md:grid-cols-12 md:gap-x-8", EDGE)}>
          <p className="text-[13px] sm:text-[14px] md:col-span-12">
            <Link href={to(base, "writing")} className="sh-link">
              Writing
            </Link>
            <time dateTime={post.date} className="ml-3 text-muted-foreground tabular-nums">
              {formatDate(post.date)}
            </time>
          </p>
          <h1 className="dc-h sh-big max-w-[16em] leading-[0.98] [--sh-size:clamp(2.5rem,6vw,5.75rem)] md:col-span-12">{post.title}</h1>
          <p className="max-w-[34em] text-[18px] leading-relaxed text-muted-foreground sm:text-[20px] md:col-span-7">{post.summary}</p>
          <p className="text-[14px] text-muted-foreground md:col-span-4 md:col-start-9 md:self-end md:text-right">
            {post.tags.join(", ")} · <span className="tabular-nums">{post.minutes}</span> min read
          </p>
        </header>

        {project ? (
          <Opens className="h-[clamp(240px,36vw,540px)]">
            <ProjectTint project={project} first />
          </Opens>
        ) : null}

        <div className={cn("grid gap-y-10 py-16 sm:py-24 md:grid-cols-12 md:gap-x-8", EDGE)}>
          <aside aria-label="About the author" className="text-[14px] md:col-span-3">
            <div className="grid gap-1 border-t border-border pt-4 md:sticky md:top-24">
              <p>{PERSON.name}</p>
              <p className="text-muted-foreground">{PERSON.role}</p>
              <p className="mt-3">
                <Link href={to(base, "about")} className="sh-link">
                  More about me
                </Link>
              </p>
            </div>
          </aside>
          <div className="min-w-0 md:col-span-7">
            <Prose blocks={post.body} />
          </div>
        </div>
      </article>

      <nav aria-label="More posts" className={cn("pb-24 sm:pb-36", EDGE)}>
        <ol>
          {[["Newer", newer] as const, ["Older", older] as const].map(([kind, other]) =>
            other ? (
              <li key={kind}>
                <Link
                  href={to(base, "writing", other.slug)}
                  className="sh-post relative grid gap-x-8 gap-y-2 border-t border-border py-6 md:grid-cols-12 md:items-baseline md:py-8"
                >
                  <span className="sh-post-bar" aria-hidden="true" />
                  <span className="text-[13px] text-muted-foreground md:col-span-3">{kind}</span>
                  <span className="sh-post-move dc-h sh-big leading-[1.06] [--sh-size:clamp(1.5rem,2.6vw,2.4rem)] md:col-span-7">{other.title}</span>
                  <span className="text-[13px] text-muted-foreground tabular-nums md:col-span-2 md:text-right">{formatDate(other.date)}</span>
                </Link>
              </li>
            ) : null,
          )}
        </ol>
        <div className="grid gap-y-5 border-t border-border pt-8 md:grid-cols-12 md:gap-x-8">
          <p className="text-[13px] text-muted-foreground md:col-span-3">By email</p>
          <div className="md:col-span-7">
            <p className="dc-h sh-big leading-[1.1] [--sh-size:clamp(1.4rem,2.1vw,1.9rem)]">Get the next one by email.</p>
            <p className="mt-2 text-[15px] text-muted-foreground">About once a month. No tracking, and one click to leave.</p>
            <NewsletterForm className="mt-5" />
          </div>
        </div>
      </nav>
    </ShutterFrame>
  )
}

export function ShutterContact({ base }: { base: string }) {
  return (
    <ShutterFrame base={base} current="contact">
      <Opening label="Contact" title="Let’s talk." lead={`Tell me about the project, or just say hello. ${PERSON.replies}`} />
      <section aria-label="Write to me" className={cn("grid gap-y-16 pb-24 sm:pb-36 md:grid-cols-12 md:gap-x-8", EDGE)}>
        <ContactForm className="md:col-span-7" />
        <aside aria-label="Other ways to reach me" className="grid content-start gap-7 text-[15px] md:col-span-4 md:col-start-9">
          <div className="border-t border-border pt-4">
            <p className="flex items-center gap-2.5">
              <span className="sh-dot sh-dot-live" aria-hidden="true" /> {PERSON.available}
            </p>
            <p className="mt-2 leading-relaxed text-muted-foreground">I take one new client a quarter. If the timing is wrong I will say so, and point you to someone good.</p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="text-[13px] text-muted-foreground">Email</p>
            <a href={`mailto:${PERSON.email}`} className="sh-link mt-1.5 inline-block text-[19px]">
              {PERSON.email}
            </a>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyEmail />
              <Button variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<a href={PERSON.calendar} />}>
                <CalendarDays className="size-4" aria-hidden="true" /> Book a call
              </Button>
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <p className="text-[13px] text-muted-foreground">Where</p>
            <p className="mt-1.5">
              {PERSON.city}, {PERSON.country} · <LocalTime /> now
            </p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="text-[13px] text-muted-foreground">Elsewhere</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-6 gap-y-2">
              {PERSON.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="sh-link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </ShutterFrame>
  )
}
