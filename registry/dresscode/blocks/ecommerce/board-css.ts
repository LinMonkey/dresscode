// The brand home's board (board.tsx), added to the page once by the store's frame (shell.tsx).
// With motion the board is pinned while you scroll: the loose board is laid out here from each picture's spot
// (--wx/--wy/--ww/--wt on a wide screen, --px/--py/--pw/--pt on a phone, --r its shape), so it stands before
// the script runs; once the script has measured the page (data-placed) it moves the pictures itself. --tidy
// (0 loose, 1 in the grid) and --head (the headline, 1 to 0) come from the scroll.
// With reduced motion nothing pins or flies: the headline stands over the pictures in a plain grid, all CSS.
export const BOARD_CSS = `
.ec-board { --tidy: 0; --head: 1; --ec-ease: cubic-bezier(0.2, 0.7, 0.2, 1); position: relative; }
.ec-board-head { text-align: center; }
.ec-board-title { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
.ec-board-tile { display: block; }
.ec-board-tile:focus-visible { outline: 2px solid var(--ring); outline-offset: 4px; border-radius: var(--dc-radius-card); }
.ec-board-in { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; border-radius: var(--dc-radius-card); }
.ec-board-in img { display: block; width: 100%; height: 100%; object-fit: cover; }
.ec-board-note { display: flex; align-items: flex-end; width: 100%; height: 100%; padding: clamp(14px, 1.4vw, 22px); font-size: clamp(1.15rem, 1.7vw, 1.6rem); line-height: 1.05; }
.ec-board-label { position: absolute; left: 12px; bottom: 12px; padding: 0.3rem 0.65rem; border-radius: 999px; background: var(--background); color: var(--foreground); font-size: 14px; font-weight: 600; }
.ec-board-tile[data-note] .ec-board-label { display: none; }
@media (max-width: 767px) {
  .ec-board-tile[data-phone="off"], .ec-board-grid [data-phone="off"] { display: none; }
  .ec-board-label { left: 8px; bottom: 8px; font-size: 13px; }
}

@media (prefers-reduced-motion: no-preference) {
  .ec-board { height: 240svh; }
  .ec-board-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; }
  .ec-board-head { position: absolute; left: 50%; top: 46%; z-index: 3; width: min(92vw, 52rem); opacity: var(--head); transform: translate(-50%, -50%) translateY(calc((1 - var(--head)) * -50px)) scale(calc(0.94 + 0.06 * var(--head))); }
  .ec-board[data-gone] .ec-board-head { visibility: hidden; }
  .ec-board-title { position: absolute; left: 0; right: 0; top: 5svh; opacity: clamp(0, calc(var(--tidy) * 3 - 2), 1); transform: translateY(calc((1 - var(--tidy)) * 24px)); }
  .ec-board:not([data-tidy]) .ec-board-title { visibility: hidden; }
  .ec-board-grid { position: absolute; left: 0; right: 0; top: calc(5svh + 3.6rem); bottom: 5svh; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 16px; visibility: hidden; }
  .ec-board-tile { --x: var(--wx); --y: var(--wy); --w: var(--ww); --t: var(--wt); position: absolute; left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); z-index: 1; width: calc(var(--w) * 1%); aspect-ratio: var(--r); translate: -50% -50%; rotate: calc(var(--t) * 1deg); will-change: transform; }
  .ec-board[data-placed] .ec-board-tile { left: 0; top: 0; aspect-ratio: auto; translate: none; rotate: none; }
  .ec-board-tile:hover { z-index: 4; }
  .ec-board-in { box-shadow: 0 calc(24px * (1 - var(--tidy))) calc(48px * (1 - var(--tidy))) -18px rgb(0 0 0 / 0.38); transition: transform 0.5s var(--ec-ease); animation: ec-pin 0.9s var(--ec-ease) backwards; }
  .ec-board-tile:hover .ec-board-in { transform: rotate(calc(var(--tilt, calc(var(--t) * 1deg)) * -1)) scale(1.05); }
  .ec-board-in img { transition: transform 0.8s var(--ec-ease); }
  .ec-board-tile:hover .ec-board-in img { transform: scale(1.04); }
  .ec-board-label { opacity: var(--tidy); transform: translateY(calc((1 - var(--tidy)) * 8px)); transition: opacity 0.3s ease, transform 0.3s ease; }
  .ec-board-tile:hover .ec-board-label, .ec-board-tile:focus-visible .ec-board-label { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: no-preference) and (max-width: 767px) {
  .ec-board { height: 230svh; }
  .ec-board-head { top: 47%; }
  .ec-board-tile { --x: var(--px); --y: var(--py); --w: var(--pw); --t: var(--pt); }
  .ec-board-grid { top: calc(4svh + 3.2rem); bottom: 3svh; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: 12px; }
}
@keyframes ec-pin { from { opacity: 0; transform: translateY(28px) scale(0.92); } }

@media (prefers-reduced-motion: reduce) {
  .ec-board-stage { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; max-width: 1320px; margin: 0 auto; padding: 2.5rem 1rem 0; }
  .ec-board-head, .ec-board-title { grid-column: 1 / -1; }
  .ec-board-head { margin: 0 auto 1.5rem; }
  .ec-board-title { padding: 0; }
  .ec-board-grid { display: none; }
  .ec-board-tile { aspect-ratio: 4 / 5; }
}
@media (prefers-reduced-motion: reduce) and (min-width: 640px) { .ec-board-stage { padding-inline: 1.5rem; } }
@media (prefers-reduced-motion: reduce) and (min-width: 1024px) { .ec-board-stage { padding-inline: 2rem; } }
@media (prefers-reduced-motion: reduce) and (max-width: 767px) {
  .ec-board-stage { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
}
`
