import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** Parecida a la de Apple y libre. Si la marca tiene su letra, cámbiala aquí. */
export const LETRA = "Inter Tight Vidrio";
export const letraLista = loadFont({
  family: LETRA,
  url: staticFile("fonts/inter-tight-latin-wght-normal.woff2"),
  weight: "100 900",
});
