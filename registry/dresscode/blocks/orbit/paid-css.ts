// The CSS of the hero ("Paid", hero.tsx and paid.tsx) and of the app's field (product-preview.tsx). Every color and
// font is a variable the theme sets, so it wears any DressCode theme, light or dark. Not in a layer on purpose: a few
// rules size stock shadcn buttons and must win over their utilities. Anything that moves lives inside
// prefers-reduced-motion: no-preference, so with reduced motion everything simply stands in its place. The opening
// of the headline and the sentence (orbit-line, orbit-fade) is ORBIT_MOTION_CSS in landing.tsx.
export const PAID_CSS = `
.op {
  --op-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  min-height: max(680px, min(calc(100svh - 104px), 980px));
}
.op :where(h1, p, ul, ol, dl, dd) { margin: 0 }
.op :where(ul, ol) { padding: 0; list-style: none }

/* The band: the headline, then the sentence, the action and the month in one row. */
.op-head { padding-top: clamp(4px, 1.2vh, 16px); padding-bottom: clamp(24px, 3.6vh, 40px) }
.op-fit { position: relative }
.op-h1 { line-height: 0.95; white-space: nowrap; text-wrap: nowrap }
/* Marks on the band. An accent mark (Harbor, Midnight) takes the band's button color: in some themes the accent is
   the band's own color. The highlighter (Cobalt, Pop) is the solid marker box with its own ink, as on a dark page:
   a half-height stripe would sit under the band's light letters in some themes. */
.op-band .dc-mark-accent { color: var(--dc-band-primary) }
.op-band .dc-mark-highlighter { padding: 0 0.1em; margin: 0 0.02em; border-radius: 0.08em; background: var(--dc-highlight); color: var(--dc-highlight-fg) }
/* The ghost has no size of its own, so its 100px lines never widen the page; its lines still measure in full. */
.op-ghost { position: absolute; top: 0; left: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; font-size: 100px; pointer-events: none }
.op-ghost > span { display: block; width: max-content }
.op-row {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) auto minmax(0, 1fr);
  align-items: end;
  gap: clamp(24px, 3vw, 56px);
  margin-top: clamp(14px, 2.4vh, 26px);
}
.op-say { max-width: 30em; color: var(--muted-foreground); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.5; text-wrap: pretty }
.op-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 26px }
.op .op-cta { height: 50px; padding-inline: 24px; font-size: 16.5px; font-weight: 650 }
.op-demo {
  font-size: 16px;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in oklab, currentColor 38%, transparent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.3em;
}
.op-demo:hover { text-decoration-color: currentColor }
.op-fine { margin-top: 14px; color: var(--muted-foreground); font-size: 13.5px }
.op-month { display: grid; justify-items: end; text-align: right }
.op-dot-label { display: inline-flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 600 }
.op-dot { flex-shrink: 0; width: 8px; height: 8px; border-radius: 50%; background: currentColor }
.op-month-fig { margin-top: 4px; font-size: clamp(58px, 6.2vw, 100px) }
.op-month .op-month-bars { width: min(300px, 100%); height: 42px; margin-top: 10px }

/* Figures that roll. */
.op-roll { display: inline-flex; line-height: 1; letter-spacing: 0; white-space: nowrap; font-variant-numeric: lining-nums tabular-nums }
.op-roll-cell { display: block; width: calc(var(--cell, 0.62) * 0.97em); height: 1em; clip-path: inset(0 -0.3em); overflow-x: visible; overflow-y: clip }
.op-roll-mark { display: block }
.op-roll-mark[data-thin] { margin-inline: -0.03em }
.op-roll-col { display: block; transform: translateY(calc(var(--d) * -1em)) }
.op-roll-col > span { display: flex; justify-content: center; height: 1em }

/* The app's month bars, on the band. */
.op-bars { display: grid; grid-template-columns: repeat(var(--n, 12), minmax(0, 1fr)); gap: clamp(2px, 0.6vw, 10px); height: 80px }
.op-bar { position: relative; display: block; min-width: 0 }
.op-col {
  position: absolute;
  inset: auto 0 0 0;
  height: max(3px, calc(var(--h) * 100%));
  border-radius: calc(var(--dc-radius-card) * 0.4) calc(var(--dc-radius-card) * 0.4) 0 0;
  background: color-mix(in oklab, var(--dc-band-fg) 17%, var(--dc-band));
  transform-origin: 50% 100%;
}
.op-bar[data-on="true"] .op-col { background: var(--dc-band-primary) }
.dc-brutal .op-col { border: 1.5px solid var(--dc-band-fg); border-bottom: 0 }
/* Month names stand under the columns, on the band itself, so they keep the band pair's contrast in every theme. */
.op-bar-name { position: absolute; inset: auto 0 -20px 0; color: var(--dc-band-fg); font-size: 12px; font-weight: 600; line-height: 1; text-align: center }
.op-bar[data-on="true"] .op-bar-name { font-weight: 800 }

/* The app's field (product-preview.tsx). */
.op-field { padding: 22px 24px 24px; border-radius: var(--dc-radius-card); box-shadow: 0 24px 64px -24px rgb(0 0 0 / 0.5); font-size: 14px; text-align: left }
.dc-brutal .op-field { border: 1.5px solid var(--dc-band-fg); box-shadow: 6px 6px 0 var(--dc-ink) }
.op-field-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 12px; color: var(--muted-foreground); font-size: 13px; font-weight: 600 }
.op-field-top .op-dot-label { color: var(--foreground); font-size: 13px }
.op-field-fig { margin-top: 12px; font-size: clamp(56px, 7vw, 84px); line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums }
.op-field-say { margin-top: 12px; max-width: 30em; color: var(--muted-foreground); line-height: 1.5 }
.op-field-say b { color: var(--foreground) }
.op-field-say u { text-underline-offset: 0.2em }
.op-field .op-field-bars { height: 120px; margin-top: 22px; margin-bottom: 20px }

/* The table: the photo, the invoice's life and the invoice. */
.op-table { position: relative; flex: 1 1 auto; min-height: 380px; overflow: hidden }
.op-photo { position: absolute; inset: 0 }
.op-photo img { object-position: 34% 58% }
.op-table-in { position: absolute; inset: 0 }
.op-life { position: relative; z-index: 1; display: grid; justify-items: start; gap: 10px; width: fit-content; margin-top: clamp(26px, 5vh, 52px) }
.op-life li {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 16px 6px 6px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--card) 94%, transparent);
  box-shadow: 0 10px 24px -14px rgb(0 0 0 / 0.55);
  color: var(--dc-ink);
  font-size: 14px;
}
.op-life li[data-on="false"] { opacity: 0.6 }
.op-tick { display: grid; flex-shrink: 0; place-items: center; width: 26px; height: 26px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--dc-input); color: transparent }
.op-tick svg { width: 15px; height: 15px; stroke-width: 3 }
.op-life li[data-on="true"] .op-tick { background: var(--dc-primary); box-shadow: none; color: var(--dc-primary-fg) }
.op-life-what { font-weight: 600 }
.op-life-when { color: var(--dc-muted); font-variant-numeric: tabular-nums }
.op-paper-at {
  position: absolute;
  top: clamp(18px, 3.2vh, 34px);
  left: 50%;
  width: min(560px, 42vw);
  transform: translateX(-18%) rotate(-2deg);
  transform-origin: 50% 0;
}

/* The invoice. */
.op-paper {
  position: relative;
  padding: 0 28px 22px;
  overflow: hidden;
  box-shadow: 0 50px 80px -40px rgb(0 0 0 / 0.7), 0 3px 10px rgb(0 0 0 / 0.12);
  font-size: 13.5px;
  line-height: 1.45;
}
.dc-brutal .op-paper { box-shadow: 6px 6px 0 var(--dc-ink) }
.op-paper-edge { height: 6px; margin: 0 -28px 20px; background: var(--dc-accent) }
.op-paper-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px }
.op-paper-from { display: flex; align-items: flex-start; gap: 12px; color: var(--dc-muted); font-size: 13px }
.op-paper-from b { display: block; color: var(--dc-ink); font-size: 15px }
.op-paper-logo {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: calc(var(--radius) + 2px);
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
  font-weight: 700;
}
.op-paper-title { text-align: right }
.op-paper-title .dc-h { font-size: 26px; line-height: 1 }
.op-paper-title .dc-num { margin-top: 6px; color: var(--dc-muted) }
.op-paper-meta {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 16px;
  margin: 16px 0 0;
  padding: 10px 14px;
  border-radius: calc(var(--radius) + 2px);
  background: color-mix(in oklab, var(--dc-ink) 5%, var(--card));
}
.op-paper-meta dt { color: var(--dc-muted); font-size: 12px }
.op-paper-meta dd { margin-top: 2px; font-weight: 500 }
.op-paper-meta dd b { display: block }
.op-paper-meta dd span { color: var(--dc-muted); font-size: 13px }
.op-paper-lines { margin-top: 8px }
.op-paper-lines li { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--dc-line) }
.op-paper-lines b { display: block; font-weight: 600 }
.op-paper-lines li > span:first-child .dc-num { color: var(--dc-muted); font-size: 12.5px }
.op-paper-total { display: flex; align-items: baseline; justify-content: space-between; margin-top: 10px; color: var(--dc-muted) }
.op-paper-total .dc-num { color: var(--dc-ink); font-size: 24px; font-weight: 650; letter-spacing: -0.02em }
.op-paper-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-top: 12px }
.op-paper-ways { display: inline-flex; align-items: center; gap: 8px; color: var(--dc-muted); font-size: 13px }
.op-paper-ways svg { width: 16px; height: 16px }
.op .op-paper-send { height: 38px; padding-inline: 16px; font-size: 14.5px; font-weight: 600 }
.op .op-paper-send:disabled { opacity: 0.6 }
/* The stamp lands in the empty middle of the lines, clear of every amount. */
.op-stamp {
  position: absolute;
  bottom: 62px;
  left: 50%;
  display: grid;
  justify-items: center;
  padding: 8px 20px 10px;
  border: 5px solid var(--dc-primary);
  border-radius: 14px;
  color: var(--dc-primary);
  pointer-events: none;
  opacity: 0;
  translate: -50% 0;
  transform: rotate(-13deg);
}
.op-stamp .dc-h { font-size: 54px; line-height: 0.95 }
/* The date is set large (19px bold) so the stamp's ink, the theme's button color, reads at 3:1 on any paper. */
.op-stamp-date { font-size: 19px; font-weight: 700; line-height: 1.1 }
.op-stamp[data-on="true"] { opacity: 0.94 }
/* Ink-outline themes (Pop): a solid sticker in the button pair, with the ink outline and hard shadow. A pink outline
   stamp on white paper would be too faint to read. */
.dc-brutal .op-stamp { border: 2px solid var(--dc-ink); background: var(--dc-primary); box-shadow: 4px 4px 0 var(--dc-ink); color: var(--dc-primary-fg) }
.dc-brutal .op-stamp[data-on="true"] { opacity: 1 }
/* On a narrow invoice (small laptops, phones) the middle is taken by the total, so the stamp moves left of it and
   the line about ways to pay steps aside for its date. */
.op-paper { container-type: inline-size }
@container (max-width: 480px) {
  .op-stamp { left: 27%; padding: 6px 16px 8px; border-width: 4px }
  .op-stamp .dc-h { font-size: 44px }
  .op-paper-ways { display: none }
}

/* Wide but short windows (laptops 768 to 880 high): the headline, the figure and the invoice are held down by the
   window's height, so the first screen still ends below the invoice's total. At 900 and taller nothing changes. */
@media (min-width: 1024px) {
  .op-title { --op-h1-cap: 19svh }
  .op-month-fig { font-size: clamp(58px, min(6.2vw, 11svh), 100px) }
}
@media (min-width: 1024px) and (max-height: 880px) {
  .op-paper-at { zoom: 0.86 }
}
@media (min-width: 1024px) and (max-height: 800px) {
  .op-title { --op-h1-cap: 17svh }
  .op-paper-at { zoom: 0.78 }
}

/* Tablets and phones: the row stacks, and on the table the steps and the invoice follow each other. */
@media (max-width: 1023px) {
  .op-row { grid-template-columns: minmax(0, 1fr); align-items: start }
  .op-month { justify-items: start; text-align: left }
  .op-table { min-height: 0 }
  .op-table-in { position: relative; inset: auto; padding-bottom: 56px }
  .op-life { display: flex; flex-wrap: wrap; gap: 8px; width: auto; margin-top: 28px }
  .op-life li { padding-right: 12px; font-size: 13px }
  .op-life-when { display: none }
  .op-paper-at { position: relative; top: auto; left: auto; width: min(600px, 100%); margin: 28px auto 0; transform: rotate(-2deg) }
}
@media (max-width: 640px) {
  .op-paper { padding: 0 20px 20px }
  .op-paper-edge { margin-inline: -20px }
  .op-paper-meta { grid-template-columns: 1fr 1fr }
  .op-paper-meta > div:first-child { grid-column: 1 / -1 }
  .op-paper-ways { display: none }
  .op-stamp { bottom: 58px }
  .op-field { padding: 18px 18px 20px }
  .op-field .op-field-bars { height: 96px }
}

@media (prefers-reduced-motion: no-preference) {
  .op-col {
    transition: height 0.9s var(--op-ease), background-color 0.3s;
    animation: op-grow 0.8s var(--op-ease) both;
    animation-delay: calc(0.3s + var(--i) * 0.035s);
  }
  .op-roll-col { transition: transform 0.9s var(--op-ease); transition-delay: calc(var(--k) * 30ms) }
  .op-photo img { animation: op-zoom 1.6s var(--op-ease) both }
  .op-paper-at { animation: op-paper 1.15s var(--op-ease) 0.35s both }
  .op-life li { transition: opacity 0.4s; animation: orbit-fade 0.6s ease-out both; animation-delay: calc(0.7s + var(--i) * 0.08s) }
  .op-tick { transition: background-color 0.3s, color 0.3s }
  .op-stamp { transform: rotate(-13deg) scale(1.7); transition: opacity 0.18s ease-in, transform 0.32s cubic-bezier(0.3, 1.4, 0.5, 1) }
  .op-stamp[data-on="true"] { transform: rotate(-13deg) }
}
@keyframes op-grow { from { transform: scaleY(0) } }
@keyframes op-zoom { from { transform: scale(1.06) } }
@keyframes op-paper { from { opacity: 0; translate: 0 120px } }
`
