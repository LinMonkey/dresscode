# DressCode components and their examples

Each example installs with `npx shadcn add @dresscode/<name>` into `components/dresscode/<name>.tsx`; the component itself (if it is not a stock shadcn/ui one) goes to `components/ui/`.

## The ones worth knowing

- `navbar-simple`: The top bar of a marketing page: logo, links, sign in and the main action, with the links in a sheet on phones. The default nav for landing and pricing pages.
- `navbar-announcement`: A sticky nav with a dismissible announcement above it. Use when there is real news to announce.
- `navbar-mega-menu`: A nav with a wide Product menu. Use only for sites with many product pages.
- `navbar-app-header`: An app's top bar with breadcrumb, search, notifications and user menu. Use inside an app, above the page content.
- `sidebar-inset`: An app shell: the sidebar, and the page in an inset panel on the sidebar color. The default shell for a dashboard. It ships inside a 640px demo frame: remove the frame classes on SidebarProvider and 'absolute h-full' on Sidebar so it fills the window, and move the demo dashboard out so the panel renders your page.
- `sidebar-icon-collapse`: An app sidebar that folds to a rail of icons, with counts and a user menu. Use when the app has many sections.
- `sidebar-team-switcher`: An app sidebar with a workspace switcher in the header. Use when one person has several workspaces or studios.
- `charts-area-interactive`: An area chart with a 7 day / 30 day / 3 month range select. Use for a dashboard's main trend over time.
- `charts-bar-stacked`: Monthly bars stacked by kind with a filtering legend. Use for counts per month (bookings, orders), split by type or not.
- `charts-line-comparison`: This year against last year with a dashed target. Use when the comparison matters more than the total.
- `charts-donut`: A donut of a total split by kind, with amounts and shares beside it. Use for a breakdown (payment methods, lesson types).
- `charts-radial`: Progress rings toward goals. Use for targets.
- `charts-kpi-sparklines`: Four KPI cards with a change badge and a 12-week sparkline each. An alternative to stat-cards-trend when every KPI has history.
- `charts-bar-horizontal`: Top items by amount as horizontal bars. Use for rankings (top students, top products).
- `data-table-sorting-pagination`: A full data table with sortable columns, money right-aligned, totals and pagination. Use for any list longer than one screen.
- `data-table-filters`: A data table with search, faceted filters and column visibility. Use for a list page people search and filter.
- `data-table-row-selection`: A data table with checkboxes and bulk actions. Use when people act on many rows at once.
- `card-stats`: Three KPI cards with a trend badge each, using shadcn's Card. A lighter KPI row than stat-cards-trend.
- `card-header-action`: A card listing recent items with a filter menu in its header and a link in its footer. Use for a short 'recent bookings' list on a dashboard.
- `tabs-settings`: Settings in tabs with a form per tab. Use for a small settings page.
- `tabs-vertical`: Settings with the tabs down the left (on top on phones). Use for a settings page with four or more sections.
- `tabs-line`: Underline tabs for the sections of one object (overview, activity, settings). Use on a detail page.
- `timeline-activity`: A feed of recent events joined by a line. Use for a dashboard's activity panel.
- `toast-types`: Success, error and info toasts with sonner. Use when an action needs feedback.

## All of them

### Accordion (`accordion`)
shadcn/ui's Accordion on Base UI in seven real examples: a shipping FAQ that the browser's find can open, one or several open at once, expand all and collapse all, settings with a summary in each header, a security checkup with icons and badges, shop filters and a one-page checkout.

- `accordion-faq`: FAQ that find can open. Shipping and returns answers, one open at a time; hiddenUntilFound lets Ctrl+F search the closed ones and open the match.
- `accordion-multiple`: One open or several. A course outline with a switch for `multiple`; turning it off keeps only the week opened last.
- `accordion-expand-all`: Expand all and collapse all. A project brief whose controlled value is set to every section or to none, with a count of open sections.
- `accordion-settings`: Settings with a summary in each header. Checkout settings with form fields inside; each trigger shows its section's current state in one line.
- `accordion-security`: Icons, badges and a disabled item. A security checkup that reads as a report before you open anything; Passkeys is disabled.
- `accordion-filters`: Shop filters in a sidebar. Category, price and size groups with active counts in their triggers, Clear all, and a live result count.
- `accordion-checkout`: One-page checkout in steps. Continue checks a step, opens the next and moves focus to it; steps not reached yet are disabled.

### Autocomplete (`autocomplete`)
A text field for shadcn/ui that suggests as you type and keeps whatever is typed, built on Base UI's Autocomplete, in 7 real examples: product search with the matches in bold, an address lookup from an API, tags that complete in place, email domains, airports grouped by country, loading and error states, and a city field in a form.

