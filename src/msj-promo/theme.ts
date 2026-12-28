import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

/**
 * Solo dos colores: fondo rojo y todo lo demás en blanco. Los detalles sobre una forma
 * blanca, y el borde que separa dos formas blancas, van en rojo.
 *
 * Blanco relleno = está. Solo contorno blanco = se fue, o ahí se pierde.
 */
export const RED = "#E10600";
export const WHITE = "#FFFFFF";

const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const inter = loadInter("normal", { weights: ["500"], subsets: ["latin"] });

export const ANTON = anton.fontFamily;
export const INTER = inter.fontFamily;
export const fontsReady = Promise.all([anton.waitUntilDone(), inter.waitUntilDone()]);
