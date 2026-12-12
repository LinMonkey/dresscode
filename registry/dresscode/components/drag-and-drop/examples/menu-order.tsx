"use client"

// A site's menu in a row, ordered by dragging the links themselves: each pill has no buttons inside, so the
// whole pill is the handle (Tab to it, Space to pick it up, left and right to move it). orientation=
// "horizontal" makes left and right the keys; the row wraps on a phone. The preview under it is the header
// the order makes.
import * as React from "react"

import { Sortable, SortableItem, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type MenuLink = { id: string; label: string }

const START: MenuLink[] = [
  { id: "shop", label: "Shop" },
  { id: "journal", label: "Journal" },
  { id: "stores", label: "Stores" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
]

export default function DragAndDropMenuOrderExample() {
  const [links, setLinks] = React.useState(START)

  return (
    <div className="grid w-full max-w-xl gap-5">
      <div className="grid gap-2">
        <h3 className="text-sm font-medium">Menu order</h3>
        <Sortable value={links} onValueChange={setLinks} getItemLabel={(link) => link.label} orientation="horizontal">
          <SortableList aria-label="Menu links" className="flex-wrap">
            {links.map((link) => (
              <SortableItem
                key={link.id}
                value={link.id}
                className="rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium shadow-xs transition-colors hover:bg-muted data-dragging:rounded-full"
              >
                {link.label}
              </SortableItem>
            ))}
          </SortableList>
        </Sortable>
      </div>
      <div className="grid gap-2">
        <p className="text-xs text-muted-foreground">Preview</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border bg-background px-4 py-3">
          <span className="mr-auto text-sm font-semibold">Fieldhouse</span>
          <nav aria-label="Preview of the menu" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {links.map((link) => (
              <span key={link.id}>{link.label}</span>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}
