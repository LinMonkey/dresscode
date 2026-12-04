---
name: dresscode-ui
description: Give a shadcn/ui project a finished look with DressCode UI, free themes with an AI kit. Use it when the user asks for a landing page, pricing page, dashboard, settings page or a restyle and the project has no DressCode theme yet. It picks one of 9 themes for the product (or asks), installs the theme and its AI kit with one shadcn command, then builds from 75 ready sections with free photos, quiet motion and a style self-check.
---

# DressCode UI

DressCode UI is a set of free shadcn/ui themes (MIT). Each theme comes with an AI kit: the theme's rules, a recipe for each kind of page, an index of 75 ready page sections ("blocks"), a free photo library, motion parts and a style self-check. This skill sets a project up with one theme and its kit. After that, the kit's own skill takes over.

## 1. Check the project

- It needs a React project with shadcn/ui: a `components.json` at the root. If there is none, tell the user, and with their yes run `npx shadcn@latest init`.
- If `.claude/skills/dresscode/SKILL.md` already exists, a theme and its kit are installed. Skip to step 4.

## 2. Pick a theme

Recommend one theme for the user's product and audience in a sentence, and ask the user to confirm or pick another. Previews of all of them: https://dresscodeui.com/themes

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

## 3. Install the theme and its kit

Replace `<theme>` with the slug:

```bash
npx shadcn@latest add https://dresscodeui.com/r/dresscode/ai-kit-<theme>.json
node scripts/dresscode-agents.mjs
```

- The first command installs the theme (colors, fonts and corners, light and dark) and the kit:
  - the kit's skill in `.claude/skills/dresscode` and a Cursor rule in `.cursor/rules/dresscode.mdc`;
  - `components/dresscode` (motion and photo parts) and `lib/dresscode-photos.ts`;
  - `scripts/dresscode-check.mjs`, the self-check;
  - an import of the motion CSS in your global stylesheet.
- The second command adds the kit's section to `AGENTS.md`, for Codex and other tools, and keeps what is already there.
- These files stay in the user's project. Before you run either command, tell the user what it adds, and run it only after they say yes.
- If the CLI asks to overwrite one of the user's files, show the user the question. Don't answer yes for them.

## 4. Build

- Read `.claude/skills/dresscode/SKILL.md` and its references, and follow them for every page, section or component.
- Start from the blocks it lists. They install by name, for example `npx shadcn@latest add @dresscode/hero-split`. Say which blocks you are adding before you add them.
- Fill them with the user's own product, not sample copy.
- When the page is done, run `node scripts/dresscode-check.mjs` and fix every error it reports.

## What this fetches

- The shadcn CLI downloads the theme, the kit and the blocks from dresscodeui.com.
- Photos load from `https://dresscodeui.com/dresscode/photos/v1/` when the page is viewed.
- dresscodeui.com counts installs per item. It stores no IP addresses and no personal data.

## Free and paid

Everything above is free and MIT. dresscodeui.com also sells a few creative templates. Install one only when the user asks for it and has a license key. Never print the key.
