// Class strings the store's controls share, so every page's controls match. The controls are the
// shadcn/ui components (Button, Input, Textarea, Select, Checkbox, …) wearing the store's look: each
// string sets, or clears, what the component brings of its own (its height, padding, radius, type
// size, weight and muted hover) so the store's look comes through in both modes. The components keep
// their own focus ring, press and disabled behaviour. Links styled as buttons use the same strings.
// dc-flat keeps Pop's ink outline and hard shadow (which every [data-slot=button] wears) off the store's
// buttons, which have their own look in every theme.
export const WRAP = "mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8"

export const BTN =
  "dc-flat inline-flex h-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius)] px-0 font-semibold whitespace-nowrap transition-[background-color,color,opacity,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-50"
/** <Button> (default variant). */
export const PRIMARY = `${BTN} border-0 bg-primary text-primary-foreground hover:bg-primary hover:opacity-90`
/** <Button variant="outline">. */
export const OUTLINE = `${BTN} border border-[color:var(--input)] bg-transparent text-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-transparent dark:border-[color:var(--input)] dark:bg-transparent dark:hover:bg-muted`
/** <Button variant="link"> as a bare control: an icon button, a hotspot, a text link that acts. The
 *  link variant brings no background of its own, so the control's own classes (which follow this)
 *  set every colour and hover. */
export const BARE =
  "dc-flat inline-block h-auto shrink gap-0 rounded-none border-0 p-0 text-[1em] font-[number:inherit] text-current whitespace-normal transition-none hover:no-underline active:not-aria-[haspopup]:translate-y-0"
/** <ToggleGroupItem> (a chip, a swatch, a choice of amount): the item's own classes follow it. */
export const TOGGLE =
  "h-auto min-w-0 shrink-0 cursor-pointer gap-0 rounded-none px-0 text-[1em] font-[number:inherit] whitespace-normal transition-none hover:bg-transparent hover:text-current aria-pressed:bg-transparent"
/** <TabsTrigger>: the trigger's own classes follow it. */
export const TAB =
  "flex-none cursor-pointer border-0 px-0 py-0 text-[1em] font-[number:inherit] whitespace-normal text-current transition-none hover:text-current data-active:bg-transparent data-active:text-current dark:text-current dark:hover:text-current dark:data-active:border-transparent dark:data-active:bg-transparent dark:data-active:text-current"
export const LINK = "font-medium text-[color:var(--dc-accent)] underline-offset-4 hover:underline"

/** <Input>; with "h-auto py-2.5" (TEXTAREA) on <Textarea>. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3 py-0 text-[15px] text-foreground transition-none placeholder:text-muted-foreground focus-visible:border-[color:var(--ring)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]/25 aria-invalid:border-[color:var(--dc-danger)] aria-invalid:ring-0 md:text-[15px] dark:bg-card dark:aria-invalid:border-[color:var(--dc-danger)] dark:aria-invalid:ring-0"
export const TEXTAREA = `${FIELD} inline-block h-auto min-h-0 py-2.5 field-sizing-fixed`
/** <SelectTrigger> for a small select (sort, a size): its chevron sits where the native one's did. */
export const SELECT =
  "h-9 w-auto cursor-pointer gap-1.5 rounded-[var(--radius)] border border-[color:var(--input)] bg-card py-0 pr-2.5 pl-3 text-[14px] transition-none data-[size=default]:h-9 dark:bg-card dark:hover:bg-card [&>svg]:text-foreground"
export const LABEL = "text-[14px] font-medium"
/** <Label> over a field. */
export const FIELD_LABEL = `${LABEL} inline leading-[inherit] select-auto`
/** <Label> around a checkbox or a radio. */
export const CHOICE_LABEL = "flex cursor-pointer items-center gap-3 text-[15px] leading-[inherit] font-normal select-auto"
/** <Checkbox> or <RadioGroupItem> the size of the native box it replaced, with a check to match. */
export const CHECK = "size-5 [&_[data-slot=checkbox-indicator]>svg]:size-4"
