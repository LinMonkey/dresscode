// The DressCode theme this project wears: Matcha. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/matcha.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Matcha was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "matcha",
  name: "Matcha",
  mode: "light",
  layout: {
    bandAt: "feature",
    mark: "none",
    glow: false,
    brutal: false,
  },
} as const
