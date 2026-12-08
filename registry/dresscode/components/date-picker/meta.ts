import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "date-picker",
  title: "Date picker",
  description:
    "A date picker and date range picker for shadcn/ui: a date field that opens the Calendar in a popover, for a single date or a range with presets and two months side by side. With min and max dates, disabled days, a clear button and hidden inputs for forms.",
  keywords: ["shadcn date picker", "shadcn date range picker", "react date picker", "tailwind date picker"],
  seo: { heading: "Shadcn Date Picker" },
  variants: [
    { id: "single", title: "Due date", description: "A single date field with a label, a hint, payment-term shortcuts and past days disabled.", height: 640 },
    { id: "range-presets", title: "Date range with presets", description: "A report period with presets beside a two-month calendar and an Apply step.", height: 640 },
    { id: "date-time", title: "Date and time", description: "A day plus a time in 15-minute steps for scheduling a reminder, with the result in words.", height: 680 },
    { id: "month-year", title: "Month and year dropdowns", description: "Month and year menus in the caption to jump to a birth date or a date years away.", height: 680 },
    { id: "form-field", title: "In a form", description: "Validation for required dates, dates in the past and an end before the start, with submit disabled until valid.", height: 700 },
    { id: "inline-booking", title: "Inline booking calendar", description: "A calendar without a popover beside the free time slots for the picked day.", height: 460 },
  ],
  usage: {
    notes: [
      "The install command writes components/ui/date-picker.tsx and adds react-day-picker and date-fns; it uses shadcn/ui's own Calendar, Popover and Button. DatePicker picks one day as a Date. DateRangePicker picks a { from, to } range, shows two months side by side on screens 768px and wider (one below), and keeps the pick as a draft until Apply; confirm={false} commits as soon as both ends are picked. DatePickerCalendar is the same calendar without the popover, as in the booking example.",
      "Both pickers take value and onValueChange, or defaultValue. min and max disable the days outside them and stop the month arrows there, disabledDays turns off more (dates, ranges, { dayOfWeek: [0, 6] } or a function), and name writes yyyy-MM-dd, or yyyy-MM-dd/yyyy-MM-dd for a range, to a hidden input. displayFormat is the date-fns pattern for the button text, captionLayout=\"dropdown\" gives DatePicker month and year menus, and presets puts shortcuts such as dateRangePresets beside the range calendar. Read today through useToday() so a prerendered page hydrates without a mismatch.",
    ],
    code: `"use client"

import * as React from "react"

import { DatePicker, DateRangePicker, dateRangePresets, useToday, type DateRange } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"

export function InvoiceDates() {
  const today = useToday()
  const [due, setDue] = React.useState<Date | undefined>()
  const [period, setPeriod] = React.useState<DateRange | undefined>()

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <Label id="due-label" htmlFor="due">Due date</Label>
        <DatePicker id="due" name="due" aria-labelledby="due-label" value={due} onValueChange={setDue} min={today} />
      </div>
      <div className="grid gap-2">
        <Label id="period-label" htmlFor="period">Report period</Label>
        <DateRangePicker
          id="period"
          name="period"
          aria-labelledby="period-label"
          value={period}
          onValueChange={setPeriod}
          presets={dateRangePresets}
          max={today}
        />
      </div>
    </div>
  )
}`,
  },
  a11y: [
    "The field is a button that opens the calendar: pass aria-labelledby with your label's id and the picked date is added to its accessible name, so a screen reader hears both; aria-invalid and aria-describedby go on the same button, so link your error message there.",
    "Opened from the keyboard, focus lands on the picked day (or today); the arrow keys move by day and week, PageUp and PageDown by month (by year with Shift), Home and End to the ends of the week, and Enter or Space picks.",
    "Each day reads its full date, with \"Today\" and \"selected\" added where they apply, and the month heading is a polite live region, so moving to another month is announced.",
    "Escape closes the popover and puts focus back on the field, and Backspace or Delete on the field clears it, like the clear button (\"Clear date\", or \"Clear dates\" for a range).",
    "In the range picker the footer is a polite live region that reads the draft as it grows (\"Pick a start date\", then the start date, then the range and its number of days) until Apply.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a date picker?",
      a: "Not as one installable component: shadcn/ui's docs show how to put the Calendar in a Popover yourself. This DatePicker is that, installed with one command, plus min and max dates, disabled days, a clear button, a hidden input for forms and a range picker with presets.",
    },
    {
      q: "How do I add a date range picker in shadcn?",
      a: "Use DateRangePicker. Its value is a { from, to } DateRange, it shows two months side by side on wider screens, and the range stays a draft until Apply. Pass presets={dateRangePresets} for Today, Last 7 days, Last 30 days, This month, Last month and This year, as the range example does.",
    },
    {
      q: "How do I disable past dates or weekends?",
      a: "min={today}, with today from useToday(), turns off every day before today, and disabledDays={{ dayOfWeek: [0, 6] }} turns off weekends; disabledDays also takes dates, ranges and functions. The due date example disables past days, and the booking calendar turns off weekends and fully booked days with a function.",
    },
    {
      q: "How do I pick a date of birth or a date years away?",
      a: "Set captionLayout=\"dropdown\" and the calendar's caption gets month and year menus; min and max set the years they list. The month and year example uses it for a date of birth from 1920 on and a passport expiry up to 2046.",
    },
    {
      q: "How do I send the date with a form?",
      a: "Give the picker a name and it writes the date to a hidden input as yyyy-MM-dd (a range as yyyy-MM-dd/yyyy-MM-dd), so FormData and a plain form post include it. The form example also marks errors with aria-invalid and links each message with aria-describedby.",
    },
    {
      q: "Why not use react-datepicker?",
      a: "react-datepicker comes with its own markup and stylesheet, which you then restyle to look like shadcn/ui. This picker is shadcn/ui's own Calendar (react-day-picker) in its Popover, so it already wears your theme, and it adds react-day-picker, which the Calendar is built on, and date-fns for formatting.",
    },
    {
      q: "Will the date picker match my theme?",
      a: "Yes. It reads shadcn/ui's input, popover, primary, muted and ring variables through the stock Calendar, Popover and Button, so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
