// The Orbit app's own styles. Every screen opens with the same thing: a field in the theme's color that holds one
// figure as big as it gets, one sentence, and a strip of bars or parts you can point at. Under it the work
// (tables, forms) sits in sections drawn with hairlines. The shell renders this once (shell.tsx).
// Every color and font is a variable the theme sets, so the app wears any DressCode theme, light or dark.
// Moving parts use transforms and opacity, rest while off screen (data-idle) and stand still with reduced motion.
// Not in a layer on purpose: a few rules restyle stock buttons, and must win over their utilities.
export const ORBIT_APP_CSS = `
.oa {
  --oa-pad: clamp(18px, 3.2vw, 48px);
  --oa-gut: max(var(--oa-pad), calc((100% - 1680px) / 2));
  --oa-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --oa-bar: 60px;
  position: relative;
  min-height: min(100svh, 1400px);
  font-size: 15px;
  line-height: 1.5;
  overflow-x: clip;
}

/* ---- on the color: ghost and outline controls wash with the color's own ink ---- */

.oa-band {
  --muted: color-mix(in oklab, var(--dc-band-fg) 13%, var(--dc-band));
  --accent: var(--muted);
  --accent-foreground: var(--dc-band-fg);
  --ring: var(--dc-band-fg);
  --dc-accent: var(--dc-band-primary);
}
.oa-band :focus-visible {
  outline: 2px solid var(--dc-band-fg);
  outline-offset: 2px;
  box-shadow: none;
}
/* An outline button on the color is see-through, with the color's own edge and ink. (Told by its classes: a
   button that opens a menu carries the menu's data-slot, not the button's.) */
.oa-band :is(button, a).border-border.bg-background,
.oa-band [data-slot="select-trigger"] {
  border-color: var(--dc-band-edge);
  background-color: transparent;
  color: var(--dc-band-fg);
}
.oa-band :is(button, a).border-border.bg-background:is(:hover, [aria-expanded="true"]),
.oa-band [data-slot="select-trigger"]:is(:hover, [aria-expanded="true"]) {
  background-color: var(--muted);
}
.oa-band [data-slot="select-trigger"] svg {
  color: var(--dc-band-muted);
}

/* ---- the bar on top ---- */

.oa-top {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: clamp(14px, 2.2vw, 36px);
  height: var(--oa-bar);
  padding-inline: var(--oa-gut);
  transition: box-shadow 0.25s;
}
.oa-top[data-stuck="true"] {
  box-shadow: 0 1px 0 var(--dc-band-line), 0 12px 28px -20px rgb(0 0 0 / 0.55);
}
.oa-brand {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  color: inherit;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1;
}
.oa-nav {
  display: flex;
  gap: clamp(12px, 1.7vw, 26px);
  font-size: 14.5px;
  white-space: nowrap;
}
.oa-nav a {
  color: var(--dc-band-muted);
  transition: color 0.2s;
}
.oa-nav a:hover,
.oa-nav a[aria-current="page"] {
  color: var(--dc-band-fg);
}
.oa-nav a[aria-current="page"] {
  font-weight: 600;
}
.oa-tools {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}
.oa-menu {
  display: none;
}

/* ---- the field ---- */

.oa-field {
  display: flex;
  flex-direction: column;
  --oa-cap: 190px;
  --oa-share: 0.6;
}
.oa-field[data-size="full"] {
  --oa-share: 1;
  min-height: calc(clamp(640px, calc(100svh - 72px), 900px) - var(--oa-bar));
}
.oa-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 26px var(--oa-gut) 24px;
}
.oa-field[data-size="half"] .oa-main {
  padding-block: 20px calc(var(--fig, 170px) * var(--hang, 0.17) + 20px);
}
.oa-back {
  margin-bottom: 8px;
  font-size: 14px;
}
.oa-back a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--dc-band-muted);
  font-weight: 500;
}
.oa-back a:hover {
  color: var(--dc-band-fg);
}
.oa-back svg {
  width: 15px;
  height: 15px;
}
.oa-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  font-size: 16px;
  font-weight: 500;
}
.oa-label > span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.oa-aside {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--dc-band-muted);
  white-space: nowrap;
}
.oa-aside svg {
  width: 17px;
  height: 17px;
}
.oa-pulse {
  display: inline-block;
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
@keyframes oa-pulse {
  50% {
    opacity: 0.35;
    transform: scale(0.78);
  }
}

/* The figure. Its size and the two trims are set in headline.tsx (useFit): the box ends up exactly as tall as the
   figures, from their top to the line they stand on, in any font. Until then these are the starting values. */
.oa-figure {
  margin: calc(var(--trim-top, 0.14) * -1em + 14px) 0 calc(var(--trim-bottom, 0.1) * -1em) -0.02em;
  pointer-events: none;
  font-size: min(15vw, 170px);
  letter-spacing: 0;
  line-height: 1;
}
.oa-field[data-size="full"] .oa-figure {
  font-size: min(23vw, 340px);
}
.oa-figure-in {
  display: inline-flex;
  align-items: baseline;
}
.oa-unit {
  margin-left: 0.5em;
  font-size: 0.24em;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.oa-roll {
  display: inline-flex;
  line-height: 1;
  white-space: nowrap;
  font-variant-numeric: lining-nums tabular-nums;
}
.oa-roll-cell {
  display: block;
  /* Every figure gets the room of the widest one (measured in useFit), a touch tighter: figures made to line up
     in tables carry side room a headline does not want. The clip is top and bottom only. */
  width: calc(var(--cell, 0.62) * 0.95em);
  height: 1em;
  clip-path: inset(0 -0.3em);
}
.oa-roll-mark {
  display: block;
}
/* A comma or a point gives back the side room its font leaves it (measured in useFit). */
.oa-roll-mark[data-thin] {
  margin-inline: calc(var(--comma-lead, 0) * -1em) calc(var(--comma-trail, 0) * -1em);
}
/* A column holds a dot (a figure not shown yet) and 0 to 9; it slides to the one it shows. */
.oa-roll-col {
  display: block;
  transform: translateY(calc((var(--d) + 1) * -1em));
}
.oa-roll-col > span {
  display: flex;
  justify-content: center;
  height: 1em;
}

.oa-tell {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  /* Clear of the comma, which hangs under the line (how far is measured in useFit). */
  margin-top: calc(var(--fig, 300px) * var(--hang, 0.17) + 14px);
}
.oa-say {
  max-width: 31em;
  color: var(--dc-band-muted);
  font-size: clamp(18px, 2.05vw, 29px);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.32;
  text-wrap: pretty;
}
.oa-field[data-size="half"] .oa-say {
  font-size: clamp(17px, 1.5vw, 21px);
  line-height: 1.38;
}
.oa-say b {
  color: var(--dc-band-fg);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.oa-say a {
  color: var(--dc-band-fg);
  font-weight: 650;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}
.oa-say .oa-inline {
  display: inline;
  height: auto;
  padding: 0;
  border: 0;
  color: var(--dc-band-fg);
  font: inherit;
  font-weight: 650;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
  vertical-align: baseline;
  white-space: nowrap;
}
.oa-acts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
@media (min-width: 901px) {
  /* On a working screen the figure stands on the left and the sentence beside it, on the same line. */
  .oa-field[data-size="half"] .oa-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: end;
    column-gap: clamp(28px, 4vw, 72px);
  }
  .oa-field[data-size="half"] .oa-tell {
    margin-top: 0;
  }
}

/* ---- the strip: bars. Each button is a full-height strip, so pointing anywhere above a bar picks it. ---- */

.oa-bars {
  display: grid;
  grid-template-columns: repeat(var(--n, 12), minmax(0, 1fr));
  gap: clamp(2px, 0.7vw, 10px);
  height: 86px;
  padding: 0 var(--oa-gut);
}
.oa-field[data-size="full"] .oa-bars {
  height: clamp(132px, 25svh, 232px);
}
.oa-bars[data-dense="true"] {
  gap: clamp(1px, 0.35vw, 5px);
}
.oa-bars .oa-bar {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  translate: none;
  cursor: pointer;
}
.oa-col {
  position: absolute;
  inset: auto 0 0 0;
  height: max(3px, calc(var(--h) * 100%));
  border-radius: calc(var(--dc-radius-card) * 0.5) calc(var(--dc-radius-card) * 0.5) 0 0;
  background: color-mix(in oklab, var(--dc-band-fg) 17%, var(--dc-band));
  transform-origin: 50% 100%;
}
.oa-col::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--dc-band-primary);
  content: "";
  opacity: 0;
  transition: opacity 0.25s;
}
.oa-bar[data-on="true"] .oa-col::after {
  opacity: 1;
}
.oa-bar[aria-pressed="true"] .oa-col {
  background: color-mix(in oklab, var(--dc-band-primary) 55%, var(--dc-band));
}
/* A bar outside what the figure counts: an outline, so it is told by more than its shade. */
.oa-bar[data-mute]:not([data-on="true"]) .oa-col {
  background: none;
  box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--dc-band-fg) 32%, var(--dc-band));
}
.oa-bar[data-mute]:not([data-on="true"]) .oa-bar-name {
  color: var(--dc-band-muted);
}
.oa-bars[data-dense="true"] .oa-col {
  border-radius: 3px 3px 0 0;
}
.dc-brutal .oa-col {
  border: 1.5px solid var(--dc-band-fg);
  border-bottom: 0;
}
/* Bars that only show a shape (sign in): nothing to point at, and flat until the figure is shown. */
.oa-bars[data-still] .oa-bar {
  cursor: default;
}
.oa-bars[data-flat="true"] .oa-col {
  transform: scaleY(0.05);
}
.oa-bar-name {
  position: absolute;
  inset: auto 0 9px 0;
  color: var(--dc-band-fg);
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  transition: color 0.25s;
}
.oa-bar[data-on="true"] .oa-bar-name {
  color: var(--dc-band-primary-fg);
}
.oa-bar-name span:last-child {
  display: none;
}

/* ---- the strip: parts of a whole, each as wide as its share ---- */

.oa-parts {
  display: flex;
  gap: clamp(2px, 0.5vw, 6px);
  height: 66px;
  padding: 0 var(--oa-gut);
}
.oa-parts .oa-part {
  position: relative;
  display: flex;
  flex: var(--v) 1 0;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 2px;
  min-width: 20px;
  height: 100%;
  padding: 0 12px 10px;
  overflow: hidden;
  border: 0;
  border-radius: calc(var(--dc-radius-card) * 0.5) calc(var(--dc-radius-card) * 0.5) 0 0;
  background: color-mix(in oklab, var(--dc-band-fg) 17%, var(--dc-band));
  color: var(--dc-band-fg);
  font-weight: 400;
  text-align: left;
  white-space: nowrap;
  translate: none;
  transform-origin: 50% 100%;
  cursor: pointer;
  container-type: inline-size;
}
.oa-part-name {
  max-width: 100%;
  overflow: hidden;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.15;
  text-overflow: ellipsis;
}
.oa-part-sum {
  font-size: 12.5px;
  line-height: 1.15;
  opacity: 0.82;
  font-variant-numeric: tabular-nums;
}
.oa-part svg {
  position: absolute;
  top: 9px;
  right: 9px;
  width: 15px;
  height: 15px;
}
@container (max-width: 118px) {
  .oa-part-sum,
  .oa-part svg {
    display: none;
  }
}
@container (max-width: 66px) {
  .oa-part-name {
    display: none;
  }
}
/* Three textures besides the plain one, so a part is never told by its color alone: thin lines for money on its
   way, an outline for what is not sent or not set up, bold stripes in the alert color for late. */
.oa-part[data-tone="open"] {
  background: repeating-linear-gradient(90deg, color-mix(in oklab, var(--dc-band-fg) 30%, var(--dc-band)) 0 2px, transparent 2px 7px)
    color-mix(in oklab, var(--dc-band-fg) 8%, var(--dc-band));
}
.oa-part[data-tone="draft"] {
  border: 1.5px dashed color-mix(in oklab, var(--dc-band-fg) 55%, var(--dc-band));
  border-bottom: 0;
  background: none;
}
.oa-part[data-on="true"] {
  border-style: solid;
  border-color: var(--dc-band-primary);
  background: var(--dc-band-primary);
  color: var(--dc-band-primary-fg);
}
.oa-part[data-tone="late"],
.oa-part[data-tone="late"][data-on="true"] {
  background: repeating-linear-gradient(-45deg, color-mix(in oklab, var(--oa-stripe, #000) 15%, var(--dc-danger)) 0 9px, transparent 9px 18px) var(--dc-danger);
  color: var(--oa-late-fg, #fff);
}
.oa-part[data-tone="late"][data-on="true"] {
  box-shadow: inset 0 0 0 3px var(--dc-band-fg);
}
/* In dark mode the words on a late part are dark, so its stripes go lighter instead of darker. */
.dark .oa-part[data-tone="late"] {
  --oa-stripe: #fff;
  --oa-late-fg: var(--dc-page);
}
.dc-brutal .oa-part:not([data-tone="draft"]) {
  border: 1.5px solid var(--dc-band-fg);
  border-bottom: 0;
}

/* ---- opening moves, and what rests ---- */

@media (prefers-reduced-motion: no-preference) {
  .oa-roll-col {
    transition: transform 0.9s var(--oa-ease);
    transition-delay: calc(var(--k) * 28ms);
    will-change: transform;
  }
  .oa-field[data-ready="false"] .oa-roll-col:not([data-wait]) {
    transform: translateY(-1em);
  }
  .oa-col {
    transition:
      transform 0.8s var(--oa-ease) calc(180ms + var(--i) * 34ms),
      background-color 0.3s,
      box-shadow 0.3s;
  }
  .oa-bars[data-dense="true"] .oa-col {
    transition-delay: calc(180ms + var(--i) * 14ms), 0s, 0s;
  }
  .oa-field[data-ready="false"] .oa-col {
    transform: scaleY(0);
  }
  /* A part's width follows its share when the numbers change (the editor's lines): one row of a few blocks, so the
     layout work is small. Everything else here is a transform or an opacity. */
  .oa-part {
    transition:
      transform 0.7s var(--oa-ease) calc(160ms + var(--i) * 50ms),
      flex-grow 0.5s var(--oa-ease),
      background-color 0.25s,
      color 0.25s;
  }
  .oa-field[data-ready="false"] .oa-part {
    transform: scaleY(0);
  }
  .oa-back,
  .oa-label,
  .oa-tell,
  .oa-bar-name {
    transition:
      opacity 0.6s var(--oa-ease),
      transform 0.6s var(--oa-ease),
      color 0.25s;
  }
  .oa-tell {
    transition-delay: 0.45s;
  }
  .oa-bar-name {
    transition-delay: calc(420ms + var(--i) * 34ms), calc(420ms + var(--i) * 34ms), 0s;
  }
  .oa-field[data-ready="false"] :is(.oa-back, .oa-label, .oa-tell, .oa-bar-name) {
    opacity: 0;
  }
  .oa-field[data-ready="false"] .oa-tell {
    transform: translateY(14px);
  }
  .oa-pulse {
    animation: oa-pulse 2.4s ease-in-out infinite;
  }
  .oa-field[data-idle="true"] .oa-pulse {
    animation-play-state: paused;
  }
}

/* ---- under the field: sections drawn with hairlines, no cards ---- */

.oa-body {
  display: grid;
  gap: 44px;
  padding: 34px var(--oa-gut) 120px;
}
.oa-panel {
  min-width: 0;
}
.oa-panel > header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  padding-bottom: 11px;
  border-bottom: 1px solid var(--foreground);
}
.oa-panel > header h2 {
  font-size: 21px;
  line-height: 1.15;
}
.oa-panel > header p {
  color: var(--muted-foreground);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.oa-panel-act {
  display: flex;
  align-items: center;
  align-self: center;
  gap: 8px;
  margin-left: auto;
}
.oa-panel[data-bare="true"] {
  border-top: 1px solid var(--foreground);
}
/* A table runs from edge to edge of its section; its rows keep a little room so a hovered row does not touch the words. */
.oa-panel [data-slot="table-container"] {
  width: calc(100% + 16px);
  margin-inline: -8px;
}
.oa-panel [data-slot="table"] :is(th, td):first-child {
  padding-left: 8px;
}
.oa-panel [data-slot="table"] :is(th, td):last-child {
  padding-right: 8px;
}

/* A list of money: who, a note, the amount. */
.oa-rows li {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) 84px minmax(0, 1fr) auto 76px;
  align-items: center;
  gap: 16px;
  min-height: 52px;
  border-bottom: 1px solid var(--border);
  font-size: 15px;
}
.oa-rows[data-cols="3"] li {
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) auto;
}
.oa-who {
  overflow: hidden;
  color: inherit;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.oa-who:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.oa-id,
.oa-note {
  color: var(--muted-foreground);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.oa-rows li[data-late="true"] .oa-note {
  color: var(--dc-danger);
  font-weight: 600;
}
.oa-sum {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: right;
}
.oa-rows li > [data-slot="button"] {
  justify-self: end;
}

/* A numbered row of steps, drawn with hairlines. */
.oa-steps {
  display: grid;
  gap: 28px clamp(28px, 4vw, 64px);
}
.oa-steps li {
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
.oa-steps li > b {
  display: block;
  color: var(--dc-accent);
  font-size: 30px;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}
@media (min-width: 768px) {
  .oa-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* ---- sign in and sign up: the form beside the field ---- */

.oa-auth {
  display: grid;
  min-height: min(100svh, 1100px);
}
.oa-auth-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.oa-auth-side .oa-field {
  flex: 1;
}
.oa-auth-form {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 24px var(--oa-pad);
}
.oa-auth-form .oa-brand {
  display: none;
}
/* What comes with the trial, under the sentence. */
.oa-list {
  display: grid;
  gap: 10px;
  color: var(--dc-band-fg);
  font-size: 16px;
}
.oa-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.oa-list svg {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  margin-top: 3px;
}
@media (min-width: 901px) {
  .oa-auth {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .oa-auth-side {
    order: 2;
  }
  .oa-auth-side .oa-top {
    display: none;
  }
  .oa-auth-form .oa-brand {
    display: inline-flex;
  }
}

/* ---- narrower screens ---- */

@media (max-width: 1240px) {
  .oa-search-label {
    display: none;
  }
}
@media (max-width: 900px) {
  .oa-field {
    --oa-cap: 150px;
    --oa-share: 1;
  }
  .oa-field[data-size="full"] {
    min-height: 0;
  }
  .oa-nav {
    display: none;
  }
  .oa-menu {
    display: inline-flex;
  }
  .oa-main,
  .oa-field[data-size="half"] .oa-main {
    padding-block: 30px 28px;
  }
  .oa-label {
    flex-direction: column;
    gap: 4px;
    font-size: 15px;
  }
  .oa-bars {
    height: 72px;
  }
  .oa-field[data-size="full"] .oa-bars {
    height: clamp(132px, 25svh, 232px);
  }
  .oa-bar-name {
    bottom: 7px;
    font-size: 11.5px;
  }
  .oa-bar-name span:first-child:not(:only-child) {
    display: none;
  }
  .oa-bar-name span:last-child {
    display: inline;
  }
  .oa-parts {
    height: 58px;
  }
  .oa-parts .oa-part {
    padding: 0 8px 8px;
  }
  .oa-body {
    gap: 36px;
    padding-top: 26px;
  }
  .oa-rows li,
  .oa-rows[data-cols="3"] li {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 12px;
    padding: 11px 0;
  }
  .oa-id,
  .oa-rows li > [data-slot="button"] {
    display: none;
  }
  .oa-rows li .oa-note {
    grid-row: 2;
  }
  .oa-rows li .oa-sum {
    grid-row: 1 / span 2;
    grid-column: 2;
  }
  .oa-auth-side .oa-bars,
  .oa-auth-side .oa-list {
    display: none;
  }
}

/* A month of days on a phone: the bars are too thin to hold their day. Under 641px they stand further apart on a
   line, and the days sit under that line, each centred on its own bar. */
@media (max-width: 640px) {
  .oa-bars[data-axis="true"] {
    position: relative;
    gap: 4px;
    height: 92px;
    padding-bottom: 20px;
  }
  .oa-bars[data-axis="true"]::after {
    position: absolute;
    inset: auto var(--oa-gut) 19px;
    height: 1px;
    background: color-mix(in oklab, var(--dc-band-fg) 32%, var(--dc-band));
    content: "";
  }
  .dc-brutal .oa-bars[data-axis="true"]::after {
    height: 1.5px;
    background: var(--dc-band-fg);
  }
  .oa-bars[data-axis="true"] .oa-bar {
    overflow: visible;
  }
  .oa-bars[data-axis="true"] .oa-bar-name,
  .oa-bars[data-axis="true"] .oa-bar[data-on="true"] .oa-bar-name {
    inset: auto auto -15px 50%;
    translate: -50% 0;
    color: var(--dc-band-fg);
    font-size: 11px;
    font-weight: 500;
  }
  .oa-bars[data-axis="true"] .oa-bar[data-on="true"] .oa-bar-name {
    font-weight: 700;
  }
}
`
