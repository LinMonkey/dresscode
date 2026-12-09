// The boutique home's book (book.tsx) and its back pages (BookBack in home-sections.tsx): two pages and a gutter,
// the leaf that turns, the cover. One number, --bk-p, is where a turn is (0 = this spread, 1 = the next); the leaf's
// angle and every shadow are drawn from it. Every color is a theme variable, so the book wears any theme.

/** On a phone or an upright tablet the book is one page: the photograph on top, the words under it. */
export const BOOK_PHONE = "(max-width: 767px), (max-width: 1023px) and (orientation: portrait)"

export const BOOK_CSS = `
@property --bk-p { syntax: "<number>"; inherits: true; initial-value: 0; }

.re-root { --bk-side: 16px; --bk-side-half: 16px; }
@media (min-width: 640px) { .re-root { --bk-side: 24px; --bk-side-half: 24px; } }
/* The header's own edge (1280 wide, 32 in): on a box the page's width, and on a box half as wide. */
@media (min-width: 1024px) { .re-root { --bk-side: max(32px, calc((100% - 1280px) / 2 + 32px)); --bk-side-half: max(32px, calc(100% - 608px)); } }

.bk-spread { position: relative; height: 100svh; min-height: 640px; max-height: 1080px; padding-top: 72px; background: var(--background); user-select: none; -webkit-user-select: none; touch-action: pan-y; }
.bk-spread.is-moving { transition: --bk-p 1.25s cubic-bezier(0.62, 0.04, 0.24, 1); }
/* The book opens on the first visit: the cover turns over by itself (without script too). */
.bk-spread.is-opening { animation: bk-open 1.3s 0.6s cubic-bezier(0.62, 0.04, 0.24, 1) both; }
@keyframes bk-open { from { --bk-p: 0; } to { --bk-p: 1; } }
/* The masthead is a strip of paper, so a page lifting toward you passes under it. */
.bk-spread > header { background: var(--background); }
.bk-book { position: relative; height: 100%; perspective: 3200px; }
.bk-half { position: absolute; top: 0; bottom: 0; width: 50%; overflow: hidden; }
.bk-l { left: 0; }
.bk-r { right: 0; cursor: grab; }
.bk-page { position: absolute; inset: 0; }

/* The left page: the residence in words. */
.bk-text { display: grid; grid-template-rows: auto 1fr auto; padding: 24px clamp(28px, 4vw, 72px) 24px var(--bk-side-half); background: var(--background); color: var(--foreground); }
.bk-text p { margin: 0; }
.bk-run { font-family: var(--dc-font-heading); font-size: 19px; font-style: italic; color: var(--muted-foreground); }
.bk-body { align-self: center; max-width: 36rem; padding-bottom: 36px; }
.bk-no { margin-bottom: 20px !important; font-size: 14px; color: var(--muted-foreground); }
.bk-addr { margin: 0; font-size: clamp(3rem, 6vw, 6.4rem); line-height: 0.94; }
.bk-sum { max-width: 24em; margin-top: 26px !important; font-size: 18px; line-height: 1.5; }
.bk-specs { margin-top: 10px !important; font-size: 15px; color: var(--muted-foreground); }
.bk-links { display: flex; flex-wrap: wrap; gap: 12px 28px; margin-top: 30px !important; }
.re-root .bk-link { font-size: 16px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px; text-decoration-color: color-mix(in oklab, currentColor 38%, transparent); transition: text-decoration-color 0.2s; }
.re-root .bk-link:hover { text-decoration-color: currentColor; }
.re-root .bk-link-quiet { color: var(--muted-foreground); }
.bk-folio { display: flex; justify-content: space-between; gap: 20px; margin: 0; font-size: 13px; font-variant-numeric: tabular-nums; color: var(--muted-foreground); }
.bk-folio-l { justify-content: flex-end; padding-block: 8px; }

/* The cover, in the band. */
.bk-cover { display: grid; grid-template-rows: auto 1fr auto; justify-items: center; padding: 40px 32px; text-align: center; }
.bk-cover p { margin: 0; }
.bk-cover-top { font-family: var(--dc-font-heading); font-size: 22px; font-style: italic; }
.bk-cover-title { align-self: center; font-size: clamp(3.4rem, 8vw, 8.4rem); line-height: 0.9; }
.bk-cover-sub { font-size: 15px; color: var(--muted-foreground); }

/* The right page: the photograph, edge to edge. */
.bk-photo { background: var(--muted); }
.bk-photo img { position: absolute; inset: 0; pointer-events: none; -webkit-user-drag: none; }
.bk-photo::after { content: ""; position: absolute; inset: auto 0 0; height: 140px; background: linear-gradient(to top, rgb(0 0 0 / 0.38), transparent); pointer-events: none; }
.bk-folio-r { position: absolute; right: var(--bk-side-half); bottom: 24px; left: clamp(28px, 4vw, 72px); z-index: 1; color: #fff; text-shadow: 0 1px 12px rgb(0 0 0 / 0.45); }
/* A dog-eared corner says the page turns; it lifts now and then, and under the pointer. */
.bk-curl { position: absolute; right: 0; bottom: 0; z-index: 2; width: var(--bk-c, 40px); height: var(--bk-c, 40px);
  background: linear-gradient(135deg, transparent 49.5%, rgb(0 0 0 / 0.22) 50%, transparent 58%), linear-gradient(135deg, color-mix(in oklab, var(--background) 82%, var(--foreground)) 0%, var(--background) 49.5%, transparent 50%);
  transition: width 0.4s cubic-bezier(0.2, 0.7, 0.2, 1), height 0.4s cubic-bezier(0.2, 0.7, 0.2, 1); }
.bk-r:hover .bk-curl { --bk-c: 72px; }
.is-turning .bk-curl { display: none; }

/* The leaf: the right page's photograph on its front, the next residence's words on its back. */
.bk-leaf { position: absolute; top: 0; bottom: 0; left: 50%; z-index: 3; width: 50%; transform-origin: 0 50%; transform: rotateY(calc(var(--bk-p) * -180deg)); transform-style: preserve-3d; pointer-events: none; }
.bk-face { position: absolute; inset: 0; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.bk-back { transform: rotateY(180deg); }
.bk-face::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.bk-front::after { background: linear-gradient(to left, rgb(0 0 0 / calc(var(--bk-p) * 0.55)), rgb(0 0 0 / calc(var(--bk-p) * 0.2)) 70%, rgb(255 255 255 / calc(var(--bk-p) * 0.08))); }
.bk-back::after { background: linear-gradient(to left, rgb(0 0 0 / calc((1 - var(--bk-p)) * 0.5)), rgb(0 0 0 / calc((1 - var(--bk-p)) * 0.28)) 45%, transparent); }
/* The shadow the lifting leaf throws on the page under it. */
.bk-cast { position: absolute; inset: 0; z-index: 2; opacity: 0; pointer-events: none; background: linear-gradient(to right, transparent 50%, rgb(0 0 0 / calc(var(--bk-p) * (1 - var(--bk-p)) * 1.3)) 50%, transparent 82%); }
.is-turning .bk-cast { opacity: 1; }
/* The gutter. */
.bk-spine { position: absolute; top: 0; bottom: 0; left: 50%; z-index: 4; width: 120px; translate: -50% 0; pointer-events: none;
  background: linear-gradient(to right, transparent 0, rgb(0 0 0 / 0.04) 24%, rgb(0 0 0 / 0.15) 46%, rgb(0 0 0 / 0.3) 50%, rgb(255 255 255 / 0.12) 50.8%, rgb(0 0 0 / 0.09) 56%, transparent 100%); }

/* The stand at the foot of the left page: back, where you are, forward. */
.bk-stand { position: absolute; bottom: 14px; left: calc(var(--bk-side) - 8px); z-index: 6; display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px; background: color-mix(in oklab, var(--background) 90%, transparent); color: var(--foreground);
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.45), 0 0 0 1px color-mix(in oklab, var(--foreground) 10%, transparent); backdrop-filter: blur(10px); }
.re-root .bk-turn { width: 36px; height: 36px; border-radius: 999px; }
.bk-count { min-width: 52px; font-size: 14px; font-variant-numeric: tabular-nums; text-align: center; }

@media (prefers-reduced-motion: no-preference) {
  .bk-r:not(:hover) .bk-curl { animation: bk-peek 6.5s 2.4s cubic-bezier(0.3, 0, 0.2, 1) infinite; }
  .bk-spread:not(.is-turning) .bk-r .bk-photo img { animation: bk-settle 2.2s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
}
@media (prefers-reduced-motion: reduce) {
  .bk-spread.is-opening { animation: none; --bk-p: 1 !important; }
}
@keyframes bk-peek { 0%, 78%, 100% { width: 40px; height: 40px; } 86% { width: 92px; height: 92px; } }
@keyframes bk-settle { from { scale: 1.06; } }

/* The back pages: the director's foreword on the left, recent sales on the right. */
.bk-backpages { position: relative; display: grid; grid-template-columns: 1fr 1fr; min-height: min(100svh, 980px); border-top: 1px solid var(--border); background: var(--background); }
.bk-backpages .bk-half { position: relative; display: grid; grid-template-rows: auto 1fr auto; width: auto; overflow: visible; }
.bk-fore { padding: 24px clamp(28px, 4vw, 72px) 24px var(--bk-side-half); }
.bk-soldpage { padding: 24px var(--bk-side-half) 24px clamp(28px, 4vw, 72px); }
.bk-backpages .bk-soldpage { grid-template-rows: auto auto auto auto 1fr auto; }
.bk-quote { align-self: center; max-width: 13em; margin: 0; font-size: clamp(2.2rem, 3.8vw, 3.8rem); font-style: italic; line-height: 1.05; }
.bk-sign { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 40px; margin: 0 0 36px; }
.bk-sign-who { display: flex; align-items: center; gap: 16px; }
.bk-sign-pic { width: 56px; height: 70px; overflow: hidden; }
.bk-sign-name { display: block; font-size: 16px; }
.bk-sign-role { display: block; font-size: 14px; color: var(--muted-foreground); }
.bk-stats { display: flex; gap: 28px; margin: 0; }
.bk-stats dd { margin: 0; }
.bk-stat { display: block; font-family: var(--dc-font-heading); font-size: 26px; line-height: 1; }
.bk-stat-k { display: block; margin-top: 4px; font-size: 13px; color: var(--muted-foreground); }
.bk-soldtitle { margin: 64px 0 20px; font-size: clamp(2rem, 3.2vw, 3rem); line-height: 1; }
.bk-soldlist { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--border); }
.bk-soldrow { display: grid; grid-template-columns: 112px minmax(0, 1fr); grid-template-rows: auto auto; column-gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--border); }
.bk-soldpic { grid-row: span 2; width: 112px; height: 74px; overflow: hidden; }
.bk-soldaddr { align-self: end; font-size: clamp(1.4rem, 1.9vw, 1.8rem); line-height: 1.05; }
.bk-soldrow:hover .bk-soldaddr { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
.bk-soldmeta { align-self: start; margin-top: 4px; font-size: 14px; color: var(--muted-foreground); }
.bk-bookline { max-width: 30em; margin: 26px 0 0; font-size: 15px; color: var(--muted-foreground); }
.bk-backpages .bk-links { margin: 18px 0 0 !important; }
.bk-folio-end { justify-content: flex-end; align-self: end; }

.bk-tb { display: none; }
@media ${BOOK_PHONE} {
  .bk-tb { display: grid; }
  .bk-spread { min-height: 600px; max-height: none; }
  .bk-book { perspective: 1500px; }
  .bk-half { width: 100%; }
  .bk-r { top: 0; bottom: auto; height: 53%; }
  .bk-l { top: 53%; bottom: 0; }
  .bk-leaf { bottom: auto; left: 0; width: 100%; height: 53%; }
  .bk-back > * { visibility: hidden; }
  .bk-back { background: color-mix(in oklab, var(--background) 92%, var(--foreground)); }
  .bk-cast { bottom: auto; height: 53%; background: linear-gradient(to right, rgb(0 0 0 / calc(var(--bk-p) * (1 - var(--bk-p)) * 1.4)), transparent 60%); }
  .bk-spine, .bk-folio { display: none; }
  .bk-text { grid-template-rows: 1fr; padding: 20px var(--bk-side) 76px; }
  .bk-run { display: none; }
  .bk-body { align-self: start; padding: 0; }
  .bk-no { margin-bottom: 10px !important; }
  .bk-addr { font-size: clamp(2.3rem, 10.6vw, 3.2rem); }
  .bk-sum { margin-top: 14px !important; font-size: 16px; }
  .bk-links { margin-top: 18px !important; }
  .is-turning .bk-ta { opacity: calc(1 - var(--bk-p) * 2); }
  .is-turning .bk-tb { opacity: calc(var(--bk-p) * 2 - 1); }
  /* The cover lies over the photograph only, so the first home's words are there from the start. */
  .bk-spread.is-opening .bk-tb { opacity: 1; }
  .bk-stand { right: 12px; bottom: 14px; left: auto; }
  .bk-backpages { grid-template-columns: 1fr; }
  .bk-fore, .bk-soldpage { padding: 40px var(--bk-side); }
  .bk-backpages .bk-folio { display: none; }
  .bk-quote { font-size: clamp(2rem, 8.4vw, 2.6rem); margin-top: 20px; }
  .bk-sign { margin: 28px 0 0; }
  .bk-soldtitle { margin-top: 0; }
  .bk-soldrow { grid-template-columns: 88px minmax(0, 1fr); column-gap: 14px; }
  .bk-soldpic { width: 88px; height: 60px; }
}
`
