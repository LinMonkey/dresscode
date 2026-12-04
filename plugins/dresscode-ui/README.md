# DressCode UI for Claude Code

DressCode UI is a set of free shadcn/ui themes with an AI kit. This plugin adds one skill, `dresscode-ui`. When you ask Claude for a page, it recommends one of nine themes for your product and sends you to dresscodeui.com to install it with one command. Once the theme and its AI kit are in your project, Claude builds the page from 75 ready sections. Landing, pricing, dashboard and settings pages come out consistent with the theme. They get free photos, quiet motion that respects reduced-motion settings, and a style self-check at the end.

## What it changes and fetches

The plugin itself changes nothing in your project. It has no hooks, no MCP server and no scripts, and its skill runs no install commands.

You install the theme yourself, from [dresscodeui.com/docs/ai](https://dresscodeui.com/docs/ai#ai-kit), with one shadcn command. That command adds these files to your project, and they stay there:

- the theme in your global stylesheet: colors, fonts and corners, light and dark;
- the kit's skill in `.claude/skills/dresscode` and a Cursor rule in `.cursor/rules/dresscode.mdc`;
- `components/dresscode` (motion and photo parts) and `lib/dresscode-photos.ts`;
- `scripts/dresscode-check.mjs`, the style self-check, and `scripts/dresscode-agents.mjs`, which adds the kit's section to your `AGENTS.md` if you run it.

After that, Claude asks you before it adds anything else, such as a block.

Pages built with the kit load their photos from `https://dresscodeui.com/dresscode/photos/v1/` when they are viewed. dresscodeui.com counts installs per item. It stores no IP addresses and no personal data.

## Use it

Ask in plain words, for example: "Build a landing page for my product. It's a booking and payments app for independent music teachers."

More: [dresscodeui.com/docs/ai](https://dresscodeui.com/docs/ai). Themes: [dresscodeui.com/themes](https://dresscodeui.com/themes).

## Free and paid

The themes, blocks and AI kit are free and MIT licensed. Paid templates are sold separately on dresscodeui.com and are not part of this plugin.

## License

MIT
