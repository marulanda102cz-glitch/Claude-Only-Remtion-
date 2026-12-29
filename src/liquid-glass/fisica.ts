import { type Clave, crearFisica } from "./motor";
import {
  CAMARA,
  CAMARA_CORTE,
  DURATION,
  ENERO,
  GOTA,
  LOGO,
  MARZO,
  PUNTO1,
  PUNTO2,
  SERVICIOS,
  T,
} from "./tiempos";

/**
 * Las cuatro viajan una encima de otra y se ven como una sola gota, hasta que se
 * separan: la pastilla sale de la ventana grande y los servicios salen del punto.
 */
const ventana = (
  pastilla: boolean,
  servicio: readonly [number, number],
  [r1, r2, r3]: readonly [number, number, number],
): Clave[] => {
  const caja = (c: readonly [number, number]) =>
    pastilla
      ? ([c[0], c[1] + 585, 400, 136] as const)
      : ([c[0], c[1], 800, 860] as const);
  return [
    [T.gota1, ...PUNTO1, GOTA, GOTA],
    // La pastilla espera dentro de la ventana y se despega cuando ya abrió.
    ...(pastilla
      ? ([[T.abre1, ENERO[0], ENERO[1] + 150, 300, 136]] as Clave[])
      : []),
    [T.abre1 + (pastilla ? 0.22 : 0), ...caja(ENERO)],
    [T.salto + (pastilla ? 0.09 : 0), ...caja(MARZO), true],
    [T.gota2, ...PUNTO2, GOTA, GOTA],
    [T.abre2 + r1, SERVICIOS[0], SERVICIOS[1] + servicio[0], servicio[1], 290],
    pastilla
      ? [T.aleja + r2, LOGO[0], LOGO[1] + 100, 420, 150, true]
      : [T.aleja + r2, LOGO[0], LOGO[1], 740, 740, true],
    ...(pastilla
      ? ([[T.aleja + r3, LOGO[0], LOGO[1] + 570, 520, 168]] as Clave[])
      : []),
  ];
};

const CLAVES: Clave[][] = [
  ventana(false, [0, 860], [0, 0.05, 0]),
  ventana(false, [-375, 860], [0.05, 0.1, 0]),
  ventana(false, [375, 860], [0.1, 0, 0]),
  ventana(true, [375, 600], [0.1, 0, 0.42]),
];

export const { estadoEn, camaraEn } = crearFisica(DURATION, CLAVES, CAMARA, [
  {
    // Cada gota espera arriba, fuera de cuadro, y cae como el punto de la frase.
    desde: 0,
    espera: [PUNTO1[0], -1700],
    gota: GOTA,
    camara: [CAMARA[0][1], CAMARA[0][2] - 150, CAMARA[0][3]],
    empuje: 0,
  },
  {
    desde: T.corte,
    espera: [PUNTO2[0], -1700],
    gota: GOTA,
    camara: CAMARA_CORTE,
    empuje: 2.5,
  },
]);
