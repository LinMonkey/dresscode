import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "data-table",
  title: "Data table",
  description:
    "A data table for shadcn/ui on TanStack Table, in 6 real examples: sortable columns with totals and pagination, search with faceted filters and column visibility, row selection with bulk actions, expandable rows, inline editing, and a sticky header with pinned columns.",
  keywords: ["shadcn data table", "shadcn table", "tanstack table shadcn", "react data table component"],
  seo: { heading: "Shadcn Data Table", title: "Shadcn Table (Data Table)" },
  variants: [
    {
      id: "sorting-pagination",
      title: "Sorting and pagination",
      description: "Sort menus on every header, money right-aligned with totals, page size and page controls, and loading rows.",
      height: 840,
      narrowHeight: 860,
      layout: "top",
    },
    {
      id: "filters",
      title: "Search and filters",
      description: "Search across columns, faceted status and client filters with counts, a reset button and a column visibility menu.",
      height: 700,
      narrowHeight: 770,
      layout: "top",
    },
    {
      id: "row-selection",
      title: "Row selection and bulk actions",
      description: "Checkboxes with select all and shift-click ranges, a bulk bar to remind, export or delete, and a menu on each row.",
      height: 840,
      layout: "top",
    },
    {
      id: "expandable-rows",
      title: "Expandable rows",
      description: "Rows that open in place to show an invoice's line items, totals and payment details.",
      height: 900,
      narrowHeight: 1180,
      layout: "top",
    },
    {
      id: "editable-cells",
      title: "Editable cells",
      description: "Edit an email, terms or rate in place, with save and cancel, validation messages and undo.",
      height: 820,
      layout: "top",
    },
    {
      id: "sticky-columns",
      title: "Sticky header and pinned columns",
      description: "Twenty-one columns that scroll both ways inside the table, with the header, first column and actions held in place.",
      height: 600,
      layout: "top",
    },
  ],
  usage: {
    notes: [
      "The install command above writes data-table.tsx and its four parts (column header, faceted filter, pagination and view options) to components/ui and adds @tanstack/react-table. DataTable takes columns (TanStack's ColumnDef) and data, and sorts, filters and pages them in the browser: pagination is on by default with pageSizeOptions of 10, 20 and 50, rowLabel names the rows in the footer, and loading swaps the rows for skeletons. Pass getRowId so selection and open rows survive sorting and edits, and caption to name the table for screen readers.",
      "toolbar renders above the table and gets the table instance: a search box calls table.setGlobalFilter, DataTableFacetedFilter filters a column whose filterFn is facetedFilterFn, and DataTableViewOptions shows and hides columns by their meta.label. In columns, DataTableColumnHeader turns a header into a sort menu, meta.align: \"right\" lines up numbers, selectColumn() adds checkboxes, and expandColumn() adds a chevron that opens a row to show what renderSubRow returns. maxHeight scrolls the rows under a sticky header, initialState sets the starting sort, filters, pinned columns and selection, and options passes anything else to TanStack Table.",
    ],
    code: `"use client"

import type { ColumnDef } from "@tanstack/react-table"

import { DataTable, selectColumn } from "@/components/ui/data-table"
import { DataTableColumnHeader } from "@/components/ui/data-table-column-header"
import { Input } from "@/components/ui/input"

type Invoice = { id: string; client: string; amount: number }

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const columns: ColumnDef<Invoice>[] = [
  selectColumn<Invoice>({ label: (row) => row.original.id }),
  { accessorKey: "client", meta: { label: "Client" }, header: ({ column }) => <DataTableColumnHeader column={column} title="Client" /> },
  {
    accessorKey: "amount",
    meta: { label: "Amount", align: "right" },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" sortLabels={{ asc: "Low to high", desc: "High to low" }} />,
    cell: ({ row }) => usd.format(row.original.amount),
  },
]

export function Invoices({ invoices }: { invoices: Invoice[] }) {
  return (
    <DataTable
      caption="Invoices"
      columns={columns}
      data={invoices}
      getRowId={(row) => row.id}
      rowLabel={{ singular: "invoice", plural: "invoices" }}
      toolbar={(table) => <Input aria-label="Search invoices" placeholder="Search invoices" onChange={(e) => table.setGlobalFilter(e.target.value)} className="max-w-xs" />}
    />
  )
}`,
  },
  a11y: [
    "It renders shadcn/ui's Table, a real <table>, and caption adds a visually hidden <caption> that names it for screen readers; while loading is set the table is marked aria-busy.",
    "Sortable header cells carry aria-sort, and each DataTableColumnHeader is a menu button that reads its title and current sort, such as \"Amount, sorted high to low. Column options\".",
    "selectColumn() names every checkbox, \"Select all rows on this page\" in the header and \"Select INV-1040\" on a row when you pass label (\"Select row 3\" without it), and each expandColumn() button says \"Show details for\" its row and carries aria-expanded.",
    "The pagination buttons have names (\"Go to next page\"), the page size select is labeled Rows per page, and the line that says which rows are showing, or how many are selected, is a polite live region.",
    "Name the toolbar's search input and any icon-only row menu yourself, as the examples do with aria-label=\"Search invoices\" and \"Actions for INV-1040\".",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a data table?",
      a: "Not as one component. shadcn/ui has Table, plain styled table elements, and a Data Table guide for wiring TanStack Table to it yourself. This DataTable is that wiring done once: pass columns and data, and the column header, faceted filter, pagination and view options install with it.",
    },
    {
      q: "How do I add sorting and pagination to a shadcn table?",
      a: "Use DataTableColumnHeader as a column's header: it becomes a menu to sort either way, clear the sort or hide the column, and sortLabels can say \"Newest first\" instead of Ascending. Pagination is on by default, with 10, 20 or 50 rows a page and first, previous, next and last buttons; the sorting example also totals the rows in a footer.",
    },
    {
      q: "How do I add search and filters to a shadcn data table?",
      a: "toolbar gets the table, so a search input calls table.setGlobalFilter, and DataTableFacetedFilter filters one column by several values, with a count of rows beside each. Give that column filterFn: facetedFilterFn. The filters example adds a Reset button and DataTableViewOptions to show and hide columns.",
    },
    {
      q: "How do I select rows and run bulk actions?",
      a: "Put selectColumn() first in columns: the header checkbox selects the page and shift-click selects a range. The toolbar reads table.getSelectedRowModel() to show a bar of actions; the row selection example sends reminders, exports a CSV and deletes after a confirm, with an undo.",
    },
    {
      q: "Can I edit cells inline?",
      a: "Yes, through the cell renderer. The editable cells example shows a button that turns into an input or a select, checks the value, saves with Enter and cancels with Escape. DataTable stays on its page when data changes, so a saved row doesn't send you back to page 1.",
    },
    {
      q: "How do I make the header sticky and pin columns?",
      a: "Set maxHeight and the rows scroll inside a box of that height under a sticky header. initialState.columnPinning, such as { left: [\"id\"], right: [\"actions\"] }, holds columns at the edges while the rest scroll sideways, and column.pin() changes it later, as the switches in the sticky example do.",
    },
    {
      q: "Will the data table match my theme?",
      a: "Yes. It reads only shadcn/ui's variables (background, border, muted, and primary for the checkboxes), so it wears whatever theme you install; set --data-table-bg to var(--card) when the table sits in a card so pinned cells match. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
