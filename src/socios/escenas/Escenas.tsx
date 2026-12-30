import React from "react";
import { useCurrentFrame } from "remotion";
import {
  EASE_IN,
  EASE_OUT,
  breathAt,
  hop,
  mix,
  popIn,
  ramp,
  solid,
} from "../kit/anim";
import { BG, FG, WIDTH } from "../kit/config";
import { FONT_BIG, FONT_SMALL } from "../kit/fonts";
import { mixPose, seated, standing, walking, type Pose } from "../kit/Person";
import { Silhouette } from "../kit/rig";
import { BANCO, DISCO, LOGO, arriba } from "../estados";
import { Encargado } from "../personajes/Encargado";
import { Sofia, enTorso } from "../personajes/Sofia";
import { CAL, COBRO, FINAL, LISTA, MORPH } from "../tiempos";
import { measureText } from "@remotion/layout-utils";
import { Bici } from "./Bici";

/** Media vuelta sin que la silueta llegue a verse de canto. */
const vuelta = (p: number) => {
  const c = Math.cos(p * Math.PI);
  return (c < 0 ? -1 : 1) * Math.max(0.42, Math.abs(c));
};

const Aviso: React.FC<{ y: number }> = ({ y }) => (
  <text
    x={WIDTH / 2}
    y={y}
    textAnchor="middle"
    fontFamily={FONT_SMALL}
    fontWeight={500}
    fontSize={34}
    fill={FG}
  >
    Historia ilustrativa
  </text>
);

/** Peso muerto: Sofía levanta el disco, que es el objeto protagonista. */
export const Gimnasio: React.FC = () => {
  const frame = useCurrentFrame();
  const piso = DISCO.y + DISCO.baja + DISCO.r;
  const s = 1;
  const p = arriba(frame);
  // Al irse el disco, Sofía suelta la barra y se endereza.
  const suelta = ramp(frame, [
    MORPH.discoACalendario[0],
    MORPH.discoACalendario[0] + 8,
  ]);
  const lean = mix(56, 1, p);
  const hipY = mix(272, 404, p);
  const cuerpoX = DISCO.x - 118;
  const atras = mix(-74, 0, p);
  const barra = {
    x: (DISCO.x - cuerpoX) / s - atras,
    y: hipY - (piso - DISCO.y - (1 - p) * DISCO.baja) / s,
  };
  const mano = enTorso(barra, lean);
  const pie = 30 - atras;
  const pose: Pose = {
    hipY,
    lean: lean + breathAt(frame) * 0.6,
    headTilt: mix(-34, 0, p),
    near: { x: mix(mano.x, 22, suelta), y: mix(mano.y, 8, suelta) },
    far: { x: mix(mano.x, 34, suelta), y: mix(mano.y, 6, suelta) },
    nearFoot: { x: pie - 14, y: -22 },
    farFoot: { x: pie + 18, y: -22 },
    breath: breathAt(frame),
  };
  return (
    <g>
      <rect x={-200} y={piso} width={WIDTH + 200} height={12} fill={FG} />
      <g transform={`translate(${cuerpoX + atras * s} ${piso}) scale(${s})`}>
        <Sofia pose={pose} cola={mix(-40, 4, p) + Math.sin(frame * 0.41) * 7} />
      </g>
      <Aviso y={piso + 70} />
    </g>
  );
};

/** Pedalea cada vez menos hasta que solo queda su contorno. */
const pedaleo = (frame: number) => {
  let a = 0;
  for (let f = CAL.in - 30; f < frame; f++)
    a += 0.26 * (1 - 0.55 * ramp(f, [128, 146])) * (1 - ramp(f, [172, 196]));
  return a;
};

export const SalaBici: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Bici
      x={440}
      piso={1630}
      escala={0.58}
      frame={frame}
      angulo={pedaleo(frame)}
      vacia={ramp(frame, CAL.vacia)}
    />
  );
};

