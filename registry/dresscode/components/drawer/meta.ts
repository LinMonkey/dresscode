import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "drawer",
  title: "Drawer",
  description:
    "shadcn/ui's Drawer on Base UI in seven real examples: filters in a bottom sheet with a swipe handle, a cart from the right, a place sheet with snap points, nested settings drawers, a Dialog on desktop that turns into a Drawer on phones, a non-modal music player and a left navigation menu.",
  keywords: ["shadcn drawer", "shadcn bottom sheet", "shadcn drawer snap points", "shadcn responsive drawer dialog", "shadcn side drawer", "base ui drawer"],
  shadcn: { heading: "Shadcn Drawer", slug: "drawer" },
  variants: [
    { id: "filters", title: "Filters in a bottom sheet", description: "A phone-style sheet with a swipe handle: pick sizes, price, colors and stock, and Show N results counts as you go.", height: 600 },
    { id: "cart", title: "Cart from the right", description: "swipeDirection=\"right\" slides a cart in from the edge, with quantity steppers and the total pinned at the bottom.", height: 500 },
    { id: "snap-points", title: "Snap points", description: "A place's details open as a peek and drag up to full height; the controlled snap point lets a button expand it too.", height: 520 },
    { id: "nested", title: "Nested drawers", description: "Settings opens Language on top of itself; the first drawer steps back, and Esc or a swipe closes only the top one.", height: 440 },
    { id: "responsive", title: "Dialog on desktop, Drawer on phones", description: "One Move to folder picker: a useMediaQuery hook shows it as a centered dialog on wide screens and a bottom sheet on phones.", height: 460 },
    { id: "now-playing", title: "Non-modal player", description: "modal={false} keeps the playlist usable while the now-playing drawer sits at the bottom, so you can pick the next song.", height: 540, layout: "top" },
    { id: "navigation", title: "Navigation from the left", description: "A menu button opens the app's pages from the left edge; choosing one marks it as current and closes the drawer.", height: 440 },
  ],
  usage: {
    notes: [
      "This is shadcn/ui's own Drawer for Base UI, built on Base UI's Drawer, so it needs no vaul. The install command above writes components/ui/drawer.tsx; the parts are the ones you know from the Radix version: Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter and DrawerClose.",
      "On Drawer, swipeDirection picks the edge (down by default, up, left or right), showSwipeHandle draws the grab bar, snapPoints stops it part-way (fractions of the screen or \"176px\"), and modal={false} leaves the page usable. Put a second Drawer inside DrawerContent to nest one; open, onOpenChange, snapPoint and onSnapPointChange control it from your state.",
    ],
    code: `import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

export function ShareSheet() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" />}>Share</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share board</DrawerTitle>
          <DrawerDescription>Anyone with the link can view it.</DrawerDescription>
        </DrawerHeader>
        <div className="p-4">…</div>
        <DrawerFooter>
          <Button>Copy link</Button>
          <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}`,
  },
  a11y: [
    "The panel is a dialog named by DrawerTitle and described by DrawerDescription, so give every drawer a title.",
    "A modal drawer moves focus inside when it opens, keeps Tab inside, and returns focus to the trigger when it closes; Esc closes it, and in a nested stack only the top one.",
    "The swipe handle is decorative (aria-hidden): keyboard and screen reader users can't swipe, so every example also has a close button or a footer action.",
    "With modal={false} focus isn't trapped and the page stays usable; pass initialFocus={false} to DrawerContent when opening it shouldn't move focus, as the player does.",
  ],
  faq: [
    { q: "Does the shadcn drawer still use vaul?", a: "The Radix version of shadcn/ui's Drawer is built on vaul. The Base UI version, the one on this page, is built on Base UI's own Drawer, with swipe, snap points and nesting included, so it needs no vaul." },
    { q: "How do I open a shadcn drawer from the side?", a: "Set swipeDirection=\"right\" (or \"left\") on Drawer. The panel then comes from that edge, closes with a swipe the same way, and is 75% of the screen wide on phones and 24rem from the sm breakpoint." },
    { q: "How do snap points work?", a: "Pass snapPoints, such as [\"176px\", 1]: numbers from 0 to 1 are fractions of the viewport's height, larger numbers or px and rem strings are fixed heights. Use snapPoint and onSnapPointChange to control which one it rests on." },
    { q: "How do I show a Dialog on desktop and a Drawer on mobile?", a: "Read a media query (matchMedia(\"(min-width: 768px)\") through useSyncExternalStore) and render Dialog when it matches, Drawer when it doesn't, with the same content and open state. The responsive example does exactly that." },
    { q: "Can the page stay usable while a drawer is open?", a: "Yes: modal={false} drops the backdrop and the focus trap. Add disablePointerDismissal so clicks on the page don't close it, as in the music player example." },
    { q: "Will the drawer match my theme?", a: "Yes. It reads shadcn/ui's popover, border and radius variables, so it wears whatever theme you install. Every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
