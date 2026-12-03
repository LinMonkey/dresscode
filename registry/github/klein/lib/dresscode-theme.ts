// The DressCode theme this project wears: Klein. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/klein.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Klein was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "klein",
  name: "Klein",
  mode: "light",
  layout: {
    bandAt: "feature",
    mark: "italic",
    glow: false,
    brutal: false,
  },
} as const
