import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "pen-marks",
  title: "Pen Marks",
  description:
    "Hand-drawn marks for shadcn/ui that draw themselves on your real text: circles, underlines, highlights, strike-throughs, boxes, ticks and notes with arrows, drawn once they come into view or as the page scrolls. The pen comes from your theme: its color, its weight and its nib.",
  keywords: ["hand drawn annotation react", "rough notation react", "text highlight animation", "animated underline react", "scroll text annotation", "shadcn highlight text"],
  seo: { heading: "Pen Marks", title: "Pen Marks: Hand-Drawn Text Annotations for React" },
  variants: [
    {
      id: "landing",
      title: "Landing page",
      description: "A first screen marked up when it comes into view: a circled word, a highlight, a struck-out price with a note and an arrow, ticks and a boxed button.",
      height: 620,
      narrowHeight: 980,
      layout: "top",
    },
    {
      id: "scroll",
      title: "Drawn as you scroll",
      description: "A pinned section whose marks follow the scroll: down to draw them, back up to rub them out. Scroll inside the preview.",
      height: 600,
      narrowHeight: 860,
      layout: "top",
    },
    {
      id: "review",
      title: "Editor's review",
      description: "A draft with a phrase struck out, the point highlighted, a word circled and margin notes with arrows, which move under their paragraph on phones.",
      height: 600,
      narrowHeight: 860,
      layout: "top",
    },
    {
      id: "pens",
      title: "Four pens",
      description: "The same sentence in a felt tip, a fountain pen, a chisel marker and a ballpoint, set with the pen prop.",
      height: 520,
      narrowHeight: 900,
      layout: "top",
    },
  ],
  usage: {
    code: `import { Mark, PenMarks } from "@/components/ui/pen-marks"

export function Hero() {
  return (
    <PenMarks>
      <h1>
        Write it once. <Mark kind="circle">Everyone</Mark> reads the same page.
      </h1>
      <p>
        Comments sit <Mark kind="underline">next to the sentence they are about</Mark>.
      </p>
    </PenMarks>
  )
}`,
    notes: [
      "The install command above writes components/ui/pen-marks.tsx and adds no packages. Wrap a section in PenMarks and the words you want marked in Mark. kind is circle, underline, highlight, strike, box, check or arrow; an arrow points at the element whose id you pass as to.",
      'trigger="view" (the default) draws everything once the section is in view; once={false} rubs it out when it leaves and draws it again when it comes back. trigger="scroll" follows the scroll both ways. trigger="manual" draws as far as progress (0 to 1) says, and useScrollProgress gives you that number for a tall section with sticky content, as in the scroll example.',
      "Marks with the same order are drawn together, the others in the order they appear. A ref gives you replay() to draw it all again.",
      "The pen is read from your theme's variables: ink in --primary (or --foreground when the primary is too pale), the highlighter in --dc-highlight or a wash of the primary, the weight from the display face, a chisel nib for sharp corners and a round one for soft ones. pen={{ color, highlight, width, nib, shadow }} overrides any of it. Switch the theme or the mode and the marks are redrawn in the new pen.",
      "Ticks go in the margin to the left of their line, so leave about 1.75rem of room (pl-7), and give a circled word a little room on each side (mx-2). Wrap one section at a time rather than the whole page: the two canvases are as big as the section.",
    ],
  },
  a11y: [
    "The marks are drawn on two canvases hidden from screen readers, so they add nothing to read and the text keeps its meaning without them.",
    "Put the meaning in the markup too: a struck-out old price in a del element, a highlight in a mark element when it matters, as the examples do.",
    "The canvases ignore the pointer, so every link and button under a mark still works.",
    "With reduced motion turned on, every mark is drawn at once and nothing moves; a scrubbed section can drop its tall scroll space with motion-reduce utilities, as the scroll example does.",
  ],
  faq: [
    {
      q: "How is this different from Rough Notation?",
      a: "Rough Notation draws sketchy SVG shapes around elements in colors you set by hand. Pen Marks draws on the words themselves, one line at a time, in a pen your theme chooses (color, weight and nib), can follow the scroll both ways, adds ticks and notes with arrows, and installs into your project as one React file with the shadcn CLI.",
    },
    {
      q: "Does it work with my own shadcn/ui theme?",
      a: "Yes. It reads the stock variables (--primary, --foreground, --background, --radius), so any shadcn/ui theme works. A DressCode theme adds the highlight color, the display face's weight and the outline shadow.",
    },
    {
      q: "Can it draw as the user scrolls?",
      a: 'Yes. trigger="scroll" ties the drawing to where the section is in the window, and trigger="manual" with useScrollProgress pins a section while it is drawn. Both rub the marks out again when the page scrolls back.',
    },
    {
      q: "Does it follow line breaks and resizing?",
      a: "Yes. Each mark is measured from the text it wraps, line by line, and measured again when the section resizes, the fonts load or the theme changes.",
    },
    {
      q: "Will it slow the page down?",
      a: "It draws only while the marks are moving: a short animation when the section comes into view, or a redraw per frame while the page scrolls through it. There is no animation loop the rest of the time.",
    },
  ],
}

export default meta
