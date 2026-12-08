import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "skeleton",
  title: "Skeleton",
  description:
    "shadcn/ui's Skeleton in seven real examples: a profile card, table rows, a product grid where each photo has its own placeholder, a dashboard, a Suspense fallback, a settings form and rows added below a list, all readable in dark mode and still for reduced motion.",
  keywords: ["shadcn skeleton", "shadcn skeleton loader", "shadcn skeleton table", "shadcn skeleton card", "shadcn skeleton dark mode", "shadcn loading skeleton"],
  shadcn: { heading: "Shadcn Skeleton", slug: "skeleton", add: "skeleton" },
  variants: [
    { id: "profile", title: "Profile card", description: "A card whose skeleton has the same photo, lines, stats and button as the card that replaces it.", height: 400 },
    { id: "table", title: "Table rows", description: "A real header over rows of bones sized like the text that will fill them.", height: 400 },
    {
      id: "products",
      title: "Product grid with photos",
      description: "Each photo keeps its own placeholder until that image has loaded, so the grid never jumps.",
      height: 360,
      narrowHeight: 570,
    },
    {
      id: "dashboard",
      title: "Dashboard stats and a chart",
      description: "Labels show at once and only the numbers and the chart are bones; changing the range reloads just those.",
      height: 430,
    },
    {
      id: "suspense",
      title: "As a Suspense fallback",
      description: "Comments read a promise with use(), and Suspense shows a skeleton shaped like them until it resolves.",
      height: 340,
    },
    { id: "form", title: "Settings form", description: "Labels and hints stay as text while the saved values load into bones the height of the inputs.", height: 420 },
    {
      id: "load-more",
      title: "Rows added below a list",
      description: "Show more appends skeleton rows under the loaded ones, then moves focus to the first new row.",
      height: 420,
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add skeleton. Skeleton is an empty <div> with a muted background, rounded corners and a pulse; give it a size with className (h-4 w-32 for a line of text, size-10 rounded-full for an avatar) and lay several out in the shape of the content that is coming.",
      "Keep what you already know as real text, such as labels, headings and column names, and swap the bones for content when it arrives. On a card in a dark theme, bg-muted can be the card's own color, which is why these examples pass bg-foreground/10; motion-reduce:animate-none stops the pulse for people who ask for less motion.",
    ],
    code: `import { Skeleton } from "@/components/ui/skeleton"

export function ProfileSkeleton() {
  return (
    <div className="flex items-center gap-3" aria-busy>
      <Skeleton className="size-12 rounded-full" />
      <div className="grid gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-44" />
      </div>
      <p role="status" className="sr-only">
        Loading profile
      </p>
    </div>
  )
}`,
  },
  a11y: [
    "Skeleton is an empty <div> with no role or text, so screen readers pass over it; nothing tells them that something is loading unless you say so.",
    'Put aria-busy on the region that is loading and a visually hidden role="status" message ("Loading profile") next to it; not every screen reader acts on aria-busy, so the words matter.',
    "The pulse is Tailwind's animate-pulse, which keeps running when the system asks for reduced motion. Add motion-reduce:animate-none, as every example here does.",
    "When content replaces the bones after a user action, such as Show more, move focus to the first new item so keyboard users don't start over from the top.",
  ],
  faq: [
    {
      q: "How do I make a skeleton loader with shadcn?",
      a: "Install skeleton and lay out several Skeleton divs in the shape of the content: lines of text are h-4 with different widths, an avatar is size-10 rounded-full, an image is aspect-square. Show them while the data loads and render the real content in their place.",
    },
    {
      q: "Why is my shadcn skeleton invisible in dark mode?",
      a: 'It uses bg-muted, and in many dark themes (ours included) --muted is nearly the same color as --card, so a skeleton on a card disappears. Pass className="bg-foreground/10", or a wrapper that sets that color for every skeleton inside it.',
    },
    {
      q: "How do I show a skeleton while a page loads in Next.js?",
      a: "Put the skeleton in a loading.tsx file next to the page, or wrap the part that fetches in <Suspense fallback={<MySkeleton />}>. The suspense example does the same on the client with React's use() and a promise.",
    },
    {
      q: "How do I make a skeleton for a table?",
      a: "Keep the TableHeader real and render a few TableRow elements whose cells hold Skeleton lines sized like the data: short for IDs, longer for names, ml-auto for right-aligned amounts. Use the same number of rows as a page of data so the height doesn't change.",
    },
    {
      q: "Should I use a skeleton or a spinner?",
      a: "Use a skeleton when you know the shape of what is loading, such as a card, a list or a table, and it takes a second or two. Use a spinner for an action in progress, like a Save button, or when there is nothing to draw yet.",
    },
    {
      q: "How do I stop the skeleton from pulsing?",
      a: "Add motion-reduce:animate-none to stop it only for people who ask for reduced motion, or animate-none to stop it for everyone. Both are Tailwind classes passed through className; no change to the component is needed.",
    },
    {
      q: "Will the skeleton match my theme?",
      a: "Yes. It uses your --muted and --radius, or --foreground when you tint it as these examples do, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
