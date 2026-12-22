# DressCode UI

Ready-made themes for [shadcn/ui](https://ui.shadcn.com), and the templates, components and blocks that wear all of
them. Each theme has its own colors, fonts and corners, in light and dark, and installs with one shadcn command.
Free and MIT.

See every theme live: **https://dresscodeui.com/themes**

## Themes

9 themes: Mono, Cobalt, Matcha, Harbor, Pop, Midnight, Klein, Sorbet, Hi-Vis. Pick one and install it into a project set up with shadcn/ui on
Base UI (`npx shadcn@latest init -b base`):

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/mono.json
```

That writes both modes' colors into your globals.css (`:root` is light, `.dark` is dark), adds the fonts with
next/font, sets the corners, and adds `lib/dresscode-theme.ts`, which the templates read. Stock shadcn/ui
components pick the theme up as they are.

Every theme starts from three hand-picked colors, re-cast the way good product sites spend color: neutral page
and cards for most of the screen, the main color on actions, one colored band, the third color only in small
marks. Every text and control pair passes WCAG AA contrast in both modes (`tools/dresscode-contrast.mjs`).

## Templates

Install a theme first, then:

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/orbit-landing.json   # landing page, 18 sections, at /orbit
npx shadcn@latest add https://dresscodeui.com/r/dresscode/orbit-app.json       # app dashboard, 13 screens, at /orbit-app
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio.json       # personal site, two homes, at /portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/realestate.json      # real estate site, two homes, at /realestate
npx shadcn@latest add https://dresscodeui.com/r/dresscode/ecommerce.json       # online store, two homes, at /store
npx shadcn@latest add https://dresscodeui.com/r/dresscode/admin.json           # store admin dashboard, 14 screens, at /admin
npx shadcn@latest add https://dresscodeui.com/r/dresscode/restaurant.json      # restaurant and cafe, two homes, at /restaurant
```

The portfolio also comes in six more styles, each its own home page and frame around the same pages and the same
`data.ts` (install one of them instead of portfolio.json):

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-sidebar.json # Sidebar portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-poster.json # Poster portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-bento.json # Bento portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-desktop.json # Desktop portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-garden.json # Garden portfolio
npx shadcn@latest add https://dresscodeui.com/r/dresscode/portfolio-shutter.json # Shutter portfolio
```

Orbit is a made-up invoicing product; the portfolio belongs to a made-up designer, the real estate site to a
made-up brokerage, the store to a made-up home goods brand and the restaurant site to a made-up dining room and
bakery. All six are built from shadcn/ui components and
nothing else, so they wear whichever theme is installed. The portfolio has two home pages (a text-first index or a
grid of covers) and every page a personal site needs: work, case studies and galleries, about, a resume that prints
to one A4 page, services with prices, writing, contact, uses and now. The real estate site has a platform home and a
boutique one, search with a drawn map (no map service or key), listing pages with tour booking and a payment
calculator, agents, neighborhoods, a valuation, compare and saved homes. The store has a department-store home and a
brand one, shop pages with filters, product pages with colors and sizes, a cart drawer, one-page checkout (payment is
one function for your provider), an account with orders, gift cards and a journal. The restaurant site has a dinner
room home (Halden, reservations first) and a bakery and cafe one (Morrow Bakehouse, ordering first), a menu with
dietary filters and a printable sheet, reservations with an .ics download, ordering with checkout and order status,
locations with live open hours, private dining, events and a journal. Their sample photographs load
from dresscodeui.com until you point them at yours. Live demos in every theme:
[dresscodeui.com/templates](https://dresscodeui.com/templates). Docs: [dresscodeui.com/docs](https://dresscodeui.com/docs).

## Components

29 components shadcn/ui doesn't ship, each with several examples (170 in all):
autocomplete, banner, charts, chat, color-picker, data-table, date-picker, drag-and-drop, file-upload, flip-sequins, halo, kanban, map, morph-nav, multi-select, navbar, number-input, pen-marks, phone-input, retune, search-bar, segmented-control, sidebar, stamp, stepper, tag-input, time-picker, timeline, tree-view. Every example installs with one command, together with the component it is built on:

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/data-table-filters.json
```

And ready examples for 21 of shadcn/ui's own components (154 in all): accordion, alert, alert-dialog, avatar, badge, breadcrumb, button, calendar, card, carousel, combobox, command, dialog, drawer, dropdown-menu, form, input, select, skeleton, tabs, toast.
Each example installs the component with it. Drawer and carousel are shadcn/ui's Base UI versions and form is built on
Base UI's Form and Field (no form library); those three install from this registry, the rest from shadcn/ui:

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/button-loading.json
```

Every example live, in every theme: [dresscodeui.com/components](https://dresscodeui.com/components).

## Blocks

75 blocks in 19 categories, each one file: bento-grid, blog, contact, cta, faq, features, footer, hero, integrations, login, logo-cloud, pricing, settings, signup, stat-cards, states, stats, steps, testimonials. A block is a section of a
landing page or an app (a hero, a pricing table, a sign-in page) built from shadcn/ui's components, and it wears
the installed theme:

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/bento-grid-product.json
```

Every block live, in every theme, at desktop and phone width: [dresscodeui.com/blocks](https://dresscodeui.com/blocks).

## Short names

```bash
npx shadcn@latest registry add "@dresscode=https://dresscodeui.com/r/dresscode/{name}.json"
npx shadcn@latest add @dresscode/sorbet @dresscode/orbit-landing
```

## Install from GitHub

The registry is also at the root of this repository, so the shadcn CLI installs straight from GitHub, with the same
names (add `#<tag or commit>` to pin a version):

```bash
npx shadcn@latest add LinMonkey/dresscode/sorbet
npx shadcn@latest add LinMonkey/dresscode/hero-centered
```

## Use with AI

Claude Code, Cursor and Codex can install and use all of this: one prompt sets a project up, and shadcn's MCP
server lets them browse and install by name. Setup for each tool: [dresscodeui.com/docs/ai](https://dresscodeui.com/docs/ai).
For the AI itself: [llms.txt](https://dresscodeui.com/llms.txt), the whole site in one file at
[llms-full.txt](https://dresscodeui.com/llms-full.txt), and every page as Markdown at its address plus `.md`
(for example [themes/sorbet.md](https://dresscodeui.com/themes/sorbet.md)). `context7.json` holds the rules
[Context7](https://context7.com) gives coding agents.

The AI kit teaches your AI to build pages from these blocks: a Claude Code skill, a Cursor rule and a section for
AGENTS.md, with free photos and motion. It installs with its theme:

```bash
npx shadcn@latest add LinMonkey/dresscode/ai-kit-sorbet
node scripts/dresscode-agents.mjs   # adds the kit's section to AGENTS.md, for Codex
```

Any theme works in place of sorbet. More: [dresscodeui.com/docs/ai#ai-kit](https://dresscodeui.com/docs/ai#ai-kit).

Or let your AI pick the theme: the `dresscode-ui` skill chooses one of the 9 for your product (or asks you),
installs it with its kit once you say yes, and builds from there. Get it with [skills](https://skills.sh). The Claude Code
plugin in `plugins/dresscode-ui` picks the theme with you and sends you to dresscodeui.com to install it:

```bash
npx skills add LinMonkey/dresscode
```

In Claude Code, the plugin installs from this repository:

```
/plugin marketplace add LinMonkey/dresscode
/plugin install dresscode-ui@dresscode
```

[![skills.sh](https://skills.sh/b/LinMonkey/dresscode)](https://skills.sh/LinMonkey/dresscode)

## What's here

- `registry/dresscode/themes.ts`: the 9 themes (every color role in both modes, fonts, corners) and how they map
  onto shadcn's variables; `dresscode.css` holds the few classes the templates and blocks use; `fonts.ts` loads the families.
- `registry/dresscode/blocks/orbit` and `blocks/orbit-app`: the Orbit landing page and dashboard;
  `blocks/admin`: the Hollis admin dashboard for an online store (its `AGENTS.md` tells an AI tool which screen to copy);
  `blocks/portfolio`, `blocks/realestate`, `blocks/ecommerce` and `blocks/restaurant`: the Portfolio site, the
  Real estate site, the E-commerce store and the Restaurant site (each one's content is all in its `data.ts`); `blocks/portfolio-<style>`: the free
  portfolio styles (sidebar, poster, bento, desktop, garden, shutter).
- `registry/dresscode/components/<name>`: each component (`ui/`, installs to `components/ui`) and its examples
  (`examples/`, install to `components/dresscode/<name>-<example>.tsx`).
- `registry/dresscode/sections/<category>`: the blocks, one file each (install to
  `components/dresscode/<category>-<block>.tsx`), and the category's `meta.ts`.
- `tools/build-dresscode-registry.mjs`: builds `public/r/dresscode` from those sources and refuses a theme that fails
  `tools/dresscode-contrast.mjs`.
- `ai-kit/dist/<theme>`: the AI kit for each theme, as the `ai-kit-<theme>` items install it.
- `skills/dresscode-ui`: the skill that picks a theme and installs its kit (`skills.sh.json` points skills.sh at it);
  `plugins/dresscode-ui`: the Claude Code plugin, whose copy of the skill sends you to dresscodeui.com to install;
  `.claude-plugin/marketplace.json` lists it, so Claude Code can add this repository as a plugin marketplace.
- `public/r/dresscode`: the built shadcn registry, exactly what https://dresscodeui.com/r/dresscode serves.
- `registry.json`: the same registry as a source for the GitHub install: each item points at its files in this
  repository. `registry/github/<item>` holds the files the generator writes or rewrites for an item (a theme's
  `lib/dresscode-theme.ts`, the pages a template installs), as they install.
- `examples/orbit`, `examples/orbit-app`, `examples/portfolio`, `examples/realestate`, `examples/store`,
  `examples/admin` and `examples/restaurant`: the
  pages the templates install into `app/`; `examples/portfolio-<style>`: the pages each portfolio style installs
  into `app/portfolio`.

Some creative portfolio styles on dresscodeui.com are paid templates with their own license; they are not part of
this repository.

## History

DressCode UI started as Folio, an editorial component library with its own restyled components. It was retired
on November 24, 2026 in favour of the themes; its code is under the tag `folio-archive`.

## License

MIT. Built for [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
The fonts are under the SIL Open Font License.
