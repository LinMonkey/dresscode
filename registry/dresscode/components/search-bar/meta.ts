import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "search-bar",
  title: "Search bar",
  description:
    "A search bar for shadcn/ui built on InputGroup: a real search form with a clear button, a ⌘K shortcut, a spinner, debounced live filtering and Escape to clear, in 7 real examples: a site header, a command palette, a table filter, recent searches, a scoped search, an expanding search and results with highlights.",
  keywords: [
    "shadcn search bar",
    "shadcn search",
    "shadcn search input",
    "react search bar",
    "react search bar component",
    "tailwind search bar",
  ],
  seo: { heading: "Shadcn Search Bar", title: "Shadcn Search Bar for React" },
  variants: [
    { id: "header", title: "Site header search", description: "A shop's header with the bar and its ⌘K hint; Enter lists the products it found, and on phones the bar takes its own row.", height: 450, layout: "top" },
    { id: "command-palette", title: "Search that opens a command palette", description: "SearchBarTrigger looks like the bar but is a button: a click or ⌘K opens a command menu of pages and actions.", height: 444, layout: "top" },
    { id: "table-filter", title: "Filter a table", description: "Customers filter after a 300 ms pause with a spinner, the count is read out, and an empty result offers Clear search.", height: 690, layout: "top" },
    { id: "recent", title: "Recent searches", description: "Focus shows recent and popular searches under the bar as a combobox list: pick one to search, Delete or × removes one.", height: 450, layout: "top" },
    { id: "scoped", title: "Search with a scope", description: "A Select for All, Docs, Issues or People joined to the bar and a Search button; the scope arrives in the form data.", height: 484, layout: "top" },
    { id: "expandable", title: "Expanding search", description: "A toolbar's magnifier expands into the bar and focus follows it in; Escape or leaving it empty folds it back.", height: 440, layout: "top" },
    { id: "results", title: "Results with highlights", description: "A help center that searches as you type, marks the matched words, counts the results and suggests searches when none match.", height: 630, layout: "top" },
  ],
  usage: {
    notes: [
      "SearchBar is the <form role=\"search\">: give it a label (it names the search landmark and the input), and either onSearch for Enter and the submit button, or an action to submit to a page with ?q=. It holds the text itself (defaultValue) or takes value and onValueChange from you. For a list that filters as people type, use onQueryChange with debounce: it waits for a pause, runs at once when the bar is cleared, and Enter doesn't wait.",
      "SearchBarField is shadcn/ui's InputGroup, so the bar has the same height, corners and focus ring as your inputs; put SearchBarIcon, SearchBarInput, SearchBarClear, SearchBarSpinner, SearchBarShortcut and SearchBarSubmit inside, in any mix. SearchBarShortcut both shows the keys and registers them (\"mod+k\" by default, or \"/\"). For a search that opens a dialog, use SearchBarTrigger, a button drawn like the bar.",
    ],
    code: `import {
  SearchBar,
  SearchBarClear,
  SearchBarField,
  SearchBarIcon,
  SearchBarInput,
  SearchBarShortcut,
} from "@/components/ui/search-bar"

export function DocsSearch() {
  return (
    <SearchBar label="Search the docs" onSearch={(query) => console.log(query)}>
      <SearchBarField>
        <SearchBarIcon />
        <SearchBarInput placeholder="Search the docs" />
        <SearchBarClear />
        <SearchBarShortcut />
      </SearchBarField>
    </SearchBar>
  )
}`,
  },
  a11y: [
    "SearchBar is a form with role=\"search\", so screen readers list it as a search landmark under its label, and the input (type=\"search\") gets the same label unless you give it your own.",
    "Escape clears the text and a second Escape leaves the field; the clear button is labelled \"Clear search\", shows only when there is text, and puts focus back in the input.",
    "SearchBarShortcut puts aria-keyshortcuts on the input and hides the visual key hint from screen readers; the shortcut never fires while focus is in another text field.",
    "The bar doesn't announce results by itself: put the count in a role=\"status\" region, as the table, scoped and results examples do, so it is read once the list settles.",
    "For suggestions under the bar, give SearchBarInput the combobox attributes (role, aria-expanded, aria-controls, aria-activedescendant) and handle the arrow keys, as the recent searches example does.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a search bar component?",
      a: "shadcn/ui has the pieces (Input, InputGroup, Kbd, Command) but no search bar. This one is built from them: a search form with a clear button, a keyboard shortcut, a loading spinner and debounced filtering, installed into components/ui/search-bar.tsx.",
    },
    {
      q: "How do I add a clear button to a shadcn search input?",
      a: "Put SearchBarClear inside SearchBarField. It appears only while there is text, empties the field and moves focus back into it. The browser's own clear button on type=\"search\" is hidden so there is only one.",
    },
    {
      q: "How do I debounce a React search bar?",
      a: "Pass debounce={300} and onQueryChange to SearchBar. onQueryChange then runs 300 ms after the last keystroke, right away when the field is cleared, and immediately on Enter, so you fetch once per pause rather than on every key.",
    },
    {
      q: "How do I add a ⌘K shortcut to the search?",
      a: "Add SearchBarShortcut inside the field. It shows ⌘K on a Mac and Ctrl K elsewhere, and the keys focus the bar and select its text from anywhere on the page. shortcut=\"/\" uses a single key instead.",
    },
    {
      q: "Should a search bar open a command palette or search in place?",
      a: "Search in place when results belong on the page, such as filtering a table or listing products. Use SearchBarTrigger with shadcn/ui's CommandDialog when search is mainly for jumping to pages and running actions.",
    },
    {
      q: "Can it submit to a search page without JavaScript handlers?",
      a: "Yes. Leave out onSearch and give SearchBar an action, such as action=\"/search\": the input is named q, so Enter goes to /search?q=your+words like any HTML form.",
    },
    {
      q: "Will the search bar match my theme?",
      a: "Yes. It reads shadcn/ui's input, ring, muted and primary variables, so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
