import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "time-picker",
  title: "Time picker",
  description:
    "A time picker for shadcn/ui: a time field you type into hour by hour and minute by minute, with AM/PM or a 24-hour clock, optional seconds and min/max, plus a list of times in a popover. In 7 real examples: a meeting with busy times and durations, a 24-hour log filter with seconds, a week of opening hours, a date and time picker, booking slots, a call across time zones and a required field in a form.",
  keywords: ["shadcn time picker", "react time picker", "shadcn date time picker", "shadcn datetime picker", "react time input", "tailwind time picker"],
  seo: { heading: "Shadcn Time Picker", title: "Shadcn Time Picker for React" },
  variants: [
    { id: "meeting", title: "Meeting time", description: "Start and end on a 15-minute list: busy times are dimmed, the end list shows each call's length and moving the start keeps it.", height: 510, layout: "top" },
    { id: "twenty-four-hour", title: "24-hour with seconds", description: "A From and To window over a service's logs, typed to the second; click a timestamp to start there, or swap a window that runs backwards.", height: 580 },
    { id: "business-hours", title: "Opening hours", description: "A week of rows with a switch per day; a closing time before the opening time is flagged under its row and blocks Save.", height: 640, layout: "top" },
    { id: "date-time", title: "Date and time", description: "A calendar and a time field in one popover, read back on the button as “Fri, Dec 11, 2026 at 3:30 PM”, with weekends off and quick times.", height: 660, layout: "top" },
    { id: "time-slots", title: "Booking slots", description: "Free half hours as a grid of options with booked ones struck through, and Another time falling back to the time field.", height: 620 },
    { id: "time-zones", title: "Across time zones", description: "Pick a call's time in one city and see it in New York, Lisbon and Bengaluru, with the times that suit everyone marked in the list.", height: 520, layout: "top" },
    { id: "form-field", title: "In a form", description: "A required time between 8:00 AM and 8:00 PM with a label, hint and error, posted as summary_time=18:30.", height: 510, layout: "top" },
  ],
  usage: {
    notes: [
      "The install command writes components/ui/time-picker.tsx; its list opens in Base UI's Popover, from the @base-ui/react package that shadcn/ui's Base UI style already uses. TimeField is the typed field on its own; TimePicker adds a clock button with a list of times every step minutes; TimeList is that list for your own popover. All three use one value format: a 24-hour \"HH:mm\" string (\"HH:mm:ss\" with seconds), or null, so it maps straight to a database column, an API or <input type=\"time\">.",
      "hourCycle picks a 12-hour clock with AM/PM (the default) or 24 hours; seconds adds a seconds segment; minuteStep sets how far the arrow keys move; min and max mark a time outside them as invalid (min later than max wraps past midnight). Pass value and onValueChange to control it, or defaultValue; name posts the value with a form. formatTime, parseTime, getTimeOptions and isTimeInRange are exported for labels, lists and checks.",
    ],
    code: `import * as React from "react"

import { Label } from "@/components/ui/label"
import { TimePicker } from "@/components/ui/time-picker"

export function PickupTime() {
  const [time, setTime] = React.useState<string | null>("17:30")

  return (
    <div className="grid gap-2">
      <Label id="pickup-label" htmlFor="pickup">Pickup time</Label>
      <TimePicker
        id="pickup"
        aria-labelledby="pickup-label"
        name="pickup"
        value={time}
        onValueChange={setTime}
        step={15}
        minuteStep={15}
        min="11:00"
        max="21:00"
      />
    </div>
  )
}`,
  },
  a11y: [
    "The field is a group named by your label (aria-labelledby), and each part is a spin button with its own name, so a screen reader announces each part as, say, “Hours, Pickup time” with its value, and reads the new value as it changes.",
    "Every segment is in the tab order; ArrowUp and ArrowDown change it, PageUp, PageDown, Home and End jump, ArrowLeft and ArrowRight move between segments, digits fill it and Backspace clears it.",
    "The list of times is a listbox: focus moves into it when it opens, the arrow keys, Home, End and typing a time move the highlight (announced through aria-activedescendant), Enter or Space picks, and Escape closes it and puts focus back where it was.",
    "aria-invalid and a time outside min or max outline the field in the destructive color and mark every segment invalid; pass the error's id in aria-describedby and the first segment reads it.",
    "A hidden input carries the value for forms and for <Label htmlFor>, and a half-typed or out-of-range time sets its validity message, so a native form won't submit it.",
  ],
  faq: [
    { q: "Does shadcn/ui have a time picker?", a: "Not as a component of its own: shadcn/ui's date and time example pairs the Calendar with an <Input type=\"time\">. This page's TimePicker installs into components/ui with one command and adds typed segments, a list of times, min and max, and the same look in every theme." },
    { q: "How do I build a shadcn date time picker?", a: "Put the Calendar and a TimeField in one Popover, keep the date and the \"HH:mm\" time in state, and join them for the button's text with date-fns format and formatTime. The Date and time example does exactly that and reads “Fri, Dec 11, 2026 at 3:30 PM”." },
    { q: "How do I switch the time picker to 24-hour time?", a: "Pass hourCycle={24}. The AM/PM segment goes away and the hours run from 00 to 23; the value is the same 24-hour \"HH:mm\" string either way, so only the display changes." },
    { q: "Can it show seconds or step by 15 minutes?", a: "Yes. seconds adds a seconds segment and makes the value \"HH:mm:ss\"; minuteStep={15} makes ArrowUp and ArrowDown move by 15 minutes, and step={15} gives TimePicker's list a time every 15 minutes." },
    { q: "How do I limit the times people can pick?", a: "min and max (\"08:00\", \"20:00\") trim the list and mark a typed time outside them as invalid; isTimeDisabled dims single times, such as busy or booked slots, in the list and marks them invalid when typed." },
    { q: "Why not just use input type=\"time\"?", a: "The native input looks different in every browser, can't take your theme, has no list of times and no busy slots. This field keeps its keyboard model (segments, arrow keys, typed digits) and posts the same \"HH:mm\" value." },
    { q: "Will the time picker match my theme?", a: "Yes. It reads shadcn/ui's input, ring, accent and popover variables, so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
