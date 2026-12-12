"use client"

// Grid or list: the control above a product list switches how it is laid out. The choice is a value
// like any other state, so it can live in the URL or in localStorage.
import * as React from "react"
import { LayoutGridIcon, ListIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"
import { cn } from "@/lib/utils"

const PRODUCTS = [
  { name: "Merino Crew Sweater", price: 128, photo: "sweater-moss", stock: "In stock" },
  { name: "Enameled Cast Iron Skillet", price: 95, photo: "skillet-clay", stock: "In stock" },
  { name: "Gooseneck Kettle, 1 L", price: 79, photo: "kettle-black", stock: "Low stock" },
  { name: "Stoneware Dinner Plates, Set of 4", price: 64, photo: "plates-sage", stock: "In stock" },
]

type View = "grid" | "list"

export default function SegmentedControlView() {
  const [view, setView] = React.useState<View>("grid")

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">Kitchen and home</p>
          <p className="text-sm text-muted-foreground">{PRODUCTS.length} products</p>
        </div>
        <SegmentedControl value={view} onValueChange={(value) => setView(value as View)} aria-label="View">
          <SegmentedControlItem value="grid">
            <LayoutGridIcon />
            Grid
          </SegmentedControlItem>
          <SegmentedControlItem value="list">
            <ListIcon />
            List
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ul className={cn(view === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-4" : "divide-y rounded-xl border")}>
        {PRODUCTS.map((product) => (
          <li key={product.name} className={cn(view === "grid" ? "grid content-start gap-2" : "flex items-center gap-3 p-3")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://dresscodeui.com/ecommerce/${product.photo}.webp`}
              alt=""
              className={cn("shrink-0 rounded-lg bg-muted object-cover", view === "grid" ? "aspect-square w-full" : "size-12")}
            />
            <div className={cn("grid min-w-0 gap-0.5 text-sm", view === "list" && "flex-1")}>
              <span className="truncate font-medium">{product.name}</span>
              <span className="text-muted-foreground tabular-nums">${product.price}</span>
            </div>
            {view === "list" && <Badge variant={product.stock === "Low stock" ? "outline" : "secondary"}>{product.stock}</Badge>}
          </li>
        ))}
      </ul>
    </div>
  )
}
