// The shape of a DressCode component folder: registry/dresscode/components/<name>/
//
//   meta.ts               export default a ComponentMeta (this file's type)
//   ui/<file>.tsx         the component itself, if it has one; installs to components/ui/<file>.tsx
//   examples/<id>.tsx     one file per variant; `export default function`; installs to
//                         components/dresscode/<name>-<id>.tsx
//
// Examples import stock shadcn/ui from "@/components/ui/..." and the component from
// "@/registry/dresscode/components/<name>/ui/<file>" (rewritten to "@/components/ui/<file>" on install).
// tools/build-dresscode-registry.mjs finds the folders, writes the registry items and the site's index
// (components/generated.ts and generated-code.json); nothing else needs editing to add a component.

export type ComponentVariant = {
  /** kebab-case; the example file is examples/<id>.tsx */
  id: string
  title: string
  /** One sentence on what this variant shows. */
  description: string
  /** Height of the live preview on the docs page, in px. */
  height: number
  /**
   * Height when the preview is under 768px wide (phones, tablets, narrow windows), for examples that wrap
   * or stack and grow taller there. Without it the preview is `height` at every width.
   */
  narrowHeight?: number
  /**
   * How the demo page places the example: centered in the frame (default), from the top full width, or as the whole
   * page with no padding at all (an example that is a page of its own, with a navbar that sticks to the top).
   */
  layout?: "center" | "top" | "page"
}

export type ComponentMeta = {
  /** kebab-case, the folder name and the registry item name */
  name: string
  title: string
  /** One or two sentences for the page header and the meta description. */
  description: string
  /** What people search for that this page answers, e.g. "shadcn timeline". */
  keywords: string[]
  variants: ComponentVariant[]
  /**
   * Set when the page is about one of shadcn/ui's own components (button, tabs, dialog...): the page is headed
   * `heading` ("Shadcn Toast (Sonner)"), it sits under "shadcn/ui components" in the library's sidebar, and the
   * component's card on /components (`slug`, its id there) links to it. `add` is the stock item that
   * `npx shadcn@latest add <add>` installs; without it the component is this folder's ui/ (form, drawer, carousel).
   */
  shadcn?: { heading: string; slug: string; add?: string }
  /**
   * For one of our own components that people search for by a longer name (12-03: "shadcn file upload",
   * "react dropzone"): `heading` is the page's H1 ("Shadcn File Upload") and leads its description; `title`
   * (default: heading) leads the <title> ("Shadcn File Upload & React Dropzone"). Without it the page is headed
   * with `title`. The component stays under DressCode's own components in the sidebar.
   */
  seo?: { heading: string; title?: string }
  /** How to use it: a short snippet and a few sentences, shown after the examples. */
  usage?: { code: string; notes: string[] }
  /** Keyboard and screen reader behaviour, one sentence each. */
  a11y?: string[]
  /** Questions people ask about it, answered in a sentence or three. */
  faq?: { q: string; a: string }[]
}
