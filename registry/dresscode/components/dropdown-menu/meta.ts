import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "dropdown-menu",
  title: "Dropdown Menu",
  description:
    "shadcn/ui's Dropdown Menu on Base UI in eight real examples: row actions in a table with a delete confirmation, an account menu with a theme submenu, column visibility with checkboxes, sort with radio items, a file menu with submenus and shortcuts, a split button, a disabled item with a reason and items that are links.",
  keywords: [
    "shadcn dropdown menu",
    "shadcn dropdown",
    "shadcn dropdown menu checkbox",
    "shadcn dropdown menu submenu",
    "shadcn dropdown menu dialog",
    "shadcn dropdown menu link",
  ],
  shadcn: { heading: "Shadcn Dropdown Menu", slug: "dropdown-menu", add: "dropdown-menu" },
  variants: [
    {
      id: "row-actions",
      title: "Row actions with a delete dialog",
      description: "A More actions button on each table row; Delete opens an alert dialog and focus comes back to the right row.",
      height: 340,
    },
    { id: "account", title: "Account menu", description: "An avatar button that opens who is signed in, their pages, a Theme submenu with radio items and Sign out.", height: 380 },
    {
      id: "columns",
      title: "Show and hide columns",
      description: "Checkbox items that stay open while you switch table columns on and off; Name is checked and disabled.",
      height: 330,
    },
    {
      id: "sort",
      title: "Sort with radio items",
      description: "Two radio groups under labels pick the field and the direction, and the button says the current order.",
      height: 380,
    },
    { id: "submenu", title: "Submenus and shortcuts", description: "A file's menu with Move to and Share submenus, and F2 and Ctrl D shortcuts that work.", height: 360 },
    { id: "split-button", title: "Split button", description: "Merge a pull request with the main button; the arrow beside it picks the merge method.", height: 330 },
    {
      id: "export",
      title: "Disabled item with a reason",
      description: "An export menu whose PDF item needs a higher plan, says so, and is followed by a link to upgrade.",
      height: 330,
    },
    { id: "links", title: "Items that are links", description: "A help menu whose items are real links, with the ones that leave the site opening in a new tab.", height: 320 },
  ],
  usage: {
    notes: [
      'Install it with npx shadcn@latest add dropdown-menu. DropdownMenuTrigger takes your button through render={<Button variant="outline" />}; DropdownMenuContent holds the items, and align, side and sideOffset place it. The menu is as wide as its trigger by default (at least 8rem), so give it a width such as className="w-48".',
      'DropdownMenuLabel is Base UI\'s group label and must sit inside a DropdownMenuGroup or a DropdownMenuRadioGroup. Use DropdownMenuCheckboxItem and DropdownMenuRadioGroup for choices (they stay open when clicked), DropdownMenuSub for submenus, variant="destructive" for a delete, and render={<a href="..." />} for an item that is a link.',
    ],
    code: `import { MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function RowActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Invoice 2041</DropdownMenuLabel>
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`,
  },
  a11y: [
    'The trigger gets aria-haspopup="menu" and aria-expanded. Enter, Space or the Down arrow opens the menu with the first item focused, and Esc closes it and puts focus back on the trigger.',
    "Up and Down move between items and wrap around, Home and End jump to the ends, and typing a letter jumps to the next item that starts with it. Right opens a submenu and Left closes it.",
    "Items are menuitem, menuitemcheckbox or menuitemradio with aria-checked. Disabled items stay in the arrow-key order with aria-disabled, so put the reason in the item, as the export example does.",
    'An icon-only trigger needs an aria-label that names what it acts on ("More actions for Staging"), especially when every row has one.',
    "To open a dialog from an item, keep the dialog's open state outside the menu and set the dialog's finalFocus to the menu's trigger, so focus doesn't get lost when it closes.",
  ],
  faq: [
    {
      q: "How do I open a dialog from a shadcn dropdown menu item?",
      a: "Keep the dialog's open state in the component above both, set it in the item's onClick, and render the Dialog or AlertDialog outside the DropdownMenu. Pass finalFocus with a ref to the menu's trigger so focus returns there, as the row actions example does.",
    },
    {
      q: "Why does DropdownMenuLabel throw an error?",
      a: 'In the Base UI version the label is Menu.GroupLabel, and Base UI throws "MenuGroupContext is missing" when it has no group around it. Wrap the label and its items in DropdownMenuGroup (or a DropdownMenuRadioGroup) and the error goes away.',
    },
    {
      q: "How do I add checkboxes or radio items to a dropdown menu?",
      a: "Use DropdownMenuCheckboxItem with checked and onCheckedChange, or a DropdownMenuRadioGroup with value and onValueChange around DropdownMenuRadioItem elements. Both stay open when clicked, so several can be changed; pass closeOnClick to close after a pick.",
    },
    {
      q: "How do I make a dropdown menu item a link?",
      a: 'Pass render={<a href="/settings" />} to DropdownMenuItem. The element is an <a> that keeps the menu item\'s role and keyboard behavior. With Next.js, render a <Link href="/settings" /> the same way.',
    },
    {
      q: "How do I change the width of the dropdown menu?",
      a: "The content takes the trigger's width by default, with a minimum of 8rem. Pass a className such as w-48 or w-72 to DropdownMenuContent, and align=\"end\" to line it up with the trigger's right edge.",
    },
    {
      q: "How do I add a submenu?",
      a: "Wrap a DropdownMenuSubTrigger and a DropdownMenuSubContent in DropdownMenuSub. The sub content opens to the right of its item on hover or with the Right arrow, and Left closes it.",
    },
    {
      q: "Will the dropdown menu match my theme?",
      a: "Yes. It uses your --popover, --accent, --border, --destructive and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
