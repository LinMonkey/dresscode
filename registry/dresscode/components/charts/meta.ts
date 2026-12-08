import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "charts",
  title: "Charts",
  description:
    "shadcn/ui's chart on Recharts in seven real examples: an area chart with a time range, stacked bars with a legend that filters, this year against last year, a donut with a legend, radial goal rings, KPI cards with sparklines and horizontal bars. Colors come from the theme's chart variables, so every theme recolors them.",
  keywords: ["shadcn chart", "shadcn charts", "shadcn chart examples", "recharts dashboard", "react chart components"],
  seo: { heading: "Shadcn Charts" },
  variants: [
    {
      id: "area-interactive",
      title: "Area chart with time range",
      description: "Two gradient areas, invoiced and collected, with a 7 day, 30 day or 3 month range select.",
      height: 540,
    },
    { id: "bar-stacked", title: "Stacked bars", description: "Billing by month stacked by kind of work, with a legend that filters and a tooltip with totals.", height: 540 },
    { id: "line-comparison", title: "Year over year", description: "This year against last year and a dashed target, with dots on hover and a year-to-date view.", height: 570 },
    { id: "donut", title: "Donut with legend", description: "Payment methods around the month's total, with each method's amount and share beside it.", height: 470 },
    { id: "radial", title: "Radial goals", description: "Three quarter goals as progress rings, each named with its figure, target and pace.", height: 460 },
    {
      id: "kpi-sparklines",
      title: "KPI cards with sparklines",
      description: "Four figures with a change badge that knows good from bad, and a 12-week sparkline each.",
      height: 300,
    },
    { id: "bar-horizontal", title: "Horizontal bars", description: "Top clients by revenue with the amount at the end of each bar.", height: 540 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add chart. It writes components/ui/chart.tsx, a thin layer over Recharts: ChartContainer, ChartTooltip and ChartTooltipContent, ChartLegend and ChartLegendContent, and the ChartConfig type. The charts themselves (AreaChart, BarChart, LineChart, PieChart, RadialBarChart and their Area, Bar, Line and Pie parts) come straight from recharts; the examples run on Recharts 3.8, and each example's install command adds recharts and the stock parts it uses.",
      'ChartConfig names each series with a label and a color, or theme: { light, dark } for a color per mode. ChartContainer turns each one into a --color-<key> variable scoped to that chart, so a series draws with fill="var(--color-invoiced)" and the tooltip shows the same label and color. ChartContainer is aspect-video by default; for a fixed height the examples pass aspect-auto with a height such as h-[240px]. ChartTooltipContent takes indicator (dot, line or dashed), hideLabel, hideIndicator, labelFormatter and formatter, which the examples use for dates, dollar amounts and a monthly total.',
    ],
    code: `"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const data = [
  { month: "Sep", invoiced: 18600, collected: 16400 },
  { month: "Oct", invoiced: 20500, collected: 19800 },
  { month: "Nov", invoiced: 23700, collected: 21200 },
]

const chartConfig = {
  invoiced: { label: "Invoiced", color: "var(--chart-2)" },
  collected: { label: "Collected", color: "var(--chart-1)" },
} satisfies ChartConfig

export function BillingChart() {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-[240px] w-full">
      <BarChart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="dashed" />} />
        <Bar dataKey="invoiced" fill="var(--color-invoiced)" radius={4} />
        <Bar dataKey="collected" fill="var(--color-collected)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}`,
  },
  a11y: [
    'Recharts 3 turns its accessibility layer on by default: the chart\'s SVG is focusable with role="application", focus shows the tooltip on the first point, Left and Right move point by point, and Enter hides or shows the tooltip.',
    "ChartContainer hides the browser's focus outline on the chart, so the examples draw their own ring around a chart that has keyboard focus.",
    "To a screen reader a chart is only a picture, so give it a text alternative: the stacked and horizontal bar examples add a visually hidden table with a caption, and the donut, radial and sparkline examples hide the chart (aria-hidden and accessibilityLayer={false}) and say the numbers in a list or hidden text beside it.",
    'Color is not the only key: every series is named in a legend or list, the target line is dashed, and trend badges say "Up" or "Down", or whether a change is good, in hidden text.',
    'The controls are labelled: the range select has aria-label="Time range", the legend filters are toggle buttons with aria-pressed, and the area chart\'s totals sit in a polite live region, so a new range is read out.',
  ],
  faq: [
    {
      q: "Which chart library does shadcn use?",
      a: "Recharts. npx shadcn@latest add chart writes a thin layer over it (ChartContainer, ChartTooltipContent, ChartLegendContent), and you import the charts themselves, such as AreaChart, Bar or Pie, from recharts. The examples on this page run on Recharts 3.8.",
    },
    {
      q: "How do I change shadcn chart colors?",
      a: 'Give each key in ChartConfig a color, such as "var(--chart-2)" or any CSS color, and draw the series with var(--color-<key>); use theme: { light, dark } instead for a color per mode. To recolor every chart at once, change --chart-1 to --chart-5 in your theme. The stacked bar, donut and radial examples mix --chart-1 with --card for shades of one hue.',
    },
    {
      q: "How do I set the height of a shadcn chart?",
      a: 'ChartContainer is aspect-video by default, so its height follows its width. For a fixed height, pass className="aspect-auto h-[240px] w-full", as the area chart does; the sparklines use h-14.',
    },
    {
      q: "How do I customize the shadcn chart tooltip?",
      a: "Pass labelFormatter and formatter to ChartTooltipContent, and indicator (dot, line or dashed) or hideLabel for the small things. The area chart formats dates and dollars this way, and the stacked bar chart's formatter adds a Total row under the last series.",
    },
    {
      q: "How do I make a donut chart with shadcn?",
      a: "Put Recharts' PieChart in ChartContainer, give its Pie an innerRadius, and add a Label inside the Pie for the figure in the middle. The donut example shows the month's total there; pointing at a slice, or focusing a row of its legend, puts that method in the middle instead.",
    },
    {
      q: "How do I make a chart legend that hides a series?",
      a: "Keep which series are shown in state, pass hide to each Bar, and draw the legend as toggle buttons with aria-pressed. The stacked bar example does this and always keeps one series on.",
    },
    {
      q: "Will the charts match my theme?",
      a: "Yes. Series colors come from the theme's --chart-1 to --chart-5 (these examples use --chart-1, --chart-2 and --chart-4, plus shades of --chart-1 mixed with --card), and the axes, grid and tooltip use --muted-foreground, --border and --background. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
