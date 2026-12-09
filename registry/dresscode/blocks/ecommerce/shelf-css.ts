// The shelf's look, added to the page once by the store's frame (shell.tsx). The board takes the
// primary color: on the band (.dc-band) that is the band's second color, on the page the theme's own.
// Everything that moves is in prefers-reduced-motion: no-preference; without it the shelf is whole and
// still.
export const SHELF_CSS = `
.ec-shelf { --ec-board: var(--primary); --ec-board-fg: var(--primary-foreground); --ec-stage: 210px; --ec-edge: 40px; --ec-top: 30px; --ec-gut: 1rem; --ec-ease: cubic-bezier(0.2, 0.7, 0.2, 1); position: relative; }
.ec-shelf[data-size="hero"] { --ec-stage: clamp(200px, 32svh, 340px); --ec-edge: 48px; }
.ec-shelf[data-size="sm"] { --ec-stage: 172px; --ec-edge: 36px; }
@media (min-width: 640px) { .ec-shelf { --ec-gut: 1.5rem; } }
@media (min-width: 1024px) { .ec-shelf { --ec-gut: 2rem; } }
@media (max-width: 639px) {
  .ec-shelf { --ec-stage: 158px; --ec-edge: 38px; --ec-top: 24px; }
  .ec-shelf[data-size="hero"] { --ec-stage: 196px; --ec-edge: 44px; --ec-top: 14px; }
  .ec-shelf[data-size="sm"] { --ec-stage: 140px; --ec-edge: 34px; }
}

/* A shelf that scrolls sideways: the board is one strip as long as the row. */
.ec-track { overflow: auto hidden; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scroll-padding-inline: max(var(--ec-gut), calc((100% - 1320px) / 2 + var(--ec-gut))); scrollbar-width: none; }
.ec-track::-webkit-scrollbar { display: none; }
.ec-track:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
.ec-row { position: relative; display: flex; gap: clamp(18px, 2.4vw, 40px); width: max-content; min-width: 100%; margin: 0; padding: var(--ec-top) max(var(--ec-gut), calc((100vw - 1320px) / 2 + var(--ec-gut))) 0; list-style: none; }
.ec-row::before { content: ""; position: absolute; top: calc(var(--ec-top) + var(--ec-stage)); right: 0; left: 0; height: var(--ec-edge); background: var(--ec-board); box-shadow: 0 14px 22px -16px rgb(0 0 0 / 0.5); }
.ec-shelf[data-center] { --ec-top: 12px; }
.ec-shelf[data-center] .ec-row { justify-content: center; }
/* A short row that has to fit (a "fill" shelf of a few things): on a laptop or wider, the stage shrinks until every thing stands in
   one row. Set by the shelf: --ec-sum, the wider things' width in stage heights; --ec-narrow, how many keep their
   7.5rem; --ec-gaps, the number of gaps. */
@media (min-width: 1024px) {
  .ec-shelf[data-fit] { --ec-room: calc(min(100vw, 1320px) - 2 * var(--ec-gut) - var(--ec-gaps) * clamp(18px, 2.4vw, 40px) - var(--ec-narrow) * 7.5rem - 24px); --ec-stage: min(210px, calc(var(--ec-room) / var(--ec-sum))); }
  .ec-shelf[data-size="hero"][data-fit] { --ec-stage: min(clamp(200px, 32svh, 340px), calc(var(--ec-room) / var(--ec-sum))); }
}
.ec-row > .ec-thing { flex: none; width: max(calc(var(--ec-stage) * var(--tall) / var(--ec-max, 1) * var(--ar)), 7.5rem); scroll-snap-align: start; }

/* A shelf that wraps, for a list: every row has its board, drawn behind the row. */
.ec-grid { --ec-cols: 2; --ec-name-h: 92px; --ec-cell: calc(var(--ec-top) + var(--ec-stage) + var(--ec-edge) + var(--ec-name-h)); display: grid; grid-template-columns: repeat(var(--ec-cols), minmax(0, 1fr)); grid-auto-rows: var(--ec-cell); margin: 0; padding: 0; list-style: none; background-image: linear-gradient(to bottom, transparent calc(var(--ec-top) + var(--ec-stage)), var(--ec-board) 0 calc(var(--ec-top) + var(--ec-stage) + var(--ec-edge)), transparent 0); background-size: 100% var(--ec-cell); }
@media (min-width: 768px) { .ec-grid { --ec-cols: 3; } }
@media (min-width: 1024px) { .ec-grid[data-cols="4"] { --ec-cols: 4; } }
.ec-grid > .ec-thing { padding-top: var(--ec-top); padding-inline: clamp(8px, 1.4vw, 20px); }
.ec-grid .ec-cut { max-width: 100%; object-fit: contain; object-position: 50% 100%; }

/* One thing: where it stands, the board's edge under it, its name. */
.ec-thing { position: relative; display: grid; grid-template-rows: var(--ec-stage) var(--ec-edge) auto; min-width: 0; }
.ec-stand { position: relative; display: flex; align-items: flex-end; justify-content: center; min-width: 0; }
.ec-shelf .ec-pick { position: relative; display: flex; align-items: flex-end; justify-content: center; max-width: 100%; height: auto; cursor: pointer; border-radius: 0; }
.ec-shelf .ec-pick:focus-visible { outline: none; }
.ec-shelf .ec-pick:focus-visible .ec-lift::after { content: ""; position: absolute; inset: -8px; border-radius: calc(var(--radius) + 4px); outline: 2px solid var(--ring); outline-offset: 0; }
.ec-lift { position: relative; display: flex; align-items: flex-end; justify-content: center; max-width: 100%; }
.ec-cut { display: block; width: auto; max-width: none; height: calc(var(--ec-stage) * var(--tall) / var(--ec-max, 1)); filter: drop-shadow(0 12px 12px rgb(0 0 0 / 0.16)); user-select: none; -webkit-user-drag: none; }
.ec-tile { display: block; height: calc(var(--ec-stage) * var(--tall) / var(--ec-max, 1)); aspect-ratio: 1; max-width: 100%; overflow: hidden; border-radius: var(--dc-radius-card); background: var(--card); box-shadow: 0 14px 22px -12px rgb(0 0 0 / 0.4); }
.ec-thing[data-out] .ec-lift { opacity: 0.5; }
/* A black kettle on a black band or a dark page: on the darkest surfaces a thing gets a thin light around it,
   or it is lost. The light's strength follows the surface's lightness (none on light surfaces). */
@supports (color: oklch(from red l c h)) {
  .ec-shelf { --ec-surface: var(--background); --ec-halo: oklch(from var(--ec-surface) 1 0 0 / clamp(0, (0.3 - l) * 100, 0.3)); --ec-glow: oklch(from var(--ec-surface) 1 0 0 / clamp(0, (0.3 - l) * 100, 0.14)); }
  .dc-band .ec-shelf, .ec-shelf.dc-band { --ec-surface: var(--dc-band); }
  .ec-cut { filter: drop-shadow(0 0 1px var(--ec-halo)) drop-shadow(0 0 22px var(--ec-glow)) drop-shadow(0 12px 12px rgb(0 0 0 / 0.16)); }
}

.ec-edge { position: relative; display: grid; place-items: center; overflow: hidden; color: var(--ec-board-fg); font-family: var(--dc-font-num, inherit); font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.1; text-align: center; }
.ec-edge > span { grid-area: 1 / 1; display: flex; align-items: baseline; gap: 0.4em; white-space: nowrap; }
.ec-edge s { font-size: 0.82em; font-weight: 500; opacity: 0.72; }
.ec-edge-do { opacity: 0; transform: translateY(110%); font-family: var(--dc-font-body); font-size: 14px; }
.ec-thing:has(.ec-pick:hover, .ec-pick:focus-visible, .ec-pick[data-popup-open]) .ec-edge-price { opacity: 0; transform: translateY(-110%); }
.ec-thing:has(.ec-pick:hover, .ec-pick:focus-visible, .ec-pick[data-popup-open]) .ec-edge-do { opacity: 1; transform: none; }
/* No pointer to hover with: the price, and what pressing does under it. */
@media (hover: none) {
  .ec-edge { grid-template-rows: auto auto; align-content: center; gap: 1px; }
  .ec-edge > span { grid-area: auto; justify-content: center; }
  .ec-edge-do { opacity: 0.86; transform: none; font-size: 11px; font-weight: 600; }
  .ec-thing:has(.ec-pick:hover, .ec-pick:focus-visible, .ec-pick[data-popup-open]) .ec-edge-price { opacity: 1; transform: none; }
}

.ec-name { min-width: 0; padding-top: 12px; font-size: 14px; line-height: 1.3; }
.ec-name a { font-weight: 600; text-decoration: none; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ec-name a:hover { text-decoration: underline; text-underline-offset: 3px; }
.ec-name a.dc-h { font-size: 16px; font-weight: var(--dc-heading-weight); }
/* Sale and low stock: the theme's red on the page; on the band (where red may not read) the band's ink
   with a red underline. */
.ec-warn { color: var(--dc-danger); font-weight: 600; }
.dc-band .ec-warn { color: var(--foreground); text-decoration: underline 2px var(--dc-danger); text-underline-offset: 3px; }
.ec-name small { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin-top: 3px; color: var(--muted-foreground); font-size: 13px; }

/* The product page: the thing on its own length of shelf. */
.ec-podium { --ec-stage: 100%; display: grid; grid-template-rows: minmax(0, 1fr) 54px 13%; height: 100%; }
.ec-podium .ec-stand { padding: 8% 10% 0; }
.ec-podium .ec-cut { width: auto; max-width: 100%; object-fit: contain; object-position: 50% 100%; }
.ec-podium .ec-edge { background: var(--ec-board); font-size: 20px; box-shadow: 0 16px 24px -18px rgb(0 0 0 / 0.55); }

/* The cart's thumbnails: the thing on a small board. */
.ec-mini { position: relative; display: flex; align-items: flex-end; justify-content: center; background: var(--muted); }
.ec-mini[data-tone="card"] { background: var(--card); }
.ec-mini::before { content: ""; position: absolute; right: 0; bottom: 0; left: 0; height: 17%; background: var(--primary); }
.ec-mini img { position: relative; max-width: 86%; max-height: 72%; margin-bottom: 17%; object-fit: contain; object-position: 50% 100%; filter: drop-shadow(0 4px 4px rgb(0 0 0 / 0.16)); }

/* Pop: the board wears the ink outline too. */
.dc-brutal .ec-row::before { border-block: 1.5px solid var(--dc-outline); }
.dc-brutal .ec-podium .ec-edge { border-block: 1.5px solid var(--dc-outline); }

/* A copy of the thing that flies to the cart. */
.ec-ghost { position: fixed; z-index: 100; margin: 0; pointer-events: none; object-fit: contain; will-change: transform, opacity; }

@media (prefers-reduced-motion: no-preference) {
  .ec-lift, .ec-edge > span { transition: transform 0.45s var(--ec-ease), opacity 0.3s; }
  .ec-shelf[data-enter] .ec-row::before { animation: ec-board 0.9s var(--ec-ease) backwards; transform-origin: 0 50%; }
  .ec-shelf[data-enter] .ec-lift > * { animation: ec-drop 0.8s var(--ec-ease) backwards; animation-delay: calc(var(--i) * 60ms + 250ms); }
  .ec-shelf[data-enter] .ec-edge, .ec-shelf[data-enter] .ec-name { animation: ec-fade 0.6s ease-out backwards; animation-delay: calc(var(--i) * 60ms + 500ms); }
  .ec-lift > .is-new { animation: ec-drop 0.6s var(--ec-ease) 0.25s backwards; }
  .ec-mini img { transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .ec-podium .ec-cut { animation: ec-drop 0.8s var(--ec-ease) 0.1s backwards; }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .ec-pick:hover .ec-lift, .ec-pick:focus-visible .ec-lift, .ec-pick[data-popup-open] .ec-lift { transform: translateY(-14px) scale(1.04); }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  a:hover .ec-mini img { transform: translateY(-8px); }
}
@media (hover: hover) {
  .ec-row:has(.ec-pick:hover) .ec-thing:not(:has(.ec-pick:hover)) .ec-lift,
  .ec-grid:has(.ec-pick:hover) .ec-thing:not(:has(.ec-pick:hover)) .ec-lift { opacity: 0.62; }
}
@keyframes ec-drop { from { opacity: 0; transform: translateY(-36px); } }
@keyframes ec-board { from { transform: scaleX(0); } }
@keyframes ec-fade { from { opacity: 0; } }

/* Things the store puts on the band that keep the page's own colors: a search field and its list. */
.dc-band .ec-unband { --foreground: var(--dc-ink); --muted-foreground: var(--dc-muted); --primary: var(--dc-primary); --primary-foreground: var(--dc-primary-fg); --border: var(--dc-line); --input: var(--dc-input); --dc-outline: var(--dc-ink); color: var(--foreground); }
.ec-notice { background: var(--foreground); color: var(--background); }
.dc-band .ec-notice { color: var(--dc-band); }
`
