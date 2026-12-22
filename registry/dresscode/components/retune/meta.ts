import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "retune",
  title: "Retune",
  description:
    "Change the theme, the mode or a whole screen the way an old radio changes the station: a torn edge of static crosses the page, with the old look on one side of it and the new one on the other. For React and shadcn/ui, on the View Transitions API, with a light and dark button that is ready to use.",
  keywords: ["dark mode toggle animation", "view transition theme toggle", "shadcn theme toggle", "react view transitions", "animated theme switcher", "tv static transition css"],
  seo: { heading: "Retune", title: "Retune: Dark Mode Toggle Animation for React and shadcn/ui" },
  variants: [
    {
      id: "mode",
      title: "Light and dark",
      description: "RetuneToggle in a reading app's header. Press it: the static brings the dark page in from the right, and the light one back from the left.",
      height: 600,
      narrowHeight: 860,
      layout: "page",
    },
    {
      id: "colorway",
      title: "Product colors",
      description: "retune() around one line of state: pick another color of the speaker and the whole page is repainted behind the static.",
      height: 600,
      narrowHeight: 760,
      layout: "page",
    },
    {
      id: "programme",
      title: "One screen to the next",
      description: "A cinema's evening, one film per screen. Later films come in from the right, earlier ones from the left.",
      height: 640,
      narrowHeight: 680,
      layout: "page",
    },
  ],
  usage: {
    code: `import { useTheme } from "next-themes"

import { retune, RetuneToggle } from "@/components/ui/retune"

// The light and dark button. With next-themes, tell it the mode and how to change it.
export function ModeButton() {
  const { resolvedTheme, setTheme } = useTheme()
  return <RetuneToggle dark={resolvedTheme === "dark"} onDarkChange={(dark) => setTheme(dark ? "dark" : "light")} />
}

// Any other change: put the line that sets your state inside retune().
export function NextButton({ next }: { next: () => void }) {
  return <button onClick={() => retune(next, { from: "right" })}>Next</button>
}`,
    notes: [
      "The install command above writes components/ui/retune.tsx and adds shadcn's Button if you don't have it. It adds no packages.",
      "RetuneToggle is the light and dark button. On its own it reads and sets the dark class on <html>; with next-themes, or your own state, pass dark and onDarkChange. It takes the props of shadcn's Button, so size and variant work as usual.",
      "retune(update, options) puts the static around anything else: a theme, a color, a tab, the next screen. Set your state inside update, in the same tick. It returns a promise that resolves once the page is still.",
      'Three options, on both: from ("right" or "left") is the side the new page comes in from, duration is the crossing in ms (900), and amount is how much static there is, from 0, which leaves only the torn edge, to 1.',
      "The static takes its colors from your theme: the page's darkest and lightest colors for the grain, with specks of --primary as it was before and as it is after. A theme with heavy outlines (--dc-bw of 2px or more) gets coarser grain.",
    ],
  },
  a11y: [
    "With reduced motion turned on there is no crossing and no static: the change happens at once.",
    'The button is a real button with a name, "Switch between light and dark"; change it with aria-label.',
    "The static is one canvas hidden from screen readers and from the pointer, and it is taken off the page as soon as the crossing ends.",
  ],
  faq: [
    {
      q: "Which browsers show the crossing?",
      a: "Those with same-document View Transitions: current Chrome, Edge, Safari and Firefox. In older ones the static fills the screen for a moment and the change happens behind it. Without WebGL 2 you still get the torn edge.",
    },
    {
      q: "Does it work with next-themes?",
      a: 'Yes. Pass dark={resolvedTheme === "dark"} and an onDarkChange that calls setTheme. Set disableTransitionOnChange on the ThemeProvider too, so colors don\'t fade on their own behind the edge.',
    },
    {
      q: "Can I use it for a page change?",
      a: "For anything that changes in the same tick: state, a tab, a panel. A route change in Next.js finishes later, so the crossing would show the old page twice; use the router's own view transitions there.",
    },
  ],
}

export default meta
