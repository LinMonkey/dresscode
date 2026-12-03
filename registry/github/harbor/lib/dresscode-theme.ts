// The DressCode theme this project wears: Harbor. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/harbor.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Harbor was designed dark (mode). Put className="dark" on <html> for it, or use next-themes with defaultTheme="dark".
export const dresscode = {
  theme: "harbor",
  name: "Harbor",
  mode: "dark",
  layout: {
    bandAt: "feature",
    mark: "accent",
    glow: false,
    brutal: false,
  },
} as const
