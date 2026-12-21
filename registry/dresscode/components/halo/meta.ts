import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "halo",
  title: "Halo",
  description:
    "An animated glowing border for shadcn/ui: your theme's colors turn round the edge of a card, a button or a field, with a soft bloom outside it, or a single beam of light runs round it. The colors, the corners, the weight and the pace come from your theme.",
  keywords: ["animated border", "glowing border css", "animated gradient border", "border glow react", "border light animation", "shadcn glowing card"],
  seo: { heading: "Halo", title: "Halo: Animated Glowing Border for React and shadcn/ui" },
  variants: [
    {
      id: "pricing",
      title: "The plan you recommend",
      description: "A pricing table where only the recommended plan wears the halo, so the eye lands on it. The colors turning round it are the theme's own.",
      height: 560,
      narrowHeight: 1180,
    },
    {
      id: "assistant",
      title: "While the AI is writing",
      description:
        "An answer card that glows while the answer is being written and lets the light fade when it is done, set with the active prop. Ask again to watch it come back.",
      height: 420,
      narrowHeight: 520,
    },
    {
      id: "search",
      title: "A field with focus",
      description: "The beam runs round a search field while it has focus and stops when you leave it. Click the field or press / in the preview.",
      height: 340,
      narrowHeight: 360,
      layout: "top",
    },
    {
      id: "beam",
      title: "Beam on a card, a pill and a button",
      description: 'variant="beam": one light with a tail running round each element at the same pace, keeping its length round the corners.',
      height: 380,
      narrowHeight: 560,
    },
  ],
  usage: {
    code: `import { Halo } from "@/components/ui/halo"

export function ProPlan() {
  return (
    <div className="relative rounded-xl border bg-card p-6">
      <Halo />
      <h3>Pro</h3>
      <p>$24 a month</p>
    </div>
  )
}`,
    notes: [
      "The install command above writes components/ui/halo.tsx and adds no packages. Put <Halo /> inside the element it lights: it fills the element, follows its corners and sits on its edge.",
      "The element needs relative, and nothing that clips the outside of it: shadcn's Card has overflow-hidden, so give it overflow-visible as the examples do. Buttons, badges and input groups work as they are once they are relative (InputGroup already is).",
      'variant="ring" (the default) turns the theme\'s colors round the edge with a soft bloom outside; variant="beam" runs one light with a tail round it. active turns it on and off with a fade: tie it to focus, to a request in flight or to the plan you recommend. speed changes the pace (2 is twice as fast), and colors takes your own, first to last.',
      "The look is read from your theme's variables: the colors are --primary and the theme's other strong colors (--dc-highlight, --dc-accent, --dc-band, --ring), with the highlight leading when the primary is black or grey. The width follows --dc-bw, a theme with flat offset shadows (--dc-shadow, like Pop) gets hard color blocks with the same shadow, a dark page gets a glow, and a light that would vanish on its card gets an outline in the theme's ink. Switch the theme or the mode and it follows.",
      "It pauses while it is off screen, and the bloom never shows inside the element, so it works on see-through cards and fields.",
    ],
  },
  a11y: [
    "The halo is decoration and hidden from screen readers. Whatever it points at should say so in text too, like the Most popular badge or the Writing the answer line in the examples.",
    "It ignores the pointer, so everything under it still works.",
    "With reduced motion turned on, the light stays still: the ring is there without turning, the beam stays parked.",
  ],
  faq: [
    {
      q: "How is it drawn?",
      a: "The ring is a conic gradient of the theme's colors turning inside a mask that leaves only a thin band on the edge, with a blurred copy outside the element for the bloom. The beam is a set of SVG dashes on a rounded rectangle that matches the element, so it keeps the same speed and length round the corners. No canvas, no WebGL, no packages.",
    },
    {
      q: "Does it work with my own shadcn/ui theme?",
      a: "Yes. It reads the stock variables (--primary, --ring, --foreground, --background) and the element's own radius, so any shadcn/ui theme works. A DressCode theme adds its second and third colors, its border weight and, in Pop, its flat shadow.",
    },
    {
      q: "Is it heavy?",
      a: "No. Each halo is a few elements animated with CSS, and it stops while it is off screen. A pricing table, a field and a button on one page is no work at all; dozens at once still run smoothly on a laptop and a recent phone.",
    },
  ],
}

export default meta
