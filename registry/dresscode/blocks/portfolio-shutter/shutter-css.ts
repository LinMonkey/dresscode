// The Shutter's own styles, and the two colors its photographs are tinted with.
// Only transforms and opacity move (plus the strips' share of the row, which nothing else on the page
// depends on). Every photograph keeps one size while a strip or a band uncovers it, so nothing is drawn
// again while it opens. Visitors who ask for less motion get every part in its final place.

/**
 * The tint, per DressCode theme: [shadows, highlights, heading scale]. Each color is written from the
 * theme's own variables, so it follows the theme if you change it. `scale` evens out how large each
 * theme's heading font looks at the same size.
 */
const TINTS: Record<string, [dark: string, light: string, scale?: number]> = {
  mono: ["oklch(0.13 0 0)", "oklch(0.96 0 0)"],
  cobalt: ["oklch(from var(--dc-band) 0.24 0.16 h)", "var(--dc-highlight)"],
  matcha: ["oklch(from var(--dc-band) 0.34 0.09 h)", "oklch(from var(--dc-band) 0.9 0.13 h)", 1.02],
  harbor: ["oklch(from var(--dc-band) 0.22 0.06 h)", "var(--dc-band-primary)", 0.96],
  pop: ["oklch(from var(--dc-band) 0.5 0.21 h)", "var(--dc-highlight)"],
  midnight: ["oklch(from var(--dc-band) 0.15 0.02 h)", "oklch(from var(--dc-primary) 0.72 0.16 h)"],
  klein: ["oklch(from var(--dc-band-primary) 0.3 c h)", "var(--dc-band)", 1.14],
  sorbet: ["oklch(from var(--dc-band) 0.4 c h)", "var(--dc-band-primary)", 0.96],
  hivis: ["oklch(from var(--dc-accent) 0.52 c h)", "var(--dc-band)", 1.14],
}

/** Any other theme: the band's color taken dark for the shadows, the button's color taken light for the highlights. */
const ANY_TINT: [string, string] = ["oklch(from var(--dc-band) 0.27 c h)", "oklch(from var(--dc-band-primary) 0.86 calc(c * 0.9) h)"]

/** CSS for the site's root: the two tint colors for this theme. Browsers without relative colors get a plain mix. */
export function tintCss(theme?: string) {
  const [dark, light, scale = 1] = (theme && TINTS[theme]) || ANY_TINT
  return (
    `.pf-root{--sh-duo-dark:color-mix(in oklab,var(--dc-band) 45%,black);--sh-duo-light:color-mix(in oklab,var(--dc-band-primary) 70%,white);--sh-scale:${scale}}` +
    `@supports (color:oklch(from red l c h)){.pf-root{--sh-duo-dark:${dark};--sh-duo-light:${light}}}`
  )
}