- `autocomplete-search-suggestions`: Search suggestions. A shop's search box: product suggestions with photos and the typed letters in bold, and Enter searches whatever was typed.
- `autocomplete-address`: Address autocomplete. Addresses looked up as you type, after a pause, with a Searching… status; picking one fills city, state and ZIP.
- `autocomplete-inline`: Inline completion. Tags complete in place with the rest of the top match selected: keep typing, Backspace drops it, Enter adds the tag.
- `autocomplete-email`: Email domains. After the @, common domains finish the address, and a mistyped domain gets a “Did you mean”.
- `autocomplete-grouped`: Grouped results. From and To fields with airports grouped by country, found by city, airport name or three-letter code.
- `autocomplete-async-error`: Loading and errors. Help-center search on a slow or failing API: a status line, a Try again option you can reach by keyboard, and an empty state.
- `autocomplete-form-field`: In a form. A required city field with label, hint and error, where any town is accepted and the submitted value is shown.

### Button (`button`)
shadcn/ui's Button on Base UI in eight real examples: every variant in a toolbar, sizes and icon buttons, icons and shortcuts, a loading state that keeps its width, button groups, links styled as buttons, a delete with confirmation and copy with feedback.

- `button-variants`: Every variant in a toolbar. A document's header with all six variants doing the job each is for: publish, preview, share, more, delete and a link.
- `button-sizes`: Sizes and icon buttons. xs, sm, default and lg side by side, each with its square icon button, labelled for screen readers and with a tooltip.
- `button-icons`: Icons and shortcuts. An icon before the label, a keyboard shortcut after it, and a menu button whose icon turns as it opens.
- `button-loading`: Loading that keeps its width. Save shows a spinner while it works, then Saved or a retry; the button never changes width and screen readers hear each state.
- `button-group`: Button groups. A split button, a zoom control with the level between its buttons, a pager and a text-alignment set, each one ButtonGroup.
- `button-links`: Links that look like buttons. Plan cards whose calls to action are real links: the render prop draws an <a> with the button's look.
- `button-confirm`: Delete with confirmation. A destructive button that asks first: type the project's name to unlock the final delete.
- `button-copy`: Copy with feedback. Copy buttons for an API key and a command: the icon turns to a check and a live region says it was copied.

### Calendar (`calendar`)
shadcn/ui's Calendar (react-day-picker) in seven real examples: a delivery day with booked and busy days marked, a stay over two months with the nights counted, a rental held to 3 to 14 days, a birthday with month and year menus, shift days picked one by one, event dots with the day's agenda and a timesheet picked by ISO week.

- `calendar-availability`: Booked and busy days. A delivery day picker where Sundays and booked days are disabled, busy days carry a dot and a legend explains both.
- `calendar-stay`: A stay over two months. A range across two months side by side that counts the nights, prices them and won't run across a night that's taken.
- `calendar-range-limits`: A range of 3 to 14 days. A rental whose return day must fall 3 to 14 days after pick-up, with the days outside that window disabled while you choose.
- `calendar-birthday`: Month and year menus. A contact's birthday picked with captionLayout="dropdown", with the next birthday and age worked out beside it.
- `calendar-shifts`: Several separate days. Twelve shift days picked in multiple mode, with a counter, the picked days as removable chips and the rest disabled once full.
- `calendar-events`: Event dots and the day's agenda. A custom DayButton puts a dot per event under each day, and the picked day's events are listed beside the calendar.
- `calendar-week-numbers`: Week numbers, weeks from Monday. A timesheet where a click selects the whole ISO week, numbered at the start of each row, and lists that week's hours.

### Card (`card`)
shadcn/ui's Card in eight real examples: KPI cards with a trend badge, product cards with photos, a sign-in card, notification settings with switches, a team list with roles, a pricing card that adds up seats, a header action menu and small cards for plan usage.

- `card-stats`: KPI cards. Three dashboard numbers, each with its label, a trend badge in CardAction and a footer with what it's compared against. **When to use:** Three KPI cards with a trend badge each, using shadcn's Card. A lighter KPI row than stat-cards-trend.
- `card-product`: Product cards. A shop grid with a fixed-ratio photo, a save button on it, a sale price and Add to bag that confirms.
- `card-login`: Sign-in card. Email and password with errors tied to their fields, Sign up in the header's corner and two ways in.
- `card-notifications`: Notification settings. One switch per alert with a line of help, and a footer whose Save and Reset wake up only after a change.
- `card-team`: Team members. Members with avatars and a role select each, seats left in the header and an invite form in the footer.
- `card-pricing`: Pricing card with seats. A seat stepper and a yearly switch work out the price; the discount badge sits in CardAction.
- `card-header-action`: Card with a header action. Recent invoices with a menu button in CardAction that filters the list, and a link in the footer. **When to use:** A card listing recent items with a filter menu in its header and a link in its footer. Use for a short 'recent bookings' list on a dashboard.
- `card-small`: Small cards. size="sm" cards for plan usage: tighter padding and title, a meter each, a footer only where it's needed.

### Carousel (`carousel`)
shadcn/ui's Carousel on Base UI and Embla in seven real examples: a product gallery with thumbnails, listing photos with dots and a counter, a related-products row, a vertical agenda, looping tips, an announcement bar that plays and pauses, and a free-scrolling day picker.

