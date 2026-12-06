// The city map's look: the drawing (city-art.tsx), the price tags, the home page's first screen (city-hero.tsx)
// and the map on search, the neighborhoods and a listing (map.tsx). RealEstateRoot puts it in the page.
// Every color is a theme variable: the sea is the band (--dc-band), the land is the page (--background), lines and
// names are the page's ink (--dc-ink), the tags are the page's primary (--dc-primary). Not in a layer on purpose:
// these rules restyle stock shadcn/ui controls and must win over their utilities. Everything that starts hidden
// for the opening is inside a no-preference query, so with reduced motion nothing is hidden and nothing moves.

/** When the words stack over the map and the card docks under it: phones, and tablets held upright. */
export const STACKED = "(max-width: 899px), (orientation: portrait) and (max-width: 1199px)"

export const CITY_CSS = `
.re-map {
  --re-land: var(--background);
  --re-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  background: var(--dc-band);
}
.dark .re-map {
  --re-land: color-mix(in oklab, var(--background) 92%, var(--dc-ink));
}
.re-map-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.re-map-shallows {
  fill: none;
  stroke: color-mix(in oklab, var(--dc-band-fg) 13%, transparent);
  stroke-width: 38;
  stroke-linejoin: round;
}
.re-map-land { fill: var(--re-land); }
.re-map-street {
  fill: none;
  stroke: color-mix(in oklab, var(--dc-ink) 10%, transparent);
  stroke-width: 1.4;
}
.re-map-pier {
  fill: none;
  stroke: var(--re-land);
  stroke-width: 7;
}
.re-map-road {
  fill: none;
  stroke: color-mix(in oklab, var(--dc-ink) 16%, var(--re-land));
  stroke-width: 7;
  stroke-linecap: round;
}
.re-map-river {
  fill: none;
  stroke: var(--dc-band);
  stroke-width: 6;
  stroke-linecap: round;
}
.re-map-coast {
  fill: none;
  stroke: color-mix(in oklab, var(--dc-ink) 32%, var(--re-land));
  stroke-width: 1.6;
}
.re-map-land.re-map-coast { fill: var(--re-land); }
.re-map-hood {
  fill: color-mix(in oklab, var(--dc-ink) 52%, var(--re-land));
  font-family: var(--dc-font-heading);
  font-size: 22px;
  font-weight: var(--dc-heading-weight);
  letter-spacing: var(--dc-heading-tracking);
  text-anchor: middle;
}
.re-map-water {
  fill: color-mix(in oklab, var(--dc-band-fg) 64%, var(--dc-band));
  font-family: var(--dc-font-heading);
  font-size: 25px;
  font-style: italic;
  letter-spacing: 0.03em;
  text-anchor: middle;
}

/* The price tags: the page's primary, the one in focus in the page's ink, sold homes outlined. */
.re-root .re-tag {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 30px;
  min-width: 0;
  margin-bottom: 7px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
  font-family: var(--dc-font-body);
  font-size: 13.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.4);
  transition: background-color 0.25s, color 0.25s, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.re-root .re-tag::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  width: 10px;
  height: 10px;
  background: inherit;
  transform: translate(-50%, -6px) rotate(45deg);
}
.re-root .re-tag:hover {
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
  transform: translateY(-3px);
}
.re-root .re-tag[aria-pressed="true"],
.re-root .re-tag[data-on] {
  background: var(--dc-ink);
  color: var(--background);
  transform: translateY(-3px) scale(1.14);
}
.re-root [data-status="sold"] > .re-tag:not([aria-pressed="true"]):not([data-on]) {
  background: var(--re-land);
  color: var(--dc-ink);
  box-shadow: inset 0 0 0 1.5px var(--dc-ink), 0 4px 12px -4px rgb(0 0 0 / 0.3);
}
.re-root [data-status="sold"] > .re-tag:not([aria-pressed="true"]):not([data-on])::after {
  box-shadow: inset -1.5px -1.5px 0 var(--dc-ink);
}
.dc-brutal .re-root .re-tag,
.re-root.dc-brutal .re-tag {
  box-shadow: 2px 2px 0 var(--dc-ink);
  outline: 1.5px solid var(--dc-ink);
}

/* ---- The map on search, the neighborhoods and a listing (map.tsx) ---- */

/* The map's frame: the land's box (--fx, --fy at its middle, --fw x --fh map units) fitted into the box. */
.re-map-frame {
  --k: min(calc(100cqw / var(--fw)), calc(100cqh / var(--fh)));
  position: absolute;
  top: calc(50% - var(--fy) * var(--k));
  left: calc(50% - var(--fx) * var(--k));
  width: calc(1600 * var(--k));
  height: calc(1000 * var(--k));
  transform-origin: calc(var(--fx) * var(--k)) calc(var(--fy) * var(--k));
}

/* ---- The home page's first screen (city-hero.tsx) ---- */

.re-city {
  --re-gutter: 16px;
  --re-left: max(var(--re-gutter), calc((100% - 1280px) / 2 + var(--re-gutter)));
  position: relative;
  height: max(660px, min(100svh, 1100px));
  overflow: hidden;
  isolation: isolate;
}
@media (min-width: 640px) { .re-city { --re-gutter: 24px; } }
@media (min-width: 1024px) { .re-city { --re-gutter: 32px; } }
.re-city > header { z-index: 20; }
.re-city-map {
  position: absolute;
  inset: 0;
}
.re-city-stage {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 16 / 10;
}
.re-city-pins {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.re-city-pin {
  position: absolute;
  z-index: 2;
  transform: translate(-50%, -100%);
  transition: opacity 0.35s ease, transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s;
}
.re-city-pin:has([aria-pressed="true"]) { z-index: 4; }
.re-city-pin:not([data-shown]) {
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, -100%) scale(0.6);
  transition: opacity 0.3s ease, transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s 0.4s;
}

/* The card that travels with the tour, beside the tag in focus. */
.re-root .re-city-card {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 6;
  display: block;
  width: clamp(248px, 26vw, 316px);
  padding: 0;
  text-decoration: none;
  box-shadow: 0 28px 60px -26px rgb(0 0 0 / 0.5), 0 2px 6px rgb(0 0 0 / 0.12);
}
.re-city-card::before {
  content: "";
  position: absolute;
  top: var(--notch, 50%);
  left: 0;
  width: 14px;
  height: 14px;
  background: var(--card);
  transform: translate(-50%, -50%) rotate(45deg);
}
.re-city-card[data-side="left"]::before { left: 100%; }
.re-city-card[data-side="below"]::before { top: 0; left: var(--notch); }
.re-city-card[data-side="above"]::before { top: 100%; left: var(--notch); }
.dc-brutal .re-root .re-city-card,
.re-root.dc-brutal .re-city-card { box-shadow: 4px 4px 0 var(--dc-ink); }
.re-city-card-photo {
  position: relative;
  display: block;
  margin: 6px 6px 0;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  border-radius: max(2px, calc(var(--dc-radius-card) - 5px));
  background: var(--muted);
}
.re-city-card-photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.re-city-card-badge {
  position: absolute;
  top: 9px;
  left: 9px;
}
.re-city-card-text {
  display: grid;
  gap: 1px;
  padding: 11px 15px 14px;
}
.re-city-card-price {
  font-family: var(--dc-font-heading);
  font-size: 25px;
  font-weight: var(--dc-heading-weight);
  font-variant-numeric: tabular-nums;
  letter-spacing: var(--dc-heading-tracking);
  line-height: 1.15;
}
.re-city-card-address {
  font-size: 15px;
  font-weight: 600;
}
.re-city-card-specs {
  color: var(--muted-foreground);
  font-size: 13px;
}

/* The words on the sea, lined up with the header's brand. */
.re-city-copy {
  position: absolute;
  top: 50%;
  left: var(--re-left);
  z-index: 8;
  width: max-content;
  max-width: min(46vw, 560px);
  transform: translateY(-44%);
}
.re-city-copy h1 { margin: 0; }
.re-city-kicker {
  display: block;
  margin-bottom: 14px;
  color: var(--muted-foreground);
  font-size: 19px;
  font-weight: 500;
  line-height: 1.35;
}
.re-city-name {
  display: block;
  font-family: var(--dc-font-heading);
  font-size: clamp(84px, 11.4vw, 178px);
  font-weight: var(--dc-heading-weight);
  letter-spacing: calc(var(--dc-heading-tracking) - 0.01em);
  line-height: 0.86;
}
.re-city-line {
  display: block;
  margin-bottom: -0.12em;
  padding-bottom: 0.12em;
  overflow: hidden;
}
.re-city-line > span {
  display: block;
  white-space: nowrap;
}
.re-city-intro {
  max-width: 24em;
  margin: 26px 0 0;
  color: var(--muted-foreground);
  font-size: 17px;
  line-height: 1.5;
}
.re-root .re-city-status {
  gap: 4px;
  margin-top: 28px;
  padding: 4px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--dc-band-fg) 11%, transparent);
}
.re-root .re-city-status-item {
  height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  color: var(--dc-band-fg);
  font-size: 14.5px;
  font-weight: 600;
}
.re-city-status-item b {
  margin-left: 4px;
  font-variant-numeric: tabular-nums;
  font-weight: inherit;
  opacity: 0.62;
}
.re-root .re-city-status-item:hover {
  background: color-mix(in oklab, var(--dc-band-fg) 12%, transparent);
  color: var(--dc-band-fg);
}
.re-root .re-city-status-item[aria-pressed="true"] {
  background: var(--dc-band-fg);
  color: var(--dc-band);
}
.re-city-list {
  display: inline-block;
  margin-top: 20px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in oklab, var(--dc-band-fg) 40%, transparent);
  text-underline-offset: 5px;
  transition: text-decoration-color 0.2s;
}
.re-city-list:hover { text-decoration-color: currentColor; }

/* Phone and upright tablet: the words on top, the map under them with a camera on the home in focus, the card docked. */
@media ${STACKED} {
  .re-city {
    display: flex;
    flex-direction: column;
    height: max(700px, 100svh);
  }
  .re-city-copy {
    position: relative;
    top: auto;
    left: auto;
    width: auto;
    max-width: none;
    padding: 88px var(--re-gutter) 0;
    transform: none;
  }
  .re-city-kicker {
    margin-bottom: 8px;
    font-size: 16px;
  }
  .re-city-intro,
  .re-city-list { display: none; }
  .re-root .re-city-status { margin-top: 18px; }
  .re-root .re-city-status-item {
    height: 34px;
    padding: 0 12px;
    font-size: 13.5px;
  }
  .re-city-map {
    position: relative;
    inset: auto;
    flex: 1;
    min-height: 360px;
    overflow: hidden;
  }
  .re-root .re-city-dock {
    position: absolute;
    top: auto;
    right: 12px;
    bottom: 16px;
    left: 12px;
    display: grid;
    grid-template-columns: 118px minmax(0, 1fr);
    align-items: center;
    width: auto;
    max-width: 560px;
  }
  .re-city-dock::before { display: none; }
  .re-city-dock .re-city-card-photo { margin: 6px; }
  .re-city-dock .re-city-card-text { padding: 6px 12px 6px 4px; }
  .re-city-dock .re-city-card-price { font-size: 21px; }
  .re-city-dock .re-city-card-address {
    overflow: hidden;
    font-size: 14px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .re-city-dock .re-city-card-badge { display: none; }
}

/* The opening, in three beats: the city's name rises, the tags drop onto the map, the card opens. Then the card
   travels from home to home, and the photograph inside it changes as it goes. */
@media (prefers-reduced-motion: no-preference) {
  .re-city .re-map-art { transition: opacity 0.8s ease; }
  .re-city:not([data-ready]) .re-map-art { opacity: 0; }
  .re-city-kicker,
  .re-city-intro,
  .re-root .re-city-status,
  .re-city-list { transition: opacity 0.6s ease, transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .re-city-intro { transition-delay: 0.35s; }
  .re-root .re-city-status,
  .re-city-list { transition-delay: 0.45s; }
  .re-city:not([data-ready]) :is(.re-city-kicker, .re-city-intro, .re-city-status, .re-city-list) {
    opacity: 0;
    transform: translateY(14px);
  }
  .re-city-line > span { transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .re-city-line + .re-city-line > span { transition-delay: 0.08s; }
  .re-city:not([data-ready]) .re-city-line > span { transform: translateY(105%); }
  .re-city:not([data-ready]) .re-city-pin {
    opacity: 0;
    transform: translate(-50%, calc(-100% - 16px)) scale(0.7);
  }
  .re-city-stage .re-city-card { transition: transform 0.85s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.5s ease 1.05s; }
  .re-city:not([data-ready]) .re-city-card { opacity: 0; }
  .re-city-card-photo img { animation: re-city-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .re-city-card-text { animation: re-city-text 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .re-city-stage { transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .re-map-frame.re-map-glide { transition: transform 0.3s ease-out; }
}
@keyframes re-city-in { from { opacity: 0; transform: scale(1.04); } }
@keyframes re-city-text { from { opacity: 0; transform: translateY(6px); } }
`
