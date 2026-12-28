import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const SANS = "Inter Tight Promo";
export const MONO = "Geist Mono Promo";

export const fontsReady = Promise.all([
  loadFont({
    family: SANS,
    url: staticFile("fonts/inter-tight-latin-wght-normal.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: MONO,
    url: staticFile("fonts/geist-mono-latin-wght-normal.woff2"),
    weight: "100 900",
  }),
]);
