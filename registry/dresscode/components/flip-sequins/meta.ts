import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "flip-sequins",
  title: "Flip Sequins",
  description:
    "A cloth of two-sided sequins for shadcn/ui: it spells your headline, hides a code or a photograph, and turns over under the pointer or a finger. The colors, the finish of the sequins and the letters come from your theme.",
  keywords: ["flip sequin effect", "reversible sequins", "webgl text effect", "interactive text effect react", "wipe to reveal", "scratch card react"],
  seo: { heading: "Flip Sequins", title: "Flip Sequins, a WebGL Text Effect" },
  variants: [
    {
      id: "headline",
      title: "A headline to stroke",
      description: "A shop's opening screen with its h1 written in sequins. Stroke the cloth, or pick another edit and the whole cloth turns over to spell the new words.",
      height: 640,
      narrowHeight: 620,
      layout: "top",
    },
    {
      id: "offer",
      title: "A code to find",
      description:
        "A discount code waits under plain sequins. Once half of it shows, the rest opens by itself and the code can be copied; a button does the same without stroking.",
      height: 540,
      narrowHeight: 540,
    },
    {
      id: "picture",
      title: "A photograph under the cloth",
      description: "A teaser for something that isn't out yet: people wipe the sequins to see the photograph on the other side, or flip the switch to turn the whole cloth over.",
      height: 640,
      narrowHeight: 580,
    },
    {
      id: "cushion",
      title: "Your name on it",
      description: "A made-to-order product: type a name and the sequins spell it, pick a cloth and the cushion turns over into it.",
      height: 580,
      narrowHeight: 860,
    },
  ],
  usage: {
    code: `import { FlipSequins } from "@/components/ui/flip-sequins"

export function Hero() {
  return <FlipSequins as="h1" text="Dress up" className="h-[60svh] rounded-xl" />
}`,
    notes: [
      "The install command above writes components/ui/flip-sequins.tsx and adds no packages. Give it a height; it fills the width. Short words look best: one to four of them, as large as the cloth allows.",
      'text is spelled in sequins and is real text in the page: set as to the element it should be ("h1" for a page\'s headline). It picks the line breaks that make the biggest letters; put "\\n" where you want your own. Change text and a wave turns the cloth over to spell the new words.',
      "covered starts the cloth plain, with the words or the picture under it. onUncover tells you how much is showing (0 to 1) while it is stroked; set covered back to false and the whole cloth opens. Offer a button that does the same.",
      "image puts a picture on the other side instead of words, one color per sequin, so choose one that reads when it is small. From another site it needs CORS headers. focus picks the part to keep when it is cropped.",
      "The look is read from your theme's variables. The front is the theme's band of color (--dc-band, or --primary in a plain shadcn/ui theme) and the back is the color that reads on it; the letters are in the heading font. Corners of 4px or less give square sequins, flat offset shadows (--dc-shadow, like Pop's) give flat color with ink edges, pale colors give satin, and a dark page more sparkle. colors and size override it.",
      "heal is how many seconds after the last stroke the words come back (false: never). hint={false} stops the unseen hand that strokes the cloth twice when it first comes on screen. interactive={false} makes it a picture only.",
    ],
  },
  a11y: [
    "The words are real text in the element you choose, so screen readers and search engines read them; the cloth itself is hidden from them. A picture is announced by its alt text.",
    "A covered cloth has a button over it for keyboards and screen readers: Tab to it, press Enter or Space, and it opens. What was under it is then announced.",
    "On a touch screen, a finger moving up or down scrolls the page as usual; moving sideways strokes the cloth.",
    "With reduced motion turned on there are no waves, no drifting light and no unseen hand: words, themes and strokes change at once.",
  ],
  faq: [
    {
      q: "How is it drawn?",
      a: "Every sequin is a small disc hinged on its thread, drawn with WebGL 2: thousands of them in one draw call, each with its own spring. The light is worked out per facet from a small picture of a room, so the shine moves as the cloth folds. A new word, color or picture is put on the side that faces away before the sequin turns.",
    },
    {
      q: "Does it work with my own shadcn/ui theme?",
      a: "Yes. It reads the stock variables (--primary, --background, --foreground, --radius) and your font, so any shadcn/ui theme works. A DressCode theme adds its band, its highlight, its heading face and, in Pop, its flat shadow.",
    },
    {
      q: "Is it heavy?",
      a: "It is the heaviest of our effects, so use one or two on a page. It draws only while something moves, slows to a stop when nobody touches it, stops off screen, and lowers its resolution if the frame rate drops. All cloths on a page share one WebGL context.",
    },
    {
      q: "What if there is no WebGL?",
      a: "The same cloth is drawn flat with a 2D canvas: the words, the colors and the stroking all work, without the light.",
    },
  ],
}

export default meta
