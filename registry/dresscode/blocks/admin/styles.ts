// The admin's own styles. The frame is quiet: the sidebar sits on the page color and the work sits on one
// rounded panel in the card color. Cards have one anatomy (a small icon and a title, a hairline, the body).
// Charts are drawn with fine marks in a soft tint of the ink, and the one thing that matters is solid in the
// theme's primary color. Every color and font is a variable the theme sets, so the admin wears any DressCode
// theme, light or dark. The shell renders this once (shell.tsx).
// Moving parts use opacity, transforms and clip-path, and stand still with reduced motion.
// Not in a layer on purpose: a few rules restyle stock components, and must win over their utilities.
export const ADMIN_CSS = `
.ad,
.ad-vars {
  --ad-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ad-soft: color-mix(in oklab, color-mix(in oklab, var(--primary) 45%, var(--foreground)) 26%, transparent);
  --ad-solid: var(--primary);
  --ad-up: color-mix(in oklab, oklch(0.62 0.17 150) 68%, var(--foreground));
  --ad-paper: color-mix(in oklab, var(--foreground) 5%, var(--background));
}
/* Product shots are taken on white, so in dark mode they keep a light sheet of paper behind them. */
.dark .ad,
.dark .ad-vars {
  --ad-paper: color-mix(in oklab, var(--foreground) 90%, var(--background));
}
/* Menus, dialogs, sheets and toasts open at the end of <body>, outside the themed frame: while the admin is
   on the page they read the theme's body font too. */
:root:has(.ad) body {
  font-family: var(--dc-font-body);
}
/* Pop, in a dialog or a sheet: the buttons the stock components render under a data-slot of their own get the
   same ink outline, and the ghost close button stays flat. */
.dc-brutal .ad-vars :is([data-slot="alert-dialog-action"], [data-slot="alert-dialog-cancel"]) {
  border-width: 1.5px;
  border-color: var(--dc-ink);
  box-shadow: 2px 2px 0 var(--dc-ink);
}
.dc-brutal .ad-vars :is([data-slot="dialog-close"], [data-slot="sheet-close"])[data-slot]:not([type="submit"]) {
  box-shadow: none;
}
.ad {
  --sidebar: var(--background);
  --sidebar-accent: color-mix(in oklab, var(--foreground) 6%, var(--background));
  font-size: 14px;
  line-height: 1.45;
}

/* ---- the sidebar ---- */

.ad-nav.ad-nav {
  gap: 10px;
  height: 36px;
  padding-inline: 10px;
  font-size: 14px;
}
.ad-nav.ad-nav > svg {
  color: var(--muted-foreground);
}

.ad-nav[data-active] {
  background: color-mix(in oklab, var(--dc-accent) 13%, transparent);
  color: var(--foreground);
  font-weight: 600;
}
.ad-nav[data-active] > svg {
  color: var(--dc-accent);
}
.dc-brutal .ad-nav[data-active] {
  border: 1.5px solid var(--dc-ink);
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
  box-shadow: 2px 2px 0 var(--dc-ink);
}
.dc-brutal .ad-nav[data-active] > svg {
  color: inherit;
}
.ad-logo {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: calc(var(--radius) - 2px);
  background: var(--primary);
  color: var(--primary-foreground);
  font-family: var(--dc-font-heading);
  font-size: 17px;
  font-weight: var(--dc-heading-weight);
  line-height: 1;
}
.dc-brutal .ad-logo {
  border: 1.5px solid var(--dc-ink);
}

/* ---- the frame: a bar on the page color, then the panel ---- */

.ad-main.ad-main {
  min-width: 0;
  margin: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.ad-top {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 56px;
  padding: 0 16px 0 4px;
  background: var(--background);
}
.ad-top-name {
  display: none;
  min-width: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-search.ad-search {
  flex: 0 1 440px;
  justify-content: flex-start;
  gap: 8px;
  min-width: 0;
  height: 36px;
  margin-left: auto;
  padding: 0 8px 0 12px;
  background: var(--card);
  color: var(--muted-foreground);
  font-weight: 400;
}
.ad-search > span {
  flex: 1;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
}
.ad-only-phone.ad-only-phone {
  display: none;
}
.ad-panel {
  flex: 1;
  min-width: 0;
  margin: 0 8px 8px 0;
  border: 1px solid var(--border);
  border-radius: calc(var(--dc-radius-card) + 4px);
  background: var(--card);
}
/* The page is what the lists and the detail screens measure themselves against (not the window): beside
   an open sidebar a tablet's panel is as narrow as a phone. */
.ad-page {
  container: ad / inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  /* --ad-foot: room for something that floats over the foot of the page (the demo's theme bar). */
  padding: 16px 24px calc(28px + var(--ad-foot, 0px));
}
.ad-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px 16px;
}
.ad-title {
  font-size: clamp(27px, 2.3vw, 34px);
  line-height: 1.08;
}
.ad-sub {
  margin-top: 4px;
  color: var(--muted-foreground);
  font-size: 14px;
}

/* ---- a card: icon and title, a hairline, the body ---- */

/* Positioned: screen-reader text inside a card that scrolls sideways stays clipped to the card. */
.ad-card {
  position: relative;
  min-width: 0;
  border: var(--dc-bw) solid var(--dc-card-border);
  border-radius: var(--dc-radius-card);
  background: var(--card);
}
.dc-brutal .ad-card {
  box-shadow: 3px 3px 0 var(--dc-ink);
}
.ad-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 6px 14px;
  border-bottom: 1px solid var(--border);
}
.ad-card-head > svg {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: var(--muted-foreground);
}
.ad-card-head h2,
.ad-card-head h3 {
  min-width: 0;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-card-side {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

/* ---- status: a word with a small icon, never a color alone ---- */

.ad-status.ad-status {
  gap: 5px;
  font-family: var(--dc-font-body, inherit);
  letter-spacing: normal;
  height: 22px;
  padding: 0 8px;
  border-color: transparent;
  background: var(--muted);
  color: var(--foreground);
  font-size: 12px;
  font-weight: 550;
}
.ad-status[data-tone="wait"] {
  background: var(--dc-highlight);
  color: var(--dc-highlight-fg);
}
.ad-status[data-tone="new"] {
  border-color: var(--input);
  background: transparent;
}
.ad-status[data-tone="alert"] {
  background: color-mix(in oklab, var(--dc-danger) 13%, var(--card));
  color: color-mix(in oklab, var(--dc-danger) 72%, var(--foreground));
}
.dc-brutal .ad-status {
  border: 1.5px solid var(--dc-ink);
}

/* ---- a product shot on its sheet of paper ---- */

.ad-shot {
  position: relative;
  display: block;
  flex-shrink: 0;
  overflow: hidden;
  background: var(--ad-paper);
}
.ad-shot img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.ad-thumb {
  width: 36px;
  height: 36px;
  border-radius: calc(var(--radius) - 2px);
}

/* ---- overview: the window and the four figures ---- */

.ad-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.62fr) minmax(0, 1fr);
  gap: 16px;
}
.ad-window {
  position: relative;
  isolation: isolate;
  display: grid;
  min-height: clamp(232px, 30svh, 340px);
  overflow: hidden;
}
.ad-glow .ad-window {
  box-shadow: 0 0 72px -28px color-mix(in oklab, var(--dc-accent) 70%, transparent);
}
.ad-window-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  opacity: 0;
}
.ad-window-layer[data-on="true"] {
  z-index: 1;
  opacity: 1;
}
.ad-window-blur {
  position: absolute;
  inset: -14%;
  width: 128%;
  max-width: none;
  height: 128%;
  object-fit: cover;
  filter: blur(26px) saturate(1.08);
}
.ad-window-photo {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.ad-window-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ad-window-layer[data-fit="side"] .ad-window-photo {
  left: auto;
  width: 60%;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 30%);
  mask-image: linear-gradient(90deg, transparent, #000 30%);
}
/* The quiet side of the photograph goes a little darker, so the words on it always read. */
.ad-window-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, color-mix(in oklab, #1b1611 84%, transparent), color-mix(in oklab, #1b1611 62%, transparent) 36%, transparent 70%);
}
/* No scene: the cut-out on a block of the band color, standing on a disc a shade off it. */
.ad-window-layer[data-fit="block"] {
  background: var(--dc-band);
}
.ad-window-disc {
  position: absolute;
  top: 50%;
  right: 6%;
  width: min(46%, 300px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: color-mix(in oklab, var(--dc-band-fg) 12%, var(--dc-band));
  translate: 0 -50%;
}
.ad-window-cut {
  position: absolute;
  top: 50%;
  right: 3%;
  width: min(52%, 340px);
  height: 78%;
  object-fit: contain;
  filter: drop-shadow(0 18px 18px rgb(0 0 0 / 0.28));
  translate: 0 -50%;
}
.ad-window-text {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: min(58%, 460px);
  padding: 22px 28px;
  color: #fff;
}
.ad-window-text[data-fit="block"] {
  color: var(--dc-band-fg);
  --foreground: var(--dc-band-fg);
  --muted-foreground: var(--dc-band-muted);
  --primary: var(--dc-band-primary);
  --primary-foreground: var(--dc-band-primary-fg);
  --dc-outline: var(--dc-band-fg);
}
.ad-window-kicker {
  font-size: 14px;
  font-weight: 500;
  opacity: 0.86;
}
.ad-window-name {
  font-size: clamp(26px, 2.7vw, 40px);
  line-height: 1.04;
  text-wrap: balance;
}
.ad-window-sum {
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  opacity: 0.92;
}
.ad-window-text [data-slot="button"] {
  align-self: flex-start;
  height: 38px;
  margin-top: 10px;
  padding-inline: 16px;
  font-weight: 600;
}

.ad-figs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
}
.ad-fig {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-content: space-between;
  gap: 2px 8px;
  padding: 12px 16px 11px;
  border-color: var(--border);
  border-style: solid;
  border-width: 0 0 1px;
}
.ad-fig:nth-child(odd) {
  border-right-width: 1px;
}
.ad-fig:nth-last-child(-n + 2) {
  border-bottom-width: 0;
}
.ad-fig dt {
  grid-column: 1 / -1;
  color: var(--muted-foreground);
  font-size: 13px;
}
.ad-fig-value {
  font-size: clamp(24px, 2.1vw, 31px);
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1.1;
}
.ad-fig-change {
  display: inline-flex;
  align-items: center;
  align-self: end;
  gap: 3px;
  padding-bottom: 3px;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  white-space: nowrap;
}
.ad-fig-change[data-dir="up"] {
  color: var(--ad-up);
}
.ad-fig-change[data-dir="down"] {
  color: var(--dc-danger);
}
.ad-fig-change[data-dir="flat"] {
  color: var(--muted-foreground);
  font-weight: 500;
}
.ad-fig-change svg {
  width: 13px;
  height: 13px;
}
/* A row of thin ticks: the last two weeks, day by day, the tallest one solid. */
.ad-ticks {
  display: flex;
  grid-column: 1 / -1;
  align-items: flex-end;
  gap: 3px;
  height: 22px;
  margin-top: 6px;
}
.ad-ticks i {
  flex: 1;
  max-width: 7px;
  height: max(2px, calc(var(--v) * 100%));
  border-radius: 1.5px;
  background: var(--ad-soft);
}
.ad-ticks i[data-top] {
  background: var(--ad-solid);
}

/* ---- overview: the shelf. Six tiles; the frame slides to the one that is picked. ---- */

.ad-shelf-wrap {
  position: relative;
  min-width: 0;
}
.ad-shelf.ad-shelf {
  position: relative;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  align-items: stretch;
  gap: 12px;
  width: 100%;
  border-radius: 0;
}
.ad-tile.ad-tile {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 0;
  min-width: 0;
  height: auto;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--dc-radius-card);
  background: var(--card);
  color: var(--foreground);
  font-weight: 400;
  text-align: left;
  white-space: normal;
  cursor: pointer;
}
.ad-tile .ad-shot {
  aspect-ratio: 16 / 8.6;
}
.ad-tile .ad-shot img {
  inset: 5% 12%;
  width: 76%;
  height: 90%;
  transition: scale 0.4s var(--ad-ease);
}
.ad-tile-text {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 1px 8px;
  padding: 9px 11px 10px;
  border-top: 1px solid var(--border);
  transition:
    background-color 0.3s,
    color 0.3s;
}
.ad-tile-name {
  grid-column: 1 / -1;
  overflow: hidden;
  font-size: 13px;
  font-weight: 550;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-tile-sum {
  font-size: 16px;
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1.25;
}
.ad-tile-sold {
  color: var(--muted-foreground);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  transition: color 0.3s;
}
.ad-tile:hover .ad-shot img {
  scale: 1.04;
}
/* Picked: the name stands on a wash of the primary color (the whole of it in Pop). */
.ad-tile[aria-pressed="true"] .ad-tile-text {
  background: color-mix(in oklab, var(--primary) 9%, var(--card));
}
.dc-brutal .ad-tile[aria-pressed="true"] .ad-tile-text {
  border-top-color: var(--dc-ink);
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
}
.dc-brutal .ad-tile[aria-pressed="true"] .ad-tile-sold {
  color: inherit;
}
/* Until the frame has measured the shelf (and without scripts), the picked tile wears the edge itself. */
.ad-shelf:not([data-frame]) .ad-tile[aria-pressed="true"] {
  border-color: var(--ad-solid);
  box-shadow: 0 0 0 1px var(--ad-solid);
}
.ad-frame {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  width: var(--w);
  height: var(--h);
  border: 2px solid var(--ad-solid);
  border-radius: var(--dc-radius-card);
  pointer-events: none;
  transform: translate(var(--x), var(--y));
}
.dc-brutal .ad-frame {
  border-color: var(--dc-ink);
  box-shadow: 4px 4px 0 var(--dc-ink);
}

/* ---- overview: one product's days, and its orders ---- */

.ad-detail {
  display: grid;
  grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr);
  gap: 16px;
}
.ad-dash {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0 10px;
  padding: 30px 16px 10px 14px;
}
.ad-dash-scale {
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  height: clamp(116px, 16svh, 168px);
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  text-align: right;
}
.ad-dash-scale span:first-child {
  translate: 0 50%;
}
.ad-dash-scale span:last-child {
  translate: 0 -50%;
}
.ad-dash-plot {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n, 30), minmax(0, 1fr));
  gap: clamp(2px, 0.5vw, 7px);
  height: clamp(116px, 16svh, 168px);
  background:
    linear-gradient(var(--border), var(--border)) 0 0 / 100% 1px no-repeat,
    linear-gradient(var(--border), var(--border)) 0 50% / 100% 1px no-repeat,
    linear-gradient(var(--border), var(--border)) 0 100% / 100% 1px no-repeat;
}
.ad-dash-col {
  position: relative;
  min-width: 0;
}
/* Each bar is a full-height stack of short dashes, cut to its value: the dashes stay put while the cut moves. */
.ad-dash-bar {
  position: absolute;
  inset: 0;
  border-radius: 2px;
  background: repeating-linear-gradient(0deg, var(--ad-soft) 0 3px, transparent 3px 6px);
  clip-path: inset(calc((1 - var(--v)) * 100%) 0 0 0 round 2px);
}
.ad-dash-col[data-peak] .ad-dash-bar {
  background: var(--ad-solid);
}
.ad-dash-col[data-zero] .ad-dash-bar {
  clip-path: inset(calc(100% - 2px) 0 0 0);
}
/* The best day is named, on the band color: the one place the overview uses it. */
.ad-dash-flag {
  position: absolute;
  bottom: calc(var(--v) * 100% + 7px);
  left: 50%;
  z-index: 1;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--dc-band);
  color: var(--dc-band-fg);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  translate: -50% 0;
}
.ad-dash-col[data-side="left"] .ad-dash-flag,
.ad-dash-col[data-side="left"]::after {
  left: 0;
  translate: 0 0;
}
.ad-dash-col[data-side="right"] .ad-dash-flag,
.ad-dash-col[data-side="right"]::after {
  right: 0;
  left: auto;
  translate: 0 0;
}
/* Any other day says its number when the pointer is on it. */
.ad-dash-col::after {
  content: attr(data-tip);
  position: absolute;
  bottom: calc(var(--v) * 100% + 7px);
  left: 50%;
  z-index: 3;
  padding: 3px 8px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--popover);
  color: var(--popover-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  translate: -50% 0;
}
.ad-dash-col[data-tip]:hover::after {
  opacity: 1;
}
.ad-dash-col[data-tip]:hover {
  --ad-soft: color-mix(in oklab, var(--foreground) 46%, transparent);
}
.dc-brutal .ad-dash-flag {
  border: 1.5px solid var(--dc-ink);
}
.ad-dash-axis {
  position: relative;
  grid-column: 2;
  height: 22px;
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.ad-dash-axis span {
  position: absolute;
  top: 7px;
  left: calc((var(--i) + 0.5) / var(--n, 30) * 100%);
  white-space: nowrap;
  translate: -50% 0;
}
.ad-dash-axis span:first-child {
  translate: -18% 0;
}

.ad-rows {
  display: grid;
}
.ad-row {
  display: grid;
  grid-template-columns: 36px 56px minmax(0, 1fr) auto 76px;
  align-items: center;
  gap: 12px;
  min-height: 54px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--border);
  color: inherit;
  font-variant-numeric: tabular-nums;
  transition: background-color 0.15s;
}
.ad-rows li:last-child .ad-row {
  border-bottom: 0;
}
.ad-row:hover {
  background: color-mix(in oklab, var(--foreground) 3.5%, transparent);
}
.ad-row:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
.ad-row-id {
  font-weight: 600;
}
.ad-row-who {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-row-what {
  display: none;
}
.ad-row-sum {
  font-weight: 600;
  text-align: right;
}
.ad-chip.ad-chip {
  gap: 2px;
  height: 24px;
  padding: 0 2px 0 9px;
  border-color: transparent;
  background: var(--primary);
  color: var(--primary-foreground);
  font-size: 12px;
  font-weight: 600;
}
.ad-chip > span {
  max-width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dc-brutal .ad-chip {
  border: 1.5px solid var(--dc-ink);
}
.ad-chip [data-slot="button"] {
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 999px;
  color: inherit;
  box-shadow: none;
}
.ad-chip [data-slot="button"]:hover {
  background: color-mix(in oklab, currentColor 18%, transparent);
  color: inherit;
}

/* ---- a text link that underlines itself, and a quiet line of facts ---- */

.ad-link {
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
  color: var(--foreground);
  font-weight: 550;
}
.ad-link:hover,
.ad-link:focus-visible {
  background-size: 100% 1px;
}
.ad-body {
  padding: 14px;
}
.ad-kv {
  display: grid;
  grid-template-columns: minmax(92px, auto) minmax(0, 1fr);
  gap: 7px 16px;
  padding: 13px 14px;
}
.ad-kv dt {
  color: var(--muted-foreground);
}
.ad-kv dd {
  min-width: 0;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

/* ---- filters: one row, the picked one on a marker that glides ---- */

.ad-seg.ad-seg {
  position: relative;
  display: flex;
  gap: 2px;
  width: max-content;
  max-width: 100%;
  padding: 3px;
  overflow-x: auto;
  border-radius: calc(var(--radius) + 2px);
  background: var(--muted);
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.ad-seg-item.ad-seg-item {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  gap: 6px;
  height: 30px;
  min-width: 0;
  padding: 0 12px;
  border: 0;
  border-radius: calc(var(--radius) - 1px);
  background: transparent;
  color: var(--muted-foreground);
  font-size: 13.5px;
  font-weight: 500;
  box-shadow: none;
}
.ad-seg-item.ad-seg-item:hover,
.ad-seg-item.ad-seg-item[aria-pressed="true"] {
  background: transparent;
  color: var(--foreground);
}
.ad-seg-count {
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.ad-seg-glide {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--w);
  height: var(--h);
  border-radius: calc(var(--radius) - 1px);
  background: var(--card);
  box-shadow:
    0 1px 2px rgb(0 0 0 / 0.1),
    0 0 0 1px color-mix(in oklab, var(--foreground) 6%, transparent);
  pointer-events: none;
  transform: translate(var(--x), var(--y));
}
/* Until the marker has measured the row (and without scripts), the picked item wears it itself. */
.ad-seg:not([data-frame]) .ad-seg-item[aria-pressed="true"] {
  background: var(--card);
}
.dc-brutal .ad-seg.ad-seg {
  border: 1.5px solid var(--dc-ink);
  background: var(--card);
}
.dc-brutal .ad-seg-glide {
  border: 1.5px solid var(--dc-ink);
  background: var(--dc-primary);
  box-shadow: none;
}
.dc-brutal .ad-seg-item.ad-seg-item[aria-pressed="true"],
.dc-brutal .ad-seg-item[aria-pressed="true"] .ad-seg-count {
  color: var(--dc-primary-fg);
}
.dc-brutal .ad-seg:not([data-frame]) .ad-seg-item[aria-pressed="true"] {
  background: var(--dc-primary);
}

/* ---- a list: a table on a wide panel, two-line rows on a narrow one ---- */

.ad-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ad-bar-search.ad-bar-search {
  flex: 1 1 220px;
  max-width: 340px;
  height: 36px;
  background: var(--card);
}
.ad-bar [data-slot="select-trigger"] {
  height: 36px;
  background: var(--card);
}
.ad-bar-end {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.ad-table.ad-table {
  font-size: 14px;
}
.ad-table th {
  height: 38px;
  padding: 0 12px;
  color: var(--muted-foreground);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
}
.ad-table td {
  padding: 8px 12px;
  white-space: normal;
}
.ad-table th:first-child,
.ad-table td:first-child {
  padding-left: 14px;
}
.ad-table th:last-child,
.ad-table td:last-child {
  padding-right: 14px;
}
.ad-table [data-num] {
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.ad-table tbody tr[data-click] {
  cursor: pointer;
}
.ad-table tbody tr[data-state="selected"] {
  background: color-mix(in oklab, var(--primary) 7%, transparent);
}
.ad-table .ad-shot {
  width: 38px;
  height: 38px;
  border-radius: calc(var(--radius) - 2px);
}
.ad-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.ad-cell-text {
  display: grid;
  min-width: 0;
  line-height: 1.3;
}
.ad-cell-text > * {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-cell-text > :first-child {
  font-weight: 550;
}
.ad-cell-text > :nth-child(2) {
  color: var(--muted-foreground);
  font-size: 13px;
}
.ad-sort.ad-sort {
  gap: 4px;
  height: 28px;
  margin-inline: -8px;
  padding: 0 8px;
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
}
.ad-sort svg {
  width: 13px;
  height: 13px;
  opacity: 0.55;
}
.ad-sort[data-on] svg {
  color: var(--foreground);
  opacity: 1;
}
.ad-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-height: 52px;
  padding: 8px 14px;
  border-top: 1px solid var(--border);
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.ad-foot [data-off] {
  opacity: 0.45;
  pointer-events: none;
}
/* What you picked, and what to do with it: a bar that takes the place of the column heads, and stays
   under the top bar while the list scrolls. */
.ad-bulk {
  position: sticky;
  top: 62px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 4px;
  width: max-content;
  max-width: calc(100% - 20px);
  margin: 1px auto -37px;
  padding: 4px 4px 4px 14px;
  border-radius: 999px;
  background: var(--foreground);
  color: var(--background);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 550;
  box-shadow: 0 12px 32px -12px rgb(0 0 0 / 0.5);
}
.ad-bulk > span {
  margin-right: 6px;
  white-space: nowrap;
}
.ad-bulk [data-slot="button"] {
  height: 28px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  box-shadow: none;
}
.ad-bulk [data-slot="button"]:hover {
  background: color-mix(in oklab, var(--background) 16%, transparent);
  color: inherit;
}
.ad-bulk [data-slot="button"][data-main] {
  background: var(--background);
  color: var(--foreground);
}
.dc-brutal .ad-bulk {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 3px 3px 0 var(--dc-ink);
}

@container ad (width >= 760px) {
  .ad-narrow.ad-narrow {
    display: none;
  }
}

/* ---- a detail screen: the work on the left, the facts beside it ---- */

.ad-cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 16px;
}
.ad-stack {
  display: grid;
  gap: 16px;
  min-width: 0;
}
@container ad (width >= 880px) {
  .ad-cols {
    grid-template-columns: minmax(0, 1.72fr) minmax(280px, 1fr);
  }
}
.ad-figs-row {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.ad-figs-row .ad-fig,
.ad-figs-row .ad-fig:nth-last-child(-n + 2) {
  border-width: 0 1px 0 0;
}
.ad-figs-row .ad-fig:last-child {
  border-right-width: 0;
}

/* ---- steps: what is done, where it is now, what is left ---- */

.ad-steps {
  display: grid;
  padding: 16px 14px 4px;
}
.ad-step {
  position: relative;
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  align-items: start;
  gap: 0 11px;
  padding-bottom: 16px;
}
.ad-step::before {
  content: "";
  position: absolute;
  top: 24px;
  bottom: 2px;
  left: 10px;
  width: 2px;
  border-radius: 1px;
  background: var(--border);
}
.ad-step:last-child::before {
  display: none;
}
.ad-step[data-state="done"]::before {
  background: var(--ad-solid);
}
.ad-step-dot {
  position: relative;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 2px solid var(--border);
  border-radius: 50%;
  background: var(--card);
  color: transparent;
}
.ad-step-dot svg {
  width: 12px;
  height: 12px;
  stroke-width: 3;
}
.ad-step[data-state="done"] .ad-step-dot {
  border-color: var(--ad-solid);
  background: var(--ad-solid);
  color: var(--primary-foreground);
}
.ad-step[data-state="now"] .ad-step-dot {
  border-color: var(--ad-solid);
}
.ad-step[data-state="now"] .ad-step-dot::after {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ad-solid);
}
.ad-step-label {
  font-weight: 600;
  line-height: 22px;
}
.ad-step[data-state="todo"] .ad-step-label {
  color: var(--muted-foreground);
  font-weight: 500;
}
.ad-step-at {
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  line-height: 22px;
  white-space: nowrap;
}
.ad-step-note {
  grid-column: 2 / -1;
  color: var(--muted-foreground);
  font-size: 13px;
}

/* ---- fine horizontal marks: a share of the whole ---- */

.ad-hbar {
  display: block;
  height: 8px;
  border-radius: 2px;
  background: repeating-linear-gradient(90deg, var(--ad-soft) 0 3px, transparent 3px 6px);
  clip-path: inset(0 calc((1 - var(--v)) * 100%) 0 0 round 2px);
}
.ad-hbar[data-top] {
  background: var(--ad-solid);
}

/* ---- nothing here yet: one of the shop's own things on a disc of the band color ---- */

.ad-empty {
  display: grid;
  justify-items: center;
  padding: 36px 24px 44px;
  text-align: center;
}
.ad-empty-stage {
  position: relative;
  width: 264px;
  max-width: 100%;
  height: 172px;
  margin-bottom: 20px;
}
/* The rows that are not there yet. */
.ad-empty-row {
  position: absolute;
  top: calc(20px + var(--i) * 46px);
  right: calc(var(--i) * 16px);
  left: calc(var(--i) * 16px);
  height: 34px;
  border: 1.5px dashed color-mix(in oklab, var(--foreground) 17%, transparent);
  border-radius: var(--radius);
}
.ad-empty-disc {
  position: absolute;
  bottom: 6px;
  left: 50%;
  width: 136px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--dc-band);
  /* A hairline, for the themes whose band is close to the card. */
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--foreground) 12%, transparent);
  translate: -50% 0;
}
.dc-brutal .ad-empty-disc {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 3px 3px 0 var(--dc-ink);
}
.ad-empty-glow {
  position: absolute;
  bottom: 62px;
  left: 50%;
  width: 150px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 196 112 / 0.75), transparent 66%);
  opacity: 0.55;
  translate: -50% 0;
}
.ad-empty-cut {
  position: absolute;
  bottom: 16px;
  left: 50%;
  width: auto;
  max-width: 188px;
  height: auto;
  max-height: 134px;
  object-fit: contain;
  filter: drop-shadow(0 12px 10px rgb(0 0 0 / 0.26));
  translate: -50% 0;
}
/* Steam, over the spout of the kettle. */
.ad-empty-steam {
  position: absolute;
  bottom: 128px;
  left: calc(50% - 86px);
  display: flex;
  gap: 6px;
  translate: -50% 0;
}
.ad-empty-steam i {
  width: 3px;
  height: 16px;
  border-radius: 2px;
  background: color-mix(in oklab, var(--foreground) 32%, transparent);
  opacity: 0;
}
.ad-empty-title {
  font-size: clamp(22px, 2.2vw, 28px);
  line-height: 1.12;
  text-wrap: balance;
}
.ad-empty-body {
  max-width: 440px;
  margin-top: 8px;
  color: var(--muted-foreground);
  font-size: 14.5px;
  line-height: 1.55;
  text-wrap: pretty;
}
.ad-empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
}

/* ---- what moves ---- */

@keyframes ad-rise {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
}
@keyframes ad-grow {
  from {
    transform: scaleY(0);
  }
}
@keyframes ad-cut-up {
  from {
    clip-path: inset(100% 0 0 0 round 2px);
  }
}
@keyframes ad-cut-across {
  from {
    clip-path: inset(0 100% 0 0 round 2px);
  }
}
@keyframes ad-settle {
  from {
    scale: 1.055;
  }
}
@keyframes ad-pop {
  45% {
    scale: 1.22;
    rotate: -9deg;
  }
}
@keyframes ad-ring {
  25% {
    rotate: 13deg;
  }
  60% {
    rotate: -9deg;
  }
  85% {
    rotate: 4deg;
  }
}
@keyframes ad-ping {
  from {
    opacity: 0.75;
    scale: 1;
  }
  to {
    opacity: 0;
    scale: 2.8;
  }
}
@keyframes ad-float {
  50% {
    transform: translateY(-5px);
  }
}
@keyframes ad-land {
  from {
    opacity: 0;
    transform: translateY(-18px) rotate(-7deg);
  }
  70% {
    transform: translateY(2px) rotate(1deg);
  }
}
@keyframes ad-disc {
  from {
    opacity: 0;
    scale: 0.6;
  }
}
@keyframes ad-steam {
  from {
    opacity: 0;
    transform: translateY(8px) scaleY(0.6);
  }
  35% {
    opacity: 0.8;
  }
  to {
    opacity: 0;
    transform: translateY(-14px) scaleY(1.15);
  }
}
@keyframes ad-glow {
  50% {
    opacity: 0.9;
    scale: 1.08;
  }
}
@keyframes ad-line {
  from {
    transform: scaleY(0);
  }
}
@media (prefers-reduced-motion: no-preference) {
  /* A screen arrives part by part. */
  .ad-page > * {
    animation: ad-rise 0.46s var(--ad-ease) backwards;
  }
  .ad-page > :nth-child(2) {
    animation-delay: 45ms;
  }
  .ad-page > :nth-child(3) {
    animation-delay: 90ms;
  }
  .ad-page > :nth-child(4) {
    animation-delay: 135ms;
  }
  .ad-page > :nth-child(n + 5) {
    animation-delay: 180ms;
  }

  /* The sidebar: an icon leans in under the pointer, and pops when its page opens. The bell rings. */
  .ad-nav > svg {
    transition:
      scale 0.2s var(--ad-ease),
      color 0.2s;
  }
  .ad-nav:hover > svg {
    scale: 1.12;
  }
  .ad-nav[data-active] > svg {
    animation: ad-pop 0.44s var(--ad-ease);
  }
  .ad-count {
    display: inline-block;
    animation: ad-pop 0.4s var(--ad-ease);
  }
  .ad-bell:hover svg {
    transform-origin: 50% 10%;
    animation: ad-ring 0.6s var(--ad-ease);
  }
  .ad-bell-dot::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: inherit;
    animation: ad-ping 1.5s ease-out 0.6s 3 backwards;
  }
  .ad-link {
    transition: background-size 0.26s var(--ad-ease);
  }

  /* The overview. */
  .ad-window-layer {
    transition: opacity 0s 0.34s;
  }
  .ad-window-layer[data-on="true"] {
    transition: opacity 0.34s var(--ad-ease);
  }
  .ad-window-layer[data-on="true"] .ad-window-photo,
  .ad-window-layer[data-on="true"] .ad-window-cut {
    animation: ad-settle 1.3s var(--ad-ease) backwards;
  }
  .ad-window-text > .ad-in {
    animation: ad-rise 0.42s var(--ad-ease) backwards;
    animation-delay: calc(var(--k, 0) * 45ms + 60ms);
  }
  .ad-ticks i {
    transform-origin: 50% 100%;
    animation: ad-grow 0.5s var(--ad-ease) backwards;
    animation-delay: calc(var(--i, 0) * 16ms + 160ms);
    transition: background-color 0.15s;
  }
  .ad-tile {
    transition:
      translate 0.22s var(--ad-ease),
      box-shadow 0.22s var(--ad-ease);
  }
  .ad-tile:not([aria-pressed="true"]):hover {
    box-shadow: 0 8px 18px -12px rgb(0 0 0 / 0.32);
    translate: 0 -2px;
  }
  .dc-brutal .ad-tile:not([aria-pressed="true"]):hover {
    box-shadow: 3px 3px 0 var(--dc-ink);
  }
  .ad-tile:active .ad-shot img {
    scale: 0.97;
  }
  .ad-frame[data-ready],
  .ad-seg-glide[data-ready] {
    transition:
      transform 0.32s var(--ad-ease),
      width 0.32s var(--ad-ease);
  }
  .ad-dash-bar {
    animation: ad-cut-up 0.5s var(--ad-ease) backwards;
    animation-delay: calc(var(--i) * 9ms + 120ms);
    transition: clip-path 0.34s var(--ad-ease);
    transition-delay: calc(var(--i) * 6ms);
  }
  .ad-dash-flag {
    animation: ad-rise 0.3s var(--ad-ease) 0.3s backwards;
  }
  .ad-swap {
    animation: ad-rise 0.3s var(--ad-ease) backwards;
  }

  /* Lists: rows come in one after another when the list changes, and a thumbnail leans in under the pointer. */
  .ad-table tbody tr,
  .ad-rows > li,
  .ad-in-row {
    animation: ad-rise 0.3s var(--ad-ease) backwards;
    animation-delay: calc(min(var(--i, 0), 12) * 18ms);
  }
  .ad-shot img {
    transition: scale 0.36s var(--ad-ease);
  }
  .ad-row:hover .ad-shot img,
  .ad-table tbody tr:hover .ad-shot img {
    scale: 1.1;
  }
  .ad-bulk {
    animation: ad-rise 0.26s var(--ad-ease) backwards;
  }
  .ad-hbar {
    animation: ad-cut-across 0.6s var(--ad-ease) backwards;
    animation-delay: calc(var(--i, 0) * 50ms + 140ms);
    transition: clip-path 0.4s var(--ad-ease);
  }

  /* Steps: the line runs down to where the order is, and that step breathes. */
  .ad-step::before {
    transform-origin: 50% 0;
    animation: ad-line 0.36s var(--ad-ease) backwards;
    animation-delay: calc(var(--i, 0) * 110ms + 160ms);
  }
  .ad-step-dot {
    animation: ad-disc 0.3s var(--ad-ease) backwards;
    animation-delay: calc(var(--i, 0) * 110ms + 60ms);
  }
  .ad-step[data-state="now"] .ad-step-dot::before {
    content: "";
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    background: var(--ad-solid);
    animation: ad-ping 1.8s ease-out infinite;
  }

  /* Nothing here yet: the rows are sketched in, the disc opens, the thing lands on it and idles. */
  .ad-empty-row {
    animation: ad-rise 0.4s var(--ad-ease) backwards;
    animation-delay: calc(var(--i) * 70ms);
    transition: translate 0.5s var(--ad-ease);
  }
  .ad-empty-disc {
    animation: ad-disc 0.5s var(--ad-ease) 0.16s backwards;
    transition: scale 0.5s var(--ad-ease);
  }
  .ad-empty-lift {
    position: absolute;
    inset: 0;
    animation: ad-float 5s ease-in-out 1.1s infinite;
  }
  .ad-empty-cut {
    animation: ad-land 0.62s var(--ad-ease) 0.3s backwards;
    transition: rotate 0.5s var(--ad-ease);
  }
  .ad-empty:hover .ad-empty-cut {
    rotate: -5deg;
  }
  .ad-empty:hover .ad-empty-disc {
    scale: 1.06;
  }
  .ad-empty:hover .ad-empty-row:nth-child(odd) {
    translate: -5px 0;
  }
  .ad-empty:hover .ad-empty-row:nth-child(even) {
    translate: 5px 0;
  }
  .ad-empty-steam i {
    animation: ad-steam 2.4s ease-out infinite;
    animation-delay: calc(var(--i) * 0.5s + 1s);
  }
  .ad-empty-glow {
    animation: ad-glow 2.8s ease-in-out infinite;
  }
}
/* Standing still, the thing on the disc keeps its place and the steam is left out. */
.ad-empty-lift {
  position: absolute;
  inset: 0;
}

/* ---- narrower screens: the same parts, laid out again ---- */

@media (max-width: 1180px) {
  .ad-hero,
  .ad-detail {
    grid-template-columns: minmax(0, 1fr);
  }
  /* The four figures become one row that slides. */
  .ad-figs {
    grid-template-columns: repeat(4, minmax(168px, 1fr));
    overflow-x: auto;
    scrollbar-width: none;
  }
  .ad-fig,
  .ad-fig:nth-last-child(-n + 2) {
    border-width: 0 1px 0 0;
  }
  .ad-fig:last-child {
    border-right-width: 0;
  }
  /* So does the shelf: tiles of one size, the picked one scrolled into view. */
  .ad-shelf-wrap {
    margin-inline: -24px;
  }
  .ad-shelf.ad-shelf {
    display: flex;
    padding: 2px 24px 8px;
    overflow-x: auto;
    scroll-padding-inline: 24px;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
  }
  .ad-tile.ad-tile {
    flex: 0 0 164px;
    scroll-snap-align: start;
  }
  .ad-frame {
    top: 0;
  }
}
/* A tablet beside the sidebar: the search is its icon, so the breadcrumb keeps its room. */
@media (min-width: 768px) and (max-width: 959px) {
  .ad-search.ad-search {
    flex: none;
    justify-content: center;
    width: 36px;
    padding: 0;
  }
  .ad-search > kbd {
    display: none;
  }
  .ad-search > span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
@media (max-width: 767px) {
  .ad-top {
    padding: 0 8px 0 4px;
  }
  .ad-top-name {
    display: block;
  }
  .ad-only-desk.ad-only-desk {
    display: none;
  }
  .ad-only-phone.ad-only-phone {
    display: inline-flex;
  }
  .ad-top-tools {
    margin-left: auto;
  }
  .ad-panel {
    margin: 0;
    border-width: 1px 0 0;
    border-radius: 0;
  }
  .ad-page {
    gap: 14px;
    padding: 16px 16px calc(28px + var(--ad-foot, 0px));
  }
  .ad-figs {
    grid-template-columns: repeat(4, minmax(196px, 1fr));
  }
  .ad-shelf-wrap {
    margin-inline: -16px;
  }
  .ad-shelf.ad-shelf {
    gap: 10px;
    padding-inline: 16px;
    scroll-padding-inline: 16px;
  }
  .ad-tile.ad-tile {
    flex-basis: 148px;
  }
  /* The window stands tall: the photograph on top, the words on its darker foot. */
  .ad-window {
    min-height: 0;
    aspect-ratio: 4 / 3.5;
  }
  .ad-window-layer[data-fit="side"] .ad-window-photo {
    bottom: 26%;
    width: 100%;
    -webkit-mask-image: linear-gradient(0deg, transparent, #000 34%);
    mask-image: linear-gradient(0deg, transparent, #000 34%);
  }
  .ad-window-shade {
    background: linear-gradient(0deg, color-mix(in oklab, #1b1611 90%, transparent), color-mix(in oklab, #1b1611 70%, transparent) 46%, transparent 84%);
  }
  .ad-window-text {
    position: absolute;
    inset: auto 0 0 0;
    justify-content: flex-end;
    width: auto;
    min-height: 0;
    padding: 18px 18px 20px;
  }
  .ad-window-name {
    font-size: clamp(26px, 8vw, 34px);
  }
  .ad-window-disc {
    top: 34%;
    right: 50%;
    width: 52%;
    translate: 50% -50%;
  }
  .ad-window-cut {
    top: 34%;
    right: 50%;
    width: 62%;
    height: 50%;
    translate: 50% -50%;
  }
  .ad-dash {
    padding: 34px 12px 10px 10px;
  }
  .ad-dash-plot,
  .ad-dash-scale {
    height: 128px;
  }
  .ad-dash-plot {
    gap: 2px;
  }
  /* An order is two lines: its number and who, then what and how much. */
  .ad-row {
    grid-template-columns: 36px minmax(0, 1fr) auto;
    gap: 2px 12px;
    padding: 10px 12px;
  }
  .ad-row .ad-shot {
    grid-row: 1 / span 2;
  }
  .ad-row-id {
    grid-area: 1 / 2;
  }
  .ad-row-who {
    grid-area: 2 / 2;
    color: var(--muted-foreground);
    font-size: 13px;
  }
  .ad-row-status {
    grid-area: 2 / 3;
    justify-self: end;
  }
  .ad-row-sum {
    grid-area: 1 / 3;
  }
  .ad-chip > span {
    max-width: 120px;
  }
}
/* A list on a narrow panel (a phone, or a tablet beside the sidebar): each row is two lines. The cells
   that carry data-at take a place; the rest step aside. */
@container ad (width < 760px) {
  .ad-wide.ad-wide {
    display: none;
  }
  .ad-table.ad-table,
  .ad-table tbody {
    display: block;
  }
  .ad-table thead {
    display: none;
  }
  .ad-table tbody tr {
    display: grid;
    grid-template-areas:
      "lead title end"
      "lead sub aside";
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 3px 12px;
    padding: 11px 14px;
  }
  .ad-table td,
  .ad-table td:first-child,
  .ad-table td:last-child {
    display: none;
    padding: 0;
  }
  .ad-table td[data-at] {
    display: block;
    min-width: 0;
  }
  .ad-table td[data-at="lead"] {
    grid-area: lead;
  }
  .ad-table td[data-at="title"] {
    grid-area: title;
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ad-table td[data-at="sub"] {
    grid-area: sub;
    text-align: left;
    overflow: hidden;
    color: var(--muted-foreground);
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ad-table td[data-at="end"] {
    grid-area: end;
    font-weight: 600;
    text-align: right;
  }
  .ad-table td[data-at="aside"] {
    grid-area: aside;
    justify-self: end;
  }
  .ad-foot-num {
    display: none;
  }
  .ad-bulk {
    margin: 8px auto 4px;
  }
  .ad-bar-search.ad-bar-search {
    flex-basis: 100%;
    max-width: none;
  }
  .ad-bar-end {
    margin-left: 0;
  }
  .ad-figs-row {
    grid-template-columns: repeat(4, minmax(160px, 1fr));
    overflow-x: auto;
    scrollbar-width: none;
  }
  .ad-empty {
    padding: 28px 16px 36px;
  }
}
`
