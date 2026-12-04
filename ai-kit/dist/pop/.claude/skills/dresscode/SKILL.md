---
name: dresscode
description: Build and restyle UI in this project's DressCode Pop theme (shadcn/ui). Theme rules for colors, type and surfaces, page recipes for landing, pricing, dashboard and settings pages, an index of 75 ready page sections to install, a free photo library, motion parts, and a style self-check. Use it for any page, section, component, layout or styling work in this project.
---

# DressCode Pop

This project wears the DressCode **Pop** theme. Ink outlines and hard shadows, pink buttons, a lemon highlighter. It is a shadcn/ui theme, so every stock component already follows it. On top of that you get 75 finished page sections ("blocks") from the `@dresscode` registry, and the rules below. Follow them for every page, section or component you build or change.

## How to build a page

1. **Pick a recipe** (below) for the kind of page, and the blocks it lists. The block index at the end has the alternatives.
2. **Install the blocks** in one command: `npx shadcn add @dresscode/hero-split @dresscode/pricing-tiers @dresscode/faq-accordion`. Each lands in `components/dresscode/<name>.tsx` with a default export.
3. **Compose the page** from them: import each block and render them in order (the recipe says how to wrap the page).
4. **Make every block the user's, in place**: blocks ship with demo content for a sample invoicing app called Acme. Edit each installed file: replace all of it with the user's product (copy, names, numbers, links, and the small product pictures drawn in markup, redrawn as the user's own screens and objects). Keep the structure, the classes and the accessibility code; delete parts that don't apply. **Never delete an installed block to write your own version of it**, and never copy its look by hand into a new file: if a block doesn't fit, adapt it or install another one.
5. **Write only what no block covers**, in the same vocabulary (Theme rules below, and "Writing your own section").
6. **Run the self-check** at the end and fix what it finds.

## Theme rules

### Colors: theme variables only
Every color comes from a theme variable, through these classes. Both light and dark switch by themselves. Pop is designed light; its dark version turns on with `className="dark"` on `<html>`, only when the user asks.

| Role | Class | Light (default) | Dark | Use it for |
|---|---|---|---|---|
| Page | `bg-background` | #F6F5EF | #11110F | the page itself |
| Card | `dc-card` / `bg-card` | #FFFFFF | #1A1A17 | cards, panels, tables, popovers |
| Ink | `text-foreground` | #0F0F0F | #F6F5EF | headings and body text |
| Muted ink | `text-muted-foreground` | #55554C | #B3B2A7 | secondary text, captions, table headers |
| Line | `border-border` | #E4E3DA | #33332D | hairlines and dividers |
| Primary | `bg-primary text-primary-foreground` (Button default) | #FD6ECB | #FD6ECB | the one main action per view |
| Accent | `text-dc-accent`, `ring-ring` | #2F7A12 | #6FD13F | links, active states, icons, big figures |
| Highlight | `bg-dc-highlight text-dc-highlight-fg`, `dc-pill-hl` | #FEEE01 | #FEEE01 | chips, selected rows, soft badges |
| Band | `dc-band` | #FD6ECB | #FD6ECB | the page's one colored band (text and buttons switch inside it) |
| Danger | `text-destructive`, `dc-pill-danger` | #C9261A | #FF6E5E | errors, overdue, destructive actions |
| Quiet fill | `bg-muted`, `bg-secondary` | derived | derived | table stripes, inputs, quiet panels |
| Charts | `var(--chart-1)` … `var(--chart-5)` | derived | derived | chart series, in order |

- One `bg-primary` button per view is the main action; the rest are `variant="outline"`, `"ghost"` or `"link"`.
- Status: `dc-pill` plus `dc-pill-hl` (good, new, active), `dc-pill-muted` (neutral, pending), `dc-pill-danger` (overdue, failed), `dc-pill-line` (outlined).
- Icons: lucide-react, `size-4` or `size-5`, in `text-dc-accent` or `text-muted-foreground`. A feature icon in a soft tile: `<span className="dc-icon"><Icon className="size-5" /></span>`.
- Charts: series colors `var(--chart-1)` … `var(--chart-5)`, in that order, through shadcn's `ChartContainer` config.
- Never: Tailwind palette colors (`bg-blue-600`, `text-gray-500`, `text-white`, `bg-black`), hex or rgb values in classes, `style={}` or CSS, new color variables, `dark:` color overrides.

### Type
- Headings (h1, h2 and any display-size text) take **`dc-h`**: Bricolage Grotesque, weight 800, the theme's tracking. Don't add font-weight classes to headings; `dc-h` sets the theme's weight.
- Sizes that match the blocks: hero h1 `dc-h text-[40px] leading-[1.05] sm:text-[56px]`; section h2 `dc-h text-[30px] leading-[1.1] sm:text-[40px]`; card title `text-[17px] font-semibold` (body face). Lead paragraph `text-[17px] leading-relaxed text-muted-foreground`.
- Body text is DM Sans: it is already on `<html>`; don't set a family anywhere else.
- Figures (prices, KPIs, table amounts) take **`dc-num`** (the body face, DM Sans, with tabular figures). Big figures may use `text-dc-accent`.
- Mark one to three key words of a headline with the highlighter: `<span className="dc-mark-highlighter">the words</span>`.
- Once per project: in `app/layout.tsx`, add `axes: ["opsz"]` to the `Bricolage_Grotesque(...)` call (the installer can't), so the optical sizes are real.
- Never: `font-serif`, `font-mono` (except code), `font-[...]`, other `next/font` families, all-caps labels (`uppercase` with `tracking-wide*`), gradient text.

### Shape and surface
- Corners follow the theme: controls 10px (`rounded-md`, `rounded-lg`), cards 14px (`dc-card` or `rounded-card`). No pill-shaped buttons; `rounded-full` is for avatars, dots and status pills.
- A card is `dc-card` (the card surface with the 1.5px ink outline and the hard offset shadow; never add your own border or shadow classes to it). No soft shadows (`shadow-md` and up), no glows: the hard ink shadow comes only from `dc-card` and the `dc-brutal` wrapper.
- **A row of cards lines up**: each card is `flex flex-col`, and its last part (the price row, the button, the link) is pushed to the bottom with `mt-auto` and keeps its distance with padding: `mt-auto pt-6` (a margin like `mt-6` loses to `mt-auto`, so the button would touch the list above it in the tallest card and on a phone). When the last part is a button, wrap it: `<div className="mt-auto pt-6"><Button className="w-full">…</Button></div>`.
- **The band**: a page has at most one colored band, `dc-band` on a full-width section. Inside it, text and the primary button switch to the band's colors by themselves. Pop puts its band on one section in the middle of the page: wrap that block in `<div className="dc-band">`, or use a block built on the band (`stats-band`, with real numbers only).
- Fills are flat: no `bg-gradient-*`, `bg-linear-*`, blurred blobs or decorative illustrations.
- Page rhythm: sections `py-16 sm:py-24`; content `mx-auto w-full max-w-[1200px] px-5 sm:px-8`.
- A grid that sets its columns from a breakpoint up also sets them for phones: `grid grid-cols-1 lg:grid-cols-2`, never `grid lg:grid-cols-2` alone (on a phone its one column grows to its widest child, and a photo or a wide picture pushes the text out of the card). The blocks already do this; keep it when you edit them.

### Photos
The project has a free photo library: 22 photographs (`lib/dresscode-photos.ts`), listed in `references/photos.md` with what each shows and where it fits. A landing page without photos looks unfinished: it uses **two**, in the slots its recipe names (the hero and the closing `cta-product`). Pricing pages and the app (dashboard, settings) use none.

- **Lessons and music rooms**: `L01` piano lesson 3:2 · `L02` violin lesson 4:5 · `L03` guitar lesson 3:2 · `L04` empty piano room 16:9 · `L05` studio with music stands 3:2 · `L06` staff book and metronome, from above 1:1 · `L07` hands on piano keys 4:5
- **People at work**: `W01` planning at a table 3:2 · `W02` small team meeting 16:9 · `W03` laptop by a cafe window 4:5 · `W04` handing over an envelope 3:2 · `W05` hands writing in a planner 4:5
- **Desks and objects**: `D01` tidy desk 16:9 · `D02` objects on linen, from above 1:1
- **Rooms and architecture**: `S01` empty co-working space 16:9 · `S02` white stair and arch 4:5 · `S03` reading corner 3:2
- **Natural surfaces**: `T01` oak grain 3:2 · `T02` linen folds 3:2 · `T03` leaf shadows on a wall 16:9
- **Portraits**: `P01` music teacher, portrait 1:1 · `P02` guitar teacher, portrait 1:1

- Show one with `<Photo>` (installed in `components/dresscode/photo.tsx`): `<Photo id="L01" sizes="(min-width: 1024px) 560px, 100vw" />`. It fills its box at the photo's own ratio (or pass `ratio="16 / 9"`), keeps the subject in view when it crops, wears the theme's photo treatment and carries the library's alt text. Give `alt` your own words when the page gives the photo a meaning; `priority` on the one photo near the top.
- Always pass `sizes` (the widest the photo shows on a desktop; round up, never down: a file a little larger than its box is fine, a smaller one looks soft), and give its box a width: a grid cell, `w-full` or a `max-w-*`. The usual slots: the hero's half column `(min-width: 1024px) 560px, 100vw`; the picture half of the closing `cta-product` panel, which is wider, `(min-width: 1024px) 700px, 100vw`; a full-width photo `(min-width: 1280px) 1200px, 100vw`.
- A photo that fills the picture half of a panel takes that height from the breakpoint up only (`className="w-full lg:h-full"`): on a phone it keeps its own ratio. Never `h-full`, `size-full` or `min-h-*` without a breakpoint on a photo.
- Pick by subject and fit (`references/photos.md`), each photo once per page. Portraits only on about or team pages, never beside a quote or a rating. Textures are decoration (empty alt), never the main picture.
- Only library photos: no `<img>` or `next/image` with a URL from another site, no placeholder services.
- Pop keeps its photos bright and punchy, cut to its cards' corners (from `<Photo>`). When a photo needs an outline, put it inside a `dc-card` (which carries the ink outline and the hard shadow) instead of drawing one; never a soft shadow.
- Photos show the people and the place; the product is still shown as itself: a real slice of the app (a schedule, an invoice, a chart) built from the project's components inside a `dc-card`, never a screenshot or a fake window. A small chart in a product picture: shadcn's `Chart` (`ChartContainer` with a fixed height, such as `h-32`), or bars drawn by hand inside a container with a fixed height (`h-24 flex items-end`); bars sized in percent of a parent with no height of its own show nothing. A strong hero puts the photo beside the copy with a product card below or beside it, or lays the card over the photo's quiet side (the `quiet` column in `references/photos.md`). Never lay a card over a face or a person, and never over a photo whose quiet side is `none`.

### Motion
Motion is small, quick and quiet, timed by the theme (snappy and short: quick presses, clickable cards hop up onto a deeper hard shadow, nothing wobbles): every move settles within a second, nothing overshoots, loops or drifts with the scroll. It all comes from `components/dresscode/motion.tsx` and `dresscode-motion.css` (installed with the kit, imported by `app/globals.css`); never write your own keyframes, animation library code or `transition-*`, `duration-*` and `ease-*` utilities for these jobs:
- **`<Enter>`** wraps the hero's copy column (and its picture): the headline comes in first, the rest a beat later, one after another; the first screen has settled in well under a second.
- **`<Reveal>`** wraps a section's heading block below the hero; **`<Stagger>`** goes on a grid or list of cards (on the grid element itself: its direct children are the cards). Both wait below the fold and rise in once when scrolled to; what is already on screen never waits.
- **`<StackedCards>`**, optional and only for the three or four steps of How it works on a landing page (never the features; one per page at most): the step cards stack up as the page scrolls, each holding near the top while the next slides over it. Scrolling back plays it backwards and the page scrolls as usual. The stack gives every card its own surface (a child that is already a `dc-card` keeps its own), so nothing shows through. Each card is a step number, a heading, a line and, if it helps, a small slice of the product drawn with components: no photos inside, no shadows of your own, no taller than about 420px (on a phone too: keep the picture small). Never inside an `overflow-hidden` section (that stops the stack). Not on pricing pages or in the app.
- **`<Photo>`** settles in by itself once it has loaded; **`<Photo reveal>`** on one or two large photos below the fold (they wipe open); **`<Photo zoom>`** on a photo inside a link or a clickable card.
- **`dc-lift`** (a class) on a card that is a link or opens something (a `dc-card` that is itself a link gets it by itself): its border darkens, a soft shadow comes in, it lifts a few pixels and presses in when clicked. Never on static cards, plan cards or table rows.
- **`<CountUp value={1280} suffix="+" />`** only for a real figure the user gave, in a landing page's stats strip below the fold; it keeps its width while it counts and never shows a wrong value. Never in the app, never on prices, dates or amounts a visitor compares: those are right on the first frame, and when a period switch changes them they swap at once.
- **By themselves:** every shadcn transition already runs on the theme's timing (hovers 150ms, presses 120ms); buttons press down; a tab panel slides in from the side of the tab picked; accordions open over about a quarter second.
- **Tooltips wait:** `<TooltipProvider delay={500}>` (the stock default opens at once); a hover card's trigger `delay={700} closeDelay={300}`. A tooltip holds text only; anything with a button or a field opens on click (`Popover`).
- **Nothing jumps:** photos, charts and embeds hold their size from the start (`<Photo>` does); changing figures use `dc-num`; the selected tab or filter shows by color, never by turning bold; a busy button keeps its width (spinner centered, label hidden); a form field keeps a line below it for its hint or error.
- **In the app:** nothing animates in. Show a loader only when a wait passes 300ms and then keep it at least 500ms (`useDelayedFlag` from motion.tsx), one loader per wait. Confirm the user's own actions with a toast (shadcn Sonner, top center, below the sticky bar) with Undo when the action can be undone; a failure that needs fixing stays where it happened.
- Never animate the nav, the footer, prices, form fields, table rows or legal text. No loops, marquees, parallax, bounces or springs. With less motion asked for (`prefers-reduced-motion`) the parts give the finished page (hover still changes color, a tab panel fades); anything else you add must too.

### Components
- Use the project's shadcn/ui components (`@/components/ui/*`) for every control: Button, Card, Badge, Table, Tabs, Accordion, Input, Select, Switch, Dialog, Sheet, Sidebar, Chart. Add missing ones with `npx shadcn add <name>`.
- These shadcn/ui components are built on Base UI: there is **no `asChild`**. A button that is a link: `<Button nativeButton={false} render={<Link href="/pricing" />}>See pricing</Button>`. The same `render` prop works on other triggers.

### House rules (all themes)
- No arrow after a link or button label: no `→`, no `ArrowRight`/`ArrowUpRight`/`ChevronRight` after the text. Some blocks ship with one: remove it.
- No invented proof: no customer logos, testimonials, ratings, star rows or user counts unless the user gave you real ones. Leave those sections out instead.
- No emoji, no lorem ipsum, no fake browser windows (three dots), no device mock-ups, no illustrations. Show the product itself, drawn in markup like the blocks do, and real scenes with the library's photos.
- Every image has `alt`. Every page works at 390px wide with no sideways scroll and nothing cut off. A table on a phone shows two or three columns (hide the rest with `hidden sm:table-cell` on both the head and the cells) or turns each row into a small stacked card below `sm`; never leave columns hanging off the edge.

### What makes a page look like Pop
Pop is playful and loud on purpose: ink outlines and hard offset shadows, pink buttons, a lemon highlighter, chunky headlines.

- **The `dc-brutal` wrapper is required.** Every page and every layout is wrapped in `<div className="dc-theme dc-brutal">`. It gives every filled or outlined button its ink outline and hard shadow. Without it the page is not Pop.
- **Cards get the look from `dc-card`:** a white card, a 1.5px ink outline and a hard 3px offset shadow. Never draw it yourself (`border-2 border-black`, `shadow-[4px_4px_0_#000]`): palette colors and hex break dark mode. Anything else that should wear the look (a product picture's frame) is a `dc-card` too.
- **Pink is the button and the band.** The main button is pink with ink text; the band is pink, on one section in the middle of the page.
- **Lemon is a highlighter only:** under one to three key words of the hero headline (`<span className="dc-mark-highlighter">`) and on badges (`dc-pill-hl`). **Green** (`text-dc-accent`) is for good news only: Paid, positive numbers, links.
- **Headlines are Bricolage Grotesque at 800,** big, chunky and tight.
- **Thin lines inside cards.** Table rules and dividers inside a card stay light (`border-border`), so the ink outline reads as the card's edge, not a grid. Quiet controls that shouldn't wear the outline (icon buttons in a table row) take `dc-flat`.
- 10px controls, 14px cards.

## Page recipes

Top to bottom. Names are `@dresscode/<name>`; "or" lists the alternatives in the catalog. Skip a step when the user has nothing real for it. Wrap the whole page in `<div className="dc-theme dc-brutal">` with `<header>`, `<main>` and `<footer>` inside. Use the same wrapper in every layout (the dashboard and settings shells too): `dc-brutal` is what gives Pop's buttons their ink outlines and hard shadows.

### Landing page (`app/page.tsx`)
1. Nav: `navbar-simple`.
2. Hero: `hero-split` (product cards beside the copy) or `hero-centered` (product picture below), on the page color.
3. Customers: `logo-cloud-row`, only with real customers. Otherwise skip.
4. Features: three or four main features: `features-rows`, one row per feature, the copy (heading, a line, its points) beside a large product picture drawn with components, the picture on alternating sides from `md` up and below the copy on a phone. Five or six features: `bento-grid-product` (features you can show) or `features-grid` (short ones), as a plain grid with `<Stagger>`.
5. The band: one section in the middle on the theme's band. Wrap a block in `<div className="dc-band">`, e.g. `features-checklist` or `steps-numbered`, or use `stats-band` when the user gave real numbers.
6. How it works: `steps-numbered`, when getting started takes clear steps. Optional: its three or four step cards may go in `<StackedCards>` in place of the block's grid (each step one card; the stack gives each its own surface). The stack is only ever for these steps: never for the features. One stack per page at most.
7. Quotes: `testimonials-grid`, only with real quotes. Otherwise skip.
8. Pricing: `pricing-tiers` (three plans), or `pricing-two-plans`, or `pricing-single`. `pricing-tiers` opens on yearly prices: change its `useState<Period>("yearly")` to the period the user priced (usually `"monthly"`), so the first prices a visitor sees are the ones the user gave.
9. FAQ: `faq-accordion`, or `faq-two-column` for short answers.
10. Closing call to action: `cta-product`, the second photo in its picture slot (the band is used in the middle).
11. Footer: `footer-columns`, or `footer-simple` for a small site.

**Photos and motion here:** two photos, in exactly these two slots: the hero (a photo beside the copy, or one wide photo right under the hero) and the closing `cta-product`, where the photo takes the place of its product picture (its picture half is wider than the hero's column: `sizes="(min-width: 1024px) 700px, 100vw"`; keep the block's `grid-cols-1`, and give the photo `className="w-full lg:h-full"`). Every other section keeps product pictures drawn with components (the feature rows, the band, the steps): never a photo there, and never a section added just to hold a photo (no extra photo band, gallery or "for your students" strip). A product card goes below or beside the hero photo, or over the photo's quiet side only (the `quiet` column in `references/photos.md`); never over a face or a person, and never over a photo whose quiet side is `none`. `<Enter>` on the hero copy; `<Reveal>` on each section heading below the hero; `<Stagger>` on card grids (plans, a features grid, the steps when they are not stacked); `<Reveal>` on each feature row; `<Photo reveal>` on the closing photo; `<StackedCards>` only on the steps, if at all; `dc-lift` on cards that link; `<CountUp>` only for real numbers in a stats strip.

### Pricing page (`app/pricing/page.tsx`)
1. Nav: `navbar-simple`.
2. Page heading: write it (a `<section className="pt-16 sm:pt-24">` with an h1 in `dc-h` and one lead line), or let `pricing-tiers`' own heading be the page's h1.
3. Plans: `pricing-tiers` (its monthly/yearly switch is built in: set both prices and the saving note). `pricing-tiers` opens on yearly prices: change its `useState<Period>("yearly")` to the period the user priced (usually `"monthly"`), so the first prices a visitor sees are the ones the user gave. Two plans: `pricing-two-plans`.
4. Every feature: `pricing-compare`, one row per feature, the recommended plan raised.
5. Billing questions: `faq-two-column`, or `faq-accordion`.
6. Closing call to action: `cta-card` (the band is used in the middle), or `cta-signup` for an email sign-up.
7. Footer: `footer-columns`.

**Photos and motion here:** no photos: the page is about the plans. `<Enter>` on the page heading; `<Stagger>` on the plan cards (the cards move, the prices inside them don't count up); the monthly/yearly switch swaps the prices at once (no counting, no fade) and nothing beside them moves; nothing on the comparison table; the FAQ accordion opens smoothly by itself.

### Dashboard overview (`app/dashboard/layout.tsx` + `page.tsx`)
1. Shell in `layout.tsx`: `sidebar-inset` (follow its note: drop the demo frame, render `{children}` in the inset panel) built on shadcn's `Sidebar`, `SidebarInset` and `SidebarTrigger`. The nav items are the user's sections, with lucide icons.
2. Top bar inside the panel: `SidebarTrigger`, the page or workspace name in `dc-h text-[22px]`, and the main action as the one `bg-primary` button.
3. KPIs: `stat-cards-trend` (four figures with change badges), or `charts-kpi-sparklines`.
4. Main chart: `charts-bar-stacked` for counts per month, `charts-area-interactive` for a trend with a range select, `charts-line-comparison` for this year against last.
5. Recent items: a shadcn `Table` inside a `dc-card` with status in `dc-pill`s for up to ten rows; `data-table-sorting-pagination` for longer lists.
6. Optional side panel: `charts-donut` (a breakdown) or `timeline-activity`.
7. Phones (390px): the sidebar becomes a sheet (shadcn does it), KPI cards stack two across, the chart keeps a fixed height. The table must not be cut off: keep two or three columns (name, status, amount) and hide the rest with `hidden sm:table-cell`, or render each row as a stacked card below `sm` (`sm:hidden` list beside a `hidden sm:block` table).
8. Photos and motion: none of the library's photos. The app opens ready: no `<Enter>`, no scroll reveals, no `<StackedCards>` and no `<CountUp>`; every figure is right on the first frame, and a range switch (this week / this month) swaps them at once. `dc-lift` on cards that open something; tabs and buttons respond by themselves; loaders and toasts as in "In the app" under Motion.

### Settings page (`app/settings/page.tsx`, in the app shell)
1. Shell: the same sidebar layout as the dashboard.
2. Sections: `tabs-vertical` (four or more) or `tabs-settings` (up to three), one block per tab:
3. `settings-profile`, `settings-notifications`, `settings-billing`, `settings-team`.
4. Sign-in and sign-up pages, when asked: `login-card` and `signup-card`.
5. Photos and motion: none beyond what tabs and buttons do by themselves. A sign-in page may sit beside one quiet library photo (a space or a texture).


## Writing your own section

When no block fits, write it like a block: a `<section aria-labelledby=…>` with `py-16 sm:py-24`, a `max-w-[1200px]` container, a `dc-h` heading at the sizes above, `text-muted-foreground` for secondary text, `dc-card` for cards, `dc-num` for figures, shadcn components for controls, and nothing from the "Never" lists. Read one installed block first and copy its patterns.

## Self-check (required before you finish)

Run both from the project root and fix what they report:

```
npm run build
node scripts/dresscode-check.mjs
```

- `dresscode-check` lists every place the code breaks these rules, with the file, line and fix. Fix every **error** and run it again until it says 0 errors. Fix the warnings too, unless you can name a reason to keep one.
- It checks the installed blocks too: remove the arrows some of them ship with, and any leftover demo copy ("Acme").
- Then read the page top to bottom once: every section is about the user's product, headings are in `dc-h`, there is at most one band, nothing is invented, the photos the recipe asks for are there (with `sizes`) and only in its slots, no card covers a face, and the motion sits where the recipe puts it and nowhere else.

## Block index

Install any of these with `npx shadcn add @dresscode/<name>`; it lands in `components/dresscode/<name>.tsx`. Blocks wear the theme already; you change their content, not their style.
The recipes above name the usual blocks. For any other block, read its entry in `references/blocks.md` first (when to use it and what to change after installing); app parts (navs, sidebars, charts, data tables, forms) are in `references/components.md`.

- **Hero**: `hero-centered` centered with product shot · `hero-split` split with product cards · `hero-signup` email sign-up · `hero-aurora` aurora background · `hero-band` on the colored band · `hero-developer` with a code sample
- **Logo cloud**: `logo-cloud-row` row of wordmarks · `logo-cloud-grid` bordered grid · `logo-cloud-marquee` scrolling marquee
- **Features**: `features-grid` six-feature grid · `features-rows` alternating rows · `features-tabs` tabs per job · `features-checklist` checklist with product · `features-cards` three cards · `features-comparison` comparison
- **Bento grid**: `bento-grid-product` product features · `bento-grid-metrics` metrics and charts · `bento-grid-showcase` showcase cell · `bento-grid-three-up` three-up
- **Steps**: `steps-numbered` numbered cards · `steps-timeline` timeline with pictures · `steps-cards` cards with connectors
- **Stats**: `stats-row` row of figures · `stats-cards` cards with trends · `stats-band` on the colored band
- **Testimonials**: `testimonials-grid` lead quote and two more · `testimonials-featured` featured story · `testimonials-wall` wall of quotes · `testimonials-carousel` carousel
- **Integrations**: `integrations-grid` grid beside the pitch · `integrations-hub` hub · `integrations-list` grouped list with search
- **Pricing**: `pricing-tiers` three plans · `pricing-compare` comparison table · `pricing-single` single plan · `pricing-calculator` usage calculator · `pricing-two-plans` free and pro
- **FAQ**: `faq-accordion` accordion · `faq-two-column` two columns, all open · `faq-with-contact` with a contact card · `faq-categories` grouped by topic
- **Blog**: `blog-cards` post cards · `blog-featured` featured post · `blog-list` list with topic filter
- **Call to action**: `cta-band` on the colored band · `cta-card` centered card · `cta-signup` split with email sign-up · `cta-product` with a product picture
- **Contact**: `contact-form` contact form · `contact-options` support channels · `contact-sales` book a demo
- **Footer**: `footer-columns` link columns · `footer-newsletter` with a newsletter · `footer-simple` one compact row · `footer-wordmark` large wordmark
- **Login**: `login-card` centered card · `login-split` split with the band · `login-social` providers first · `login-magic-link` magic link · `login-two-factor` two-step code
- **Sign-up**: `signup-card` card with password rules · `signup-split` split with the free plan · `signup-invite` team invite
- **Stat cards**: `stat-cards-trend` with trend badges · `stat-cards-sparkline` with small charts · `stat-cards-progress` goals with progress · `stat-cards-comparison` with a period switch
- **Settings**: `settings-profile` profile form · `settings-notifications` notifications · `settings-billing` plan and billing · `settings-team` team and invites
- **Empty and error states**: `states-empty` first-run empty list · `states-no-results` no search results · `states-not-found` 404 page · `states-error` 500 page

App parts: `navbar-simple`, `navbar-announcement`, `navbar-mega-menu`, `navbar-app-header`, `sidebar-inset`, `sidebar-icon-collapse`, `sidebar-team-switcher`, `charts-area-interactive`, `charts-bar-stacked`, `charts-line-comparison`, `charts-donut`, `charts-radial`, `charts-kpi-sparklines`, `charts-bar-horizontal`, `data-table-sorting-pagination`, `data-table-filters`, `data-table-row-selection`, `card-stats`, `card-header-action`, `tabs-settings`, `tabs-vertical`, `tabs-line`, `timeline-activity`, `toast-types`.

---
DressCode AI kit v4.2.3 for Pop. Generated by tools/build-ai-kit.mjs from ai-kit/source; edit the source, not this file.
