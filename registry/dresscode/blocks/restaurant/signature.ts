// The styles of the template's signature pieces, injected by RestaurantRoot next to the shell's own: the candlelit
// wall of dishes that opens Halden's home (candle.tsx), the booking sentence (sentence.tsx), the pastry box (box.tsx)
// and the morning paper that opens Morrow Bakehouse's home (paper.tsx). Every color and font is a theme variable: the
// wall stands on the band (.dc-band switches --foreground, --primary and the rest to the band's pair), the sentence,
// the box and the paper on the page. Moving parts use
// transforms, opacity, clip-path and one registered length, and every first position that hides something sits
// inside a prefers-reduced-motion: no-preference query. Not in a layer on purpose: these rules restyle stock shadcn/ui
// controls (Button, Popover, ToggleGroup, Select) and must win over their utility classes.

export const SIGNATURE_CSS = `
@property --rc-r {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}
@property --rc-dot {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
.rc-root {
  --rc-pad: clamp(18px, 3.9vw, 56px);
  --rc-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
@keyframes rc-roll {
  from { opacity: 0; transform: translateY(0.5em); }
}

/* ==== the wall (Halden's first screen) ==== */

.rc-cw {
  /* What the print wears before the browser has read the theme (candle.tsx sets both). */
  --rc-ink: color-mix(in oklab, var(--dc-band) 40%, #1b120b);
  --rc-paper: color-mix(in oklab, var(--dc-band) 22%, #f6e8cf);
  position: relative;
  height: max(588px, calc(min(100svh, 1040px) - 72px));
  overflow-x: clip;
}
.rc-cw-wall {
  --gap: 6px;
  --rc-x: 50%;
  --rc-y: 50%;
  --rc-r: 0px;
  position: relative;
  display: grid;
  height: 100%;
  padding: 0 var(--gap) var(--gap);
}
.rc-cw[data-ready] .rc-cw-wall {
  --rc-r: clamp(130px, 16vw, 250px);
}
.rc-cw-grid {
  display: grid;
  gap: var(--gap);
  grid-template-columns: repeat(6, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  grid-template-areas:
    "t t p1 p2 p3 p4"
    "t t p5 p6 p7 p8"
    "p9 p10 p11 p12 s s";
  min-height: 0;
}
.rc-cw-title {
  position: relative;
  grid-area: t;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: clamp(10px, 2.2vh, 26px) clamp(12px, 1.6vw, 26px) 8px calc(var(--rc-pad) - var(--gap));
}
.rc-cw-title h1 {
  font-family: var(--dc-font-heading);
  font-size: min(var(--fit, 110px), max(44px, calc((min(100svh, 1040px) - 520px) / 3.2)));
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 0.98;
  text-wrap: nowrap;
}
.rc-cw-title h1 span,
.rc-cw-ghost span {
  display: block;
  white-space: nowrap;
}
.rc-cw-ghost {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
  font-family: var(--dc-font-heading);
  font-size: 100px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
}
.rc-cw-ghost span {
  width: max-content;
}
.rc-cw-lede {
  max-width: 34ch;
  margin-top: clamp(14px, 2.6vh, 26px);
  font-size: 15.5px;
  line-height: 1.5;
  color: var(--muted-foreground);
}
.rc-cw-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 22px;
  margin-top: auto;
  padding-top: 18px;
  font-size: 15px;
  font-weight: 600;
}
.rc-cw-links a:not([data-slot]) {
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 5px;
}
.rc-cw-links a:not([data-slot]):hover {
  text-decoration-color: var(--primary);
}
.rc-cw .rc-cw-book {
  height: 46px;
  padding: 0 22px;
  font-size: 15.5px;
  font-weight: 600;
}
.rc-cw-say {
  grid-area: s;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 12px clamp(12px, 1.4vw, 22px) clamp(8px, 1.6vh, 18px);
}
.rc-cw-say-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  color: var(--muted-foreground);
}
.rc-cw-say-top span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.rc-cw-say-top i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.rc-cw-say-top b {
  font-size: 20px;
  font-weight: 700;
  color: var(--foreground);
}
.rc-cw-say-name {
  margin-top: auto;
  font-family: var(--dc-font-heading);
  font-size: clamp(24px, min(3vw, 5vh), 48px);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1;
  text-wrap: balance;
}
.rc-cw-say-more {
  display: -webkit-box;
  margin-top: 8px;
  overflow: hidden;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--muted-foreground);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.rc-cw-say-act {
  display: flex;
  margin-top: 12px;
}
.rc-cw-dish {
  font-size: 15px;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 5px;
}
.rc-cw-dish:hover {
  text-decoration-color: var(--primary);
}
@media (max-height: 800px) and (min-width: 900px) {
  .rc-cw-say-more {
    -webkit-line-clamp: 1;
  }
}
.rc-cw .rc-cw-cell {
  --cx: 0px;
  --cy: 0px;
  position: relative;
  min-width: 0;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius);
  background: var(--rc-paper);
  cursor: pointer;
}
.rc-cw .rc-cw-cell:focus-visible {
  outline: 3px solid var(--foreground);
  outline-offset: 2px;
}
.rc-cw-cell img {
  position: absolute;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  object-fit: cover;
}
/* The print: the photo in grey multiplied onto the paper, then its darks lifted to the ink. Where the theme's
   colors would make food look cold, the photo keeps some of its own color (data-soft, see candle.tsx). */
.rc-cw-duo {
  position: absolute;
  inset: 0;
  background: var(--rc-paper);
  isolation: isolate;
}
.rc-cw-duo img {
  filter: grayscale(1) contrast(1.22) brightness(1.08);
  mix-blend-mode: multiply;
}
.rc-cw[data-soft] .rc-cw-duo img {
  filter: grayscale(0.6) sepia(0.15) contrast(1.12) brightness(1.06);
}
.rc-cw-duo::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--rc-ink);
  mix-blend-mode: lighten;
}
/* The light: each photo's own copy, seen only inside one circle that spans the whole wall. */
.rc-cw-true {
  -webkit-mask-image: radial-gradient(circle var(--rc-r) at calc(var(--rc-x) - var(--cx)) calc(var(--rc-y) - var(--cy)), #000 0 42%, transparent 100%);
  mask-image: radial-gradient(circle var(--rc-r) at calc(var(--rc-x) - var(--cx)) calc(var(--rc-y) - var(--cy)), #000 0 42%, transparent 100%);
}
@media (prefers-reduced-motion: no-preference) {
  .rc-cw-wall {
    transition: --rc-r 1.2s var(--rc-ease) 0.75s;
  }
  .rc-cw-duo {
    transition:
      clip-path 0.9s var(--rc-ease) calc(60ms + var(--i) * 45ms),
      opacity 0.9s var(--rc-ease) calc(60ms + var(--i) * 45ms);
  }
  .rc-cw:not([data-ready]) .rc-cw-duo {
    clip-path: inset(0 0 100% 0);
    opacity: 0.3;
  }
  .rc-cw-title h1 span {
    transition:
      transform 1s var(--rc-ease) calc(120ms + var(--n, 0) * 90ms),
      opacity 1s var(--rc-ease) 120ms;
  }
  .rc-cw:not([data-ready]) .rc-cw-title h1 span {
    opacity: 0;
    transform: translateY(0.4em);
  }
  .rc-cw-say-name,
  .rc-cw-say-more {
    animation: rc-roll 0.55s var(--rc-ease);
  }
}
@media (max-width: 899px) {
  .rc-cw {
    height: auto;
  }
  .rc-cw-wall {
    --gap: 4px;
    height: auto;
  }
  .rc-cw[data-ready] .rc-cw-wall {
    --rc-r: 92px;
  }
  .rc-cw-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: auto auto repeat(4, calc((100vw - 4 * var(--gap)) / 3));
  }
  .rc-cw-grid {
    grid-template-areas:
      "t t t"
      "s s s"
      "p1 p2 p3"
      "p4 p5 p6"
      "p7 p8 p9"
      "p10 p11 p12";
  }
  .rc-cw-title {
    padding: 10px calc(var(--rc-pad) - var(--gap)) 6px;
  }
  .rc-cw-title h1 {
    font-size: var(--fit, 64px);
  }
  .rc-cw-links {
    margin-top: 0;
  }
  .rc-cw-say {
    padding: 22px calc(var(--rc-pad) - var(--gap)) 14px;
  }
  .rc-cw-say-name {
    min-height: 2em;
    font-size: 26px;
  }
  .rc-cw-say-more {
    min-height: 2.9em;
  }
}

/* ==== the booking sentence (Halden's second screen and the reserve page) ==== */

/* On an inner page (reserve, order ahead) the piece keeps to the page's column, as the header and the content under it
   do (the shell's WRAP: 1280px wide with 20, 32 or 40px of side padding). On the homes it runs edge to edge with the
   band above it. */
.rc-st[data-page],
.rc-bx[data-page] {
  --rc-pad: 20px;
  padding-right: 0;
  padding-left: 0;
}
.rc-st[data-page] .rc-st-grid,
.rc-bx[data-page] .rc-bx-grid {
  max-width: 1280px;
  padding: 0 var(--rc-pad);
}
@media (min-width: 640px) {
  .rc-st[data-page],
  .rc-bx[data-page] {
    --rc-pad: 32px;
  }
}
@media (min-width: 1024px) {
  .rc-st[data-page],
  .rc-bx[data-page] {
    --rc-pad: 40px;
  }
}

.rc-st {
  position: relative;
  overflow-x: clip;
  padding: clamp(72px, 11vh, 128px) var(--rc-pad);
}
.rc-st[data-page] {
  padding-top: clamp(28px, 5vh, 56px);
  padding-bottom: clamp(36px, 6vh, 64px);
}
.rc-st-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);
  gap: clamp(28px, 4.4vw, 72px);
  max-width: 1600px;
  margin: 0 auto;
}
.rc-st-copy {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.rc-st-kicker,
.rc-bx-kicker {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  font-weight: 500;
  color: var(--muted-foreground);
}
.rc-st-kicker i,
.rc-bx-kicker i {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.rc-st-say {
  position: relative;
  margin-top: clamp(16px, 3vh, 36px);
}
.rc-st-sentence,
.rc-st-ghost {
  font-family: var(--dc-font-heading);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
}
.rc-st-sentence {
  font-size: min(var(--fit, 110px), 148px);
  line-height: 1.04;
  text-wrap: nowrap;
}
/* On the reserve page the sentence leaves room for the top of the guest's details on the first screen. */
.rc-st[data-page] .rc-st-sentence {
  font-size: min(var(--fit, 110px), max(48px, calc((min(100svh, 1040px) - 470px) / 4.16)));
}
.rc-st-line {
  display: block;
  white-space: nowrap;
  /* A mask a little larger than the line: room for the words' lift and focus ring, and for the opening rise. */
  clip-path: inset(-0.3em -1em -0.26em -1em);
}
.rc-st-line > span {
  display: inline-block;
}
.rc-st .rc-st-word {
  display: inline-block;
  margin: 0 -0.02em;
  padding: 0.02em 0.14em 0.06em;
  border: 0;
  border-radius: max(6px, calc(var(--radius) * 1.4));
  background: var(--primary);
  color: var(--primary-foreground);
  font: inherit;
  letter-spacing: inherit;
  line-height: 0.92;
  cursor: pointer;
  vertical-align: baseline;
  transition:
    transform 0.3s var(--rc-ease),
    box-shadow 0.3s var(--rc-ease);
}
.rc-st .rc-st-word:hover,
.rc-st .rc-st-word[data-popup-open] {
  transform: translateY(-0.04em) rotate(-1.2deg);
}
.rc-st .rc-st-word:focus-visible {
  outline: 3px solid var(--foreground);
  outline-offset: 3px;
}
.dc-brutal .rc-st .rc-st-word {
  box-shadow: 0.05em 0.05em 0 var(--foreground);
}
.rc-st-roll {
  display: inline-block;
}
.rc-st-word[data-wait] .rc-st-roll {
  opacity: 0;
}
.rc-st-ghost {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
  font-size: 100px;
}
.rc-st-ghost > span {
  display: block;
  width: max-content;
  white-space: nowrap;
}
.rc-st-ghost b {
  padding: 0 0.14em;
  font-weight: inherit;
}
.rc-st-act {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 26px;
  margin-top: clamp(22px, 4vh, 44px);
}
.rc-st .rc-st-book {
  height: 50px;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 600;
}
.rc-st-also {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  font-size: 14.5px;
  color: var(--muted-foreground);
}
.rc-st-also [data-slot="button"] {
  padding: 2px 0;
  color: var(--foreground);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 4px;
}
.rc-st-also [data-slot="button"]:hover {
  text-decoration-color: var(--primary);
}
.rc-st-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 0;
  margin-top: auto;
  padding-top: 28px;
  font-size: 13.5px;
  color: var(--muted-foreground);
}
.rc-st-photo {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 14px;
  min-width: 0;
  min-height: 0;
}
.rc-st-frame {
  position: relative;
  min-height: 420px;
  overflow: hidden;
  border-radius: var(--dc-radius-card);
  background: var(--muted);
}
.rc-st-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.rc-st-layer img {
  width: 100%;
  max-width: none;
  height: 100%;
  object-fit: cover;
}
.rc-st-caption {
  display: grid;
  gap: 2px;
  font-size: 14px;
  color: var(--muted-foreground);
}
.rc-st-caption b {
  font-family: var(--dc-font-heading);
  font-size: 19px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  color: var(--foreground);
}
/* the choices under each word (in a portal, outside the page's root) */
.rc-st-pop {
  width: auto;
  min-width: 240px;
  padding: 16px;
  gap: 12px;
  font-family: var(--dc-font-body);
}
.rc-st-pop-title {
  font-size: 14px;
  font-weight: 600;
}
.rc-st-pop-note {
  max-width: 260px;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--muted-foreground);
}
.rc-st-pop .rc-st-pop-grid {
  display: grid;
  gap: 6px;
  width: auto;
}
.rc-st-pop .rc-st-pop-guests {
  grid-template-columns: repeat(4, 48px);
}
.rc-st-pop .rc-st-pop-times {
  grid-template-columns: repeat(5, 54px);
}
.rc-st-pop .rc-st-pop-item {
  height: 44px;
  min-width: 0;
  padding: 0;
  border-radius: var(--radius);
  box-shadow: inset 0 0 0 1px var(--border);
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}
.rc-st-pop .rc-st-pop-item[aria-pressed="true"],
.rc-st-pop .rc-st-pop-row[aria-pressed="true"] {
  background: var(--primary);
  color: var(--primary-foreground);
  box-shadow: none;
}
.rc-st-pop .rc-st-pop-item:disabled {
  opacity: 0.42;
  text-decoration: line-through;
}
.rc-st-pop .rc-st-pop-list {
  display: grid;
  gap: 2px;
  width: 280px;
}
.rc-st-pop .rc-st-pop-row {
  justify-content: space-between;
  height: 44px;
  padding: 0 12px;
  border-radius: var(--radius);
  font-size: 14.5px;
}
.rc-st-pop .rc-st-pop-row small {
  font-size: 12.5px;
  color: var(--muted-foreground);
}
.rc-st-pop .rc-st-pop-row[aria-pressed="true"] small {
  color: inherit;
  opacity: 0.8;
}
.rc-st-pop .rc-st-pop-more {
  justify-content: flex-start;
  height: 40px;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 600;
}
@media (prefers-reduced-motion: no-preference) {
  .rc-st-line > span {
    transition: transform 1s var(--rc-ease) calc(120ms + var(--n) * 90ms);
  }
  .rc-st[data-reveal="wait"] .rc-st-line > span {
    transform: translateY(140%);
  }
  .rc-st-frame {
    transition: clip-path 1.1s var(--rc-ease) 0.32s;
  }
  .rc-st[data-reveal="wait"] .rc-st-frame {
    clip-path: inset(100% 0 0 0 round var(--dc-radius-card));
  }
  .rc-st-layer img {
    transition: transform 1.6s var(--rc-ease) 0.32s;
  }
  .rc-st[data-reveal="wait"] .rc-st-layer img {
    transform: scale(1.12);
  }
  .rc-st-kicker,
  .rc-st-act,
  .rc-st-status,
  .rc-st-caption {
    transition:
      opacity 0.7s var(--rc-ease) 0.62s,
      transform 0.7s var(--rc-ease) 0.62s;
  }
  .rc-st[data-reveal="wait"] :is(.rc-st-kicker, .rc-st-act, .rc-st-status, .rc-st-caption) {
    opacity: 0;
    transform: translateY(12px);
  }
  .rc-st-roll,
  .rc-st-caption b {
    animation: rc-roll 0.6s var(--rc-ease);
  }
}
@media (max-width: 899px) {
  .rc-st-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
  .rc-st-sentence {
    font-size: var(--fit, 64px);
  }
  .rc-st-status {
    margin-top: 22px;
    padding-top: 0;
  }
  .rc-st-frame {
    min-height: 0;
    aspect-ratio: 4 / 3;
  }
}

/* ==== the pastry box (on Morrow's home under the paper, and on its order-ahead page) ==== */

.rc-bx {
  --well: min(clamp(96px, 11vw, 184px), max(88px, calc((min(100svh, 1040px) - 560px) / 2)));
  position: relative;
  overflow-x: clip;
  padding: clamp(72px, 11vh, 128px) var(--rc-pad);
}
.rc-bx[data-page] {
  padding-top: clamp(24px, 4vh, 48px);
  padding-bottom: clamp(40px, 7vh, 72px);
}
.rc-bx-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
  gap: clamp(28px, 4vw, 64px);
  align-items: center;
  max-width: 1600px;
  margin: 0 auto;
}
.rc-bx-copy {
  position: relative;
  display: flex;
  flex-direction: column;
  align-self: stretch;
  min-width: 0;
}
.rc-bx-title,
.rc-bx-ghost {
  font-family: var(--dc-font-heading);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
}
.rc-bx-title {
  margin-top: auto;
  font-size: min(var(--fit, 160px), 176px);
  line-height: 0.92;
  text-wrap: nowrap;
}
.rc-bx-line {
  display: block;
  white-space: nowrap;
  clip-path: inset(-0.3em -1em -0.22em -1em);
}
.rc-bx-line > span {
  display: inline-block;
}
.rc-bx-ghost {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
  font-size: 100px;
}
.rc-bx-ghost span {
  display: block;
  width: max-content;
  white-space: nowrap;
}
.rc-bx-say {
  max-width: 21em;
  margin-top: clamp(18px, 3.4vh, 34px);
  font-size: clamp(21px, 2.05vw, 30px);
  font-weight: 500;
  line-height: 1.36;
  letter-spacing: -0.01em;
}
.rc-bx .rc-bx-pick {
  display: inline-flex;
  width: auto;
  height: auto;
  gap: 0.18em;
  margin: 0 0.04em;
  padding: 0 0.04em;
  border: 0;
  border-bottom: 3px solid var(--primary);
  border-radius: 0;
  background: transparent;
  color: var(--foreground);
  font: inherit;
  font-weight: 700;
  line-height: 1.15;
  vertical-align: baseline;
  box-shadow: none;
  cursor: pointer;
}
.rc-bx .rc-bx-pick:hover {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
}
.rc-bx .rc-bx-pick svg {
  width: 0.62em;
  height: 0.62em;
  color: var(--foreground);
}
.rc-bx .rc-bx-pick[data-wait] [data-slot="select-value"] {
  opacity: 0;
}
.rc-bx-act {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  margin-top: clamp(22px, 4vh, 40px);
  margin-bottom: auto;
}
.rc-bx .rc-bx-order {
  height: 52px;
  gap: 0.35em;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 600;
}
.rc-bx-where {
  font-size: 14px;
  color: var(--muted-foreground);
}
.rc-bx-where a {
  color: var(--foreground);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.rc-bx-stage {
  display: grid;
  justify-self: center;
  gap: 16px;
  width: fit-content;
  max-width: 100%;
}
.rc-bx-box {
  display: grid;
  justify-self: center;
  gap: clamp(14px, 2vh, 22px);
  padding: clamp(18px, 2.2vw, 30px);
  border-radius: max(14px, calc(var(--dc-radius-card) * 1.7));
  background: var(--primary);
  color: var(--primary-foreground);
}
.dc-brutal .rc-bx .rc-bx-box {
  border: 2px solid var(--foreground);
  box-shadow: 6px 6px 0 var(--foreground);
}
.rc-bx-top,
.rc-bx-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.rc-bx-top b {
  font-family: var(--dc-font-heading);
  font-size: clamp(18px, 1.6vw, 24px);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1;
  white-space: nowrap;
}
.rc-bx .rc-bx-sizes {
  gap: 0;
  padding: 3px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--primary-foreground) 40%, transparent);
}
.rc-bx .rc-bx-size {
  height: 30px;
  padding: 0 14px;
  border-radius: 999px;
  color: inherit;
  font-size: 13.5px;
  font-weight: 600;
}
.rc-bx .rc-bx-size:hover {
  background: color-mix(in oklab, var(--primary-foreground) 12%, transparent);
  color: inherit;
}
.rc-bx .rc-bx-size[aria-pressed="true"] {
  background: var(--primary-foreground);
  color: var(--primary);
}
.rc-bx-wells {
  display: grid;
  grid-template-columns: repeat(3, var(--well));
  gap: clamp(12px, 1.4vw, 20px);
  justify-content: center;
}
.rc-bx-box[data-size="4"] .rc-bx-wells {
  grid-template-columns: repeat(2, var(--well));
}
.rc-bx-well {
  position: relative;
  width: var(--well);
  aspect-ratio: 1;
  border-radius: 50%;
  background: color-mix(in oklab, var(--primary-foreground) 16%, var(--primary));
  list-style: none;
}
.rc-bx-empty {
  display: grid;
  place-items: center;
  color: color-mix(in oklab, var(--primary-foreground) 55%, var(--primary));
}
.rc-bx-empty::before {
  content: "";
  position: absolute;
  inset: 7%;
  border: 2px dashed currentColor;
  border-radius: 50%;
}
.rc-bx-empty svg {
  width: 26px;
  height: 26px;
}
.rc-bx .rc-bx-piece {
  position: absolute;
  inset: 5%;
  width: auto;
  height: auto;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  box-shadow: none;
  cursor: pointer;
}
.rc-bx .rc-bx-piece:focus-visible {
  outline: 3px solid var(--primary-foreground);
  outline-offset: 3px;
}
.rc-bx-round {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 50%;
}
.rc-bx-round img {
  position: absolute;
  max-width: none;
}
.rc-bx-out {
  position: absolute;
  top: 2%;
  right: 2%;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary-foreground);
  color: var(--primary);
  opacity: 0;
  transform: scale(0.7);
  transition:
    opacity 0.2s,
    transform 0.25s var(--rc-ease);
}
.rc-bx-out svg {
  width: 16px;
  height: 16px;
}
.rc-bx-piece:hover .rc-bx-out,
.rc-bx-piece:focus-visible .rc-bx-out {
  opacity: 1;
  transform: none;
}
.rc-bx-foot {
  font-size: 15px;
}
.rc-bx-foot b {
  font-size: 22px;
  font-weight: 700;
}
.rc-bx-picks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.rc-bx-picks > li {
  container-type: inline-size;
  list-style: none;
}
.rc-bx .rc-bx-add {
  justify-content: flex-start;
  width: 100%;
  height: auto;
  gap: 10px;
  padding: 7px 8px 7px 7px;
  border: 0;
  border-radius: 999px;
  background: var(--card);
  box-shadow: inset 0 0 0 1px var(--border);
  color: var(--foreground);
  text-align: left;
}
.rc-bx .rc-bx-add:hover {
  background: color-mix(in oklab, var(--foreground) 6%, var(--card));
  color: var(--foreground);
}
.rc-bx .rc-bx-add:disabled {
  opacity: 0.5;
}
.rc-bx-add > .rc-bx-round {
  position: relative;
  flex: none;
  width: 40px;
  height: 40px;
}
.rc-bx-add-text {
  display: flex;
  flex: 1;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  font-size: 14px;
  line-height: 1.25;
}
.rc-bx-add-text b {
  overflow: hidden;
  font-size: 14.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rc-bx-add-text span {
  color: var(--muted-foreground);
}
.rc-bx-plus {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-left: auto;
  border-radius: 50%;
  background: var(--foreground);
  color: var(--background);
}
.rc-bx-plus svg {
  width: 15px;
  height: 15px;
}
.rc-bx-pop {
  font-family: var(--dc-font-body);
}
/* A narrow pick (a tablet's side column, a phone) puts the price under the name and lets the name wrap. */
@container (max-width: 270px) {
  .rc-bx-add-text {
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
  }
  .rc-bx-add-text b {
    white-space: normal;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .rc-bx-line > span {
    transition: transform 1s var(--rc-ease) calc(120ms + var(--n) * 90ms);
  }
  .rc-bx[data-reveal="wait"] .rc-bx-line > span {
    transform: translateY(130%);
  }
  .rc-bx-box,
  .rc-bx-picks {
    transition:
      transform 1s var(--rc-ease) 0.22s,
      opacity 0.8s var(--rc-ease) 0.22s;
  }
  .rc-bx[data-reveal="wait"] :is(.rc-bx-box, .rc-bx-picks) {
    opacity: 0;
    transform: translateY(48px);
  }
  .rc-bx-kicker,
  .rc-bx-say,
  .rc-bx-act {
    transition:
      opacity 0.7s var(--rc-ease) 0.5s,
      transform 0.7s var(--rc-ease) 0.5s;
  }
  .rc-bx[data-reveal="wait"] :is(.rc-bx-kicker, .rc-bx-say, .rc-bx-act) {
    opacity: 0;
    transform: translateY(12px);
  }
  .rc-bx-well:not(.rc-bx-empty) {
    animation: rc-drop 0.62s var(--rc-ease) var(--d, 0ms) backwards;
  }
  .rc-bx[data-reveal="wait"] .rc-bx-well {
    animation-play-state: paused;
  }
}
@keyframes rc-drop {
  from { opacity: 0; transform: translateY(-46%) scale(0.72) rotate(-16deg); }
}
@media (max-width: 899px) {
  .rc-bx {
    --well: calc((100vw - 2 * var(--rc-pad) - 2 * 18px - 2 * 12px) / 3);
  }
  .rc-bx-box[data-size="4"] {
    --well: calc((100vw - 2 * var(--rc-pad) - 2 * 18px - 12px) / 2.6);
  }
  .rc-bx-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 30px;
  }
  .rc-bx-title {
    margin-top: 18px;
    font-size: var(--fit, 96px);
  }
  .rc-bx-act {
    margin-bottom: 0;
  }
  .rc-bx-stage {
    width: 100%;
  }
  .rc-bx-box {
    padding: 18px;
  }
}

/* ==== the morning paper (Morrow's home: the front page and the page inside) ==== */

.rc-mp,
.rc-mp2 {
  font-size: 15px;
  line-height: 1.5;
}
.rc-mp :where(h1, h2, h3, p, ol, ul, li, figure, blockquote),
.rc-mp2 :where(h1, h2, h3, p, ol, ul, li, figure, blockquote) {
  margin: 0;
  padding: 0;
  list-style: none;
}
.rc-mp {
  padding: 0 var(--rc-pad) 40px;
}
.rc-mp .rc-mp-link,
.rc-mp2 .rc-mp-link,
.rc-mp3 .rc-mp-link {
  font-size: 14.5px;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}
.rc-mp-link:hover {
  opacity: 0.72;
}
.rc-mp-ears {
  display: grid;
  grid-template-columns: minmax(150px, 190px) minmax(0, 1fr) minmax(150px, 190px);
  gap: clamp(16px, 2vw, 28px);
  align-items: center;
  padding: 6px 0 12px;
}
.rc-mp-ear {
  display: grid;
  gap: 3px;
  padding: 10px 12px;
  border: 1px solid var(--foreground);
  font-size: 12.5px;
  line-height: 1.35;
}
.rc-mp-ear b {
  font-family: var(--dc-font-heading);
  font-size: 16px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
}
.rc-mp-ear span {
  color: var(--muted-foreground);
}
.rc-mp-ear-r {
  text-align: right;
}
.rc-mp-mast {
  position: relative;
  min-width: 0;
  text-align: center;
}
.rc-mp-ghost,
.rc-mp-name {
  font-family: var(--dc-font-heading);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  white-space: nowrap;
}
/* the masthead's measuring copy: set at 100px in a box of no size, so it never widens the page */
.rc-mp-ghost {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  overflow: hidden;
  font-size: 100px;
  line-height: 1;
  visibility: hidden;
  pointer-events: none;
}
.rc-mp-ghost > span {
  display: block;
  width: max-content;
}
.rc-mp-ghost > span > span,
.rc-mp-type {
  display: inline-block;
  white-space: pre;
}
.rc-mp-name {
  line-height: 0.98;
}
@media (prefers-reduced-motion: no-preference) {
  .rc-mp-type {
    transition: opacity 0.45s ease, transform 0.7s var(--rc-ease);
    transition-delay: calc(var(--i) * 34ms);
  }
  .rc-mp:not([data-ready]) .rc-mp-type {
    opacity: 0;
    transform: translateY(-0.22em);
  }
}

.rc-mp-dateline {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 18px;
  padding: 9px 0 8px;
  font-size: 13.5px;
}
.rc-mp-dateline::before,
.rc-mp-dateline::after {
  content: "";
  position: absolute;
  right: 0;
  left: 0;
  background: var(--foreground);
  transform-origin: 0 50%;
}
.rc-mp-dateline::before {
  top: 0;
  height: 3px;
}
.rc-mp-dateline::after {
  bottom: 0;
  height: 1px;
}
.rc-mp-date {
  font-weight: 600;
}
.rc-mp-dateline-mid {
  color: var(--muted-foreground);
  font-family: var(--dc-font-heading);
  font-size: 15px;
  font-style: italic;
}
@media (prefers-reduced-motion: no-preference) {
  .rc-mp-dateline::before,
  .rc-mp-dateline::after {
    transition: transform 1.1s var(--rc-ease) 0.3s;
  }
  .rc-mp:not([data-ready]) .rc-mp-dateline::before,
  .rc-mp:not([data-ready]) .rc-mp-dateline::after {
    transform: scaleX(0);
  }
}

/* the crawl: what is out and which doors are open, round and round */
.rc-mp-crawl {
  overflow: hidden;
  padding: 9px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13.5px;
  white-space: nowrap;
  mask-image: linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent);
}
.rc-mp-crawl-track,
.rc-mp-crawl-track > span {
  display: inline-flex;
}
.rc-mp-crawl-item {
  position: relative;
  padding-right: 44px;
}
.rc-mp-crawl-item::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 19px;
  width: 5px;
  height: 5px;
  background: currentColor;
  transform: translateY(-50%) rotate(45deg);
  opacity: 0.5;
}
@media (prefers-reduced-motion: no-preference) {
  .rc-mp-crawl-track {
    animation: rc-crawl 60s linear infinite;
  }
}
@keyframes rc-crawl {
  to { transform: translateX(-50%); }
}

.rc-mp-page {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  margin-top: 22px;
}
.rc-mp-main {
  min-width: 0;
  padding-right: clamp(20px, 2.6vw, 40px);
  border-right: 1px solid var(--border);
}
.rc-mp-side {
  display: grid;
  align-content: start;
  gap: 10px;
  min-width: 0;
  padding-left: clamp(20px, 2.6vw, 40px);
}
@media (prefers-reduced-motion: no-preference) {
  .rc-mp-main,
  .rc-mp-side {
    transition: clip-path 1.2s var(--rc-ease) 0.45s;
  }
  .rc-mp-side {
    transition-delay: 0.7s;
  }
  .rc-mp:not([data-ready]) .rc-mp-main,
  .rc-mp:not([data-ready]) .rc-mp-side {
    clip-path: inset(0 0 100% 0);
  }
}
.rc-mp-kicker {
  font-size: 13.5px;
  font-weight: 600;
}
.rc-mp-head {
  max-width: 14em;
  margin: 8px 0 18px;
  font-family: var(--dc-font-heading);
  font-size: clamp(2.6rem, 5.1vw, 4.9rem);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 0.96;
  text-wrap: balance;
}
.rc-mp-photo {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--muted);
}
.rc-mp-photo img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
}
.rc-mp-cap {
  margin-top: 9px;
  color: var(--muted-foreground);
  font-size: 13.5px;
}
.rc-mp-dishes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 10px;
  font-size: 13.5px;
}
.rc-mp-dishes span {
  color: var(--muted-foreground);
}
.rc-mp-dishes a {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}
.rc-mp-dishes a:hover {
  opacity: 0.72;
}
/* the print: the photograph comes up as a halftone whose dots grow until they close, in black first, then in color */
@media (prefers-reduced-motion: no-preference) {
  .rc-mp-photo:not([data-still]) img {
    mask-image: radial-gradient(circle, #000 var(--rc-dot), transparent calc(var(--rc-dot) + 0.6px));
    mask-size: 7px 7px;
    animation: rc-print 1.6s cubic-bezier(0.3, 0.6, 0.3, 1) 0.15s both;
  }
  .rc-mp-lead-in > :not(.rc-mp-fig) {
    animation: rc-ink 0.8s var(--rc-ease) both;
  }
}
@keyframes rc-print {
  0% { --rc-dot: 0px; filter: grayscale(1) contrast(1.2); }
  62% { --rc-dot: 5.2px; filter: grayscale(1) contrast(1.2); }
  100% { --rc-dot: 5.2px; filter: none; }
}
@keyframes rc-ink {
  from { clip-path: inset(0 0 100% 0); transform: translateY(-6px); }
  to { clip-path: inset(0 0 -10% 0); transform: none; }
}

.rc-mp-side-h {
  padding-bottom: 7px;
  border-bottom: 1.5px solid var(--foreground);
  font-family: var(--dc-font-heading);
  font-size: 23px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.1;
}
.rc-mp-side-h:not(:first-child) {
  margin-top: 16px;
}
.rc-mp-times .rc-mp-time-row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: baseline;
  width: 100%;
  padding: 9px 6px 9px 0;
  border-bottom: 1px solid var(--border);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.25s ease;
}
.rc-mp-times .rc-mp-time-row:hover,
.rc-mp-times .rc-mp-time-row[aria-current] {
  background: color-mix(in oklab, var(--foreground) 5%, transparent);
}
.rc-mp-times .rc-mp-time-row:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
.rc-mp-time {
  padding-left: 6px;
  font-family: var(--dc-font-heading);
  font-size: 22px;
  font-weight: var(--dc-heading-weight);
  line-height: 1;
}
.rc-mp-what {
  font-size: 14.5px;
  line-height: 1.3;
}
.rc-mp-time-row[aria-current] .rc-mp-what {
  font-weight: 600;
}
.rc-mp-stat {
  padding: 2px 9px;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.rc-mp-stat[data-stat="next"] {
  border-color: var(--foreground);
  background: var(--foreground);
  color: var(--background);
}
.rc-mp-doors li {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dotted var(--border);
  color: var(--muted-foreground);
  font-size: 14px;
}
.rc-mp-doors li[data-open] {
  color: var(--foreground);
}
.rc-mp-doors b {
  color: var(--foreground);
  font-weight: 600;
}
/* an open door: a solid dot with a slow ring; a closed one: a hollow ring */
.rc-mp-dot {
  position: relative;
  width: 8px;
  height: 8px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  opacity: 0.55;
}
[data-open] > .rc-mp-dot {
  background: currentColor;
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  [data-open] > .rc-mp-dot::after {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: 50%;
    background: currentColor;
    animation: rc-ping 2.4s ease-out infinite;
  }
}
@keyframes rc-ping {
  from { transform: scale(1); opacity: 0.45; }
  to { transform: scale(3); opacity: 0; }
}
.rc-mp-ad {
  display: grid;
  gap: 8px;
  margin-top: 14px;
  padding: 16px 18px 18px;
  border: 2px solid var(--foreground);
}
.rc-mp-ad-h {
  font-family: var(--dc-font-heading);
  font-size: 25px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.05;
}
.rc-mp-ad p:not(.rc-mp-ad-h) {
  font-size: 14px;
}
.rc-mp-ad .rc-mp-ad-btn {
  justify-self: start;
  height: 42px;
  margin-top: 4px;
  padding: 0 18px;
  font-size: 14.5px;
  font-weight: 600;
}

/* inside: the journal note in columns beside the three doors */
.rc-mp2 {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  margin: 0 var(--rc-pad);
  padding: 30px 0 clamp(40px, 5vw, 72px);
  border-top: 3px solid var(--foreground);
}
.rc-mp2-note {
  min-width: 0;
  padding-right: clamp(20px, 2.6vw, 40px);
  border-right: 1px solid var(--border);
}
.rc-mp2-head {
  max-width: 16em;
  margin: 8px 0 22px;
  font-family: var(--dc-font-heading);
  font-size: clamp(2rem, 3.6vw, 3.3rem);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1;
}
.rc-mp2-head a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}
.rc-mp2-cols {
  column-count: 2;
  column-gap: 34px;
  column-rule: 1px solid var(--border);
  font-size: 15.5px;
  line-height: 1.62;
}
.rc-mp2-cols p + p {
  margin-top: 0.8em;
}
.rc-mp2-cols p:first-child::first-letter {
  float: left;
  padding: 6px 9px 0 0;
  font-family: var(--dc-font-heading);
  font-size: 3.6em;
  font-weight: var(--dc-heading-weight);
  line-height: 0.78;
}
.rc-mp2-quote {
  margin: 26px 0 18px;
  padding-left: 16px;
  border-left: 3px solid var(--foreground);
  font-family: var(--dc-font-heading);
  font-size: clamp(1.3rem, 2vw, 1.7rem);
  font-weight: var(--dc-heading-weight);
  line-height: 1.2;
}
.rc-mp2-doors {
  display: grid;
  align-content: start;
  gap: 22px;
  min-width: 0;
  padding-left: clamp(20px, 2.6vw, 40px);
}
.rc-mp2-door {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  column-gap: 16px;
  align-content: start;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--border);
}
.rc-mp2-door-photo {
  grid-row: span 5;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--muted);
}
.rc-mp2-door-photo img {
  filter: grayscale(1) contrast(1.08);
  transition: filter 0.6s ease;
}
.rc-mp2-door:hover img {
  filter: none;
}
.rc-mp2-door h3 {
  font-family: var(--dc-font-heading);
  font-size: 23px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.1;
}
.rc-mp2-door p {
  color: var(--muted-foreground);
  font-size: 13.5px;
}
.rc-mp2-door .rc-mp2-pick {
  margin-top: 6px;
  color: var(--foreground);
  font-size: 12.5px;
}
@media (prefers-reduced-motion: no-preference) {
  .rc-mp2 {
    transition: clip-path 1.1s var(--rc-ease);
  }
  .rc-mp2[data-reveal="wait"] {
    clip-path: inset(0 0 100% 0);
  }
}

/* the back pages: notices and the journal's index */
.rc-mp3 {
  margin: 0 var(--rc-pad);
  padding: 30px 0 clamp(64px, 8vw, 110px);
  border-top: 3px solid var(--foreground);
}
.rc-mp3-h {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--foreground);
}
.rc-mp3-h h2 {
  font-family: var(--dc-font-heading);
  font-size: clamp(1.9rem, 3.4vw, 3rem);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1;
}
.rc-mp3-notices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 22px;
}
.rc-mp3-notice {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 16px 18px 18px;
  border: 1px solid var(--foreground);
}
.rc-mp3-notice:first-child {
  border-width: 2px;
}
.rc-mp3-notice-k {
  font-size: 12.5px;
  font-weight: 600;
}
.rc-mp3-notice h3 {
  font-family: var(--dc-font-heading);
  font-size: 24px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.08;
}
.rc-mp3-notice p {
  color: var(--muted-foreground);
  font-size: 14px;
}
.rc-mp3-notice .rc-mp-link {
  justify-self: start;
  margin-top: 4px;
  color: var(--foreground);
}
.rc-mp3-index li {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) auto;
  gap: 8px 28px;
  align-items: baseline;
  padding: 22px 0;
  border-bottom: 1px solid var(--border);
}
.rc-mp3-index time {
  color: var(--muted-foreground);
  font-size: 13px;
}
.rc-mp3-index h3 {
  font-family: var(--dc-font-heading);
  font-size: clamp(1.4rem, 2.4vw, 2rem);
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.1;
}
.rc-mp3-index h3 a:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}
.rc-mp3-index p {
  max-width: 42em;
  margin-top: 6px;
  color: var(--muted-foreground);
  font-size: 14px;
}

@media (max-width: 899px) {
  .rc-mp-ears {
    grid-template-columns: minmax(0, 1fr);
    padding: 4px 0 8px;
  }
  .rc-mp-ear,
  .rc-mp-dateline-mid {
    display: none;
  }
  .rc-mp-dateline {
    font-size: 12.5px;
  }
  .rc-mp-page,
  .rc-mp2 {
    grid-template-columns: minmax(0, 1fr);
  }
  .rc-mp-main,
  .rc-mp2-note {
    padding-right: 0;
    border-right: 0;
  }
  .rc-mp-side,
  .rc-mp2-doors {
    margin-top: 30px;
    padding-left: 0;
  }
  .rc-mp-head {
    margin: 6px 0 14px;
    font-size: clamp(2.2rem, 10vw, 3rem);
  }
  .rc-mp2-cols {
    column-count: 1;
  }
  .rc-mp3-notices {
    grid-template-columns: minmax(0, 1fr);
  }
  .rc-mp3-index li {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}
`
