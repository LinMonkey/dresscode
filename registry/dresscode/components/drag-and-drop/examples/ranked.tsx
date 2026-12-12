"use client"

// A ranked list where the order is the setting: which payment method a store tries first. The numbers
// follow the drag, and each row has a menu that moves it without dragging (Move to top, Move up, Move
// down, Move to bottom) through useSortableList().moveItem(). The menu passes { focus: false } because it
// puts focus back on its own button when it closes.
import * as React from "react"
import { ArrowDownToLine, ArrowUpToLine, ChevronDown, ChevronUp, Ellipsis } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sortable, SortableItem, SortableItemHandle, SortableList, useSortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type Method = { id: string; name: string; detail: string }

const START: Method[] = [
  { id: "card", name: "Card", detail: "Visa, Mastercard, Amex" },
  { id: "wallet", name: "Apple Pay and Google Pay", detail: "On supported devices" },
  { id: "paypal", name: "PayPal", detail: "Redirects to PayPal" },
  { id: "bank", name: "Bank transfer", detail: "Orders ship once paid" },
]

function MoveMenu({ method, index, total }: { method: Method; index: number; total: number }) {
  const { moveItem } = useSortableList<Method>()
  const move = (to: number) => moveItem(method.id, to, { focus: false })
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Order options for ${method.name}`} />}>
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem disabled={index === 0} onClick={() => move(0)}>
          <ArrowUpToLine />
          Move to top
        </DropdownMenuItem>
        <DropdownMenuItem disabled={index === 0} onClick={() => move(index - 1)}>
          <ChevronUp />
          Move up
        </DropdownMenuItem>
        <DropdownMenuItem disabled={index === total - 1} onClick={() => move(index + 1)}>
          <ChevronDown />
          Move down
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={index === total - 1} onClick={() => move(total - 1)}>
          <ArrowDownToLine />
          Move to bottom
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function DragAndDropRankedExample() {
  const [methods, setMethods] = React.useState(START)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Payment methods</CardTitle>
        <CardDescription>Checkout lists them in this order. Drag a row or use its menu.</CardDescription>
      </CardHeader>
      <CardContent>
        <Sortable value={methods} onValueChange={setMethods} getItemLabel={(method) => method.name}>
          <SortableList render={<ol />} aria-label="Payment methods in checkout order" className="flex flex-col divide-y rounded-lg border">
            {methods.map((method, index) => (
              <SortableItem key={method.id} value={method.id} className="flex items-center gap-3 bg-card px-2 py-2.5 first:rounded-t-lg last:rounded-b-lg">
                <SortableItemHandle />
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium tabular-nums" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="grid min-w-0 flex-1">
                  <span className="truncate text-sm font-medium">{method.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{method.detail}</span>
                </span>
                <MoveMenu method={method} index={index} total={methods.length} />
              </SortableItem>
            ))}
          </SortableList>
        </Sortable>
      </CardContent>
    </Card>
  )
}
