import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "stamp",
  title: "Stamp",
  description:
    "A rubber stamp for shadcn/ui that thumps down on the page: Approved on a review, Paid on an invoice, Shipped on a release. The ink is real (pressed harder on one side, broken where the rubber missed), and the ink, the face and the shape come from your theme.",
  keywords: ["rubber stamp effect", "stamp animation css", "approved stamp react", "paid stamp invoice", "stamp effect react", "shadcn stamp"],
  seo: { heading: "Stamp", title: "Stamp: Rubber Stamp Effect for React and shadcn/ui" },
  variants: [
    {
      id: "checklist",
      title: "Signed off as you scroll",
      description:
        "A pinned launch checklist: each review gets its stamp as the page scrolls, then a big one lands on the release with a jolt. Scroll back to lift them. Scroll inside the preview.",
      height: 640,
      narrowHeight: 900,
      layout: "top",
    },
    {
      id: "invoice",
      title: "Paid invoice",
      description: "Mark the invoice as paid and the stamp comes down; undo lifts it off.",
      height: 560,
      narrowHeight: 600,
    },
    {
      id: "review",
      title: "Approve or reject",
      description: "Two stamps on one request, one in the theme's ink and one in the destructive color, set with the color prop.",
      height: 520,
      narrowHeight: 600,
    },
    {
      id: "shapes",
      title: "Three shapes",
      description: "A ruled box, a rounded box and a seal with its ring text, set with the shape prop. Left alone, a stamp takes its shape from the theme's corners.",
      height: 360,
      narrowHeight: 760,
    },
  ],
  usage: {
    code: `import { Stamp } from "@/components/ui/stamp"

export function Invoice({ paid }: { paid: boolean }) {
  return (
    <div className="relative rounded-xl border p-6">
      <h2>Invoice 0042</h2>
      <p>{paid ? "Paid" : "Open"}</p>
      <Stamp stamped={paid} caption="Received with thanks" className="top-1/2 left-2/3">
        Paid
      </Stamp>
    </div>
  )
}`,
    notes: [
      "The install command above writes components/ui/stamp.tsx and adds no packages. The word goes in as the child, in any case; it is set in capitals. caption adds a small line under it, and ring sets the text round a seal.",
      "A stamp sits on top of its parent, so give the parent relative. It is centered on the point its top and left classes set (the middle by default), and a scale class such as max-sm:scale-75 shrinks it in place on phones. size is the width of a box stamp in px (200 by default); a seal is about 60% as wide.",
      "Leave stamped out and the stamp lands once it is in view, and stays. Set it to say when: true lands it, false lifts it. delay staggers several, and onLand runs at the moment it hits, for a jolt or a sound; the checklist example shakes its section with it. A stamp that is down from the start shows without the thump.",
      "The look is read from your theme's variables: the ink is --primary, lightened or darkened until it reads on the page, the word is in the display face (--dc-font-heading, else --font-heading or --font-sans), and the shape follows the card corners (--dc-radius-card, else --radius plus 4px). color, shape and tilt override them. Switch the theme or the mode and the stamps that are down lift off and land again in the new ink, one after another.",
      "The same word and caption always give the same impression; seed picks another one.",
    ],
  },
  a11y: [
    "The stamp is a picture hidden from screen readers. Say the same thing in text nearby, as the examples do with a badge or a sentence, so nobody depends on seeing it.",
    "It ignores the pointer, so buttons and links under it still work.",
    "With reduced motion turned on, a stamp is there or not: no thump, no jolt, no give, and onLand is not called. A scrubbed section can drop its tall scroll space with motion-reduce utilities, as the checklist example does.",
  ],
  faq: [
    {
      q: "Why not an SVG or a PNG of a stamp?",
      a: "A picture looks the same every time and in every theme. This one is drawn when it is needed, in your theme's ink, face and corners, and inked like a real stamp: heavier on one side, broken where the rubber missed, bleeding a little into the paper. Each word gets its own impression, and the same word gets the same one every time.",
    },
    {
      q: "Does it work with my own shadcn/ui theme?",
      a: "Yes. It reads the stock variables (--primary, --foreground, --background, --radius), so any shadcn/ui theme works. A DressCode theme adds the display face, the card corners and the heavier rules of an outlined theme.",
    },
    {
      q: "Can it land as the user scrolls?",
      a: "Yes. useScrollProgress gives how far the page is through a tall section; set stamped from it, as the checklist example does, and the stamps land on the way down and lift on the way back.",
    },
    {
      q: "Will it slow the page down?",
      a: "Each impression is drawn once, on a canvas, when the stamp first needs it (a few milliseconds), then kept as an image. Landing is one short animation. Nothing runs while the stamps sit still.",
    },
  ],
}

export default meta
