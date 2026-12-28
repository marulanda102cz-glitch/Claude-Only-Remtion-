import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** Única tipografía del video. */
export const SANS = "Inter Tight Cuba";
export const fuenteLista = loadFont({
  family: SANS,
  url: staticFile("fonts/inter-tight-latin-wght-normal.woff2"),
  weight: "100 900",
});
