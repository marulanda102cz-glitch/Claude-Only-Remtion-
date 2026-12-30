import React from "react";
import { useCurrentFrame } from "remotion";
import { CALENDARIO, CAUSA, DISCO, HOJA, TARJETA } from "./estados";
import { Marca } from "./escenas/Escenas";
import { EASE_IN, bump, mix, popIn, ramp } from "./kit/anim";
import { BG, FG } from "./kit/config";
import { FONT_BIG } from "./kit/fonts";
import { CAL, CAUSAS, COBRO, LISTA, MORPH } from "./tiempos";

const T: React.FC<React.SVGProps<SVGTextElement>> = (p) => (
  <text fontFamily={FONT_BIG} fill="currentColor" {...p} />
);

const Disco: React.FC<{ s: number }> = ({ s }) => (
  <g fill="none" stroke={BG}>
    <circle r={DISCO.r - 26} strokeWidth={9 * s} />
    <circle r={26 * s} fill={BG} stroke="none" />
    <T y={-62} textAnchor="middle" fontSize={56 * s} fill={BG} stroke="none">
      20
    </T>
    <T y={106} textAnchor="middle" fontSize={56 * s} fill={BG} stroke="none">
      KG
    </T>
  </g>
);

/** Tres semanas: cuatro visitas, dos y ninguna. */
const SEMANAS = [[0, 1, 3, 4], [1, 4], []];
const Calendario: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const paso = 88;
  const entra = [CAL.in + 2, CAL.semana2, CAL.semana3];
  return (
    <g color={BG}>
      {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
        <T
          key={i}
          x={(i - 3) * paso}
          y={-CALENDARIO.h / 2 + 76}
          textAnchor="middle"
          fontSize={50 * s}
        >
          {d}
        </T>
      ))}
      <rect
        x={(-CALENDARIO.w / 2 + 34) * s}
        y={-CALENDARIO.h / 2 + 98}
        width={(CALENDARIO.w - 68) * s}
        height={8}
        fill={BG}
      />
      {SEMANAS.map((dias, w) =>
        Array.from({ length: 7 }, (_, i) => {
          const orden = dias.indexOf(i);
          const lleno = orden < 0 ? 0 : popIn(frame, entra[w] + orden * 4, 8);
          // La semana sin visitas late una vez, vacía.
          const late = w === 2 ? bump(frame, CAL.semana3 + i * 2, 14, 0.28) : 0;
          return (
            <g
              key={`${w}${i}`}
              transform={`translate(${(i - 3) * paso} ${-54 + w * 92}) scale(${s * (1 + late)})`}
            >
              <circle r={25} fill="none" stroke={BG} strokeWidth={6} />
              {lleno > 0 ? <circle r={30 * lleno} fill={BG} /> : null}
            </g>
          );
        }),
      )}
    </g>
  );
};

const Tarjeta: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const x = -TARJETA.w / 2 + 44;
  const mal = popIn(frame, COBRO.falla + 1, 8);
  return (
    <g color={BG}>
      <g transform={`translate(${x + 40} -50) scale(${s})`}>
        <rect x={-40} y={-32} width={80} height={64} rx={12} fill={BG} />
        <path d="M -40 0 H 40 M 0 -32 V 32" stroke={FG} strokeWidth={6} />
      </g>
      {[0, 1, 2, 3].map((g) =>
        [0, 1, 2, 3].map((k) => (
          <circle
            key={`${g}${k}`}
            cx={x + 8 + g * 100 + k * 19}
            cy={36}
            r={6.5 * s}
            fill={BG}
          />
        )),
      )}
      <T x={x} y={112} fontSize={48 * s}>
        SOFÍA
      </T>
      {mal > 0 ? (
        <g transform={`translate(${TARJETA.w / 2 - 82} -62) scale(${mal})`}>
          <circle r={52} fill={BG} />
          <g color={FG}>
            <Marca ok={false} s={1.1} w={13} />
          </g>
        </g>
      ) : (
        <g
          transform={`translate(${TARJETA.w / 2 - 74} -58) scale(${s})`}
          fill="none"
          stroke={BG}
          strokeWidth={9}
          strokeLinecap="round"
        >
          <path d="M -26 -14 A 22 22 0 0 1 -26 14 M -8 -26 A 40 40 0 0 1 -8 26 M 10 -38 A 58 58 0 0 1 10 38" />
        </g>
      )}
    </g>
  );
};

