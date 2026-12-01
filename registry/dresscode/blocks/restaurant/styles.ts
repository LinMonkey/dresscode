// Class strings the restaurant's controls share. The controls are the shadcn/ui components (Button,
// Input, Textarea, Label, Select, Tabs, ToggleGroup, RadioGroup, Collapsible, Dialog) wearing the
// template's look: each string clears what the component brings of its own (height, padding, radius,
// type size, weight, muted hover, press nudge, dark-mode fills) so the control's own classes, which
// follow it, set the look in both modes. The components keep their focus ring, keyboard handling and
// disabled behaviour.

/** <Button variant="link"> as a bare control: a text link that acts, an icon button, a photo button.
 *  The link variant brings no background, so the control's own classes set every colour and hover.
 *  dc-flat keeps Pop's ink outline (which every [data-slot=button] wears) off these quiet controls. */
export const BARE =
  "dc-flat inline-block h-auto shrink gap-0 rounded-none border-0 p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"

/** <ToggleGroupItem>: a filter chip, an amount, a tip, a fulfilment card; its own classes follow. */
export const TOGGLE =
  "h-auto min-w-0 shrink-0 cursor-pointer gap-0 rounded-none px-0 text-[1em] font-[number:inherit] whitespace-normal transition-none hover:bg-transparent hover:text-current aria-pressed:bg-transparent"

/** <ToggleGroup> root standing in for the old wrapper: no width, radius or gap of its own. */
export const TOGGLE_GROUP = "w-auto gap-0 rounded-none"

/** <TabsTrigger> (default list variant): a plain inline word whose own classes follow; the active
 *  look is written as data-active: classes. */
export const TAB =
  "inline-block h-auto flex-none cursor-pointer rounded-none border-0 px-0 py-0 text-[1em] font-[number:inherit] whitespace-normal transition-none data-active:bg-transparent group-data-[variant=default]/tabs-list:data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent"

/** <TabsList> standing in for the old role="tablist" wrapper. */
export const TAB_LIST = "h-auto w-auto justify-start rounded-none bg-transparent p-0 text-current group-data-horizontal/tabs:h-auto"

/** An underlined category tab (menu and order pages): muted words, the chosen one underlined. */
export const CATEGORY_TAB =
  "pb-1.5 text-muted-foreground transition-colors hover:text-foreground data-active:border-b-2 data-active:border-foreground data-active:font-medium data-active:text-foreground dark:data-active:border-foreground"

/** <Input>; with TEXTAREA on <Textarea>. The template's field: 44 px, hairline edge, card fill. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3.5 py-0 text-[14px] text-foreground transition-none placeholder:text-muted-foreground focus:border-[color:var(--ring)] focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)]/20 focus-visible:border-[color:var(--ring)] focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]/20 md:text-[14px] dark:bg-card"
export const TEXTAREA = `${FIELD} inline-block h-auto min-h-0 py-2.5 field-sizing-fixed`

// A native select draws its text 4 px in from its left padding and its arrow centred about 8.5 px
// from its right edge, whatever the right padding; it is as wide as its longest choice plus 20 px and
// its padding; it sets its text in line-height: normal, centred; and an auto-width one rounds its
// width up to a whole pixel (calc-size here, ignored where unsupported). The <SelectTrigger> strings
// below put the text and the chevron in the same places.

/** <SelectTrigger> as a full-width field. */
export const SELECT_FIELD = `${FIELD} cursor-pointer justify-between gap-2 pr-0 pl-[18px] leading-[normal] data-[size=default]:h-11 dark:hover:bg-card [&>svg]:text-foreground`

/** <SelectTrigger> in a bar (pickup place and time): 10 px padding on the native one, so 14 px on the
 *  left and a 10 px gap before the chevron; as wide as the longest choice (with SizedValue). */
export const SELECT_BAR =
  "h-9 w-[calc-size(fit-content,round(up,size,1px))] cursor-pointer gap-2.5 rounded-[var(--radius)] border border-border bg-card py-0 pr-0 pl-[14px] text-[1em] leading-[normal] text-foreground transition-none data-[size=default]:h-9 dark:bg-card dark:hover:bg-card [&>svg]:text-foreground"

/** <Label> over a field. */
export const FIELD_LABEL = "block text-[12px] leading-[inherit] font-[number:inherit] text-muted-foreground select-auto"

/** <Label> wrapping a text and its control (a select in a bar, a tile radio). */
export const WRAP_LABEL = "gap-0 text-[1em] leading-[inherit] font-[number:inherit] select-auto"
