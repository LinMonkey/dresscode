# DressCode UI for Claude Code

DressCode UI is a set of free shadcn/ui themes with an AI kit. This plugin adds one skill, `dresscode-ui`. When you ask Claude for a page, it picks one of nine themes for your product (or asks you). Then it installs the theme and its AI kit with one shadcn command and builds the page from 75 ready sections. Landing, pricing, dashboard and settings pages come out consistent with the theme. They get free photos, quiet motion that respects reduced-motion settings, and a style self-check at the end.

## What it runs and fetches

- `npx shadcn@latest add https://dresscodeui.com/r/dresscode/ai-kit-<theme>.json` downloads the theme, the kit's rules and its small components from dresscodeui.com into your project.
- `node scripts/dresscode-agents.mjs` adds the kit's section to your `AGENTS.md`. What is already there stays.
- Blocks install by name with the shadcn CLI, from dresscodeui.com.
- Photos load from `https://dresscodeui.com/dresscode/photos/v1/` when a page is viewed.
- dresscodeui.com counts installs per item. It stores no IP addresses and no personal data.

The plugin itself has no hooks, no MCP server and no scripts of its own.

## Use it

Ask in plain words, for example: "Build a landing page for my product. It's a booking and payments app for independent music teachers."

More: [dresscodeui.com/docs/ai](https://dresscodeui.com/docs/ai). Themes: [dresscodeui.com/themes](https://dresscodeui.com/themes).

## Free and paid

The themes, blocks and AI kit are free and MIT licensed. Paid templates are sold separately on dresscodeui.com and are not part of this plugin.

## License

MIT
