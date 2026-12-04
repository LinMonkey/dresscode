#!/usr/bin/env node
// DressCode style check: finds the places where a page drifts from its DressCode theme, so an AI (or a
// person) can fix them before anyone looks. No dependencies; Node 18+.
//
//   node tools/style-check.mjs [projectDir] [--json] [--profile dresscode|shadcn] [--files-from list.txt]
//
// It reads .tsx/.jsx/.ts/.css under app/, components/ and src/ (not components/ui, which shadcn owns) and
// reports errors (break the dress code: fix them) and warnings (usually wrong: fix them or say why not).
// Exit code 1 when there is an error. --json prints the findings and the counts the benchmark uses.
//
// The rules grew out of the /check page for the retired Folio pack (lib/dress-check.ts, 8bef093) and are
// rewritten for the nine DressCode themes: theme colors only (shadcn's variables and --dc-*), the theme's
// display face on headings, flat fills, no capital eyebrows, no arrows after link or button text, no emoji,
// no fake window chrome, no invented proof. The AI kit (ai-kit/) installs this file as
// scripts/dresscode-check.mjs and tells the AI to run it after building a page.
//
// Profiles: "dresscode" when the project wears a DressCode theme (lib/dresscode-theme.ts or --dc-page in its
// CSS), else "shadcn" (stock shadcn/ui variables, no heading rule). --profile forces one.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"

const argv = process.argv.slice(2)
const flag = (name) => argv.includes(name)
const opt = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined)
if (flag("--help") || flag("-h")) {
  console.log("usage: node style-check.mjs [projectDir] [--json] [--profile dresscode|shadcn] [--files-from list.txt]")
  process.exit(0)
}
const optValues = new Set(["--profile", "--files-from"].map(opt).filter(Boolean))
const root = resolve(argv.find((a) => !a.startsWith("--") && !optValues.has(a)) ?? ".")
const asJson = flag("--json")

const SCAN_DIRS = ["app", "components", "src"]
const SKIP_DIRS = ["components/ui", "src/components/ui", "node_modules", ".next", "_bench", "public", "dist", "out"]
const read = (p) => readFileSync(p, "utf8")

// ---------------------------------------------------------------------------------------------
// Theme facts the rules need. Every theme's colors live in the project's own CSS; only these differ.
// dark: designed dark, so <html> carries class "dark". brutal: Pop, whose buttons get their ink outline from a
// dc-brutal wrapper.

const THEMES = {
  mono: { name: "Mono", heading: "Geist", headingWeights: "variable" },
  cobalt: { name: "Cobalt", heading: "Inter Tight", headingWeights: "variable" },
  matcha: { name: "Matcha", heading: "Fraunces", headingWeights: "variable" },
  harbor: { name: "Harbor", heading: "Manrope", headingWeights: "variable", dark: true },
  pop: { name: "Pop", heading: "Bricolage Grotesque", headingWeights: "variable", brutal: true },
  midnight: { name: "Midnight", heading: "Geist", headingWeights: "variable", dark: true },
  klein: { name: "Klein", heading: "Instrument Serif", headingWeights: "400 only" },
  sorbet: { name: "Sorbet", heading: "Plus Jakarta Sans", headingWeights: "variable" },
  hivis: { name: "Hi-Vis", heading: "Barlow Condensed", headingWeights: "500-700" },
}

function detect() {
  const lib = ["lib/dresscode-theme.ts", "src/lib/dresscode-theme.ts"].map((p) => join(root, p)).find(existsSync)
  const theme = lib ? /theme:\s*["']([a-z-]+)["']/.exec(read(lib))?.[1] : undefined
  const css = cssFiles().some((f) => /--dc-page\s*:/.test(read(f)))
  const forced = opt("--profile")
  const profile = forced ?? (lib || css ? "dresscode" : "shadcn")
  return { profile, theme: profile === "dresscode" ? theme ?? null : null }
}

// ---------------------------------------------------------------------------------------------
// Files

function walk(dir) {
  if (!existsSync(dir)) return []
  const rel = relative(root, dir).replace(/\\/g, "/")
  if (SKIP_DIRS.some((s) => rel === s || rel.startsWith(s + "/"))) return []
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return walk(p)
    return /\.(tsx|jsx|ts|css)$/.test(name) && !name.endsWith(".d.ts") ? [p] : []
  })
}
function cssFiles() {
  return SCAN_DIRS.flatMap((d) => walk(join(root, d))).filter((f) => f.endsWith(".css"))
}
function filesToCheck() {
  const list = opt("--files-from")
  if (list) {
    return read(list)
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => join(root, s))
      .filter(existsSync)
  }
  return SCAN_DIRS.flatMap((d) => walk(join(root, d)))
}

