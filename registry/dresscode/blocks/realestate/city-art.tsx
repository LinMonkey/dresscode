// The city map's drawing: a poster map of Port Avery in the theme's colors. The sea is the theme's band color (the
// box the drawing sits in), the land is the page, and the neighborhoods are named on it. Every map on the site draws
// this: the home page's first screen, search, the neighborhoods and a listing's own map (map.tsx, city-hero.tsx).
// It is drawn in map units, 1600 x 1000; a listing's `at` (data.ts) is in % of that, so (50, 50) is (800, 500).
// The land runs on well past the right edge and the sea past the others, so the map fills a box of any shape.
// To draw your own city, change the points below (LAND is the coast, walked clockwise from the far east) and move
// the listings' and neighborhoods' `at` onto it.
import { useId } from "react"

import { BRAND, HOODS } from "./data"

type P = [number, number]

export const MAP_W = 1600
export const MAP_H = 1000
/** The land's box in map units (west, north, east, south, down to the bay's name), so a map can fit the city into
 *  its frame. */
export const LAND_BOX = { x1: 730, y1: 110, x2: 1650, y2: 925 }

const r1 = (n: number) => Math.round(n * 10) / 10

/** A closed line through the points, as drawn: short straight stretches, like a surveyed coast. */
const line = (pts: P[]) => `M${pts.map(([x, y]) => `${x} ${y}`).join("L")}Z`

/** A smooth open path through the points (Catmull-Rom as cubic Béziers). */
function smooth(pts: P[]) {
  const n = pts.length
  const at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))]
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`
  }
  return d
}

/** The points with one more point on each short stretch, on the smooth curve through them (closed). */
function between(pts: P[]) {
  const n = pts.length
  const out: P[] = []
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]]
    out.push(p1)
    if (Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) > 400) continue
    out.push([r1((-p0[0] + 9 * p1[0] + 9 * p2[0] - p3[0]) / 16), r1((-p0[1] + 9 * p1[1] + 9 * p2[1] - p3[1]) / 16)])
  }
  return out
}

/** The same points with each stretch broken into three and nudged across it, so the coast is not a drawn curve.
 *  Deterministic (a sine hash, not Math.random), so the server and the browser draw the same line. */
function rough(pts: P[], amp: number, seed = 0) {
  const out: P[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % n]
    out.push(pts[i])
    const len = Math.hypot(x2 - x1, y2 - y1)
    if (len < 8 || len > 400) continue
    const nx = -(y2 - y1) / len
    const ny = (x2 - x1) / len
    for (const t of [1 / 3, 2 / 3]) {
      const h = Math.sin((i * 3 + t * 7 + seed * 101) * 12.9898) * 43758.5453
      const o = (h - Math.floor(h) - 0.5) * 2 * amp * Math.min(1, len / 60)
      out.push([r1(x1 + (x2 - x1) * t + nx * o), r1(y1 + (y2 - y1) * t + ny * o)])
    }
  }
  return out
}

// Port Avery: a peninsula reaching west into the sea, the mainland hills (Bellmont) to the east, a deep bay cut into
// the south shore with the piers of Harbor Point.
const LAND = line(
  rough(
    rough(
      between([
        [3600, 150],
        [1700, 150],
        [1620, 136],
        [1560, 160],
        [1500, 140],
        [1420, 112],
        [1360, 128],
        [1300, 150],
        [1240, 140],
        [1180, 108],
        [1120, 118],
        [1080, 148],
        [1020, 150],
        [980, 170],
        [930, 176],
        [900, 206],
        [862, 214],
        [840, 244],
        [816, 276],
        [800, 316],
        [792, 360],
        [770, 392],
        [760, 440],
        [748, 500],
        [744, 560],
        [750, 620],
        [764, 672],
        [782, 712],
        [812, 744],
        [850, 758],
        [900, 770],
        [960, 778],
        [1020, 790],
        [1060, 800],
        [1088, 786],
        [1100, 756],
        [1108, 720],
        [1124, 688],
        [1150, 662],
        [1184, 652],
        [1224, 660],
        [1252, 680],
        [1268, 708],
        [1290, 736],
        [1320, 760],
        [1360, 786],
        [1400, 812],
        [1450, 826],
        [1520, 836],
        [1580, 850],
        [1660, 860],
        [2000, 870],
        [3600, 880],
      ]),
      6,
    ),
    2.4,
    1,
  ),
)
const ISLAND = line(
  rough(
    rough(
      [
        [1236, 846],
        [1268, 838],
        [1300, 852],
        [1292, 874],
        [1254, 880],
        [1226, 868],
      ],
      4,
    ),
    1.6,
    2,
  ),
)
const PIERS = [
  [1262, 690],
  [1278, 714],
  [1298, 740],
  [1326, 764],
].map(([x, y]) => `M${x} ${y} l-38 14`)
const RIVER = smooth([
  [912, 196],
  [896, 244],
  [874, 284],
  [868, 322],
  [846, 352],
  [822, 374],
  [802, 400],
  [774, 410],
])
const ROADS = [
  smooth([
    [820, 300],
    [910, 256],
    [1060, 222],
    [1250, 200],
    [1420, 206],
    [1700, 232],
    [3600, 240],
  ]),
  smooth([
    [756, 566],
    [900, 528],
    [1050, 482],
    [1250, 458],
    [1450, 474],
    [1700, 506],
    [3600, 520],
  ]),
  smooth([
    [1104, 130],
    [1090, 350],
    [1116, 500],
    [1150, 600],
    [1172, 650],
  ]),
]

/** The drawing, filling its box (position the box; the drawing runs on past it). Labels name the neighborhoods. */
export function CityArt({ labels = true }: { labels?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg className="re-map-art" viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true">
      <defs>
        <pattern id={`${id}w`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-11)">
          <path d="M0 0H26M0 0V26" className="re-map-street" />
        </pattern>
        <pattern id={`${id}e`} width="30" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(19)">
          <path d="M0 0H30M0 0V22" className="re-map-street" />
        </pattern>
        <clipPath id={`${id}c`}>
          <path d={LAND} />
        </clipPath>
      </defs>
      <path d={LAND} className="re-map-shallows" />
      <path d={ISLAND} className="re-map-shallows" />
      <path d={LAND} className="re-map-land" />
      {PIERS.map((d) => (
        <path key={d} d={d} className="re-map-pier" />
      ))}
      <path d={ISLAND} className="re-map-land re-map-coast" />
      <g clipPath={`url(#${id}c)`}>
        {/* Two street grids, turned against each other where the old town meets the newer east side. */}
        <path d="M0 0H1236L1092 1000H0Z" fill={`url(#${id}w)`} />
        <path d="M1236 0H3600V1000H1092Z" fill={`url(#${id}e)`} />
        {ROADS.map((d) => (
          <path key={d} d={d} className="re-map-road" />
        ))}
        <path d={RIVER} className="re-map-river" />
      </g>
      <path d={LAND} className="re-map-coast" />
      {labels ? (
        <>
          {HOODS.map((h) => (
            <text key={h.slug} x={(h.at[0] * MAP_W) / 100} y={(h.at[1] * MAP_H) / 100} className="re-map-hood">
              {h.name}
            </text>
          ))}
          <text x="1236" y="912" className="re-map-water">
            {BRAND.city} Bay
          </text>
        </>
      ) : null}
    </svg>
  )
}
