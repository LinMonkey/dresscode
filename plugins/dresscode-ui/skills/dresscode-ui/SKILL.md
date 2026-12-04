---
name: dresscode-ui
description: Give a shadcn/ui project a finished look with DressCode UI, free themes with an AI kit. Use it when the user asks for a landing page, pricing page, dashboard, settings page or a restyle. It recommends one of 9 themes for the product and sends the user to dresscodeui.com to install it. Once the theme's AI kit is in the project, Claude builds by the kit's rules, with ready sections, free photos and quiet motion. This skill never installs, downloads or runs anything by itself.
---

# DressCode UI

DressCode UI is a set of free shadcn/ui themes (MIT). Each theme comes with an AI kit: the theme's rules, a recipe for each kind of page, an index of ready page sections, free photos and motion parts.

This skill doesn't install, download or run anything, and doesn't change the user's files. The user installs a theme from dresscodeui.com. This skill helps them pick one.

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

Then send the user to https://dresscodeui.com/docs/ai#ai-kit with the slug they chose. That page explains how to install it and what it adds to the project. The user installs it there, themselves. Wait until they say it is installed.

## 3. Build

- Once the kit is installed, its own skill in `.claude/skills/dresscode` loads by itself. Follow its rules for how every page, section and component looks.
- Fill the page with the user's own product, not sample copy.
- Before you add anything new to the project, say what it adds and ask the user first.

## What this fetches

Nothing. Pages built with the kit show photos hosted on dresscodeui.com.

## Free and paid

The themes and the AI kit are free and MIT. dresscodeui.com also sells a few creative templates. Bring one up only when the user asks for it.
