import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "avatar",
  title: "Avatar",
  description:
    "shadcn/ui's Avatar on Base UI in seven real examples: a profile with a presence dot, initials when a photo is slow or missing, a stacked group with a count, a comment thread, an assignee picker, changing a profile photo and initials with a color per person.",
  keywords: ["shadcn avatar", "shadcn avatar group", "shadcn avatar fallback", "shadcn avatar size", "shadcn avatar status", "shadcn avatar stack"],
  shadcn: { heading: "Shadcn Avatar", slug: "avatar", add: "avatar" },
  variants: [
    { id: "status", title: "Presence dot", description: "A profile header whose AvatarBadge shows Online, Away or Do not disturb, with the status also written out.", height: 260 },
    {
      id: "fallback",
      title: "Initials when a photo fails",
      description: "A photo that loads, one that is missing and a person with no photo; the fallback waits a moment before showing.",
      height: 260,
    },
    {
      id: "group",
      title: "Stacked group with a count",
      description: "Who a project is shared with: four faces, a +5 count and a sentence that names them; switch the size.",
      height: 340,
    },
    { id: "comments", title: "Comment thread", description: "Avatars beside comments and indented replies, and your own beside the reply box.", height: 430 },
    { id: "assignee", title: "Assignee picker", description: "A task's assignee as an avatar button that opens a menu of people with their avatars.", height: 340 },
    {
      id: "upload",
      title: "Change a profile photo",
      description: "Upload shows the new photo at once, Remove goes back to initials, and files that are too big are refused.",
      height: 220,
    },
    {
      id: "initials",
      title: "Initials with a color per person",
      description: "A customer list without photos, each initial tinted with a theme chart color chosen by the name.",
      height: 380,
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add avatar. An Avatar holds an AvatarImage and an AvatarFallback: Base UI shows the image once it has loaded and the fallback until then, or for good if it fails. size is sm, default or lg (24, 32 or 40px); for anything bigger pass a className such as size-16.",
      "AvatarBadge puts a dot on the corner (pass a bg-* class for its color), AvatarGroup stacks avatars with a ring between them, and AvatarGroupCount shows how many more there are. delay on AvatarFallback waits before showing the initials, so a photo that loads fast doesn't flash them first.",
    ],
    code: `import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"

export function Team() {
  return (
    <div className="flex items-center gap-6">
      <Avatar size="lg">
        <AvatarImage src="/avatars/priya.jpg" alt="Priya Shah" />
        <AvatarFallback delay={400}>PS</AvatarFallback>
        <AvatarBadge className="bg-primary" />
      </Avatar>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>EV</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}`,
  },
  a11y: [
    "Avatar is a <span> with no role. Base UI adds the <img> only after it has loaded, so a broken-image icon never shows; the fallback's text is there instead.",
    "When the name is printed next to the avatar, give the image alt=\"\" and put aria-hidden on the Avatar, so the name isn't read twice and the initials aren't spelled out letter by letter.",
    'When the avatar stands alone, the name has to go somewhere: in the image\'s alt text, or in the aria-label of the button that holds it ("Assignee: Priya Shah").',
    'AvatarBadge is a colored dot with no text. Write the status out ("Away") next to the name or in the label, as the presence example does.',
    "An avatar can't be focused or clicked by keyboard on its own; if clicking it should open something, put it inside a Button, as the assignee picker does.",
  ],
  faq: [
    {
      q: "How do I show initials when the avatar image fails to load?",
      a: "Put an AvatarFallback with the initials next to the AvatarImage. Base UI shows the fallback until the image loads and keeps it if the image fails. Add delay={400} to the fallback so a photo that loads quickly doesn't flash the initials first.",
    },
    {
      q: "How do I change the size of a shadcn avatar?",
      a: 'Pass size="sm", "default" or "lg" for 24, 32 or 40 pixels; the badge follows the size and the initials get smaller at sm. For a larger avatar, such as on a profile page, add a className like size-16 and a bigger text size on the fallback.',
    },
    {
      q: "How do I make an avatar group or stack?",
      a: 'Wrap the avatars in AvatarGroup, which overlaps them and puts a ring in the page color between them, and end with AvatarGroupCount for the people you don\'t show ("+5"). Write the names in a sentence nearby for screen readers.',
    },
    {
      q: "How do I add an online status dot?",
      a: "Put an AvatarBadge inside the Avatar and give it a background class, such as bg-primary for online or bg-muted-foreground for away. Its size follows the avatar's size. Write the status in words too.",
    },
    {
      q: "Can I make the avatar square?",
      a: 'Yes. The root, the image, the fallback and the hairline (an after: element) are all rounded-full, so pass className="rounded-lg after:rounded-lg" to Avatar and rounded-lg to AvatarImage and AvatarFallback.',
    },
    {
      q: "How do I give each person their own fallback color?",
      a: "Set a background on AvatarFallback per person. The initials example picks one of the theme's five chart colors from the name and mixes it with --background, so the same person always gets the same color and the text stays readable in both modes.",
    },
    {
      q: "Will the avatar match my theme?",
      a: "Yes. It uses your --muted, --muted-foreground, --border, --background and --primary, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