const Marca: React.FC<{ ok: boolean; s: number; w?: number }> = ({
  ok,
  s,
  w = 14,
}) => (
  <path
    transform={`scale(${s})`}
    d={ok ? "M -24 2 L -7 20 L 26 -20" : "M -21 -21 L 21 21 M 21 -21 L -21 21"}
    fill="none"
    stroke="currentColor"
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const MESES = ["ENE", "FEB", "MAR", "ABR"];

export const Recepcion: React.FC = () => {
  const frame = useCurrentFrame();
  const piso = 1620;
  const golpes = [...COBRO.toques, COBRO.falla];
  const falla = frame >= COBRO.falla;
  const n = golpes.filter((t) => frame >= t).length;
  const ultimo = golpes[Math.max(0, n - 1)];
  const hundido = n
    ? Math.sin(ramp(frame, [ultimo, ultimo + 8]) * Math.PI) * 8
    : 0;
  // Lee su tabla de espaldas a todo; cuando el cobro falla, se da la vuelta.
  const nota = ramp(frame, [COBRO.falla + 6, COBRO.falla + 12]);
  const asombro = solid(frame, [COBRO.falla + 11, COBRO.falla + 22]);
  const b = breathAt(frame, 2);
  const mueve = Math.sin(frame * 0.2) * 3 * (1 - nota);
  const pose: Pose = {
    ...standing(frame, 2),
    headTilt: mix(13 + mueve, -4, asombro),
    lean: mix(2, -3, asombro),
    near: { x: mix(112, 96, asombro), y: mix(-96 + mueve, -40, asombro) },
    far: { x: mix(96, 92, asombro), y: mix(-60, -288, asombro) },
    breath: b,
  };
  return (
    <g>
      <Bici
        x={128}
        piso={piso}
        escala={0.5}
        frame={frame}
        angulo={pedaleo(CAL.vacia[1])}
        vacia={1}
      />
      <g transform={`translate(890 ${piso}) scale(0.74)`}>
        <g transform={`scale(${vuelta(nota)} 1)`}>
          <Encargado pose={pose} />
        </g>
      </g>
      {/* Mostrador y datáfono */}
      <g fill={FG} stroke={BG} strokeWidth={9} style={{ paintOrder: "stroke" }}>
        <rect x={358} y={1392} width={364} height={piso - 1392} />
        <rect x={334} y={1362} width={412} height={34} rx={8} />
      </g>
      <path
        d="M 392 1430 H 688 V 1586 H 392 Z"
        fill="none"
        stroke={BG}
        strokeWidth={7}
      />
      <g transform={`translate(540 ${1362 + hundido})`}>
        <path
          d="M -112 -262 C -112 -274 -104 -282 -92 -282 L 92 -282 C 104 -282 112 -274 112 -262 L 100 0 L -100 0 Z"
          fill={FG}
          stroke={BG}
          strokeWidth={9}
          style={{ paintOrder: "stroke" }}
        />
        <rect x={-88} y={-258} width={176} height={136} rx={12} fill={BG} />
        {n ? (
          <g
            color={FG}
            transform={`scale(${0.6 + 0.4 * popIn(frame, ultimo, 8)})`}
            style={{ transformOrigin: "0px -190px" }}
          >
            <text
              y={-204}
              textAnchor="middle"
              fontFamily={FONT_BIG}
              fontSize={46}
              fill={FG}
            >
              {MESES[n - 1]}
            </text>
            <g transform="translate(0 -160)">
              <Marca ok={!falla} s={1.05} />
            </g>
          </g>
        ) : null}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={-70 + (i % 3) * 52}
            y={-102 + Math.floor(i / 3) * 40}
            width={36}
            height={24}
            rx={6}
            fill={BG}
          />
        ))}
      </g>
    </g>
  );
};

/** La lupa recorre la lista antes de que aparezca el dato. Va por delante del objeto. */
export const Lupa: React.FC = () => {
  const frame = useCurrentFrame();
  const s =
    popIn(frame, LISTA.lupa[0] - 8, 10) *
    (1 - ramp(frame, [LISTA.resalta + 3, LISTA.resalta + 10], EASE_IN));
  if (s <= 0.01) return null;
  const p = ramp(frame, LISTA.lupa);
  const llega = solid(frame, [LISTA.cuenta[0], LISTA.resalta]);
  const x = mix(560 + Math.sin(p * Math.PI * 3) * 190, 772, llega);
  const y = mix(mix(860, 1330, p), 1112, llega);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g stroke={BG} strokeWidth={64} strokeLinecap="round">
        <path d="M 96 96 L 196 196" />
      </g>
      <circle r={116} fill="none" stroke={BG} strokeWidth={50} />
      <circle r={116} fill="none" stroke={FG} strokeWidth={26} />
      <path
        d="M 100 100 L 196 196"
        stroke={FG}
        strokeWidth={42}
        strokeLinecap="round"
      />
    </g>
  );
};

const Mancuerna = (
  <g fill={FG} stroke={BG} strokeWidth={9} strokeLinejoin="round">
    <path d="M -46 -26 L 0 -52 L 46 -26 L 46 26 L 0 52 L -46 26 Z" />
    <circle r={24} fill={BG} stroke="none" />
  </g>
);

/** Se para delante del banco, da la vuelta y se sienta donde estaba su contorno. */
const FRENTE = 158 * BANCO.s;
const INICIO = -190;
const EN_LOGO = { x: LOGO.x + 250, y: LOGO.y - LOGO.cap };