- `carousel-gallery`: Product gallery with thumbnails. setApi and a select listener keep the current image in state; the thumbnails scrollTo it and mark it with aria-current.
- `carousel-listing`: Dots and a counter. Rental photos with "3 / 7" on the picture and a dot per room under it, all driven by the same API.
- `carousel-related`: Several slides in view. A related-products row, two to a view on phones and four on desktop, whose arrows move a page at a time.
- `carousel-vertical`: Vertical carousel. Tomorrow's meetings three at a time on the y axis, moved by up and down buttons, a swipe or the arrow keys.
- `carousel-loop`: Looping tips. Keyboard tips in a help card that wrap from the last to the first, with a "Tip 2 of 6" count.
- `carousel-autoplay`: Autoplay with pause. An announcement bar that moves every 5 seconds, holds on hover or focus, has a pause button and respects reduced motion.
- `carousel-date-strip`: Free-scrolling day picker. dragFree days for a booking, each as wide as its button, with full days disabled and times under the strip.

### Charts (`charts`)
Dashboard chart cards built on the shadcn/ui chart and Recharts: area, stacked bar, line, donut, radial and sparkline charts, each with a title, the key number, a tooltip and a footer note. Colors come only from the theme's chart variables, so every theme recolors them.

- `charts-area-interactive`: Area chart with time range. Two gradient areas, invoiced and collected, with a 7 day, 30 day or 3 month range select. **When to use:** An area chart with a 7 day / 30 day / 3 month range select. Use for a dashboard's main trend over time.
- `charts-bar-stacked`: Stacked bars. Billing by month stacked by kind of work, with a legend that filters and a tooltip with totals. **When to use:** Monthly bars stacked by kind with a filtering legend. Use for counts per month (bookings, orders), split by type or not.
- `charts-line-comparison`: Year over year. This year against last year and a dashed target, with dots on hover and a year-to-date view. **When to use:** This year against last year with a dashed target. Use when the comparison matters more than the total.
- `charts-donut`: Donut with legend. Payment methods around the month's total, with each method's amount and share beside it. **When to use:** A donut of a total split by kind, with amounts and shares beside it. Use for a breakdown (payment methods, lesson types).
- `charts-radial`: Radial goals. Three quarter goals as progress rings, each named with its figure, target and pace. **When to use:** Progress rings toward goals. Use for targets.
- `charts-kpi-sparklines`: KPI cards with sparklines. Four figures with a change badge that knows good from bad, and a 12-week sparkline each. **When to use:** Four KPI cards with a change badge and a 12-week sparkline each. An alternative to stat-cards-trend when every KPI has history.
- `charts-bar-horizontal`: Horizontal bars. Top clients by revenue with the amount at the end of each bar. **When to use:** Top items by amount as horizontal bars. Use for rankings (top students, top products).

### Chat (`chat`)
The parts of a chat UI: a message list that follows the newest message, messages with avatars, times and read receipts, bubbles for text, files, images and code, a typing indicator, quick replies and a composer that grows as you type. For AI assistants, support chats, inboxes and help widgets.

- `chat-ai-assistant`: AI assistant. Suggestions when empty, answers that stream in word by word with lists and code, copy, regenerate and a model picker.
- `chat-support`: Support conversation. A chat with a support agent: read receipts, an image you can open full size, typing, and a rating once it's solved.
- `chat-inbox`: Inbox. Conversations with search, unread counts and online dots beside the open thread; separate screens on phones.
- `chat-floating-widget`: Floating widget. A launcher in the corner that opens a compact chat with a greeting, office hours, quick replies and email follow-up.
- `chat-prompt-input`: Prompt input. A composer on its own: files and images with progress and remove, a mode toggle, voice input, a character limit and stop.

### Color picker (`color-picker`)
A color picker with a saturation and brightness area, hue and alpha sliders, hex, RGB and HSL inputs, an eyedropper, preset swatches and recent colors. Keyboard and touch friendly, controlled or uncontrolled, no extra packages.

- `color-picker-popover`: In a popover. A swatch button in a settings form that opens the full picker for a brand color.
- `color-picker-inline`: Inline panel. The picker always open beside a live preview that uses the color.
- `color-picker-swatches`: Swatch grid. A compact grid of presets, with a Custom… button that opens the full picker.
- `color-picker-alpha`: With alpha. A translucent overlay color with an opacity slider, written out as rgba and 8-digit hex.
- `color-picker-theme-editor`: Theme editor. Three pickers restyle a button, a badge and a card, with a contrast check for each text pair.

### Combobox (`combobox`)
shadcn/ui's Combobox on Base UI in seven real examples: assigning a teammate from a button with search inside, skills as chips, webhook events in groups, a category you can create, customers searched on a server, a country found by name, code or calling code, and two pickers in a form.