export const SHUTTER_CSS = `
.pf-root { --sh-ease: cubic-bezier(0.2, 0.8, 0.2, 1); --sh-pad: 20px; }
@media (min-width: 640px) { .pf-root { --sh-pad: 32px; } }
@media (min-width: 1024px) { .pf-root { --sh-pad: 44px; } }

.sh-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
.sh-flood-dark { flood-color: var(--sh-duo-dark); }
.sh-flood-light { flood-color: var(--sh-duo-light); }

/* ---- small parts ---- */
.sh-dot { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.sh-link { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.3em; transition: text-underline-offset 0.3s var(--sh-ease); }
.sh-link:hover, .sh-link:focus-visible { text-underline-offset: 0.16em; text-decoration-thickness: 2px; }
.sh-big { font-size: calc(var(--sh-size) * var(--sh-scale, 1)); }

/* ---- the top bar ---- */
.sh-bar-over { color: #fff; }
.sh-bar-over [data-slot="button"] { color: #fff; }
.sh-bar-over [data-slot="button"]:hover { background: rgb(255 255 255 / 0.16); color: #fff; }
.sh-nav a { opacity: 0.84; transition: opacity 0.2s; }
.sh-nav a:hover, .sh-nav a:focus-visible, .sh-nav a[aria-current="page"] { opacity: 1; text-decoration: underline; text-underline-offset: 6px; }
.sh-nav sup { margin-left: 2px; font-size: 0.68em; font-variant-numeric: tabular-nums; opacity: 0.8; }

/* ---- the first screen: six strips ---- */
.sh-hero { position: relative; display: flex; flex-direction: column; height: 100svh; min-height: 600px; max-height: 1180px; overflow: hidden; background: var(--sh-duo-dark); }
.sh-strips { position: relative; display: flex; flex: 1; gap: 2px; min-height: 0; container-type: size; }
/* A shade under the top bar, in the tint's dark color. */
.sh-strips::before { content: ""; position: absolute; inset: 0 0 auto 0; z-index: 5; height: 170px; pointer-events: none;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--sh-duo-dark) 86%, transparent) 0%, color-mix(in srgb, var(--sh-duo-dark) 60%, transparent) 42%, transparent); }
.sh-strip { position: relative; display: block; flex: 1 1 0; min-width: 0; min-height: 0; overflow: hidden; isolation: isolate; background: var(--sh-duo-dark); color: #fff; outline: none; cursor: pointer; transition: flex-grow 0.8s var(--sh-ease); }
.sh-strip[data-open="true"] { flex-grow: 5.4; }
/* The keyboard's ring is drawn over the picture: a shadow on the link itself would lie under it. */
.sh-strip:focus-visible::after { content: ""; position: absolute; inset: 0; z-index: 6; border: 3px solid #fff; pointer-events: none; }
/* Closed, a strip shows the photo's slit (--sx). Open, the photo slides over to its subject (--fx). */
.sh-strip-photo { --at: var(--sx, var(--fx, 50%)); position: absolute; top: 0; left: 50%; width: max(150cqh, 82cqw); height: 100%; translate: calc(var(--at) * -1) 0; scale: 1.06; transition: scale 1.5s var(--sh-ease), translate 0.8s var(--sh-ease); }
.sh-strip[data-open="true"] .sh-strip-photo { --at: var(--fx, 50%); scale: 1; }
.sh-strip-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sh-strip-duo { filter: url(#sh-duo); transition: opacity 0.65s ease; }
.sh-strip[data-open="true"] .sh-strip-duo { opacity: 0; }
.sh-strip-shade { position: absolute; inset: 40% 0 0 0; z-index: 2; pointer-events: none; background: linear-gradient(to top, color-mix(in srgb, var(--sh-duo-dark) 92%, transparent) 4%, transparent); }
.sh-strip[data-open="true"] .sh-strip-shade { background: linear-gradient(to top, rgb(0 0 0 / 0.7) 2%, transparent); }
.sh-strip-spine { position: absolute; inset: auto 0 0 0; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 16px; padding-bottom: 28px; pointer-events: none; transition: opacity 0.3s ease; }
/* The dark of the tint behind the number and the title, as far up as they reach and a little further:
   a long title on a bright photograph stays readable, and a short one leaves its photograph alone. */
.sh-strip-spine::before, .sh-spine-text::before { content: ""; position: absolute; inset: -110px 0 0 0; z-index: -1; background: linear-gradient(to top, color-mix(in srgb, var(--sh-duo-dark) 72%, transparent) calc(100% - 90px), transparent); }
.sh-strip-num { font-size: 13px; font-variant-numeric: tabular-nums; opacity: 0.86; }
.sh-strip-vert { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; line-height: 1; font-family: var(--dc-font-heading); font-weight: var(--dc-heading-weight); letter-spacing: var(--dc-heading-tracking); font-size: calc(clamp(20px, 2vw, 30px) * var(--sh-scale, 1)); }
.sh-strip[data-open="true"] .sh-strip-spine { opacity: 0; }
.sh-strip-cap { position: absolute; left: var(--sh-pad); bottom: clamp(22px, 2.6vw, 38px); z-index: 4; width: 46vw; pointer-events: none; opacity: 0; transform: translateY(26px); transition: opacity 0.25s ease, transform 0.25s ease; }
.sh-strip[data-open="true"] .sh-strip-cap { opacity: 1; transform: none; transition: opacity 0.5s ease 0.3s, transform 0.7s var(--sh-ease) 0.3s; }
.sh-strip-title { display: block; line-height: 0.92; text-wrap: balance; font-family: var(--dc-font-heading); font-weight: var(--dc-heading-weight); letter-spacing: var(--dc-heading-tracking); font-size: calc(clamp(52px, 7.6vw, 124px) * var(--sh-scale, 1)); }
.sh-strip-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 22px; margin-top: 18px; font-size: 15px; }
.sh-strip-go { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.3em; }
.sh-hero-band { display: flex; flex: none; align-items: center; justify-content: space-between; gap: 24px; height: 86px; padding: 0 var(--sh-pad); font-size: 14.5px; }
.sh-hero-line { font-family: var(--dc-font-heading); font-weight: var(--dc-heading-weight); letter-spacing: var(--dc-heading-tracking); font-size: calc(clamp(17px, 1.6vw, 23px) * var(--sh-scale, 1)); }
.sh-status { display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; }

@media (max-width: 767px) {
  .sh-strips { flex-direction: column; }
  .sh-strip[data-open="true"] { flex-grow: 5; }
  .sh-strip-photo { top: 50%; left: 0; width: 100%; height: max(66.7cqw, 76cqh); translate: 0 calc(var(--fy, 50%) * -1); }
  .sh-strip-shade { inset: 0 25% 0 0; background: linear-gradient(to right, color-mix(in srgb, var(--sh-duo-dark) 90%, transparent) 4%, transparent); }
  .sh-strip[data-open="true"] .sh-strip-shade { inset: 30% 0 0 0; }
  .sh-strip-spine { inset: 0 auto 0 0; flex-direction: row; gap: 12px; padding: 0 0 0 var(--sh-pad); }
  .sh-strip-spine::before { inset: 0 -90px 0 0; background: linear-gradient(to right, color-mix(in srgb, var(--sh-duo-dark) 72%, transparent) calc(100% - 90px), transparent); }
  .sh-strip-vert { writing-mode: horizontal-tb; transform: none; font-size: calc(21px * var(--sh-scale, 1)); }
  .sh-strip-cap { bottom: 20px; width: calc(100vw - 2 * var(--sh-pad)); }
  .sh-strip-title { font-size: calc(46px * var(--sh-scale, 1)); }
  .sh-strip-meta { margin-top: 10px; font-size: 13.5px; }
  .sh-hero-band { height: 62px; }
  .sh-hero-line { display: none; }
}

/* ---- pictures in the two colors, in full color once open ---- */
.sh-tint { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; isolation: isolate; background: var(--sh-duo-dark); }
.sh-tint-in { position: absolute; inset: 0; scale: 1.05; transition: scale 1.4s var(--sh-ease); }
.sh-tint-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sh-tint-duo { filter: url(#sh-duo); transition: opacity 0.65s ease; }
.sh-open:hover .sh-tint-duo, .sh-open:focus-visible .sh-tint-duo, .sh-open:focus-within .sh-tint-duo, .sh-open[data-on="true"] .sh-tint-duo, .sh-tint[data-on="true"] .sh-tint-duo { opacity: 0; }
.sh-open:hover .sh-tint-in, .sh-open:focus-visible .sh-tint-in, .sh-open:focus-within .sh-tint-in, .sh-open[data-on="true"] .sh-tint-in, .sh-tint[data-on="true"] .sh-tint-in { scale: 1; }

/* ---- parts that come in when the page reaches them (they are simply there without scripts) ---- */
.sh-rise { transition: opacity 0.7s ease, transform 0.9s var(--sh-ease); transition-delay: calc(var(--i, 0) * 70ms); }
.sh-reveal[data-in="false"] .sh-rise { opacity: 0; transform: translateY(24px); transition: none; }
/* A photograph behind a shutter of its own: the slats lift off it, one after another. */
.sh-slats { position: absolute; inset: 0; z-index: 3; display: flex; pointer-events: none; }
.sh-slat { flex: 1 0 0; margin-right: -1px; background: var(--dc-band); transform: translateY(-101%); transition: transform 1.15s var(--sh-ease); transition-delay: calc(var(--i, 0) * 85ms); }
.sh-reveal[data-in="false"] .sh-slat { transform: none; transition: none; }
.sh-photo-shade { position: absolute; inset: 35% 0 0 0; z-index: 2; pointer-events: none; background: linear-gradient(to top, rgb(0 0 0 / 0.72) 4%, transparent); }

/* ---- writing rows ---- */
.sh-post-bar { position: absolute; inset: -1px 0 auto 0; height: 2px; background: currentColor; transform: scaleX(0); transform-origin: 0 50%; transition: transform 0.6s var(--sh-ease); }
.sh-post:hover .sh-post-bar, .sh-post:focus-visible .sh-post-bar { transform: none; }
.sh-post-move { transition: transform 0.6s var(--sh-ease); }
.sh-post:hover .sh-post-move, .sh-post:focus-visible .sh-post-move { transform: translateX(10px); }

/* ---- the work page: the same shutter, lying down ---- */
.sh-blinds { display: flex; flex-direction: column; gap: 2px; background: var(--sh-duo-dark); container-type: inline-size; }
.sh-blind { position: relative; flex: none; height: clamp(170px, 50cqw, 280px); overflow: hidden; isolation: isolate; background: var(--sh-duo-dark); color: #fff; }
.sh-blind-photo { position: absolute; left: 0; top: 50%; width: 100%; height: max(66.7cqw, 100%); translate: 0 calc(var(--fy, 50%) * -1); }
.sh-blind-shade { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: linear-gradient(to right, color-mix(in srgb, var(--sh-duo-dark) 90%, transparent) 0%, color-mix(in srgb, var(--sh-duo-dark) 46%, transparent) 46%, transparent 78%); transition: opacity 0.5s ease; }
.sh-blind-shade-open { background: linear-gradient(to right, rgb(0 0 0 / 0.66) 0%, rgb(0 0 0 / 0.28) 46%, transparent 78%); opacity: 0; }
.sh-blind-more { opacity: 0; transform: translateY(10px); transition: opacity 0.3s ease, transform 0.3s ease; }
.sh-blind:hover .sh-tint-duo, .sh-blind:focus-within .sh-tint-duo, .sh-blind[data-on="true"] .sh-tint-duo { opacity: 0; }
.sh-blind:hover .sh-blind-shade-open, .sh-blind:focus-within .sh-blind-shade-open, .sh-blind[data-on="true"] .sh-blind-shade-open { opacity: 1; }
.sh-blind:hover .sh-blind-more, .sh-blind:focus-within .sh-blind-more, .sh-blind[data-on="true"] .sh-blind-more { opacity: 1; transform: none; transition: opacity 0.5s ease 0.25s, transform 0.6s var(--sh-ease) 0.25s; }
.sh-blind a { outline: none; }
.sh-blind a:focus-visible::after { content: ""; position: absolute; inset: 0; z-index: 6; border: 3px solid #fff; pointer-events: none; }
@media (hover: hover) and (pointer: fine) and (min-width: 768px) {
  /* One band alone cannot grow, so it starts taller: its summary still has to fit under the title. */
  .sh-blinds { height: calc(max(var(--n), 1.4) * clamp(128px, 12.6cqw, 190px)); }
  .sh-blind { flex: 1 1 0; height: auto; min-height: 0; transition: flex-grow 0.8s var(--sh-ease); }
  .sh-blinds:has(.sh-blind + .sh-blind) .sh-blind:hover, .sh-blinds:has(.sh-blind + .sh-blind) .sh-blind:focus-within { flex-grow: 2.7; }
}

/* ---- a project: its strip opened all the way, the others waiting on the right ---- */
.sh-phero { position: relative; display: flex; gap: 2px; height: 100svh; min-height: 560px; max-height: 1180px; overflow: hidden; background: var(--sh-duo-dark); color: #fff; }
.sh-phero-main { position: relative; flex: 1; min-width: 0; overflow: hidden; }
.sh-phero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sh-phero-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to top, rgb(0 0 0 / 0.78) 0%, rgb(0 0 0 / 0.34) 38%, transparent 62%), linear-gradient(to bottom, rgb(0 0 0 / 0.5) 0%, transparent 22%); }
.sh-spines { display: none; }
@media (min-width: 1024px) {
  .sh-spines { display: flex; flex: none; gap: 2px; }
  .sh-spine { position: relative; display: block; width: clamp(46px, 4.4vw, 68px); overflow: hidden; background: var(--sh-duo-dark); color: #fff; outline: none; }
  .sh-spine:focus-visible::after { content: ""; position: absolute; inset: 0; z-index: 6; border: 3px solid #fff; pointer-events: none; }
  .sh-spine-text { position: absolute; inset: auto 0 0 0; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 14px; padding-bottom: 26px; }
  /* The dark of the tint at both ends of a spine: under its title, and under the top bar that lies across it. */
  .sh-spine-shade { position: absolute; inset: 0; z-index: 2; background: linear-gradient(to top, color-mix(in srgb, var(--sh-duo-dark) 92%, transparent) 2%, transparent 52%), linear-gradient(to bottom, color-mix(in srgb, var(--sh-duo-dark) 90%, transparent) 0%, color-mix(in srgb, var(--sh-duo-dark) 62%, transparent) 9%, transparent 22%); }
}

/* ---- a link that is a picture (its own box must be positioned): the keyboard's ring over it ---- */
.sh-ring { outline: none; }
.sh-ring:focus-visible::after { content: ""; position: absolute; inset: 0; z-index: 6; border: 3px solid #fff; pointer-events: none; }

/* ---- page not found: the words, and every project waiting on the right ---- */
.sh-lost { display: flex; gap: 2px; min-height: clamp(520px, 78svh, 820px); overflow: hidden; }
@media (min-width: 1024px) { .sh-lost .sh-spine { width: clamp(56px, 6.2vw, 104px); } }
/* On a narrow screen the projects are a row of short strips under the words. */
@media (max-width: 1023px) {
  .sh-lost { flex-direction: column; }
  .sh-lost .sh-spines { display: flex; flex: none; gap: 2px; height: clamp(150px, 42vw, 320px); overflow: hidden; }
  .sh-lost .sh-spine { position: relative; display: block; flex: 1 1 0; min-width: 0; overflow: hidden; background: var(--sh-duo-dark); outline: none; }
  .sh-lost .sh-spine:focus-visible::after { content: ""; position: absolute; inset: 0; z-index: 6; border: 3px solid #fff; pointer-events: none; }
  .sh-lost .sh-spine-shade, .sh-lost .sh-spine-text { display: none; }
}

/* ---- the very large name at the foot of every page ---- */
.sh-giant { display: block; white-space: nowrap; line-height: 0.84; font-size: 12.4vw; }

/* ---- motion the visitor has not asked to go without ---- */
@media (prefers-reduced-motion: no-preference) {
  .sh-strip { animation: sh-up 1.05s var(--sh-ease) calc(var(--i, 0) * 75ms) both; }
  .sh-hero-band > *, .sh-bar-over > * { animation: sh-fade 0.9s ease 0.65s both; }
  .sh-dot-live { animation: sh-pulse 2.4s ease-in-out infinite; }
  .sh-phero-img { animation: sh-settle 1.6s var(--sh-ease) both; }
  .sh-phero-text > * { animation: sh-in 0.9s var(--sh-ease) both; }
  .sh-phero-text > :nth-child(2) { animation-delay: 90ms; }
  .sh-phero-text > :nth-child(3) { animation-delay: 180ms; }
  .sh-spine { animation: sh-side 0.95s var(--sh-ease) calc(0.15s + var(--i, 0) * 70ms) both; }
  .sh-page-in > * { animation: sh-in 0.9s var(--sh-ease) both; }
  .sh-page-in > :nth-child(2) { animation-delay: 80ms; }
  .sh-page-in > :nth-child(3) { animation-delay: 160ms; }
  .sh-page-in > :nth-child(4) { animation-delay: 240ms; }
  @media (max-width: 767px) { .sh-strip { animation-name: sh-across; } }
  @media (max-width: 1023px) { .sh-lost .sh-spine { animation-name: sh-up; } }
}
@keyframes sh-up { from { transform: translateY(101%); } }
@keyframes sh-across { from { transform: translateX(-101%); } }
@keyframes sh-side { from { transform: translateX(101%); } }
@keyframes sh-fade { from { opacity: 0; } }
@keyframes sh-in { from { opacity: 0; transform: translateY(20px); } }
@keyframes sh-settle { from { transform: scale(1.07); } }
@keyframes sh-pulse { 50% { opacity: 0.35; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) {
  .sh-strip, .sh-strip-photo, .sh-strip-duo, .sh-strip-cap, .sh-tint-in, .sh-tint-duo, .sh-rise, .sh-slat, .sh-blind, .sh-blind-more, .sh-post-bar, .sh-post-move { transition: none !important; }
  .sh-strip-photo, .sh-tint-in { scale: 1; }
}
@media print {
  /* A dark theme must not print the rest of the sheet dark under a short page. */
  html, body { background: #fff !important; }
  .sh-hero, .sh-phero, .sh-lost { height: auto; min-height: 0; }
  /* Paper has no scrolling: nothing waits to come in. */
  .sh-reveal[data-in="false"] .sh-rise { opacity: 1; transform: none; }
}
`
