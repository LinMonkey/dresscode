"use client"

// Rows of a shadcn/ui Table in a new order: SortableList renders as the TableBody and each SortableItem as
// a TableRow (render={<TableRow />}), so the table stays a table for screen readers. The copy under the
// pointer is a one-row table with the same column widths. Position counts from 1 and follows the drag.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sortable, SortableItem, SortableItemHandle, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type Section = { id: string; name: string; kind: string; visible: boolean }

const START: Section[] = [
  { id: "hero", name: "Spring collection", kind: "Hero", visible: true },
  { id: "new", name: "New arrivals", kind: "Product grid", visible: true },
  { id: "story", name: "Made in Porto", kind: "Story", visible: true },
  { id: "reviews", name: "What customers say", kind: "Reviews", visible: false },
  { id: "news", name: "Join the list", kind: "Newsletter", visible: true },
]

export default function DragAndDropTableExample() {
  const [sections, setSections] = React.useState(START)

  return (
    <div className="w-full max-w-2xl rounded-lg border">
      <Sortable value={sections} onValueChange={setSections} getItemLabel={(section) => section.name}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <span className="sr-only">Move</span>
              </TableHead>
              <TableHead className="w-10">#</TableHead>
              <TableHead>Home page section</TableHead>
              <TableHead className="hidden sm:table-cell">Type</TableHead>
              <TableHead className="w-24 text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <SortableList render={<TableBody />}>
            {sections.map((section, index) => (
              <SortableItem key={section.id} value={section.id} render={<TableRow />} className="bg-background">
                <TableCell className="py-1.5">
                  <SortableItemHandle />
                </TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{index + 1}</TableCell>
                <TableCell className="font-medium">{section.name}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{section.kind}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={section.visible ? "secondary" : "outline"}>{section.visible ? "Shown" : "Hidden"}</Badge>
                </TableCell>
              </SortableItem>
            ))}
          </SortableList>
        </Table>
      </Sortable>
    </div>
  )
}
