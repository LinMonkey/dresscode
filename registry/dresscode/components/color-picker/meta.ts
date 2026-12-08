import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "color-picker",
  title: "Color picker",
  description:
    "A color picker for shadcn/ui with a saturation and brightness area, hue and alpha sliders, hex, RGB and HSL inputs, an eyedropper, preset swatches and recent colors. Keyboard and touch friendly, controlled or uncontrolled, no extra packages.",
  keywords: ["shadcn color picker", "react color picker", "tailwind color picker", "shadcn color input"],
  seo: { heading: "Shadcn Color Picker" },
  variants: [
    { id: "popover", title: "In a popover", description: "A swatch button in a settings form that opens the full picker for a brand color.", height: 700, layout: "top" },
    { id: "inline", title: "Inline panel", description: "The picker always open beside a live preview that uses the color.", height: 640 },
    { id: "swatches", title: "Swatch grid", description: "A compact grid of presets, with a Custom… button that opens the full picker.", height: 720 },
    { id: "alpha", title: "With alpha", description: "A translucent overlay color with an opacity slider, written out as rgba and 8-digit hex.", height: 640 },
    { id: "theme-editor", title: "Theme editor", description: "Three pickers restyle a button, a badge and a card, with a contrast check for each text pair.", height: 680, layout: "top" },
  ],
  usage: {
    notes: [
      "The install command above writes components/ui/color-picker.tsx and adds shadcn's Button, Input and Select. ColorPicker holds the color, and you put the parts you want inside it: ColorPickerArea for saturation and brightness, ColorPickerHue, ColorPickerAlpha, ColorPickerInput with ColorPickerFormatSelect for hex, RGB or HSL, ColorPickerEyeDropper, ColorPickerSwatches for presets and ColorPickerRecent. value and onValueChange (or defaultValue) take any hex, rgb() or hsl() string and give back #rrggbb, or #rrggbbaa when alpha is on and the color is translucent; onValueChange fires on every drag step and keystroke, and onValueCommit once the person settles on a color.",
      "Committed colors go to the recent list, up to maxRecentColors (8 by default), while presets picked from ColorPickerSwatches don't. Keep value and recentColors (with onRecentColorsChange) in your own state when the picker sits in a popover, so both survive it closing, as the first example does. The eyedropper button appears only where the browser has the EyeDropper API. The file also exports the color math: parseColor, formatColor, getColorDetails, getContrastRatio for the WCAG ratio and getReadableTextColor for text on a colored background.",
    ],
    code: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { ColorPicker, ColorPickerArea, ColorPickerHue, ColorPickerInput, ColorPickerRecent, ColorPickerSwatch } from "@/components/ui/color-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export function BrandColorField() {
  const [color, setColor] = React.useState("#4f46e5")
  const [recent, setRecent] = React.useState<string[]>([])
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" aria-label={\`Brand color, \${color}\`} className="w-36 justify-start" />}>
        <ColorPickerSwatch color={color} />
        {color}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <ColorPicker aria-label="Brand color" value={color} onValueChange={setColor} recentColors={recent} onRecentColorsChange={setRecent}>
          <ColorPickerArea />
          <ColorPickerHue />
          <ColorPickerInput />
          <ColorPickerRecent />
        </ColorPicker>
      </PopoverContent>
    </Popover>
  )
}`,
  },
  a11y: [
    "The picker is a group named \"Color picker\" unless you pass aria-label (\"Brand color\"), and the saturation and brightness area is a 2D slider that reads out as \"Saturation 60%, brightness 80%\": left and right change saturation, up and down change brightness, Shift moves by 10, and Home and End take saturation to either end.",
    "The hue and opacity sliders are role=\"slider\" with their value in words (\"210 degrees, blue\", \"55%\"); the arrows move by 1, Shift + arrow and Page Up or Page Down by 10, and Home and End to the ends.",
    "A change made with the arrow keys on the area or a slider is committed once, when focus leaves it, so onValueCommit and the recent list don't get every step.",
    "Each field is named (\"Hex color\", \"Red\", \"Hue, degrees\", \"Opacity, percent\") and the arrow keys step the number fields; a hex that can't be read gets aria-invalid and an error read out as an alert, and Escape undoes the typing without closing a surrounding popover.",
    "Swatches are buttons named by label and value (\"Indigo, #4f46e5\") with aria-pressed on the current color; the set is one Tab stop, the arrow keys move through it row by row, and Home and End jump to the first and last.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a color picker?",
      a: "Not among its own components. This one is built for shadcn/ui: it uses its Button, Input and Select, reads the same theme variables and installs with npx shadcn@latest add into components/ui/color-picker.tsx.",
    },
    {
      q: "Does the color picker need react-colorful?",
      a: "No. The area, the sliders and the color conversions are written in the one file, and pointer events handle mouse, pen and touch, so it adds no color package. Besides shadcn's own Button, Input and Select, it needs only lucide-react for its icons.",
    },
    {
      q: "How do I put the color picker in a popover?",
      a: "Put ColorPicker inside PopoverContent and a ColorPickerSwatch with the value in the PopoverTrigger, as the code above and the first example do. Keep the value and recentColors in the parent's state so both survive the popover closing.",
    },
    {
      q: "How do I pick a transparent color?",
      a: "Set alpha on ColorPicker and add ColorPickerAlpha: an opacity slider and an A field appear, and the value becomes #rrggbbaa while the color is translucent. getColorDetails(value).rgb gives the rgba() form, and the alpha example shows both for an image overlay.",
    },
    {
      q: "Can it read and write OKLCH?",
      a: "No. It reads hex (3, 4, 6 or 8 digits), rgb() and hsl(), shows hex, RGB or HSL fields, and its value is always hex. Hex works in any CSS variable, including shadcn/ui's --primary: the theme editor example copies its colors out as :root variables that way.",
    },
    {
      q: "How do I check the contrast of a color?",
      a: "getContrastRatio(text, background) returns the WCAG 2 ratio from 1 to 21, laying a translucent text color over the background first, and getReadableTextColor(background) picks white or near-black text. The theme editor example marks each text pair AA, AAA or Fail.",
    },
    {
      q: "Will the color picker match my theme?",
      a: "Yes. Its frame, labels and focus rings read shadcn/ui's variables (foreground, muted-foreground, ring, destructive and the radius), its fields are shadcn's Input and Select, and the checkerboard behind translucent colors is mixed from foreground and background. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
