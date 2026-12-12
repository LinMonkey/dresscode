import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "drag-and-drop",
  title: "Drag and drop",
  description:
    "A sortable list for shadcn/ui built on dnd kit: drag rows, a row of pills or a grid of photos into a new order, by mouse, touch or keyboard, with every move read out to screen readers. 7 real examples: a to-do list, a ranked list with a move menu, product photos, a menu order, table rows, a form builder and a playlist.",
  keywords: ["shadcn drag and drop", "shadcn sortable", "shadcn sortable list", "react drag and drop list", "react sortable list", "dnd kit sortable"],
  seo: { heading: "Shadcn Drag and Drop", title: "Shadcn Drag and Drop & Sortable List" },
  variants: [
    {
      id: "todo",
      title: "To-do list",
      description: "Tasks with a checkbox and a due date, dragged by their grip; the checkbox still ticks because only the grip starts a drag.",
      height: 420,
    },
    {
      id: "ranked",
      title: "Ranked list with a move menu",
      description: "Payment methods in checkout order, numbered as they move, each with a menu that moves it to the top, up, down or to the bottom.",
      height: 440,
    },
    {
      id: "photos",
      title: "Product photos in a grid",
      description: "Six photos where the first is the cover: arrow keys move a photo along its row or up and down a row, and each tile can be removed.",
      height: 500,
      narrowHeight: 640,
    },
    {
      id: "menu-order",
      title: "Menu order in a row",
      description: "A site's menu links as pills with no buttons inside, so each pill is its own handle; the header preview follows the order.",
      height: 300,
      narrowHeight: 340,
    },
    {
      id: "table",
      title: "Table rows",
      description: "A shadcn/ui Table whose body and rows are the sortable list and items, so it stays a table; the lifted row keeps its column widths.",
      height: 380,
    },
    {
      id: "form-builder",
      title: "Form builder",
      description: "Questions with their own text field and Required switch; typing and switching never start a drag, and the numbers follow the order.",
      height: 680,
      narrowHeight: 720,
    },
    {
      id: "playlist",
      title: "Playlist with a custom drag preview",
      description: "Whole rows drag, renderOverlay shows a small chip under the pointer, and onMove reports each drop under the list.",
      height: 520,
    },
  ],
  usage: {
    notes: [
      "Sortable holds the list: give it value and onValueChange (or defaultValue), and getItemLabel so screen readers hear a name instead of an id. Items are found by item.id unless you pass getItemId. The value changes during the drag, so anything you draw from it, like a position number, moves with the item; Escape puts it back. Save the order in onMove, which runs once at the drop with the item, fromIndex and toIndex.",
      "SortableList is a <ul> laid out as a column, a row or a grid by orientation, which also picks the arrow keys. SortableItem is an <li>; with render, both become what you pass, such as render={<TableBody />} and render={<TableRow />}. Put a SortableItemHandle in an item that holds fields, buttons or menus, so only the grip starts a drag; an item without one is its own handle. useSortableList().moveItem(id, index) moves an item from a button or menu, the way a drag would.",
    ],
    code: `import { Sortable, SortableItem, SortableItemHandle, SortableList } from "@/components/ui/sortable"

const [tasks, setTasks] = useState([
  { id: "a", title: "Send the invoices" },
  { id: "b", title: "Book the venue" },
  { id: "c", title: "Order fabric samples" },
])

<Sortable
  value={tasks}
  onValueChange={setTasks}
  getItemLabel={(task) => task.title}
  onMove={({ item, toIndex }) => saveOrder(item.id, toIndex)}
>
  <SortableList aria-label="Tasks">
    {tasks.map((task) => (
      <SortableItem key={task.id} value={task.id} className="flex items-center gap-2 rounded-lg border p-2">
        <SortableItemHandle />
        {task.title}
      </SortableItem>
    ))}
  </SortableList>
</Sortable>`,
  },
  a11y: [
    "Tab reaches each grip (or each item that is its own handle). Space or Enter picks the item up, the arrow keys move it one place, Home and End send it to either end, Space or Enter drops it and Escape puts it back where it was.",
    "Which arrows move depends on orientation: up and down for a column, left and right for a row, and all four for a grid, where up and down jump a whole row.",
    'Every step is read from a live region in plain words, with the item\'s name from getItemLabel: "Picked up Card. It is at position 1 of 4.", then "Moved to position 2 of 4." and "Dropped Card at position 2 of 4."',
    'A grip is a button named "Move" and the item\'s name, and points with aria-describedby to instructions on how to move it. Replace the words with announcements and screenReaderInstructions, for example to translate them.',
    'Items keep their own role: a list stays a list and a table row stays a row. An item with no grip gets tabindex="0" and aria-roledescription="sortable item".',
    "Dragging is never the only way: give each row a menu or buttons that call moveItem(), as the ranked list does, for people who can't drag or use the keyboard steps.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a drag and drop component?",
      a: "No. shadcn/ui has no sortable list or drag and drop primitive. This one is built for it on dnd kit and installs into components/ui/sortable.tsx; it reads only shadcn/ui's theme variables, so it wears whatever theme you use, including the nine DressCode themes shown here.",
    },
    {
      q: "Which drag and drop library does it use?",
      a: "dnd kit's newer React package, @dnd-kit/react, which the shadcn CLI installs with the component. The Kanban component on this site uses the same package, so the two share one dependency.",
    },
    {
      q: "How do I save the new order?",
      a: "Use onMove. It runs once when an item is dropped somewhere new (or moved with moveItem) and gives you the item, fromIndex and toIndex. onValueChange runs on every step of a drag, so it suits drawing the list rather than writing to a server.",
    },
    {
      q: "Can I drag table rows in a shadcn Table?",
      a: "Yes. Pass render={<TableBody />} to SortableList and render={<TableRow />} to each SortableItem, and put a SortableItemHandle in a cell. The table keeps its semantics, and the copy under the pointer is drawn as a one-row table with the same column widths.",
    },
    {
      q: "Does drag and drop work on phones?",
      a: "Yes. On a touch screen people press and hold for a quarter of a second to pick an item up, so an ordinary swipe still scrolls the page. Keep the grips at least 28 px wide; the default one is.",
    },
    {
      q: "How do I make a sortable grid of images?",
      a: 'Set orientation="grid" on Sortable and give SortableList grid columns, such as className="grid-cols-3". The pointer drops tiles where it hovers, and the arrow keys move a tile within its row and up or down a whole row.',
    },
    {
      q: "Can items move between two lists?",
      a: "Not with Sortable: it orders one list. For cards that move between columns, use the Kanban component on this site, which is built the same way on @dnd-kit/react and adds columns, limits and moving between them.",
    },
  ],
}

export default meta
