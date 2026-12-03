import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "tree-view",
  title: "Tree view",
  description:
    "A tree view for shadcn/ui that follows the WAI-ARIA tree pattern, with no extra dependency, in 7 real examples: a file explorer, docs navigation, permissions with tri-state checkboxes, folders that load on expand, a filtered tree, teams with people and bulk selection.",
  keywords: ["shadcn tree view", "shadcn tree", "shadcn file tree", "react tree view", "react tree view component", "tailwind tree view"],
  seo: { heading: "Shadcn Tree View", title: "Shadcn Tree View for React" },
  variants: [
    { id: "file-explorer", title: "File explorer", description: "A code editor's sidebar: icons by file type, git status letters, and the file you open shown next to the tree.", height: 540 },
    { id: "docs-nav", title: "Documentation navigation", description: "Sections and pages as real links; the current page has aria-current and the sections above it start open.", height: 460 },
    { id: "permissions", title: "Permissions with checkboxes", description: "A role's permissions as tri-state checkboxes: checking a group checks all of it, and the summary counts what is allowed.", height: 610 },
    { id: "lazy-load", title: "Load on expand", description: "Folders fetch their contents when opened, with a spinner and a status message; one fails and offers a retry.", height: 500 },
    { id: "filter", title: "Filter the tree", description: "A search box keeps the matches and the categories above them, opens them, marks the matched letters and says when nothing matches.", height: 520 },
    { id: "org-chart", title: "Teams", description: "Departments, teams and people with avatars and head counts; selecting someone shows their card.", height: 420 },
    { id: "bulk-actions", title: "Select many", description: "Multiple selection with click, Shift and Ctrl+A, and a toolbar that moves or deletes the selected files.", height: 530 },
  ],
  usage: {
    notes: [
      "Install it with the command above; it writes components/ui/tree-view.tsx and needs nothing but React and lucide-react. Pass the data as items, each with an id and a label and optionally an icon, children, href, disabled, or hasChildren for children that loadChildren fetches the first time the item opens. expanded and selected (with onExpandedChange and onSelectedChange) control it from your state; defaultExpanded and defaultSelected leave it to the tree.",
      "selectionMode is \"single\" by default, \"multiple\" for many, or \"none\" for navigation, where current marks the page you are on. checkboxes turns selection into tri-state check boxes. onAction runs an item's main action, such as opening a file. renderItem draws a row's content, with TreeViewItemIcon, TreeViewItemLabel, TreeViewItemMeta and TreeViewHighlight as building blocks, and filterTree, findTreeItem, getTreeAncestorIds and getTreeParentIds help with the data.",
    ],
    code: `import { FileIcon, FolderIcon } from "lucide-react"

import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

const files: TreeViewItem[] = [
  {
    id: "app",
    label: "app",
    icon: <FolderIcon />,
    children: [
      { id: "app/page.tsx", label: "page.tsx", icon: <FileIcon /> },
      { id: "app/layout.tsx", label: "layout.tsx", icon: <FileIcon /> },
    ],
  },
  { id: "package.json", label: "package.json", icon: <FileIcon /> },
]

export function Files() {
  return (
    <TreeView
      aria-label="Files"
      items={files}
      defaultExpanded={["app"]}
      onAction={(item) => console.log("open", item.id)}
    />
  )
}`,
  },
  a11y: [
    "It follows the WAI-ARIA Tree View pattern: a role=\"tree\" list (name it with aria-label or aria-labelledby) of role=\"treeitem\" items with aria-level, aria-setsize, aria-posinset and aria-expanded on parents, and children in role=\"group\".",
    "The tree is one Tab stop with a roving tabindex. ArrowDown and ArrowUp move through the visible items, ArrowRight opens a parent or moves to its first child, ArrowLeft closes it or moves to the parent, Home and End jump to the ends, * opens every sibling and typing letters jumps to the next item that starts with them.",
    "Enter runs the item's action (or follows its link, or opens a parent) and Space selects it. With multiple selection the tree has aria-multiselectable, Shift+Arrow, Shift+Space and Shift+click select a range, and Ctrl+A selects everything in view.",
    "Selection is aria-selected, or aria-checked with checkboxes, where a parent with some children checked is \"mixed\". The current page in a navigation tree carries aria-current=\"page\".",
    "While children load the item is aria-busy and a polite live region says what is loading, how many items arrived or that loading failed; disabled items stay focusable so screen reader users still hear them, but can't be picked.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a tree view component?",
      a: "Not among its own components. This one is built for shadcn/ui: it reads the same theme variables, matches the base-nova look and installs with npx shadcn@latest add into components/ui/tree-view.tsx.",
    },
    {
      q: "How do I build a file tree in React with shadcn?",
      a: "Pass your folders and files as items with children, and use renderItem to pick an icon by file type and by state.expanded for open folders. onAction gets the file a click or Enter opens, as in the file explorer example.",
    },
    {
      q: "Can the tree view load children lazily?",
      a: "Yes. Give an item hasChildren and pass loadChildren, an async function that returns its children. It runs the first time the item opens; the tree shows a spinner, sets aria-busy and announces the result, and a failed load closes the item so opening it again retries.",
    },
    {
      q: "How do I add checkboxes to a React tree view?",
      a: "Set checkboxes. Every row gets a check box, checking a parent checks everything under it, and a parent with only some checked shows a dash and aria-checked=\"mixed\". selected holds the checked items without children.",
    },
    {
      q: "How do I search or filter a tree view?",
      a: "Run filterTree(items, match) on your data: it keeps the matches and their ancestors and returns the parents to open. Pass the result as items and expanded, and use TreeViewHighlight to mark the matched text.",
    },
    {
      q: "Does it need a library like react-arborist or react-complex-tree?",
      a: "No. It is one file with React and lucide-react icons only, and it is written for lists of up to a few thousand rows. For tens of thousands of rows you would want a virtualized tree.",
    },
    {
      q: "Will the tree view match my theme?",
      a: "Yes. It uses only shadcn/ui's variables (muted, primary, border, ring), so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