- `combobox-assign`: Assign from a button. A teammate picker that opens from a button with the assignee's avatar, with the search box inside the popup and matching on name, email or role.
- `combobox-skills`: Several picks as chips. Skills on a job post in multiple mode: a chip per pick, Backspace removes the last one, and the popup is anchored to the whole row.
- `combobox-grouped`: Grouped results. Webhook events grouped by resource, with a label per group; typing filters every group and hides the empty ones.
- `combobox-creatable`: Create an option. An expense category you can find or, when nothing matches, create from what you typed.
- `combobox-async`: Search on the server. Customers looked up as you type, with the combobox's own filtering off, a spinner in the input and a live count of matches.
- `combobox-countries`: Countries with flags. A country field with its flag, found by name, two-letter code or calling code, that sets the phone field's prefix.
- `combobox-form-stack`: In a form. A new-project form whose framework and database pickers submit plain values by name, with the framework required.

### Data table (`data-table`)
A shadcn/ui data table on TanStack Table: sortable columns, search and faceted filters, pagination, row selection with bulk actions, column visibility, expandable rows, inline editing, a sticky header and pinned columns.

- `data-table-sorting-pagination`: Sorting and pagination. Sort menus on every header, money right-aligned with totals, page size and page controls, and loading rows. **When to use:** A full data table with sortable columns, money right-aligned, totals and pagination. Use for any list longer than one screen.
- `data-table-filters`: Search and filters. Search across columns, faceted status and client filters with counts, a reset button and a column visibility menu. **When to use:** A data table with search, faceted filters and column visibility. Use for a list page people search and filter.
- `data-table-row-selection`: Row selection and bulk actions. Checkboxes with select all and shift-click ranges, a bulk bar to remind, export or delete, and a menu on each row. **When to use:** A data table with checkboxes and bulk actions. Use when people act on many rows at once.
- `data-table-expandable-rows`: Expandable rows. Rows that open in place to show an invoice's line items, totals and payment details.
- `data-table-editable-cells`: Editable cells. Edit an email, terms or rate in place, with save and cancel, validation messages and undo.
- `data-table-sticky-columns`: Sticky header and pinned columns. Twenty-one columns that scroll both ways inside the table, with the header, first column and actions held in place.

### Date picker (`date-picker`)
A date field that opens a calendar in a popover: a single date, or a range with presets and two months side by side. With min and max dates, disabled days, a clear button and hidden inputs for forms.

- `date-picker-single`: Due date. A single date field with a label, a hint, payment-term shortcuts and past days disabled.
- `date-picker-range-presets`: Date range with presets. A report period with presets beside a two-month calendar and an Apply step.
- `date-picker-date-time`: Date and time. A day plus a time in 15-minute steps for scheduling a reminder, with the result in words.
- `date-picker-month-year`: Month and year dropdowns. Month and year menus in the caption to jump to a birth date or a date years away.
- `date-picker-form-field`: In a form. Validation for required dates, dates in the past and an end before the start, with submit disabled until valid.
- `date-picker-inline-booking`: Inline booking calendar. A calendar without a popover beside the free time slots for the picked day.

### Dialog (`dialog`)
shadcn/ui's Dialog, the modal, on Base UI in eight real examples: an edit-profile form, inviting several teammates, long terms that scroll inside the modal, a modal opened from code, a nested discard-changes dialog, a modal that goes full screen on phones, a shortcuts modal opened with ? and a receipt viewer with previous and next.

- `dialog-edit-profile`: Edit profile form. A controlled modal with a real form: Save stays open while the request runs, then closes it and updates the card behind.
- `dialog-invite`: Invite several teammates. Type or paste emails that turn into chips, pick one role for the batch, and send them all from one modal.
- `dialog-terms`: Long content that scrolls. A terms modal capped at the screen's height: header and footer stay put, the text scrolls, and Accept unlocks at the end.
- `dialog-export-ready`: Opened from code. No trigger: the modal opens itself when an export finishes, and finalFocus returns focus to the Export button.
- `dialog-discard-changes`: Confirm before discarding. Closing a modal with an unsaved note opens a nested alert dialog that asks to keep editing or discard.
- `dialog-full-screen-phone`: Full screen on phones. A shipping-address modal that's centered on desktop and fills the screen on phones, with fixed title and Save bar.
- `dialog-shortcuts`: Keyboard shortcuts on ?. Press ? to open a shortcuts list you can filter; a document key listener opens the modal unless you're typing.
- `dialog-receipt-preview`: Receipt viewer. One modal for a list of expenses: step through receipts with Previous, Next or the arrow keys and approve as you go.

### Drawer (`drawer`)
shadcn/ui's Drawer on Base UI in seven real examples: filters in a bottom sheet with a swipe handle, a cart from the right, a place sheet with snap points, nested settings drawers, a Dialog on desktop that turns into a Drawer on phones, a non-modal music player and a left navigation menu.

