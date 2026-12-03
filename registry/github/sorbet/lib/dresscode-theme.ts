// The DressCode theme this project wears: Sorbet. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/sorbet.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Sorbet was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "sorbet",
  name: "Sorbet",
  mode: "light",
  layout: {
    bandAt: "hero",
    mark: "none",
    glow: false,
    brutal: false,
  },
} as const
