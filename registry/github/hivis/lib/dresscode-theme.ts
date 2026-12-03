// The DressCode theme this project wears: Hi-Vis. Written by
//   npx shadcn@latest add https://dresscodeui.com/r/dresscode/hivis.json
// Its colors (light in :root, dark in .dark), fonts and corners are CSS variables in your globals.css.
// These are the layout choices that come with it; the templates read them.
// Hi-Vis was designed light (mode). Put className="dark" on <html> (or use next-themes) for its dark version.
export const dresscode = {
  theme: "hivis",
  name: "Hi-Vis",
  mode: "light",
  layout: {
    bandAt: "hero",
    mark: "none",
    glow: false,
    brutal: false,
  },
} as const
