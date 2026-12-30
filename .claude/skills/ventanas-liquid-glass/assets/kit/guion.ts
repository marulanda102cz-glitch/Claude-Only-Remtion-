/** [desde, x, y, ancho, alto, impulso]. Con impulso retrocede un poco antes de salir disparada. */
export type ClaveVentana = readonly [
  number,
  number,
  number,
  number,
  number,
  boolean?,
];
/** [desde, x, y, acercamiento, ritmo]. x, y es el centro de la pantalla. Ritmo: 9 sigue texto, 13 a 17 latigazo. */
export type ClaveCamara = readonly [number, number, number, number, number];
/** [desde, rojo, verde, azul, cuánto tapa], todo de 0 a 1. */
export type ClaveTinte = readonly [number, number, number, number, number];

export type Ventana = {
  /** Dónde espera antes de su primera clave: [x, y, ancho, alto]. */
  inicio: readonly [number, number, number, number];
  claves: readonly ClaveVentana[];
  /** Lo que lleva impreso. El origen es el centro de la ventana y caben 1024 x 1024 px. */
  dibujar?: (g: CanvasRenderingContext2D, t: number) => void;
};

/** Salto a otro lugar del mundo. Tiene que ocurrir con la pantalla tapada por el portal. */
export type Corte = {
  t: number;
  /** Donde aparece la cámara: [x, y, acercamiento]. */
  camara: readonly [number, number, number];
  /** Con qué ritmo sigue acercándose al aparecer. 2.5 si no se pone; 0 tras un portal que cierra. */
  empuje?: number;
  /** Donde esperan las ventanas, una por ventana: [x, y, ancho, alto]. */
  ventanas: readonly (readonly [number, number, number, number])[];
};

/** Círculo que crece hasta tapar la pantalla mientras la cámara se le acerca. Termina en `corte`. */
export type Portal = {
  x: number;
  y: number;
  desde: number;
  corte: number;
  /** Tamaño del círculo visible antes de crecer, por ejemplo el de un punto del calendario. */
  radio: number;
  /** El mismo color del fondo de la escena siguiente, de 0 a 1. */
  color: readonly [number, number, number];
  /**
   * Al revés: el color cubre todo menos un círculo que se cierra sobre el centro de la
   * pantalla hasta quedar en `radio` (en píxeles de pantalla). `x` e `y` no se usan.
   */
  cierra?: boolean;
};

/** Todo en segundos y en píxeles de un solo mundo por donde viaja la cámara. */
export type Guion = {
  fps: number;
  ancho: number;
  alto: number;
  duracion: number;
  /** De 1 a 4. Si dos coinciden en lugar y tamaño se ven como una sola. */
  ventanas: readonly Ventana[];
  camara: readonly ClaveCamara[];
  tintes: readonly ClaveTinte[];
  cortes?: readonly Corte[];
  portales?: readonly Portal[];
  /** Pinta el mundo. El lienzo ya viene con la cámara puesta; `vista` es [x, y, acercamiento]. */
  fondo: (
    g: CanvasRenderingContext2D,
    t: number,
    vista: readonly [number, number, number],
  ) => void;
};