const enLogo = (frame: number): Pose => {
  const sube =
    frame < 1176 ? 0 : (1 - Math.cos(((frame - 1176) / 44) * Math.PI * 2)) / 2;
  return {
    hipY: 34,
    lean: -5 + breathAt(frame) * 0.8,
    headTilt: 4 + breathAt(frame) * 1.4,
    near: { x: mix(150, 128, sube), y: mix(-62, -214, sube) },
    far: { x: 150, y: -96 },
    nearFoot: { x: 150, y: -22 },
    farFoot: { x: 156, y: -22 },
    breath: breathAt(frame),
    nearHandItem: Mancuerna,
  };
};

const SofiaVuelve: React.FC = () => {
  const frame = useCurrentFrame();
  const s = BANCO.s;
  const llega = ramp(frame, [
    MORPH.causasABanco[1] - 6,
    MORPH.causasABanco[1] + 1,
  ]);
  const lugar = BANCO.x - FRENTE;
  const anda = Math.min(
    1,
    Math.max(
      0,
      (frame - FINAL.camina[0]) / (FINAL.camina[1] - FINAL.camina[0]),
    ),
  );
  const distancia = ((lugar - INICIO) / s) * anda;
  const para = ramp(frame, [FINAL.camina[1] - 5, FINAL.camina[1] + 1]);
  const gira = ramp(frame, FINAL.gira);
  const sienta = solid(frame, FINAL.sienta);
  const sube = solid(frame, MORPH.bancoALogo);
  const pie = mixPose(walking(distancia, 0.3), standing(frame), para);
  const pose = mixPose(
    mixPose(pie, seated(frame), sienta),
    enLogo(frame),
    sube,
  );
  const x = mix(mix(INICIO, lugar, anda), BANCO.x, sienta);
  return (
    <>
      {llega > 0 && frame < FINAL.sienta[1] ? (
        <g
          transform={`translate(${BANCO.x} ${BANCO.y}) scale(${-s} ${s})`}
          opacity={1}
        >
          <Silhouette
            outline={10 / s}
            cut={{ axis: "y", at: mix(-900, 100, llega) }}
          >
            {llega >= 1 ? <Sofia pose={seated(frame)} /> : null}
          </Silhouette>
        </g>
      ) : null}
      {frame >= FINAL.camina[0] ? (
        <g
          transform={`translate(${mix(x, EN_LOGO.x, sube)} ${mix(BANCO.y, EN_LOGO.y, sube)}) ${hop(frame, FINAL.sienta[0] + 1, 26)} scale(${s * vuelta(gira)} ${s})`}
        >
          <Sofia
            pose={{ ...pose, nearHandItem: sube > 0.6 ? Mancuerna : undefined }}
            cola={anda < 1 ? Math.sin(frame * 0.4) * 9 : breathAt(frame) * 3}
          />
        </g>
      ) : null}
    </>
  );
};

const Linea: React.FC<{
  texto: string;
  at: number;
  y: number;
  max: number;
}> = ({ texto, at, y, max }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, [at, at + 8], EASE_OUT);
  if (p <= 0) return null;
  const caps = texto.toUpperCase();
  const { width } = measureText({
    text: caps,
    fontFamily: FONT_BIG,
    fontSize: 100,
    validateFontIsLoaded: true,
  });
  const size = Math.min(max, (840 / width) * 100);
  return (
    <>
      <clipPath id={`fin-${at}`}>
        <rect x={0} y={y - size * 1.2} width={WIDTH} height={size * 1.4} />
      </clipPath>
      <g clipPath={`url(#fin-${at})`}>
        <text
          x={WIDTH / 2}
          y={y + (1 - p) * size * 1.4}
          textAnchor="middle"
          fontFamily={FONT_BIG}
          fontSize={size}
          fill={FG}
        >
          {caps}
        </text>
      </g>
    </>
  );
};

/** El piso y la pesa rusa se hunden cuando el banco pasa a ser el logo. */
const Piso: React.FC = () => {
  const frame = useCurrentFrame();
  const baja = ramp(frame, FINAL.suelo, EASE_IN);
  if (baja >= 1) return null;
  return (
    <g transform={`translate(0 ${baja * 900})`}>
      <rect x={-60} y={BANCO.y} width={WIDTH + 260} height={12} fill={FG} />
      <g transform={`translate(918 ${BANCO.y})`} fill={FG}>
        <path d="M -52 0 C -84 -30 -80 -104 0 -108 C 80 -104 84 -30 52 0 Z" />
        <path
          d="M -40 -92 C -66 -176 66 -176 40 -92"
          fill="none"
          stroke={FG}
          strokeWidth={22}
        />
      </g>
    </g>
  );
};

/** Va por delante del objeto: Sofía se sienta en él. */
export const Vuelta: React.FC = () => (
  <g>
    <Piso />
    <SofiaVuelve />
    <Linea
      texto="Que lleguen y se queden."
      at={FINAL.lema}
      y={1330}
      max={100}
    />
    <Linea texto="Síguenos" at={FINAL.sigue} y={1440} max={84} />
    <Aviso y={1512} />
  </g>
);

export { Marca };
