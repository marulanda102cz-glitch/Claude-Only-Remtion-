/** Todo lo editable del video: textos, tiempos y colores. */
export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;

export const COLOR = {
  fondo: "#0B0F14",
  texto: "#F5F5F5",
  acento: "#E5383B",
  /** Tonos del mismo fondo, solo para los mapas y los bordes. */
  tierra: "#18202A",
  cuba: "#34404E",
  linea: "#4A5766",
} as const;

export const PIE = "Información al 28/12/2026, 05:54 (Colombia)";
export const FUENTES = ["CBS News", "CNBC", "AFP", "NBC News", "Cancillería de Cuba"];

export type Escena = {
  id: number;
  /** Duración de la escena en frames. */
  dur: number;
  /** Pedazo de la toma original (segundos) y cuánto espera la voz dentro de la escena. */
  voz: { de: number; a: number; entra: number };
  /** Bloques de subtítulo: cada palabra con el segundo de la toma en que empieza. */
  subtitulos: [palabra: string, segundo: number][][];
};

export const ESCENAS: Escena[] = [
  {
    id: 1,
    dur: 120,
    voz: { de: 0, a: 3.0, entra: 0 },
    subtitulos: [
      [["Bombardearon", 0], ["Cuba.", 0.8]],
      [["Hoy,", 1.68], ["de", 2.24], ["madrugada.", 2.32]],
    ],
  },
  {
    id: 2,
    dur: 170,
    voz: { de: 3.02, a: 7.75, entra: 0.1 },
    subtitulos: [
      [["Estados", 3.12], ["Unidos", 4.0], ["atacó", 4.4]],
      [["el", 4.8], ["puerto", 5.0]],
      [["de", 5.32], ["La", 5.44], ["Habana", 5.52]],
      [["con", 5.92], ["cazas", 6.16], ["F-35.", 6.64]],
    ],
  },
  {
    id: 3,
    dur: 63,
    voz: { de: 8.1, a: 9.05, entra: 0.15 },
    subtitulos: [[["¿Y", 8.16], ["qué", 8.32], ["había", 8.48], ["ahí?", 8.8]]],
  },
  {
    id: 4,
    dur: 132,
    voz: { de: 9.5, a: 13.42, entra: 0.1 },
    subtitulos: [
      [["Según", 9.6], ["Trump,", 10.0]],
      [["un", 10.64], ["astillero", 10.8]],
      [["donde", 11.28], ["Cuba", 11.6], ["armaba", 12.04]],
      [["drones", 12.4], ["de", 12.8], ["ataque.", 12.88]],
    ],
  },
  {
    id: 5,
    dur: 162,
    voz: { de: 13.66, a: 18.55, entra: 0.1 },
    subtitulos: [
      [["Ojo:", 13.76]],
      [["esa", 14.56], ["es", 15.04], ["la", 15.2], ["versión", 15.28]],
      [["de", 15.64], ["Washington.", 15.76]],
      [["Cuba", 16.8], ["lo", 17.28], ["llama", 17.4]],
      [["agresión.", 17.76]],
    ],
  },
  {
    id: 6,
    dur: 108,
    voz: { de: 18.66, a: 21.9, entra: 0.1 },
    subtitulos: [
      [["En", 18.76], ["la", 19.16], ["capital", 19.28]],
      [["se", 19.72], ["oyeron", 19.84]],
      [["hasta", 20.27], ["seis", 20.64], ["explosiones.", 20.96]],
    ],
  },
  {
    id: 7,
    dur: 96,
    voz: { de: 22.24, a: 24.52, entra: 0.35 },
    subtitulos: [
      [["Aún", 22.34], ["no", 22.72], ["hay", 22.88]],
      [["cifra", 23.0], ["oficial", 23.28]],
      [["de", 23.72], ["víctimas.", 23.84]],
    ],
  },
  {
    id: 8,
    dur: 153,
    voz: { de: 24.8, a: 29.5, entra: 0.1 },
    subtitulos: [
      [["Y", 24.92], ["Trump", 25.04], ["advirtió:", 25.44]],
      [["si", 26.48], ["Cuba", 26.72], ["responde,", 27.08]],
      [["viene", 27.8], ["algo", 28.16], ["más", 28.64], ["fuerte.", 28.96]],
    ],
  },
  {
    id: 9,
    dur: 141,
    voz: { de: 29.74, a: 34.0, entra: 0.1 },
    subtitulos: [
      [["Pero", 29.84], ["Trump", 30.08], ["asegura", 30.4]],
      [["que", 30.88], ["ya", 31.12], ["hay", 31.36], ["contacto.", 31.52]],
      [["Cuba", 32.48], ["no", 33.04], ["lo", 33.2], ["ha", 33.25], ["confirmado.", 33.36]],
    ],
  },
  {
    id: 10,
    dur: 189,
    voz: { de: 34.4, a: 40.35, entra: 0.1 },
    subtitulos: [
      [["En", 34.48], ["enero", 34.64], ["fue", 35.04], ["Caracas.", 35.2]],
      [["Hoy,", 36.13], ["La", 36.64], ["Habana.", 36.8]],
      [["Que", 37.68], ["se", 37.8], ["parezcan", 37.92]],
      [["no", 38.64], ["significa", 38.8]],
      [["que", 39.4], ["terminen", 39.52], ["igual.", 39.92]],
    ],
  },
  {
    id: 11,
    dur: 186,
    voz: { de: 40.42, a: 44.45, entra: 0.1 },
    subtitulos: [
      [["¿Esto", 40.52], ["acaba", 41.12]],
      [["en", 41.52], ["negociación", 41.76]],
      [["o", 42.72], ["en", 42.84], ["guerra?", 42.96]],
      [["Te", 43.92], ["leo.", 44.08]],
    ],
  },
];

/** Frame del video en que empieza cada escena. */
export const INICIO = ESCENAS.map((_, i) => ESCENAS.slice(0, i).reduce((n, e) => n + e.dur, 0));
export const DURACION = ESCENAS.reduce((n, e) => n + e.dur, 0);

/** Pasa un segundo de la toma original al frame local de su escena. */
export const frameDe = (id: number, segundo: number) => {
  const { voz } = ESCENAS[id - 1];
  return Math.max(0, Math.round((segundo - voz.de + voz.entra) * FPS));
};

/** Textos que se ven en pantalla, aparte de los subtítulos. */
export const TEXTO = {
  titulo: ["Bombardearon", "Cuba"],
  fecha: "28 DIC 2026",
  habana: "La Habana",
  washington: "Washington",
  caracas: "Caracas",
  puerto: "Puerto de La Habana",
  esquema: "Esquema sin escala",
  segunTrump: "Según Trump",
  astillero: "Astillero",
  drones: "Drones de ataque",
  versionWashington: "Washington dice",
  versionCuba: "Cuba dice",
  /** Resumen de cada versión, no citas textuales de Washington. */
  ataque: ["Drones", "de ataque"],
  agresion: ["Agresión", "injustificada"],
  hastaSeis: "Hasta seis",
  sinCifra: ["Sin cifra", "oficial"],
  siResponde: ["Si Cuba", "responde..."],
  sinConfirmar: "Cuba no lo confirma",
  enero: "Enero",
  hoy: "Hoy",
  pregunta: ["¿Negociación", "o guerra?"],
  fuentes: "Fuentes",
};
