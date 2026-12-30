import { type Clave, crearFisica } from "../liquid-glass/motor";
import {
  ANALISIS,
  CAMARA,
  CAMINO,
  DURATION,
  ENERO,
  GOTA,
  LISTA,
  LOGO,
  MARZO,
  PUNTO1,
  T,
} from "./tiempos";

type Punto = readonly [number, number];
/** Caja a cierta distancia del centro de la escena. */
const en = (c: Punto, dx: number, dy: number, w: number, h: number) =>
  [c[0] + dx, c[1] + dy, w, h] as const;
const gota = (p: Punto) => [p[0], p[1], GOTA, GOTA] as const;

/** Momento, con las ventanas fuera de cuadro, en que toman su lugar a los lados. */
const ESPERA = T.corte2 + 0.05;

/** La ventana principal: nunca desaparece, solo cambia de forma. */
const principal: Clave[] = [
  [T.gota1, ...gota(PUNTO1)],
  [T.abre1, ...en(ENERO, 0, 0, 800, 860)],
  [T.salto1, ...en(MARZO, 0, 0, 800, 860), true],
  [T.abre2, ...en(ANALISIS, 0, 0, 900, 180)],
  [T.crece, ...en(ANALISIS, 0, 0, 900, 460)],
  [T.parte, ...en(ANALISIS, 0, -270, 900, 460)],
  [T.salto2, ...en(CAMINO, 0, 0, 880, 880), true],
  // Espera fuera de cuadro y entra por la izquierda; las vecinas, por la derecha.
  [ESPERA, ...en(LISTA, -1500, 0, 860, 230)],
  [T.abre3, ...en(LISTA, 0, 0, 860, 230)],
  [T.elige, ...en(LISTA, 0, 0, 930, 380)],
  [T.fuera + 0.1, ...en(LISTA, 0, 0, 930, 440)],
  [T.aleja, ...en(LOGO, 0, 0, 700, 700), true],
];

/** Las otras tres viajan dentro de la principal y se despegan cuando hacen falta. */
const otra = (cambios: Clave[]): Clave[] => {
  const propias = new Set(cambios.map((c) => c[0]));
  return [...principal.filter((c) => !propias.has(c[0])), ...cambios].sort(
    (a, b) => a[0] - b[0],
  );
};
const sin = (claves: Clave[], quita: number[]) =>
  claves.filter((c) => !quita.includes(c[0]));

const VENTANAS: Clave[][] = [
  principal,
  // Análisis de abajo; el gimnasio vecino de arriba.
  sin(
    otra([
      [T.parte, ...en(ANALISIS, 0, 270, 900, 460)],
      [T.salto2 + 0.05, ...en(CAMINO, 0, 0, 880, 880), true],
      [ESPERA, ...en(LISTA, 1500, -310, 860, 230)],
      [T.abre3 + 0.07, ...en(LISTA, 0, -310, 860, 230)],
      [T.elige + 0.03, ...en(LISTA, 0, -410, 700, 190)],
      [T.fuera, ...en(LISTA, 1500, -410, 700, 190), true],
      [T.aleja + 0.05, ...en(LOGO, 0, 0, 700, 700)],
    ]),
    [T.salto2, T.abre3, T.elige, T.fuera + 0.1, T.aleja],
  ),
  // Píldora "Que lleguen"; el gimnasio vecino de abajo.
  sin(
    otra([
      [T.salto2, ...en(CAMINO, 0, 200, 400, 136), true],
      [T.atraer, ...en(CAMINO, -245, 585, 400, 136)],
      [ESPERA, ...en(LISTA, 1500, 310, 860, 230)],
      [T.abre3 + 0.14, ...en(LISTA, 0, 310, 860, 230)],
      [T.elige + 0.06, ...en(LISTA, 0, 410, 700, 190)],
      [T.fuera + 0.14, ...en(LISTA, -1500, 410, 700, 190), true],
      [T.aleja + 0.1, ...en(LOGO, 0, 0, 700, 700)],
    ]),
    [T.abre3, T.elige, T.fuera + 0.1, T.aleja],
  ),
  // Píldoras: "Lleno" / "Vacío", "Que se queden" y el lema.
  sin(
    otra([
      [T.abre1, ...en(ENERO, 0, 150, 300, 136)],
      [T.lleno, ...en(ENERO, 0, 575, 400, 136)],
      [T.salto1 + 0.09, ...en(MARZO, 0, 575, 400, 136), true],
      [T.salto2, ...en(CAMINO, 0, 200, 400, 136), true],
      [T.mantener, ...en(CAMINO, 245, 585, 400, 136)],
      [T.aleja, ...en(LOGO, 0, 100, 420, 150), true],
      [T.lema, ...en(LOGO, 0, 515, 900, 150)],
      [T.detalle, ...en(LOGO, 0, 555, 920, 230)],
    ]),
    [T.salto1],
  ),
];

export const { estadoEn, camaraEn } = crearFisica(DURATION, VENTANAS, CAMARA, [
  {
    desde: 0,
    espera: [PUNTO1[0], -1300],
    gota: GOTA,
    camara: [540, 600, 1.1],
    empuje: 0,
  },
  {
    desde: T.corte1,
    // Desde abajo: sube como gota y llega hecha buscador.
    espera: [10600, 3000],
    gota: GOTA,
    camara: [10540, 460, 0.5],
    empuje: 2.5,
  },
  {
    desde: T.corte2,
    espera: [20540, 3600],
    gota: GOTA,
    camara: [20540, 500, 1.14],
    empuje: 0,
  },
]);
