/** Tiempos y recorrido del clip de ventanas Liquid Glass. Todo en segundos y píxeles. */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 9.2;
export const FRAMES = Math.round(DURATION * FPS);

/** Momento en que la ventana sale disparada hacia la escena 2, 3 y 4. */
export const SALTOS = [2.0, 4.2, 6.6] as const;

/** Lugar de cada escena en el mundo, en pantallas. La cámara viaja entre ellas. */
export const ESCENAS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [2, 1],
] as const;

export const escenaEn = (t: number) => SALTOS.filter((s) => t >= s).length;
