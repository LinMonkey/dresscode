// Class strings the site's controls share. The controls are the shadcn/ui components (Button, Input, Select,
// Label, Tabs, Toggle groups, Radio groups, Collapsible, Pagination) wearing the template's look: each string
// clears what the component brings of its own (its height, padding, radius, type size, weight, muted hover)
// so the control's own classes, which follow it, set the look. The components keep their keyboard behaviour
// and their focus ring.

/** <Button variant="link"> as a bare control (an icon button, a photo, a pin, a text button): the link variant
 *  brings no background, and dc-flat keeps Pop's ink outline off it, so the control's own classes set it all. */
export const BARE =
  "dc-flat inline-block h-auto shrink gap-0 rounded-none border-0 bg-clip-border p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"

/** A BARE button that is also a .dc-card: the card's edge, corners and ink, which the button's own classes
 *  would otherwise clear. */
export const CARD_BUTTON = `${BARE} rounded-[var(--dc-radius-card)] border-[length:var(--dc-bw)] border-[color:var(--dc-card-border)] text-foreground`

/** <ToggleGroupItem> (a choice of beds, a step answer, a view): the item's own classes follow it. */
export const TOGGLE =
  "h-auto min-w-0 shrink-0 gap-0 rounded-none px-0 text-[1em] font-[number:inherit] whitespace-normal transition-none hover:bg-transparent hover:text-current aria-pressed:bg-transparent"

/** <TabsList variant="line">: the list's own classes follow it. */
export const TAB_LIST = "h-auto w-auto items-stretch justify-start rounded-none p-0 group-data-horizontal/tabs:h-auto"
/** <TabsTrigger> in a line list, without the list's own underline: the trigger's own classes follow it. */
export const TAB =
  "h-auto flex-none rounded-none border-0 px-0 py-0 text-[1em] font-[number:inherit] whitespace-normal text-muted-foreground transition-none after:hidden hover:text-muted-foreground dark:text-muted-foreground dark:hover:text-muted-foreground"

/** <Input> as a bare field inside a box (the box is the label around it): the field's own classes follow it. */
export const BARE_INPUT =
  "h-auto w-full rounded-none border-0 px-0 py-0 text-[1em] transition-none focus-visible:ring-0 md:text-[1em] dark:bg-transparent"

/** <Label> over a field. */
export const FIELD_LABEL = "inline text-[1em] leading-[inherit] font-[number:inherit] select-auto"
/** <Label> that is a box (around an icon and a field, or a checkbox and its words): its own classes follow it. */
export const BOX_LABEL = "text-[1em] leading-[inherit] font-[number:inherit] select-auto"

/** <SelectTrigger> for a select that was native: its chevron sits where the native arrow was. */
export const SELECT = "w-full cursor-pointer gap-2 py-0 pr-0 pl-4 whitespace-nowrap transition-none data-placeholder:text-current [&>svg]:text-current"
