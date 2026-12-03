// The DressCode theme this project wears: Midnight. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/midnight.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Midnight was designed dark (mode). Put className="dark" on <html> for it, or use next-themes with defaultTheme="dark".
export const dresscode = {
  theme: "midnight",
  name: "Midnight",
  mode: "dark",
  layout: {
    bandAt: "feature",
    mark: "accent",
    glow: true,
    brutal: false,
  },
} as const