/** Blank out comments (keeping line breaks) so notes in comments don't count. Strings stay. */
function stripComments(src) {
  let out = ""
  let i = 0
  let quote = null
  while (i < src.length) {
    const c = src[i]
    const n = src[i + 1]
    if (quote) {
      out += c
      if (c === "\\") {
        out += n ?? ""
        i += 2
        continue
      }
      if (c === quote) quote = null
      i++
      continue
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c
      out += c
      i++
      continue
    }
    if (c === "/" && n === "/" && !/:$/.test(out)) {
      while (i < src.length && src[i] !== "\n") (out += " "), i++
      continue
    }
    if (c === "/" && n === "*") {
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) (out += src[i] === "\n" ? "\n" : " "), i++
      out += "  "
      i += 2
      continue
    }
    out += c
    i++
  }
  return out
}

// ---------------------------------------------------------------------------------------------
// Vocabulary

const PREFIX = "(?:bg|text|border|border-[trblxy]|ring|ring-offset|fill|stroke|from|via|to|outline|decoration|divide|placeholder|caret|accent|shadow)"
const SHADCN_TOKENS = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive",
  "destructive-foreground", "border", "input", "ring", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent",
  "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
]
const DC_COLORS = [
  "page", "surface", "ink", "muted", "line", "input", "primary", "primary-fg", "accent", "highlight", "highlight-fg", "danger",
  "band", "band-fg", "band-muted", "band-line", "band-edge", "band-primary", "band-primary-fg", "outline", "card-border",
]
const DC_OTHER = [
  "radius-card", "bw", "shadow", "font-heading", "font-body", "font-num", "heading-weight", "heading-tracking",
  // Motion tokens and the photo treatment (the AI kit's dresscode-motion.css, v3).
  "dur-fast", "dur", "dur-slow", "ease", "ease-wipe", "rise", "stagger", "lift", "zoom",
  "photo-radius", "photo-filter", "photo-tint", "photo-blend", "photo-grain", "photo-mat",
]
const DC_VARS = new Set([...DC_COLORS, ...DC_OTHER].map((v) => `--dc-${v}`))
const DC_CLASSES = new Set([
  "dc-theme", "dc-h", "dc-num", "dc-card", "dc-band", "dc-icon", "dc-brutal", "dc-flat", "dc-pill", "dc-pill-hl", "dc-pill-danger",
  "dc-pill-muted", "dc-pill-line", "dc-mark-highlighter", "dc-mark-accent", "dc-mark-muted", "dc-mark-italic",
  "dc-lift", "dc-photo", "dc-photo-frame",
])
const KNOWN_VARS = new Set([
  ...SHADCN_TOKENS.map((t) => `--${t}`),
  ...DC_VARS,
  "--radius", "--font-sans", "--font-mono", "--font-heading", "--font-serif",
])
const knownVar = (v) => KNOWN_VARS.has(v) || /^--(?:color|radius|font|shadow|tw|spacing|text|tracking|leading|animate|ease|breakpoint|container)-/.test(v)