- `drawer-filters`: Filters in a bottom sheet. A phone-style sheet with a swipe handle: pick sizes, price, colors and stock, and Show N results counts as you go.
- `drawer-cart`: Cart from the right. swipeDirection="right" slides a cart in from the edge, with quantity steppers and the total pinned at the bottom.
- `drawer-snap-points`: Snap points. A place's details open as a peek and drag up to full height; the controlled snap point lets a button expand it too.
- `drawer-nested`: Nested drawers. Settings opens Language on top of itself; the first drawer steps back, and Esc or a swipe closes only the top one.
- `drawer-responsive`: Dialog on desktop, Drawer on phones. One Move to folder picker: a useMediaQuery hook shows it as a centered dialog on wide screens and a bottom sheet on phones.
- `drawer-now-playing`: Non-modal player. modal={false} keeps the playlist usable while the now-playing drawer sits at the bottom, so you can pick the next song.
- `drawer-navigation`: Navigation from the left. A menu button opens the app's pages from the left edge; choosing one marks it as current and closes the drawer.

### File upload (`file-upload`)
A file upload and dropzone for shadcn/ui with no extra dependencies, in 7 real examples: uploads with progress and retry, a profile photo, a CSV import read in the browser, message attachments with paste, product photos with a cover, rejected files explained and a form field sent as FormData.

- `file-upload-upload-queue`: Uploads with progress and retry. Files upload three at a time with a progress bar each, cancel while sending, a failed one keeps its place with Retry, and a real XMLHttpRequest helper is ready for your endpoint.
- `file-upload-avatar`: Profile photo. The round photo is the dropzone: one image up to 2 MB replaces the last, with Remove, Cancel and Save.
- `file-upload-csv-import`: CSV import. One .csv read in the browser: rows and columns found, a preview table, and a clear message for empty, header-only or wrong files.
- `file-upload-attachments`: Message attachments. A reply box that takes files dropped anywhere on it, picked with the paperclip or pasted as screenshots, shown as removable chips.
- `file-upload-product-photos`: Product photos. Up to six photos in a grid, the four already uploaded and the new ones together; the star makes any of them the cover.
- `file-upload-restrictions`: Rejected files explained. PDF or JPG, 5 MB, three files: every file a drop turns away is listed with the rule it broke, in plain words.
- `file-upload-form-field`: In a form. A required résumé and optional work samples in a job application, validated on submit and sent as FormData.

### Form (`form`)
A shadcn/ui Form on Base UI's Form, Field and Fieldset in seven real examples: a sign-up form with its own messages, server errors after submit, validation on blur or as you type, an async username check, a settings form with every kind of control, a two-column checkout with a pending state and password confirmation.

- `form-sign-up`: Sign-up with native rules. required, type="email", minLength and pattern do the checking, and a FormMessage with match gives each rule its own words.
- `form-server-errors`: Errors from the server. After a submit, the server's { field: message } object goes to Form's errors prop and lands under each field.
- `form-validation-modes`: Validate on blur or as you type. The email waits until you leave the field, the VAT number checks every keystroke, the website waits for the submit.
- `form-async-username`: Async username check. A debounced async validate asks the server if a username is free, with a Checking status and a re-check on submit.
- `form-settings`: Switch, Select, RadioGroup and Checkbox. A settings form with every kind of control in a FormField; Save shows the object onFormSubmit receives.
- `form-checkout`: Fieldsets in two columns. Contact and Shipping address as fieldsets with legends, pairs of fields that stack on phones, and every field locked while it saves.
- `form-password`: Password confirmation. Cross-field rules: Confirm must match New password, which must differ from the current one, and re-checks when it changes.

### Input (`input`)
shadcn/ui's Input on Base UI in eight real examples: sign-up fields with hints and errors, prefixes, suffixes and a character counter, a password with show and hide, a search with Ctrl K and clear, a file input for receipts, read-only and disabled fields, renaming in place and an invite field with its button inside.

- `input-field-validation`: Label, hint and error. Sign-up fields checked when you leave them, with the error replacing the hint, aria-invalid set and focus sent to the first mistake.
- `input-addons`: Prefix, suffix and a counter. A product form with a character counter, a price between $ and USD, and a web address after its fixed start.
- `input-password`: Password with show and hide. A new password with a show button inside the field, a strength meter and a checklist of rules read with the field.
- `input-search`: Search with Ctrl K and clear. A help center search that Ctrl+K focuses, with a clear button once there's text, Escape to clear and a live count.
- `input-file`: File input. Receipts attached with type="file", limited to PDFs and images under 5 MB, listed with their sizes and a reason for any turned away.
- `input-read-only`: Read-only and disabled. An editable name, a read-only ID you can select and copy, and a disabled email whose hint says who can change it.
- `input-inline-edit`: Rename in place. Saved views renamed where they're listed: Enter or leaving saves, Escape cancels, and focus returns to the row.
- `input-invite`: Input with a button. An invite field with its button inside, taking several addresses at once and keeping the bad ones with an error.

### Kanban board (`kanban`)
A drag and drop kanban board for shadcn/ui, built on dnd kit, in 7 real examples: a sprint task board, work-in-progress limits, a sales pipeline with live totals, a hiring pipeline with a Move to menu, adding and deleting cards, reordering columns and a compact board in a card. Keyboard and screen reader ready.

