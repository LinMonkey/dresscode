import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "kanban",
  title: "Kanban board",
  description:
    "A drag and drop kanban board for shadcn/ui, built on dnd kit, in 7 real examples: a sprint task board, work-in-progress limits, a sales pipeline with live totals, a hiring pipeline with a Move to menu, adding and deleting cards, reordering columns and a compact board in a card. Keyboard and screen reader ready.",
  keywords: ["shadcn kanban", "shadcn kanban board", "shadcn drag and drop", "react kanban board", "drag and drop kanban react", "dnd kit kanban"],
  seo: { heading: "Shadcn Kanban Board", title: "Shadcn Kanban Board with Drag and Drop" },
  variants: [
    { id: "roadmap", title: "Task board", description: "A sprint board with labels, due dates, assignees and a count per column; onMove reports each drop.", height: 590, layout: "top" },
    { id: "wip-limits", title: "Work-in-progress limits", description: "Writing takes 3 stories and Editing 2: canMove refuses a full column, which turns red, and screen readers hear why.", height: 560, layout: "top" },
    { id: "sales-pipeline", title: "Sales pipeline", description: "Deals with amounts per stage; each column's total and the weighted pipeline change while a deal is dragged.", height: 470, layout: "top" },
    { id: "hiring", title: "Hiring pipeline with a move menu", description: "Candidates move by a grip handle, or with a Move to menu on each card that calls moveItem() from useKanban().", height: 480, layout: "top" },
    { id: "add-cards", title: "Add and remove cards", description: "An inline Add card field per column (Enter adds, Escape closes) and Delete in each card's menu, with focus kept in place.", height: 360, layout: "top" },
    { id: "reorder-columns", title: "Reorder columns", description: "sortableColumns: drag whole columns by the grip in their header to rank them, and cards between them as usual.", height: 430, layout: "top" },
    { id: "compact", title: "Compact board in a card", description: "A sprint widget: three narrow columns inside a Card, with a progress bar that counts the points in Done.", height: 410 },
  ],
  usage: {
    notes: [
      "The install command above writes components/ui/kanban.tsx and adds @dnd-kit/react, the new React package of dnd kit (not the older @dnd-kit/core). The board is controlled like any input: value is a record of column id to cards, in column order, and onValueChange gets the new record while a card is dragged, so counts and totals follow the card. onMove fires once per drop with the card, the from and to columns and both indexes: that is where you save it.",
      "Give Kanban getItemLabel and getColumnLabel so screen readers hear names instead of ids, and canMove to refuse a move (a full column turns red and says why). Put a KanbanItemHandle in a card when it holds links or menus, add sortableColumns and a KanbanColumnHandle to let people reorder the columns, and call moveItem() from useKanban() for a Move to menu. KanbanOverlay draws the lifted card; pass it a function to render something else.",
    ],
    code: `"use client"

import * as React from "react"

import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHeader,
  KanbanItem,
  KanbanOverlay,
} from "@/components/ui/kanban"

type Task = { id: string; title: string }

const COLUMNS: Record<string, string> = { todo: "To do", doing: "Doing", done: "Done" }

export function TaskBoard() {
  const [columns, setColumns] = React.useState<Record<string, Task[]>>({
    todo: [{ id: "t1", title: "Write the release notes" }],
    doing: [{ id: "t2", title: "Fix the login loop on Safari" }],
    done: [],
  })

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemLabel={(task) => task.title}
      getColumnLabel={(column) => COLUMNS[column]}
      onMove={({ item, to, toIndex }) =>
        fetch(\`/api/tasks/\${item.id}\`, { method: "PATCH", body: JSON.stringify({ column: to, index: toIndex }) })
      }
    >
      <KanbanBoard aria-label="Tasks">
        {Object.entries(columns).map(([column, tasks]) => (
          <KanbanColumn key={column} value={column}>
            <KanbanColumnHeader>{COLUMNS[column]}</KanbanColumnHeader>
            <KanbanColumnContent>
              {tasks.map((task) => (
                <KanbanItem key={task.id} value={task.id}>
                  {task.title}
                </KanbanItem>
              ))}
            </KanbanColumnContent>
          </KanbanColumn>
        ))}
      </KanbanBoard>
      <KanbanOverlay />
    </Kanban>
  )
}`,
  },
  a11y: [
    "Each column is a group named by getColumnLabel, and each card (or its KanbanItemHandle) is a focusable button whose description tells keyboard users how to move it.",
    "Space or Enter picks a card up, the up and down arrows move it within its column, left and right move it to the next column that canMove allows, Space or Enter drops it and Escape puts it back where it was.",
    "Every pick up, move, drop, cancel and refusal is read out in a live region in plain words with the card's and the column's names and the position, such as \"Moved to Review, position 2 of 3\"; pass announcements to change the wording or the language.",
    "Focus stays on the card after a keyboard move or a Move to menu, even when it lands in another column, and the board scrolls to keep it in view.",
    "With the mouse a drag starts after a few pixels and on touch after a short press, so buttons, menus and links inside cards still work and a swipe still scrolls the board.",
  ],
  faq: [
    { q: "How do I build a shadcn kanban board with drag and drop?", a: "Install this component, keep the cards in state as a record of column id to cards, and render Kanban, KanbanBoard, a KanbanColumn per column and a KanbanItem per card, as in the code above. Dragging, keyboard moves, screen reader announcements and the lifted card are built in; you only save the result in onMove." },
    { q: "Which drag and drop library does it use?", a: "dnd kit's new React package, @dnd-kit/react 0.5, which works with React 18 and 19. The older @dnd-kit/core and @dnd-kit/sortable are not needed, and the install adds the one package for you." },
    { q: "How do I save the new order to my database?", a: "Use onMove: it fires once per drop with the card, the column it came from and the one it went to, and both indexes. onValueChange fires during the drag as well, so don't save from there. For reordered columns, onColumnMove reports the drop." },
    { q: "Can I limit how many cards a column holds?", a: "Yes, with canMove. It gets every move before it happens; return false and the card stays put, the column turns red while the card is over it, and screen readers hear why. The work-in-progress example limits Writing to 3 stories and Editing to 2." },
    { q: "Does the react kanban board work on phones?", a: "Yes. The board scrolls sideways inside itself with columns about 260px wide, so the page never scrolls sideways at 375px. A card is picked up with a short press, so a quick swipe still scrolls the board." },
    { q: "Can cards contain buttons, links and menus?", a: "Yes. Clicks don't start a drag, and for busy cards a KanbanItemHandle (a grip, or the card's title) becomes the only place a drag starts. The hiring example puts a Move to menu on each card that calls moveItem() from useKanban()." },
    { q: "Does it follow my theme?", a: "It uses only shadcn/ui's theme variables: muted for the columns, card for the cards, primary for the drop placeholder and destructive for a refused column. It works in all 9 DressCode themes, light and dark, and in any shadcn theme." },
  ],
}

export default meta
