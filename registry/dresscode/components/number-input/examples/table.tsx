"use client"

// Small number inputs in table cells: size="sm" keeps each row as short as the text rows around it. Stock
// has minus and plus buttons; Reorder at has the small chevrons. A row turns "Low" when its stock drops to
// its reorder point, so the table answers the question as you type.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputField,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputStepper,
} from "@/registry/dresscode/components/number-input/ui/number-input"

type Row = { sku: string; name: string; stock: number; reorder: number }

const START: Row[] = [
  { sku: "MCS-MOS-S", name: "Merino Crew Sweater, Moss, S", stock: 3, reorder: 4 },
  { sku: "ECS-CLA-10", name: "Cast Iron Skillet, Clay, 10 in", stock: 27, reorder: 10 },
  { sku: "GKT-STL", name: "Gooseneck Kettle, Brushed Steel", stock: 8, reorder: 6 },
  { sku: "SDP-CHA", name: "Dinner Plates, Charcoal", stock: 12, reorder: 8 },
]

export default function NumberInputTableExample() {
  const [rows, setRows] = React.useState(START)
  const set = (sku: string, key: "stock" | "reorder", value: number | null) => setRows((list) => list.map((row) => (row.sku === sku ? { ...row, [key]: value ?? 0 } : row)))

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-3">Variant</TableHead>
            <TableHead className="w-28">Stock</TableHead>
            <TableHead className="hidden w-24 sm:table-cell">Reorder at</TableHead>
            <TableHead className="w-16 pr-3 text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const low = row.stock <= row.reorder
            return (
              <TableRow key={row.sku}>
                <TableCell className="max-w-0 pl-3">
                  <p className="truncate font-medium">{row.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{row.sku}</p>
                </TableCell>
                <TableCell>
                  <NumberInput value={row.stock} onValueChange={(value) => set(row.sku, "stock", value)} min={0} max={999}>
                    <NumberInputGroup size="sm">
                      <NumberInputDecrement aria-label={`One fewer in stock, ${row.name}`} />
                      <NumberInputField aria-label={`Stock, ${row.name}`} className="px-0 text-center" />
                      <NumberInputIncrement aria-label={`One more in stock, ${row.name}`} />
                    </NumberInputGroup>
                  </NumberInput>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <NumberInput value={row.reorder} onValueChange={(value) => set(row.sku, "reorder", value)} min={0} max={999}>
                    <NumberInputGroup size="sm">
                      <NumberInputField aria-label={`Reorder at, ${row.name}`} />
                      <NumberInputStepper />
                    </NumberInputGroup>
                  </NumberInput>
                </TableCell>
                <TableCell className="pr-3 text-right">
                  <Badge variant={low ? "destructive" : "secondary"}>{low ? "Low" : "OK"}</Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