- `kanban-roadmap`: Task board. A sprint board with labels, due dates, assignees and a count per column; onMove reports each drop.
- `kanban-wip-limits`: Work-in-progress limits. Writing takes 3 stories and Editing 2: canMove refuses a full column, which turns red, and screen readers hear why.
- `kanban-sales-pipeline`: Sales pipeline. Deals with amounts per stage; each column's total and the weighted pipeline change while a deal is dragged.
- `kanban-hiring`: Hiring pipeline with a move menu. Candidates move by a grip handle, or with a Move to menu on each card that calls moveItem() from useKanban().
- `kanban-add-cards`: Add and remove cards. An inline Add card field per column (Enter adds, Escape closes) and Delete in each card's menu, with focus kept in place.
- `kanban-reorder-columns`: Reorder columns. sortableColumns: drag whole columns by the grip in their header to rank them, and cards between them as usual.
- `kanban-compact`: Compact board in a card. A sprint widget: three narrow columns inside a Card, with a progress bar that counts the points in Done.

### Multi select (`multi-select`)
A field for picking several values from a searchable list: the picks show as removable chips, with groups, disabled options, a limit, an empty state and new values created on the spot. Full keyboard support, controlled or uncontrolled.

- `multi-select-tags`: Labels. Tag a project with colored labels, with a usage count per label and one-click suggestions.
- `multi-select-grouped`: Grouped with search. Countries grouped by region; search matches names, codes and other names, and long picks fold into “+N more”.
- `multi-select-creatable`: Creatable. Find a tag or create one when nothing matches; new tags join the list.
- `multi-select-max-count`: Limit. At most three picks: a meter and hint count them and the rest of the list is disabled once full.
- `multi-select-assignees`: Assignees. Pick teammates with avatars and roles, shown as avatar chips; the team loads when the list opens.
- `multi-select-form-field`: In a form. Label, hint, required validation on submit and the picks sent as plain form values.

### Navbar (`navbar`)
Top navigation for sites and apps, built from stock shadcn/ui parts: simple, mega menu, centered logo, search with a command dialog, an app header with notifications and a user menu, and an announcement bar. Every one has a phone menu in a sheet and a visible keyboard focus.

- `navbar-simple`: Simple. Logo, four links, sign in and the main call to action, with the links in a sheet on phones. **When to use:** The top bar of a marketing page: logo, links, sign in and the main action, with the links in a sheet on phones. The default nav for landing and pricing pages.
- `navbar-mega-menu`: Mega menu. A Product menu that opens a wide panel of features in columns beside a highlighted card, plus a shorter Resources menu. **When to use:** A nav with a wide Product menu. Use only for sites with many product pages.
- `navbar-centered`: Centered logo. Links split left and right around a centered logo; the phone menu opens from the left.
- `navbar-search`: With search. A search button with a Ctrl K hint that opens a command dialog with grouped results and recent searches.
- `navbar-app-header`: App header. A product top bar: breadcrumb, search with suggestions, a notifications popover with unread counts, a user menu and section tabs. **When to use:** An app's top bar with breadcrumb, search, notifications and user menu. Use inside an app, above the page content.
- `navbar-announcement`: Announcement bar. A dismissible announcement above a sticky navbar that turns solid with a border once the page scrolls. **When to use:** A sticky nav with a dismissible announcement above it. Use when there is real news to announce.

### Search bar (`search-bar`)
A search bar for shadcn/ui built on InputGroup: a real search form with a clear button, a ⌘K shortcut, a spinner, debounced live filtering and Escape to clear, in 7 real examples: a site header, a command palette, a table filter, recent searches, a scoped search, an expanding search and results with highlights.

- `search-bar-header`: Site header search. A shop's header with the bar and its ⌘K hint; Enter lists the products it found, and on phones the bar takes its own row.
- `search-bar-command-palette`: Search that opens a command palette. SearchBarTrigger looks like the bar but is a button: a click or ⌘K opens a command menu of pages and actions.
- `search-bar-table-filter`: Filter a table. Customers filter after a 300 ms pause with a spinner, the count is read out, and an empty result offers Clear search.
- `search-bar-recent`: Recent searches. Focus shows recent and popular searches under the bar as a combobox list: pick one to search, Delete or × removes one.
- `search-bar-scoped`: Search with a scope. A Select for All, Docs, Issues or People joined to the bar and a Search button; the scope arrives in the form data.
- `search-bar-expandable`: Expanding search. A toolbar's magnifier expands into the bar and focus follows it in; Escape or leaving it empty folds it back.
- `search-bar-results`: Results with highlights. A help center that searches as you type, marks the matched words, counts the results and suggests searches when none match.

### Select (`select`)
shadcn/ui's Select on Base UI in seven real examples: time zones grouped by region, options with icons and avatars, filters and a sort over a table, a required field in a form, disabled options that say why, a 42-item list with typeahead and a region list that follows the country.

