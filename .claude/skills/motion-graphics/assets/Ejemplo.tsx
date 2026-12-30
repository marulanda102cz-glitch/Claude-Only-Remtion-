/**
 * Video mínimo con todo el estilo: texto en cascada, gota que se vuelve interfaz,
 * latigazo de cámara, zambullida por un círculo y alejamiento final.
 * Regístralo con <Composition id="EjemploVidrio" component={Ejemplo} fps={60}
 *   width={1080} height={1920} durationInFrames={EJEMPLO_FRAMES} />.
 */
import React from "react";
import {
  cascada,
  entre,
  golpe,
  luces,
  texto,
  tramo,
  type Linea,
} from "./kit/dibujo";
import type { Guion } from "./kit/guion";
import { VidrioLiquido } from "./kit/VidrioLiquido";

const T = {
  gota: 0.75,
  abre: 1.35,
  salto: 3.0,
  zambulle: 4.4,
  corte: 4.9,
  llega: 5.0,
};
const DURACION = 7;
export const EJEMPLO_FRAMES = DURACION * 60;

// Un solo mundo: cada escena es un lugar. La escena tras el portal vive lejos.
const PUNTO = [900, 762] as const;
const A = [900, 800] as const;
const B = [2300, 800] as const;
const C = [10000, 800] as const;
/** Centro del círculo que se vuelve portal, dentro de la ventana B. */
const BOTON = [B[0] + 230, B[1]] as const;

const LINEAS: Linea[] = [
  { texto: "Todo", x: 330, y: 585, t: -0.2, color: "#FFFFFF" },
  { texto: "conecta", x: 862, y: 790, t: 0.3, color: "#FFFFFF", fin: true },
];
const AZUL = [
  ["#2F7BFF", "#0B3FC4"],
  ["#7FC4FF", "#2563EB"],
  ["#0A2A8A", "#1D5BE0"],
] as const;
const NOCHE = [
  ["#151A3A", "#0A0D22"],
  ["#3B3FB0", "#1A1D55"],
  ["#0C1030", "#2B2F86"],
] as const;
const CLARO = [
  ["#E6EEFF", "#CFE0FF"],
  ["#8DB8FF", "#C9DCFF"],
  ["#EEF4FF", "#6FA4FF"],
] as const;

const guion: Guion = {
  fps: 60,
  ancho: 1080,
  alto: 1920,
  duracion: DURACION,
  camara: [
    [-1, 600, 540, 1.14, 9],
    [0.3, 610, 735, 1.14, 9],
    [T.gota + 0.24, ...PUNTO, 3, 11],
    [T.abre + 0.04, ...A, 1, 11],
    [T.salto + 0.02, ...B, 1, 17],
    [T.zambulle, ...BOTON, 15, 9.5],
    [T.corte, ...C, 1, 9],
  ],
  tintes: [
    [-1, 1, 1, 1, 0.97],
    [T.abre, 0.02, 0.1, 0.42, 0.55],
    [T.salto + 0.08, 0.12, 0.13, 0.3, 0.5],
    [T.corte - 0.1, 0.05, 0.25, 0.85, 0.7],
  ],
  portales: [
    {
      x: BOTON[0],
      y: BOTON[1],
      desde: T.zambulle,
      corte: T.corte,
      radio: 54,
      color: [0.957, 0.973, 1],
    },
  ],
  cortes: [
    {
      t: T.corte,
      camara: [C[0], C[1], 0.5],
      ventanas: [
        [C[0], -1700, 200, 200],
        [C[0], -1700, 200, 200],
      ],
    },
  ],
  ventanas: [
    {
      // Espera arriba y cae como el punto final de la frase.
      inicio: [PUNTO[0], -1700, 58, 58],
      claves: [
        [T.gota, ...PUNTO, 58, 58],
        [T.abre, ...A, 800, 640],
        [T.salto, ...B, 800, 300, true],
        [T.llega, ...C, 640, 640],
      ],
      dibujar: (g, t) => {
        g.fillStyle = g.strokeStyle = "#FFFFFF";
        g.globalAlpha = tramo(t, T.abre + 0.14, T.salto + 0.18);
        texto(g, "Hoy", -318, -220, 104);
        for (let i = 0; i < 5; i++) {
          const h =
            300 *
            golpe(t, T.abre + 0.3 + i * 0.05, 0.5) *
            [0.45, 0.6, 0.52, 0.8, 1][i];
          g.beginPath();
          g.roundRect(-318 + i * 134, 240 - h, 100, Math.max(1, h), 30);
          g.fill();
        }
        g.globalAlpha = tramo(t, T.salto + 0.16, T.corte);
        texto(g, "Activar", -318, 0, 104);
        g.lineWidth = 6;
        g.beginPath();
        g.arc(230, 0, 54, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = entre(t, T.llega + 0.25, T.llega + 0.45);
        texto(g, "Listo", 0, 8, 190, 700, "center");
      },
    },
    {
      // Viaja escondida en la primera y se despega como una gota.
      inicio: [PUNTO[0], -1700, 58, 58],
      claves: [
        [T.gota, ...PUNTO, 58, 58],
        [T.abre, A[0], A[1] + 100, 300, 136],
        [T.abre + 0.25, A[0], A[1] + 480, 400, 136],
        [T.salto + 0.09, B[0], B[1] + 310, 400, 136],
        [T.llega, ...C, 300, 160],
        [T.llega + 0.45, C[0], C[1] + 480, 460, 140],
      ],
      dibujar: (g, t) => {
        g.fillStyle = "#FFFFFF";
        g.globalAlpha = tramo(t, T.abre + 0.45, T.salto + 0.2);
        texto(g, "En vivo", 0, 3, 60, 650, "center");
        g.globalAlpha = tramo(t, T.salto + 0.4, T.corte);
        texto(g, "Un toque", 0, 3, 60, 650, "center");
        g.globalAlpha = entre(t, T.llega + 0.7, T.llega + 0.9);
        texto(g, "Tu marca", 0, 3, 64, 650, "center");
      },
    },
  ],
  fondo: (g, t, [x]) => {
    const lejos = x > 6000;
    g.fillStyle = lejos ? "#F4F8FF" : "#0B4BE0";
    g.fillRect(x - 3000, -4000, 6000, 9000);
    if (lejos) return luces(g, C, C, entre(t, T.llega, T.llega + 0.8), CLARO);
    luces(g, A, PUNTO, entre(t, T.abre, T.abre + 0.75), AZUL);
    g.save();
    g.beginPath();
    g.rect(1640, -4000, 4000, 9000);
    g.clip();
    g.fillStyle = "#070914";
    g.fillRect(1640, -4000, 4000, 9000);
    luces(g, B, B, 1, NOCHE);
    g.restore();
    cascada(g, t, LINEAS, 168, entre(t, T.abre, T.abre + 0.32));
  },
};

export const Ejemplo: React.FC = () => <VidrioLiquido guion={guion} />;
