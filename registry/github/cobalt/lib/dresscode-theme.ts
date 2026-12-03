// The DressCode theme this project wears: Cobalt. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/cobalt.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Cobalt was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "cobalt",
  name: "Cobalt",
  mode: "light",
  layout: {
    bandAt: "cta",
    mark: "highlighter",
    glow: false,
    brutal: false,
  },
} as const
