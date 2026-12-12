"use client"

// A date range over a chart, the way analytics pages do it: 7 days, 30 days or 12 months. The bars,
// the total and the note under it all follow the range.
import * as React from "react"
import { Bar, BarChart, XAxis } from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const chartConfig = { sales: { label: "Sales", color: "var(--chart-1)" } } satisfies ChartConfig

// Sample data for a small online store, December 2025 to November 2026.
const MONTHS = [
  ["Dec", 31400],
  ["Jan", 18200],
  ["Feb", 17600],
  ["Mar", 20900],
  ["Apr", 22300],
  ["May", 24100],
  ["Jun", 21800],
  ["Jul", 20400],
  ["Aug", 22900],
  ["Sep", 25600],
  ["Oct", 27200],
  ["Nov", 33800],
].map(([label, sales]) => ({ label: label as string, sales: sales as number }))
const DAYS_30 = [
  820, 940, 1010, 760, 690, 1180, 1320, 870, 910, 980, 1040, 1110, 1290, 1420, 950, 1000, 1080, 1150, 1210, 1380, 1520, 1060, 1120, 990, 1230, 1460, 1610, 1740, 1380, 1290,
].map((sales, i) => ({ label: `Nov ${i + 1}`, sales }))
const DAYS_7 = DAYS_30.slice(-7).map((day, i) => ({ ...day, label: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"][i] }))

const RANGES = {
  "7d": { label: "7 days", data: DAYS_7, note: "Nov 24 to Nov 30" },
  "30d": { label: "30 days", data: DAYS_30, note: "November 2026" },
  "12m": { label: "12 months", data: MONTHS, note: "Dec 2025 to Nov 2026" },
}
type Range = keyof typeof RANGES

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

export default function SegmentedControlRange() {
  const [range, setRange] = React.useState<Range>("30d")
  const { data, note } = RANGES[range]
  const total = data.reduce((sum, d) => sum + d.sales, 0)

  return (
    <Card className="w-full max-w-2xl">
      {/* The control sits beside the total, and wraps under it on a phone. */}
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1.5">
          <CardTitle>Sales</CardTitle>
          <CardDescription>
            <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{usd.format(total)}</span>
            <span className="block">{note}</span>
          </CardDescription>
        </div>
        <SegmentedControl value={range} onValueChange={(value) => setRange(value as Range)} aria-label="Date range" size="sm" className="max-sm:w-full">
          {(Object.keys(RANGES) as Range[]).map((key) => (
            <SegmentedControlItem key={key} value={key}>
              {RANGES[key].label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-48 w-full">
          <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} tick={{ fontSize: 11 }} />
            <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent formatter={(value) => usd.format(Number(value))} />} />
            <Bar dataKey="sales" fill="var(--color-sales)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
