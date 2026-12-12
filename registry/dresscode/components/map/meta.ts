import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "map",
  title: "Map",
  description:
    "A map for shadcn/ui that wears your theme: land, water, roads and labels are mixed from the theme's colors and redrawn when the theme or the mode changes. Built on MapLibre GL with free OpenFreeMap tiles, so there is no API key. 7 real examples: a store location, price pins with a card, a delivery on its way, offices the map flies between, a location picker, delivery zones and three palettes from one theme.",
  keywords: ["shadcn map", "shadcn maps", "react map component", "maplibre react", "shadcn map component"],
  seo: { heading: "Shadcn Map", title: "Shadcn Map Component" },
  variants: [
    {
      id: "store",
      title: "Store location",
      description: "A shop's card with a map of its street, a pin in the theme's primary color, the hours and a directions link.",
      height: 440,
      narrowHeight: 620,
    },
    {
      id: "homes",
      title: "Price pins",
      description: "Every price is a button you can Tab to; the open one fills with --primary and shows the home in a MapPopup.",
      height: 560,
    },
    {
      id: "delivery",
      title: "Delivery on its way",
      description: "A real bike route across Amsterdam as a MapRoute, the ridden part faded, the courier moving along it with a pause button.",
      height: 500,
    },
    {
      id: "offices",
      title: "Fly between offices",
      description: "Pick an office and useMap flies the map there, with the full screen button where the page allows it.",
      height: 460,
      narrowHeight: 700,
    },
    {
      id: "picker",
      title: "Location picker",
      description: "Move the map under a fixed pin, by drag or arrow keys; the form posts the spot as lat and lng.",
      height: 620,
    },
    {
      id: "zones",
      title: "Delivery zones",
      description: "Three rings in the theme's chart colors as MapAreas with holes. Click the map and the card says which zone the spot is in.",
      height: 500,
      narrowHeight: 660,
    },
    {
      id: "palette",
      title: "Three palettes, one theme",
      description: "The default paper look, one tinted with --primary and a night map in reversed ink, all from the palette prop.",
      height: 540,
    },
  ],
  usage: {
    notes: [
      "Map holds the map; it fills its box, so give it a height (h-80 by default). center is [longitude, latitude], or pass bounds to fit an area. label names it for screen readers. Inside, MapMarker puts any React content at a place, MapPopup a card, MapRoute a line, MapArea a shape and MapControls the zoom, compass and full screen buttons; useMap gives your own children the MapLibre map, for flyTo and anything else it can do.",
      "The colors come from the theme where the map sits: --background for land, --foreground and --muted-foreground mixed for roads, buildings, water and labels, and --primary for routes and areas unless you pass a color. The map redraws when the class or style on <html> changes, so a light and dark switch recolors it in place. palette changes any part with plain CSS colors, variables and color-mix() included.",
      "It installs maplibre-gl, which the map fetches in a chunk of its own when the first map mounts, so pages without a map don't load it. The tiles come from OpenFreeMap; the credit it asks for sits in the corner and links to OpenFreeMap, OpenMapTiles and OpenStreetMap. Pass tiles, glyphs and attribution to use your own.",
    ],
    code: `import { Map, MapControls, MapMarker } from "@/components/ui/map"

<Map label="Map of our Portland shop" center={[-122.6976, 45.534]} zoom={15} className="h-80">
  <MapControls />
  <MapMarker lngLat={[-122.6976, 45.534]}>
    <span className="block size-4 rounded-full border-2 border-background bg-primary" />
  </MapMarker>
</Map>

// Your own child gets the MapLibre map
function FlyHome() {
  const { map } = useMap()
  return <Button onClick={() => map?.flyTo({ center: [-122.6976, 45.534], zoom: 15 })}>Home</Button>
}`,
  },
  a11y: [
    "The map is one Tab stop named by label. With it focused, the arrow keys pan, plus and minus zoom, and Shift with the arrows turns and tilts it; that is MapLibre's own keyboard support.",
    "A Skip the map link appears on focus before the map and jumps past the pins, popups and controls, which matters when a map has many of them.",
    "MapMarker content is ordinary React, so make a pin a button with a name, like the price pins on this page, and it takes its place in the Tab order. MapLibre's default name and role for markers are removed, so only your content speaks.",
    "MapPopup closes on Escape when you give it onClose, and its close button is named; return focus to the pin that opened it, as the price pins example does.",
    "The controls are the theme's outline buttons with names: Zoom in, Zoom out, Face north and Full screen. The compass needle turns with the map.",
    "Flights and eases are skipped for a jump when the system asks for reduced motion; MapLibre checks it itself. The moving courier in the delivery example holds still then and has a pause button otherwise.",
    "Anything the map shows only by position should be in text too, like the zone list beside the delivery zones map.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a map component?",
      a: "No. shadcn/ui has no map. This one installs into components/ui/map.tsx with one package, maplibre-gl, and uses the shadcn Button and ButtonGroup for its controls. It reads only the theme's variables, so it wears whatever theme you use, in light and dark.",
    },
    {
      q: "Do I need an API key?",
      a: "No. The tiles come from OpenFreeMap, which serves OpenStreetMap vector tiles for free with no key, no sign-up, no cookies and, as its site says, no limit on map views or requests. Its terms ask for the credit shown in the map's corner and don't allow downloading tiles in bulk. The public instance runs on donations and offers no SLA; for a map your business depends on, OpenFreeMap is open source and publishes the whole planet weekly, so you can host the same tiles yourself and pass their address as tiles.",
    },
    {
      q: "How does the map follow my theme?",
      a: "The map doesn't use a map style file. It builds its style in the browser from CSS: land is --background, water, parks, roads and buildings are --foreground or --muted-foreground mixed into it in set amounts, and labels are --foreground with a --background halo. The browser resolves the variables and color-mix(), and the map watches <html> for a class or style change and redraws. With palette you change any of those mixes.",
    },
    {
      q: "How much does it add to my bundle?",
      a: "maplibre-gl is about 276 KB gzipped, measured on its minified build (version 5.24). The map imports it when the first map mounts, in a chunk of its own, so it isn't in your other pages' JavaScript, and a skeleton shows until it is ready. The component itself is small. It doesn't need MapLibre's stylesheet; the few rules a map can't do without are on its own element.",
    },
    {
      q: "Can I use other tiles, like Mapbox or MapTiler?",
      a: "Yes, if they are vector tiles in the OpenMapTiles schema, which MapTiler's and a self-hosted OpenFreeMap are: pass their TileJSON URL as tiles, and their credit as attribution. Mapbox tiles use a different schema, so the layers here wouldn't find their data.",
    },
    {
      q: "Why maplibre-gl 5 and not 6?",
      a: "MapLibre 6 loads its worker from a separate file it looks for next to its own script, which in a bundled app can need copying by hand and a call to setWorkerUrl. Version 5 carries the worker inside its one file, so it works in Next.js and other bundlers with no setup.",
    },
  ],
}

export default meta