- `select-time-zones`: Grouped time zones. Time zones in groups by region with a label each and separators, and the friendly name in the trigger through the items prop.
- `select-icons`: Icons and avatars. An issue's status, priority and assignee, each item with its icon or avatar, drawn again in the trigger by SelectValue's function child.
- `select-filter-table`: Filters and a sort over a table. A toolbar of small selects that filter a subscriptions table by status and plan and sort it, with a reset and a live row count.
- `select-form-required`: Required in a form. A support form that submits the select's value by name and, when it's empty, marks it invalid, shows the error and moves focus back.
- `select-disabled-options`: Disabled options that say why. Regions and sizes that can't be chosen show the reason beside their name, and a select locked as a whole explains itself in its hint.
- `select-long-list`: A long list with typeahead. 42 languages in their own names: the popup scrolls with arrows at its edges, and typing jumps to a match.
- `select-dependent`: Country, then region. A shipping address where picking a country swaps the region list and labels, and the region waits, disabled, until there's a country.

### Sidebar (`sidebar`)
Full app layouts built on the shadcn/ui sidebar: a rail that folds to icons, floating and inset panels, a nested docs tree, a workspace switcher, and a second sidebar on the right for details. Each one becomes a sheet on phones.

- `sidebar-icon-collapse`: Folds to icons. Grouped links with counts and a user menu. Folded, it is a rail of icons with tooltips. **When to use:** An app sidebar that folds to a rail of icons, with counts and a user menu. Use when the app has many sections.
- `sidebar-floating`: Floating. Floats off the edge, with a search that filters the links, project menus and a plan card.
- `sidebar-inset`: Inset. The page sits in a rounded panel on the sidebar's color, here a dashboard with a chart. **When to use:** An app shell: the sidebar, and the page in an inset panel on the sidebar color. The default shell for a dashboard. It ships inside a 640px demo frame: remove the frame classes on SidebarProvider and 'absolute h-full' on Sidebar so it fills the window, and move the demo dashboard out so the panel renders your page.
- `sidebar-nested`: Nested docs tree. Sections, pages and sub-pages that fold, four levels deep, with badges and a version menu.
- `sidebar-team-switcher`: Workspace switcher. Switch workspaces from the header, create from a quick menu, and open the user menu at the foot. **When to use:** An app sidebar with a workspace switcher in the header. Use when one person has several workspaces or studios.
- `sidebar-right-panel`: Right details panel. A support inbox: nav on the left, the picked conversation's details in a sidebar on the right.

### Stepper (`stepper`)
Numbered steps across the top or down the side, with done, current, loading and error states. Controlled or uncontrolled, linear or in any order, with arrow-key navigation. For checkouts, form wizards and onboarding.

- `stepper-horizontal`: Checkout. Steps across the top with titles and descriptions; collapses to “Step 2 of 4” on phones.
- `stepper-vertical`: Onboarding checklist. Steps down the side with the current step's form or action right under it.
- `stepper-form-wizard`: Form wizard. Create an invoice in four steps, with checks per step and a review that links back to each one.
- `stepper-progress`: Progress bar. A compact segmented bar with step labels under it, leading a short setup survey.
- `stepper-non-linear`: Any order. Sections you can fill in any order, each marked done or with what to fix; publish unlocks when all are done.

### Tabs (`tabs`)
shadcn/ui's Tabs on Base UI in eight real examples: account settings with a form per tab, underline tabs, vertical tabs, an inbox with icons and counts, controlled tabs kept in ?tab= with Back and Next, many tabs that scroll on phones, a monthly and yearly pricing switch and a disabled tab that says why.

- `tabs-settings`: Settings with a form per tab. Profile, password and notifications, each a form with its own Save; keepMounted keeps what you typed when you switch tabs. **When to use:** Settings in tabs with a form per tab. Use for a small settings page.
- `tabs-line`: Underline tabs. A project page whose sections are variant="line" tabs on a full-width rule: overview, deployments, logs and settings. **When to use:** Underline tabs for the sections of one object (overview, activity, settings). Use on a detail page.
- `tabs-vertical`: Vertical tabs. Workspace settings with the tabs down the left, arrow keys Up and Down, and the list on top on phones. **When to use:** Settings with the tabs down the left (on top on phones). Use for a settings page with four or more sections.
- `tabs-inbox`: Icons and counts. Inbox, Mentions and Archived with an icon and an unread badge each; reading a message lowers the count.
- `tabs-controlled`: Controlled, kept in ?tab=. A three-step invoice form with Back and Next; the open tab lives in the address, so a reload or a link opens the same step.
- `tabs-scroll`: Many tabs that scroll on phones. Eight API reference sections in a row that scrolls sideways, with the picked tab scrolled into view.
- `tabs-pricing`: Monthly and yearly pricing. A pricing card whose billing period is two tabs, with plan choice cards that keep the pick when you switch.
- `tabs-disabled`: Disabled tab with a reason. Payouts stays disabled until the bank account is verified; the tab is still reachable and points to the reason.

