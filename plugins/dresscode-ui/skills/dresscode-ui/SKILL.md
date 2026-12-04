---
name: dresscode-ui
description: Give a shadcn/ui project a finished look with DressCode UI, free themes with an AI kit. Use it when the user asks for a landing page, pricing page, dashboard, settings page or a restyle. It recommends one of 9 themes for the product and sends the user to dresscodeui.com to install it with one command. Once the theme's AI kit is in the project, it builds by the kit's rules, from 75 ready sections with free photos, quiet motion and a style self-check. This skill never installs or changes anything by itself.
---

# DressCode UI

DressCode UI is a set of free shadcn/ui themes (MIT). Each theme comes with an AI kit: the theme's rules, a recipe for each kind of page, an index of 75 ready page sections ("blocks"), a free photo library, motion parts and a style self-check.

This skill doesn't install anything, run anything or change the user's files. The user installs the theme and its kit from dresscodeui.com. This skill helps them pick a theme and then builds with the kit.

## 1. Check the project

- If `.claude/skills/dresscode/SKILL.md` exists, a theme and its kit are installed. Go to step 3.
- If not, the theme needs a React project with shadcn/ui: a `components.json` at the root. If there is none, tell the user. Setting up shadcn/ui is their step: https://ui.shadcn.com/docs/installation

## 2. Pick a theme, and send the user to install it

Recommend one theme for the user's product and audience in a sentence, and ask them to confirm or pick another. Previews of all of them: https://dresscodeui.com/themes

| Theme | Slug | The look |
|---|---|---|
| Mono | `mono` | No color at all. Type and the product carry the page. |
| Cobalt | `cobalt` | White and navy ink, cobalt for every action, a yellow highlighter. |
| Matcha | `matcha` | Parchment paper, book-black ink and one band of matcha green. |
| Harbor | `harbor` | A deep indigo night where the tangerine button is the only warm thing. |
| Pop | `pop` | Ink outlines and hard shadows, pink buttons, a lemon highlighter. |
| Midnight | `midnight` | Midnight black and silver, violet only where you act. |
| Sorbet | `sorbet` | One big lilac hero with a sunset-orange button, then white. |
| Klein | `klein` | A gallery: warm apricot paper, Klein blue for actions and big numbers. |
| Hi-Vis | `hivis` | A sunflower-yellow hero, cream and carbon, orange-red for alerts. |

Then send the user to https://dresscodeui.com/docs/ai#ai-kit with the slug they chose. That page has the one install command. Don't run it for them. Before they run it, tell them what it adds to their project:

- the theme in their global stylesheet: colors, fonts and corners, light and dark;
- the kit's skill in `.claude/skills/dresscode` and a Cursor rule in `.cursor/rules/dresscode.mdc`;
- `components/dresscode` (motion and photo parts) and `lib/dresscode-photos.ts`;
- `scripts/dresscode-check.mjs` (the self-check) and `scripts/dresscode-agents.mjs` (adds the kit's section to `AGENTS.md` if they run it).

Wait until the user says it is installed.

## 3. Build

- Read `.claude/skills/dresscode/SKILL.md` and its references, and follow them for every page, section or component.
- Fill the page with the user's own product, not sample copy.
- Before you add anything new to the project, such as a block or a package, say what it adds and ask the user first.
- When the page is done, run the kit's self-check as its skill says, and fix every error it reports.

## What this fetches

- This skill fetches nothing.
- Pages built with the kit load their photos from `https://dresscodeui.com/dresscode/photos/v1/` when they are viewed.

## Free and paid

Everything above is free and MIT. dresscodeui.com also sells a few creative templates. Bring one up only when the user asks for it.
