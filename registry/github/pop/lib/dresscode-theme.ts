// The DressCode theme this project wears: Pop. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/pop.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Pop was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "pop",
  name: "Pop",
  mode: "light",
  layout: {
    bandAt: "feature",
    mark: "highlighter",
    glow: false,
    brutal: true,
  },
} as const