### Time picker (`time-picker`)
A time picker for shadcn/ui: a time field you type into hour by hour and minute by minute, with AM/PM or a 24-hour clock, optional seconds and min/max, plus a list of times in a popover. In 7 real examples: a meeting with busy times and durations, a 24-hour log filter with seconds, a week of opening hours, a date and time picker, booking slots, a call across time zones and a required field in a form.

- `time-picker-meeting`: Meeting time. Start and end on a 15-minute list: busy times are dimmed, the end list shows each call's length and moving the start keeps it.
- `time-picker-twenty-four-hour`: 24-hour with seconds. A From and To window over a service's logs, typed to the second; click a timestamp to start there, or swap a window that runs backwards.
- `time-picker-business-hours`: Opening hours. A week of rows with a switch per day; a closing time before the opening time is flagged under its row and blocks Save.
- `time-picker-date-time`: Date and time. A calendar and a time field in one popover, read back on the button as “Fri, Dec 11, 2026 at 3:30 PM”, with weekends off and quick times.
- `time-picker-time-slots`: Booking slots. Free half hours as a grid of options with booked ones struck through, and Another time falling back to the time field.
- `time-picker-time-zones`: Across time zones. Pick a call's time in one city and see it in New York, Lisbon and Bengaluru, with the times that suit everyone marked in the list.
- `time-picker-form-field`: In a form. A required time between 8:00 AM and 8:00 PM with a label, hint and error, posted as summary_time=18:30.

### Timeline (`timeline`)
A list of events joined by a line, vertical or horizontal, with a status for each step: done, in progress or still to come. For activity feeds, changelogs, order tracking and roadmaps.

- `timeline-activity`: Activity feed. Who did what and when, with an icon or avatar per event. **When to use:** A feed of recent events joined by a line. Use for a dashboard's activity panel.
- `timeline-changelog`: Changelog. Releases with their date and version on the left and what changed on the right.
- `timeline-order-tracking`: Order tracking. Done, in progress and upcoming steps in a card, with overall progress.
- `timeline-milestones`: Roadmap. A horizontal timeline of milestones that scrolls sideways on phones.

### Toast (`toast`)
shadcn/ui's Toast, which is Sonner now, in eight real examples: success, info, warning and error on a billing page, archive with Undo, toast.promise for uploads, a link as the action, an update notice that stays, a custom message toast, a stack of reminders and one toast updated in place by its id.

- `toast-types`: Success, info, warning and error. A billing page where each kind of toast does its job: a saved email, an export in the background, a downgrade warning and a card that can't be removed. **When to use:** Success, error and info toasts with sonner. Use when an action needs feedback.
- `toast-undo`: Archive with Undo. Archive an email at once and bring it back from the toast's Undo action, in the same place in the list.
- `toast-promise`: toast.promise for uploads. One toast follows each upload from Uploading to done or failed, with the server's reason as the description.
- `toast-link-action`: Description and a link. Publish puts a real link in the toast's action slot; Schedule uses the cancel slot for Unschedule.
- `toast-persistent`: A toast that stays. An update notice with duration Infinity, a close button and a fixed id, so it waits for Reload or Later and never shows twice.
- `toast-custom`: Custom content with toast.custom. A new chat message drawn in your own JSX, with an avatar, a preview the settings can hide, and buttons that dismiss it by id.
- `toast-stack`: A stack of toasts. Four reminders sent one after another stack up, then fan out under the pointer or with Alt+T.
- `toast-update-by-id`: Update one toast by its id. Connecting turns into connected or not found in the same toast, Retry keeps it open, and Cancel removes it with toast.dismiss(id).

### Tree view (`tree-view`)
A tree view for shadcn/ui that follows the WAI-ARIA tree pattern, with no extra dependency, in 7 real examples: a file explorer, docs navigation, permissions with tri-state checkboxes, folders that load on expand, a filtered tree, teams with people and bulk selection.

- `tree-view-file-explorer`: File explorer. A code editor's sidebar: icons by file type, git status letters, and the file you open shown next to the tree.
- `tree-view-docs-nav`: Documentation navigation. Sections and pages as real links; the current page has aria-current and the sections above it start open.
- `tree-view-permissions`: Permissions with checkboxes. A role's permissions as tri-state checkboxes: checking a group checks all of it, and the summary counts what is allowed.
- `tree-view-lazy-load`: Load on expand. Folders fetch their contents when opened, with a spinner and a status message; one fails and offers a retry.
- `tree-view-filter`: Filter the tree. A search box keeps the matches and the categories above them, opens them, marks the matched letters and says when nothing matches.
- `tree-view-org-chart`: Teams. Departments, teams and people with avatars and head counts; selecting someone shows their card.
- `tree-view-bulk-actions`: Select many. Multiple selection with click, Shift and Ctrl+A, and a toolbar that moves or deletes the selected files.

---
DressCode AI kit v4.2.3 for Midnight. Generated by tools/build-ai-kit.mjs from ai-kit/source; edit the source, not this file.
