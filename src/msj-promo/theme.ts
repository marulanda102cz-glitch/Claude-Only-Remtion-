import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

/** Paleta única del video. */
export const BLACK = "#0A0A0A";
export const WHITE = "#FFFFFF";
/** Solo para la fuga: el cliente que se va y el momento en que se pierde. */
export const RED = "#E10600";

const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const inter = loadInter("normal", { weights: ["500"], subsets: ["latin"] });

export const ANTON = anton.fontFamily;
export const INTER = inter.fontFamily;
export const fontsReady = Promise.all([anton.waitUntilDone(), inter.waitUntilDone()]);