const SOCIOS = [
  { n: "LUIS", d: 2 },
  { n: "ANA", d: 1 },
  { n: "SOFÍA", d: 14 },
  { n: "MARIO", d: 3 },
  { n: "ELENA", d: 5 },
];
const FILA = 124;
const Lista: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const izq = -HOJA.w / 2 + 48;
  const cuenta = ramp(frame, LISTA.cuenta, (t) => t);
  const banda = ramp(frame, [LISTA.resalta, LISTA.resalta + 8]);
  return (
    <g>
      <g color={BG}>
        <T x={izq} y={-HOJA.h / 2 + 96} fontSize={64 * s}>
          SOCIOS
        </T>
        <g opacity={popIn(frame, LISTA.paga, 6) > 0 ? 1 : 0}>
          <T x={30} y={-HOJA.h / 2 + 92} textAnchor="middle" fontSize={40}>
            PAGA
          </T>
        </g>
        <g opacity={frame >= LISTA.cuenta[0] ? 1 : 0}>
          <T
            x={HOJA.w / 2 - 48}
            y={-HOJA.h / 2 + 92}
            textAnchor="end"
            fontSize={40}
          >
            SIN VENIR
          </T>
        </g>
      </g>
      {SOCIOS.map(({ n, d }, i) => {
        const y = -HOJA.h / 2 + 196 + i * FILA;
        const ella = i === 2;
        const color = ella && banda > 0.5 ? FG : BG;
        const dias = Math.round(d * cuenta);
        return (
          <g key={n} color={color}>
            <rect
              x={-HOJA.w / 2 + 34}
              y={y - FILA / 2 - 3}
              width={(HOJA.w - 68) * s}
              height={6}
              fill={BG}
            />
            {ella && banda > 0 ? (
              <rect
                x={-HOJA.w / 2 + 20}
                y={y - FILA / 2 + 4}
                width={(HOJA.w - 40) * banda}
                height={FILA - 8}
                rx={16}
                fill={BG}
              />
            ) : null}
            <T x={izq} y={y + 27} fontSize={70 * s}>
              {n}
            </T>
            <g transform={`translate(30 ${y})`}>
              <Marca ok s={popIn(frame, LISTA.paga + i * 2, 8) * 1.1} />
            </g>
            {frame >= LISTA.cuenta[0] ? (
              <T x={HOJA.w / 2 - 48} y={y + 27} textAnchor="end" fontSize={70}>
                {`${dias} ${dias === 1 ? "DÍA" : "DÍAS"}`}
              </T>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

const Globo: React.FC<{ hueco: string; bien?: boolean }> = ({
  hueco,
  bien,
}) => (
  <>
    <path
      d="M -66 -56 H 66 Q 82 -56 82 -40 V 22 Q 82 38 66 38 H -10 L -46 70 V 38 H -66 Q -82 38 -82 22 V -40 Q -82 -56 -66 -56 Z"
      fill="currentColor"
    />
    {bien ? (
      <g color={hueco} transform="translate(0 -8)">
        <Marca ok s={1.2} />
      </g>
    ) : (
      [-36, 0, 36].map((x) => (
        <circle key={x} cx={x} cy={-8} r={10} fill={hueco} />
      ))
    )}
  </>
);
const Reloj: React.FC<{ hueco: string }> = ({ hueco }) => (
  <>
    <circle r={72} fill="currentColor" />
    <path
      d="M 0 -44 V 0 L 32 20"
      fill="none"
      stroke={hueco}
      strokeWidth={13}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);
const Pausa: React.FC<{ hueco: string }> = ({ hueco }) => (
  <>
    <circle r={72} fill="currentColor" />
    <path
      d="M -20 -30 V 30 M 20 -30 V 30"
      stroke={hueco}
      strokeWidth={20}
      strokeLinecap="round"
    />
  </>
);
const Pago: React.FC<{ hueco: string; ok: boolean }> = ({ hueco, ok }) => (
  <>
    <rect
      x={-84}
      y={-56}
      width={168}
      height={112}
      rx={16}
      fill="currentColor"
    />
    <rect x={-84} y={-34} width={168} height={20} fill={hueco} />
    <g color={hueco} transform="translate(42 20)">
      <Marca ok={ok} s={0.72} w={16} />
    </g>
  </>
);

const FILAS = [
  {
    causa: "SIN MENSAJE",
    accion: "“¿TODO BIEN?”",
    malo: <Globo hueco={BG} />,
    bueno: <Globo hueco={FG} bien />,
  },
  {
    causa: "SIN TIEMPO",
    accion: "PLAN EN PAUSA",
    malo: <Reloj hueco={BG} />,
    bueno: <Pausa hueco={FG} />,
  },
  {
    causa: "TARJETA VENCIDA",
    accion: "PAGO AL DÍA",
    malo: <Pago hueco={BG} ok={false} />,
    bueno: <Pago hueco={FG} ok />,
  },
];

/** Contorno = ahí se pierde; relleno = ya está atendido. */
const Causas: React.FC<{ frame: number; s: number }> = ({ frame, s }) => (
  <>
    {FILAS.map(({ causa, accion, malo, bueno }, i) => {
      const y = CAUSA.y[i];
      const vacia = ramp(frame, [CAUSAS.vacia[i], CAUSAS.vacia[i] + 9]);
      const llena = ramp(frame, [CAUSAS.llena[i], CAUSAS.llena[i] + 10]);
      const w = CAUSA.w - 22;
      const h = CAUSA.h - 22;
      const entraMalo = popIn(frame, CAUSAS.vacia[i] + 6, 9);
      const entraBueno = popIn(frame, CAUSAS.llena[i] + 7, 9);
      const golpe = bump(frame, CAUSAS.aviso + i * 7, 14, 0.13);
      const fila = (
        icono: React.ReactNode,
        texto: string,
        k: number,
        color: string,
        extra = 0,
      ) => (
        <g color={color}>
          <g
            transform={`translate(${-CAUSA.w / 2 + 138} 0) scale(${k * (1 + extra)})`}
          >
            {icono}
          </g>
          <g transform={`translate(${-CAUSA.w / 2 + 254} 0) scale(${k})`}>
            <T y={27} fontSize={76}>
              {texto}
            </T>
          </g>
        </g>
      );
      return (
        <g key={causa} transform={`translate(0 ${y})`}>
          <clipPath id={`vacia-${i}`}>
            <rect
              x={-CAUSA.w / 2 + CAUSA.w * llena}
              y={-CAUSA.h / 2}
              width={CAUSA.w * Math.max(0, vacia - llena)}
              height={CAUSA.h}
            />
          </clipPath>
          {vacia > 0 && llena < 1 ? (
            <g clipPath={`url(#vacia-${i})`}>
              <rect
                x={-w / 2}
                y={-h / 2}
                width={w}
                height={h}
                rx={20}
                fill={BG}
              />
              {fila(malo, causa, entraMalo, FG, golpe)}
            </g>
          ) : null}
          {entraBueno > 0 ? fila(bueno, accion, entraBueno * s, BG) : null}
        </g>
      );
    })}
  </>
);

/** Lo dibujado sobre el objeto: sale antes de que cambie el contorno y entra cuando ya llegó. */
export const Detalles: React.FC = () => {
  const frame = useCurrentFrame();
  const vive = (de: number, [a, b]: readonly [number, number]) =>
    frame < de || frame >= b
      ? 0
      : mix(popIn(frame, de, 8), 0, ramp(frame, [a, b], EASE_IN));
  const disco =
    1 -
    ramp(
      frame,
      [MORPH.discoACalendario[0] - 7, MORPH.discoACalendario[0]],
      EASE_IN,
    );
  const calendario = vive(CAL.in, CAL.out);
  const tarjeta = vive(COBRO.in, COBRO.out);
  const lista = vive(LISTA.in, LISTA.out);
  const causas = vive(MORPH.listaACausas[1], CAUSAS.out);
  return (
    <>
      {disco > 0 ? (
        <g transform={`scale(${disco})`}>
          <Disco s={1} />
        </g>
      ) : null}
      {calendario > 0 ? <Calendario frame={frame} s={calendario} /> : null}
      {tarjeta > 0 ? <Tarjeta frame={frame} s={tarjeta} /> : null}
      {lista > 0 ? (
        <g
          opacity={1}
          transform={frame >= LISTA.out[0] ? `scale(1 ${lista})` : undefined}
        >
          <Lista frame={frame} s={frame >= LISTA.out[0] ? 1 : lista} />
        </g>
      ) : null}
      {causas > 0 ? <Causas frame={frame} s={causas} /> : null}
    </>
  );
};
