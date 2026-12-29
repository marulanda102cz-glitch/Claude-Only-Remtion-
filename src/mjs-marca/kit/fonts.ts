import { loadFont as loadBig } from "@remotion/google-fonts/Anton";
import { loadFont as loadSmall } from "@remotion/google-fonts/Inter";

const big = loadBig("normal", { weights: ["400"], subsets: ["latin"] });
const small = loadSmall("normal", { weights: ["500"], subsets: ["latin"] });

/** Subtítulos y textos grandes. */
export const FONT_BIG = big.fontFamily;
/** Avisos y textos pequeños. */
export const FONT_SMALL = small.fontFamily;
export const fontsReady = Promise.all([
  big.waitUntilDone(),
  small.waitUntilDone(),
]);