const TOKEN_ALT = [...SHADCN_TOKENS, ...DC_COLORS.map((c) => `dc-${c}`)].sort((a, b) => b.length - a.length).join("|")
const OPACITY = "(?:\\/(?:\\d+|\\[[^\\]]+\\]|\\([^)]+\\)))?"
const reToken = new RegExp(`(?<![\\w-])${PREFIX}-(?:${TOKEN_ALT})${OPACITY}(?![\\w-])`, "g")
const reVarColor = new RegExp(`(?<![\\w-])${PREFIX}-(?:\\[(?:color:)?var\\((--[\\w-]+)\\)[^\\]]*\\]|\\((?:color:)?(--[\\w-]+)\\))`, "g")
const HUES = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const rePalette = new RegExp(`(?<![\\w-])(${PREFIX})-(?:(${HUES})-(\\d{2,3})|(black|white))${OPACITY}(?![\\w-])`, "g")
const reArbitrary = new RegExp(`(?<![\\w-])(${PREFIX})-\\[(?:#|rgb|hsl|oklch|oklab|lab\\(|lch\\(|color-mix)[^\\]]*\\]`, "g")
const reDcClass = /(?<![\w-])(?:(?:bg|text|border|border-[trblxy]|ring|fill|stroke|from|via|to|outline|decoration|divide|shadow)-)?dc-[a-z][a-z0-9-]*(?![\w-])/g
const reDcVar = /var\(\s*(--dc-[a-z0-9-]+)/g
const reInlineColor = /\b(?:color|background(?:Color)?|borderColor|fill|stroke|outlineColor|textDecorationColor)\s*:\s*["'`](?:#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(|(?:white|black|red|blue|green|gray|grey|purple|orange|yellow|pink)\b)/g
const reRawColor = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/
const reGradient = /(?<![\w-])bg-(?:gradient-to-[a-z]{1,2}|linear-(?:to-[a-z]{1,2}|\d+|\[[^\]]+\])|radial(?:-\[[^\]]+\])?|conic(?:-\[[^\]]+\])?)(?![\w-])/g
const reEmoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u
const reFontTheme = /(?<![\w-])(?:font-heading|font-sans|dc-h|dc-num)(?![\w-])|var\(\s*--(?:font-heading|font-sans|dc-font-(?:heading|body|num))\s*\)/g
const reFontOff = /(?<![\w-])(?:font-serif|font-mono)(?![\w-])|(?<![\w-])font-\[(?![^\]]*var\(--(?:font-heading|font-sans|dc-font-))[^\]]+\]|\bfontFamily\s*:\s*["'`][^"'`]+["'`]/g

/** The class string (between quotes) around column `at`. */
function classAt(line, at) {
  let a = at
  while (a > 0 && !/["'`]/.test(line[a - 1])) a--
  let b = at
  while (b < line.length && !/["'`]/.test(line[b])) b++
  return line.slice(a, b)
}

/** A theme color to use instead of a Tailwind palette color, as a hint for the fix. */
function colorHint(prefix, hue, shade, bw) {
  const s = bw === "white" ? 0 : bw === "black" ? 1000 : shade
  const neutral = bw || /^(slate|gray|zinc|neutral|stone)$/.test(hue)
  const red = /^(red|rose)$/.test(hue ?? "")
  const p = prefix.startsWith("border") || prefix === "divide" ? "border" : prefix
  if (/^(from|via|to)$/.test(p)) return "a flat theme fill (bg-background, bg-card, bg-muted or the band: dc-band)"
  if (p === "shadow") return "no colored shadow (dc-card carries the theme's shadow)"
  if (p === "ring" || p === "outline") return "ring-ring"
  if (neutral) {
    if (p === "bg") return s <= 50 ? "bg-background or bg-card" : s <= 300 ? "bg-muted" : "bg-primary or bg-foreground"
    if (p === "text") return s <= 200 ? "text-primary-foreground (on a dark fill)" : s <= 600 ? "text-muted-foreground" : "text-foreground"
    return s <= 300 ? "border-border" : "border-input"
  }
  if (red) return p === "bg" ? (s <= 200 ? "the dc-pill dc-pill-danger class" : "bg-destructive") : p === "text" ? "text-destructive" : "border-destructive"
  if (p === "bg") return s <= 200 ? "bg-dc-highlight (with text-dc-highlight-fg) or bg-muted" : "bg-primary"
  if (p === "text") return s <= 200 ? "text-primary-foreground (on a dark fill)" : "text-dc-accent or text-primary"
  return "border-border or border-primary"
}

// ---------------------------------------------------------------------------------------------
// The check

const ctx = detect()
const facts = ctx.theme ? THEMES[ctx.theme] : null
const themeLabel = ctx.profile === "dresscode" ? (facts?.name ?? "DressCode") : "stock shadcn/ui"
const baseUi = (() => {
  try {
    return /"style"\s*:\s*"base-/.test(read(join(root, "components.json")))
  } catch {
    return false
  }
})()

// dc-* class and keyframe names the project defines itself (in its CSS, or in a block's own <style>).
const definedDc = new Set(cssFiles().flatMap((f) => [...read(f).matchAll(/(?:\.|@keyframes\s+)(dc-[a-z0-9-]+)/g)].map((x) => x[1])))

// A global rule that puts h1–h3 in the heading face counts for every heading.
const headingRule = cssFiles().some((f) =>
  [...read(f).matchAll(/([^{}]*)\{([^{}]*)\}/g)].some(([, sel, body]) => /\bh[1-3]\b/.test(sel) && /--(?:dc-)?font-heading|font-heading/.test(body)),
)

const findings = []
const m = { colorTokens: 0, colorOff: 0, fontTheme: 0, fontOff: 0, headings: 0, headingsThemed: 0, bands: 0, fakeProof: 0 }
const add = (severity, rule, file, line, match, message) => findings.push({ severity, rule, file, line, match: String(match).trim().slice(0, 80), message })
const lineOf = (text, index) => text.slice(0, index).split("\n").length

const files = filesToCheck()
for (const file of files) {
  const rel = relative(root, file).replace(/\\/g, "/")
  const raw = read(file)
  if (file.endsWith(".css")) {
    checkCss(rel, raw)
    continue
  }
  const code = stripComments(raw)
  const lines = code.split("\n")
  const installedBlock = /(^|\/)components\/dresscode\//.test(rel)
  const localDc = new Set([...code.matchAll(/(?:\.|@keyframes\s+)(dc-[a-z0-9-]+)/g)].map((x) => x[1]))

  lines.forEach((line, i) => {
    const ln = i + 1
    // Colors
    m.colorTokens += (line.match(reToken) ?? []).length
    for (const v of line.matchAll(reVarColor)) {
      const name = v[1] ?? v[2]
      if (knownVar(name)) m.colorTokens++
      else if (name.startsWith("--dc-")) {
        m.colorOff++
        add("error", "dc-unknown", rel, ln, v[0], `${name} is not a DressCode variable. Use one of: ${DC_COLORS.map((c) => "--dc-" + c).join(", ")}.`)
      }
    }
    for (const p of line.matchAll(rePalette)) {
      m.colorOff++
      add("error", "color", rel, ln, p[0], `"${p[0]}" is not a ${themeLabel} color. Use ${colorHint(p[1], p[2], Number(p[3] ?? 0), p[4])}.`)
    }
    for (const a of line.matchAll(reArbitrary)) {
      m.colorOff++
      add("error", "color", rel, ln, a[0], `"${a[0]}" hard-codes a color. Use a theme color class (bg-primary, text-muted-foreground, bg-dc-band...) or var(--dc-*).`)
    }
    for (const c of line.matchAll(reInlineColor)) {
      m.colorOff++
      add("error", "inline-color", rel, ln, c[0], "A literal color in style={}. Use var(--primary), var(--dc-accent) and the like, or a theme class.")
    }
    if (ctx.profile === "dresscode") {
      for (const d of line.matchAll(reDcClass)) {
        if (/href=["']$/.test(line.slice(0, d.index))) continue // a <style href="dc-..."> tag
        const name = d[0].replace(/^(?:bg|text|border|border-[trblxy]|ring|fill|stroke|from|via|to|outline|decoration|divide|shadow)-/, "")
        const isColorUtil = d[0] !== name
        if (isColorUtil ? !DC_COLORS.includes(name.slice(3)) : !DC_CLASSES.has(name) && !localDc.has(name) && !definedDc.has(name)) {
          add("error", "dc-unknown", rel, ln, d[0], `"${d[0]}" is not part of DressCode. Classes: ${[...DC_CLASSES].join(", ")}; colors: bg-/text-/border-dc-{${DC_COLORS.join(",")}}.`)
        }
      }
      for (const v of line.matchAll(reDcVar)) {
        if (!DC_VARS.has(v[1])) add("error", "dc-unknown", rel, ln, v[1], `${v[1]} is not a DressCode variable.`)
      }
      m.bands += (line.match(/(?<![\w-])(?:dc-band|bg-dc-band)(?![\w-])/g) ?? []).length
    }

    // Fonts
    m.fontTheme += (line.match(reFontTheme) ?? []).length
    for (const f of line.matchAll(reFontOff)) {
      m.fontOff++
      if (/font-mono/.test(f[0])) add("warning", "font", rel, ln, f[0], "font-mono is not a theme face. Figures take dc-num (the theme's number face, tabular); keep mono for code only.")
      else if (/font-serif/.test(f[0])) add("warning", "font", rel, ln, f[0], "font-serif is the browser's serif, not the theme's. Headings take dc-h; keep font-serif only for a deliberate one-off such as a wordmark.")
      else add("error", "font", rel, ln, f[0], `"${f[0]}" sets a typeface outside the theme. Headings take dc-h, figures dc-num, everything else inherits the body face.`)
    }

    // Gradients
    for (const g of line.matchAll(reGradient)) {
      const cls = classAt(line, g.index)
      if (/(?<![\w-])bg-clip-text(?![\w-])/.test(cls) || /(?<![\w-])text-transparent(?![\w-])/.test(cls)) {
        add("error", "gradient-text", rel, ln, g[0], "Gradient text. Headlines are solid ink: text-foreground, or the theme's mark (dc-mark-*) on a key word.")
      } else if (new RegExp(`(?<![\\w-])(?:from|via|to)-(?:${HUES})-\\d`).test(cls)) {
        add("error", "gradient", rel, ln, g[0], "A gradient in palette colors. Fills are flat theme colors; the one colored area of a page is the band (dc-band).")
      } else {
        add("warning", "gradient", rel, ln, g[0], "A gradient fill. DressCode fills are flat; use bg-card, bg-muted or the band (dc-band) unless this is a subtle fade into the page.")
      }
    }

    // Capital eyebrows: all caps with wide tracking or mono
    for (const c of line.matchAll(/(?<![\w-])uppercase(?![\w-])/g)) {
      const cls = classAt(line, c.index)
      if (/(?<![\w-])(?:tracking-(?:wide|wider|widest|\[[^\]]+\])|font-mono)(?![\w-])/.test(cls)) {
        add("error", "eyebrow", rel, ln, cls, "An all-caps label (uppercase + wide tracking or mono). Write it in sentence case with normal tracking, e.g. text-sm font-medium text-muted-foreground, or drop it.")
      }
    }

    // Emoji, placeholder text, invented proof
    const emoji = reEmoji.exec(line)
    if (emoji) add("error", "emoji", rel, ln, emoji[0], "An emoji in the interface. Use a lucide-react icon, or nothing.")
    const lorem = /lorem ipsum/i.exec(line)
    if (lorem) add("error", "lorem", rel, ln, lorem[0], "Placeholder text. Write the real sentence.")
    {
      const proof =
        /\b\d[\d,.]*\s*[kKmM]?\+\s+(?:happy\s+|active\s+)?(?:users|customers|teams|companies|teachers|students|developers|businesses|people|studios|members|schools)\b/i.exec(line) ??
        /\b(?:trusted|loved|used)\s+by\s+(?:over\s+|more than\s+)?[\d,.]+/i.exec(line) ??
        /\b[1-5](?:\.\d)?\s*(?:\/|out of)\s*5\b/.exec(line) ??
        /[★☆]/.exec(line)
      if (proof) {
        m.fakeProof++
        add("warning", "proof", rel, ln, proof[0], "A user count, rating or star row. Keep it only if it is real and the user gave it to you; never invent proof.")
      }
    }
    // The blocks' sample product: Orbit until 12-04, Acme since (dresscode-ui 2dd45c6).
    const demo = installedBlock && /\b(?:Orbit|Acme)\b/.exec(line)
    if (demo) add("warning", "demo-copy", rel, ln, demo[0], `Leftover demo copy from the block (${demo[0]} is the sample product). Replace it with the user's product.`)

    // Images and motion (kit v3): photos come from the library, motion from the kit's parts.
    if (ctx.profile === "dresscode") {
      const ext = /\bsrc\s*=\s*\{?\s*["'`](?:https?:)?\/\/[^"'`]+/.exec(line)
      if (ext) add("error", "outside-image", rel, ln, ext[0], 'An image from another site. Use a library photo: <Photo id="..." /> from @/components/dresscode/photo (see references/photos.md).')
      const lib = /from\s+["'](?:framer-motion|motion\/react|gsap|animejs|react-spring|@react-spring\/web|aos)["']/.exec(line)
      if (lib) add("warning", "motion-lib", rel, ln, lib[0], "An animation library. Use the DressCode motion parts (Enter, Reveal, Stagger, StackedCards, CountUp, dc-lift) from @/components/dresscode/motion: they follow the theme's timing and reduced motion.")
      const loud = /(?<![\w-])animate-(?:bounce|ping|pulse)(?![\w-])/.exec(line)
      if (loud) add("warning", "motion-loud", rel, ln, loud[0], "A looping animation on content. Motion is quiet: no bounces, pings or pulses (a loading skeleton may pulse).")
      // Kit v4: counting figures only on landing pages; the stack only on landing pages.
      const appPage = /(?:^|\/)(?:dashboard|settings|pricing|admin|account|billing)(?:\/|\.|-|$)|\/\(app\)\//i.test(rel)
      if (appPage && /<CountUp\b/.test(line)) add("error", "countup-app", rel, ln, "<CountUp", "A counting figure outside a landing page. In the app and on pricing pages every figure is right on the first frame: show the value itself in dc-num.")
      if (appPage && /<StackedCards\b/.test(line)) add("warning", "stack-app", rel, ln, "<StackedCards", "Stacked cards belong to a landing page (one section at most). Here, use a plain grid.")
      // Kit v4.2: the stack is only for the How it works steps (the 12-04 Klein re-check: stacked feature rows
      // read as a pile of overlapping text).
      if (/(?:^|\/)features-[\w-]+\.tsx$/.test(rel) && /<StackedCards\b/.test(line)) add("warning", "stack-features", rel, ln, "<StackedCards", "Stacked cards on the features. The stack is only for the How it works steps; features go in alternating rows (features-rows) or a plain grid with Stagger.")
    }

    // Radius and shadow
    for (const r of line.matchAll(/(?<![\w-])rounded(?:-[trblse]{1,2})?-\[(\d+(?:\.\d+)?)(px|rem)\]/g)) {
      if ((r[2] === "rem" ? Number(r[1]) * 16 : Number(r[1])) <= 8) continue
      add("warning", "radius", rel, ln, r[0], "A fixed corner. Corners follow the theme: rounded-md / rounded-lg for controls, rounded-card or dc-card for cards.")
    }
    for (const s of line.matchAll(/(?<![\w-])shadow-(?:xl|2xl|\[(?![^\]]*var\()[^\]]+\])(?![\w-])/g)) {
      add("warning", "shadow", rel, ln, s[0], "A heavy shadow. dc-card carries the theme's own shadow; elsewhere use a hairline border.")
    }

    // Base UI buttons have no asChild
    if (baseUi && /\basChild\b/.test(line)) {
      add("error", "as-child", rel, ln, "asChild", 'This project\'s shadcn/ui is built on Base UI: there is no asChild. Use render, e.g. <Button render={<Link href="/pricing" />}>See pricing</Button> (add nativeButton={false} when it renders a link).')
    }
  })

  if (ctx.profile === "dresscode" && (code.match(/<StackedCards\b/g) ?? []).length > 1) {
    add("warning", "stack-twice", rel, 1, "<StackedCards", "More than one stacked-cards section. A page gets one at most; make the others plain grids (Stagger).")
  }

  // A button pushed to the bottom of a card with mt-auto and no padding: in the tallest card of the row (and
  // on a phone, where the cards stack) it touches whatever is above it (seen in the 12-04 Klein tests).
  if (ctx.profile === "dresscode") {
    for (const b of code.matchAll(/<(?:Button|Link|a)\b/g)) {
      const head = code.slice(b.index, b.index + 500)
      const end = head.search(/\n\s*>|\/?>\s*\n|<\/(?:Button|Link|a)>/)
      const cls = /\bclassName=(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`])/.exec(end > 0 ? head.slice(0, end + 2) : head)
      const c = cls && (cls[1] ?? cls[2] ?? cls[3])
      if (!c || !/(?<![\w:-])mt-auto(?![\w-])/.test(c) || /(?<![\w:-])pt-(?:[1-9]|\[)/.test(c)) continue
      const ln = code.slice(0, b.index).split("\n").length
      add("warning", "card-gap", rel, ln, c, "A button or link pushed down with mt-auto and no gap: in the tallest card (and on a phone) it touches the text above it. Wrap it: <div className=\"mt-auto pt-6\"><Button …/></div> (a margin such as mt-6 loses to mt-auto).")
    }
  }

  // Kit v4.2.3: a grid that only sets its columns from a breakpoint up (lg:grid-cols-2) has one auto-sized column
  // on a phone, and that column grows to its widest child. A photo with a height (h-full, min-h-*) turns that
  // height into a width through its ratio and pushes the column past the card; overflow-hidden then cuts the
  // text off (the 12-04 8-theme run: the closing cta-product on Matcha, Harbor and Midnight). grid-cols-1 keeps
  // the column inside the box.
  if (ctx.profile === "dresscode") {
    for (const g of code.matchAll(/\bclassName=(?:"([^"]*)"|'([^']*)'|\{\s*(?:cn\(\s*)?["'`]([^"'`]*)["'`])/g)) {
      const toks = (g[1] ?? g[2] ?? g[3]).split(/\s+/)
      if (!toks.includes("grid") || !toks.some((t) => /^(?:sm|md|lg|xl|2xl):grid-cols-/.test(t)) || toks.some((t) => /^grid-cols-/.test(t))) continue
      const ln = code.slice(0, g.index).split("\n").length
      add("warning", "grid-phone", rel, ln, toks.filter((t) => t === "grid" || /grid-cols-/.test(t)).join(" "), "A grid with columns only from a breakpoint up. On a phone its one column grows to its widest child (a photo with a height, a wide picture) and the text gets cut off. Add grid-cols-1: grid grid-cols-1 lg:grid-cols-2.")
    }
  }

  // Headings: the theme's display face
  for (const h of code.matchAll(/<h([1-3])\b([^>]*)>([\s\S]{0,300}?)<\/h\1>/g)) {
    const attrs = h[2]
    // Screen-reader-only headings and small UI headings (a card's title at 13–18px) are not display type.
    if (/(?<![\w-])sr-only(?![\w-])/.test(attrs)) continue
    if (!/[A-Za-z]{2}|\{/.test(h[3].replace(/<[^>]*>/g, ""))) continue // a logo, no words
    if (/(?<![\w-])text-(?:xs|sm|base|\[(?:1[0-8]|[0-9])px\])(?![\w-])/.test(attrs) && !/(?<![\w-])(?:sm|md|lg|xl):text-(?!xs\b|sm\b|base\b)/.test(attrs)) continue
    m.headings++
    const themed = /(?<![\w-])(?:dc-h|font-heading)(?![\w-])/.test(attrs) || /(?<![\w-])(?:dc-h|font-heading)(?![\w-])/.test(h[3]) || headingRule
    if (themed) m.headingsThemed++
    if (ctx.profile !== "dresscode") continue
    const ln = lineOf(code, h.index)
    if (!themed) {
      add("error", "heading-face", rel, ln, `<h${h[1]}`, `<h${h[1]}> is not in ${facts?.name ?? "the theme"}'s display face${facts ? ` (${facts.heading})` : ""}. Add the dc-h class: it sets the face, weight and tracking.`)
    } else {
      const weight = /(?<![\w-])font-(?:medium|semibold|bold|extrabold|black)(?![\w-])/.exec(attrs)
      if (weight) {
        if (facts?.headingWeights === "400 only") add("error", "heading-weight", rel, ln, weight[0], `${facts.heading} has one weight (400): ${weight[0]} makes the browser fake a bold. Remove it; dc-h sets the weight.`)
        else add("warning", "heading-weight", rel, ln, weight[0], "dc-h already sets the theme's heading weight; remove the font-weight class unless you mean it.")
      }
    }
  }

  // Images need alt text
  for (const img of code.matchAll(/<(img|Image)\b([^>]*?)\/?>/g)) {
    if (!/\balt\s*=/.test(img[2])) add("error", "alt", rel, lineOf(code, img.index), `<${img[1]}`, 'An image without alt text. Describe it, or alt="" if it is decoration.')
  }

  // Arrows after link or button text
  for (const a of code.matchAll(/→|&rarr;|\\u2192/g)) add("error", "arrow", rel, lineOf(code, a.index), "→", "An arrow character after a label. Write the label alone: \"See pricing\", not \"See pricing →\".")
  for (const el of code.matchAll(/<(Button|Link|a)\b[^>]*>([\s\S]{0,400}?)<\/\1>/g)) {
    const inner = el[2]
    const icon = /<(ArrowRight|ArrowUpRight|MoveRight|ArrowRightIcon|ChevronRight|ChevronsRight)\b/.exec(inner)
    if (icon && /[A-Za-z]{2}/.test(inner.slice(0, icon.index).replace(/<[^>]*>/g, ""))) {
      add("error", "arrow", rel, lineOf(code, el.index + el[0].indexOf(icon[0])), icon[1], `An arrow icon (${icon[1]}) after a ${el[1] === "Button" ? "button" : "link"} label. Remove it; the label says where it goes.`)
    }
  }

  // Fake window chrome: three tiny round dots close together
  const dot = /(?:size-(?:2|2\.5|3)\b|h-(?:2|2\.5|3) w-(?:2|2\.5|3)\b)[^"'`]*rounded-full|rounded-full[^"'`]*(?:size-(?:2|2\.5|3)\b|h-(?:2|2\.5|3) w-(?:2|2\.5|3)\b)/
  const dots = lines.map((t, i) => (dot.test(t) ? i : -1)).filter((i) => i >= 0)
  const tripled = dots.some((i, k) => dots[k + 2] !== undefined && dots[k + 2] - i <= 6)
  const mapped = dots.some((i) => /\[\s*["'][^"']*["']\s*,\s*["'][^"']*["']\s*,\s*["'][^"']*["']\s*\]\.map/.test(lines.slice(Math.max(0, i - 3), i + 1).join(" ")))
  if (tripled || mapped) add("error", "window-dots", rel, dots[0] + 1, "rounded-full", "Three dots like a browser window's buttons. Show the product itself, without fake window chrome.")

  if (ctx.profile === "dresscode") {
    const bands = (code.match(/(?<![\w-])(?:dc-band|bg-dc-band)(?![\w-])/g) ?? []).length
    if (bands > 1) add("warning", "bands", rel, 1, `${bands} bands`, "More than one colored band in this file. A DressCode page has at most one band (dc-band); the rest sits on the page color and cards.")
  }
}

function checkCss(rel, raw) {
  const code = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
  for (const d of code.matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)) {
    const [, prop, value] = d
    if (!reRawColor.test(value)) continue
    const ln = lineOf(code, d.index)
    if (prop.startsWith("--")) {
      if (knownVar(prop)) continue
      m.colorOff++
      add("error", "css-color", rel, ln, `${prop}: ${value}`, `A new color variable (${prop}) outside the theme. Use the theme's own variables (--primary, --dc-accent, --dc-band...).`)
    } else {
      m.colorOff++
      add("error", "css-color", rel, ln, `${prop}: ${value}`, "A literal color in CSS. Use var(--...) from the theme.")
    }
  }
}

// Project-wide: the wrapper Pop needs, and the mode a dark theme is designed in. These look at every file of
// the project (even with --files-from), since the wrapper often sits in a layout.
if (ctx.profile === "dresscode" && facts) {
  const tsx = SCAN_DIRS.flatMap((d) => walk(join(root, d))).filter((f) => /\.(tsx|jsx)$/.test(f))
  const layout = ["app/layout.tsx", "src/app/layout.tsx", "app/layout.jsx"].find((p) => existsSync(join(root, p)))
  if (facts.brutal && !tsx.some((f) => /(?<![\w-])dc-brutal(?![\w-])/.test(stripComments(read(f))))) {
    add("error", "brutal-wrapper", layout ?? "app", 1, "dc-brutal", `${facts.name}'s ink outlines and hard shadows on buttons need the wrapper: <div className="dc-theme dc-brutal"> around every page or layout.`)
  }
  if (facts.dark && layout) {
    const src = stripComments(read(join(root, layout)))
    const html = /<html\b[^>]*>/.exec(src)?.[0] ?? ""
    const dark = /className\s*=\s*[{"'`][^>]*(?<![\w-])dark(?![\w-])/.test(html) || /(?:defaultTheme|forcedTheme)\s*=\s*["'{]\s*["']?dark/.test(src)
    if (!dark) add("error", "dark-mode", layout, lineOf(src, Math.max(0, src.indexOf("<html"))), "<html", `${facts.name} is designed dark: put className="dark" on <html> (or next-themes defaultTheme="dark").`)
  }
}

// ---------------------------------------------------------------------------------------------
// Report

const errors = findings.filter((f) => f.severity === "error")
const warnings = findings.filter((f) => f.severity === "warning")
const pct = (a, b) => (a + b ? Math.round((a / (a + b)) * 1000) / 10 : null)
const byRule = {}
for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1
const report = {
  profile: ctx.profile,
  theme: ctx.theme,
  files: files.length,
  errors: errors.length,
  warnings: warnings.length,
  byRule,
  metrics: {
    ...m,
    colorShare: pct(m.colorTokens, m.colorOff),
    fontShare: pct(m.fontTheme, m.fontOff),
    themeShare: pct(m.colorTokens + m.fontTheme, m.colorOff + m.fontOff),
    headingShare: m.headings ? Math.round((m.headingsThemed / m.headings) * 1000) / 10 : null,
    globalHeadingRule: headingRule,
  },
  findings,
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(`DressCode style check: ${themeLabel}, ${files.length} files`)
  const byFile = new Map()
  for (const f of findings) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f])
  for (const [file, list] of byFile) {
    console.log(`\n${file}`)
    for (const f of list.sort((a, b) => a.line - b.line)) console.log(`  ${String(f.line).padStart(4)}  ${f.severity === "error" ? "error  " : "warning"}  ${f.rule.padEnd(14)} ${f.message}`)
  }
  const M = report.metrics
  console.log(
    `\n${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.` +
      ` Theme colors ${M.colorShare ?? "-"}% (${m.colorTokens} of ${m.colorTokens + m.colorOff}), theme fonts ${M.fontShare ?? "-"}%` +
      (ctx.profile === "dresscode" ? `, headings in the display face ${m.headingsThemed} of ${m.headings}.` : "."),
  )
  console.log(errors.length ? "Fix every error, then run this again." : warnings.length ? "No errors. Fix the warnings, or keep them for a reason you can name." : "Clean.")
}
process.exit(errors.length ? 1 : 0)
