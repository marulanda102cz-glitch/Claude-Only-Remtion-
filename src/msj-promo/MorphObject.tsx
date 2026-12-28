import { interpolatePath } from "@remotion/paths";
import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, EASE_OUT, mix, ramp, solid } from "./anim";
import { CLOCK, MORPH_STATES, ROUTE, TINTS } from "./morphStates";
import { ObjectDetails, minuteAngle } from "./ObjectDetails";
import { BLACK, WHITE } from "./theme";
import { MORPH, S4, S5, S6 } from "./timing";

/** Estado interpolado del objeto en un frame. */
export const objectAt = (frame: number) => {
  let i = 0;
  while (i + 1 < MORPH_STATES.length && frame >= MORPH_STATES[i + 1].window[0]) i++;
  const to = MORPH_STATES[i];
  if (i === 0) return { ...to, d: to.parts, edge: 0 };
  const from = MORPH_STATES[i - 1];
  const p = solid(frame, to.window);
  const shape = Math.min(1, p);
  const start = to.from ?? from.parts;
  return {
    ...to,
    // Filo negro entre letras solo mientras se forman.
    edge: to.bends ? Math.sin(shape * Math.PI) * 22 : 0,
    // El rebote mínimo vive en posición y escala; el contorno nunca se pasa.
    d:
      shape <= 0
        ? from.parts
        : to.parts.map((d, k) => {
            if (shape >= 1 || start[k] === d) return d;
            return to.bends?.[k]?.(shape) ?? interpolatePath(shape, start[k], d);
          }),
    x: mix(from.x, to.x, p),
    y: mix(from.y, to.y, p),
    scale: mix(from.scale, to.scale, p),
    rotation: mix(from.rotation, to.rotation, p),
  };
};

/** "Espera" crece y late mientras está en rojo. */
const alarm = (frame: number) => {
  const on = solid(frame, S5.red) * (1 - ramp(frame, S6.white));
  return 1 + on * (0.34 + Math.sin(((frame - S5.red[1]) / 26) * Math.PI * 2) * 0.07);
};

/**
 * El minutero. Dentro de la esfera es negro; al estirarse sale del objeto y sigue en
 * blanco hasta tocar los otros tres puntos: esa es la ruta de la escena 5.
 */
const Hand: React.FC<{ frame: number; x: number; y: number; layer: "route" | "dial" }> = ({ frame, x, y, layer }) => {
  if (frame < S4.dialIn || frame > S5.out[1]) return null;
  const grow = ramp(frame, [S4.dialIn, S4.dialIn + 8], EASE_OUT);
  const p = Math.min(1, solid(frame, MORPH.clockToPoint));
  const back = 1 - ramp(frame, S5.out, EASE_IN);
  const tip = mix(CLOCK.hand * grow, ROUTE.y[2] - ROUTE.y[0], p) * back;
  const tail = mix(CLOCK.tail * grow, ROUTE.y[3] - ROUTE.y[2], p) * back;
  const line = (
    <path
      d={`M 0 ${tail} L 0 ${-tip}`}
      transform={`translate(${x} ${y}) rotate(${minuteAngle(frame)})`}
      stroke={layer === "route" ? WHITE : BLACK}
      strokeWidth={mix(18, 14, p)}
      strokeLinecap="round"
    />
  );
  if (layer === "route") return line;
  // Al final solo queda el hueco del punto.
  const inside = mix(CLOCK.r - 26, ROUTE.hollow, p);
  return (
    <>
      <clipPath id="dial-inside">
        <circle cx={x} cy={y} r={inside} />
      </clipPath>
      <g clipPath="url(#dial-inside)">
        {line}
        <circle cx={x} cy={y} r={mix(20 * grow, ROUTE.hollow, p)} fill={BLACK} />
      </g>
    </>
  );
};

/** Capa que vive los 1350 frames por encima de las escenas. Nunca se desmonta. */
export const MorphObject: React.FC = () => {
  const frame = useCurrentFrame();
  const o = objectAt(frame);
  const scale = o.scale * alarm(frame);
  const done = TINTS.filter((t) => frame >= t.window[1]).at(-1);
  const active = TINTS.find((t) => frame >= t.window[0] && frame < t.window[1]);
  const place = `translate(${o.x} ${o.y}) rotate(${o.rotation}) scale(${scale})`;
  const grow = active ? ramp(frame, active.window) : 0;
  return (
    <>
      <Hand frame={frame} x={o.x} y={o.y} layer="route" />
      <g transform={place}>
        {o.d.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={done?.color ?? WHITE}
            stroke={o.edge > 0.5 ? BLACK : "none"}
            strokeWidth={o.edge}
            style={{ paintOrder: "stroke" }}
          />
        ))}
        <ObjectDetails frame={frame} />
      </g>
      {frame < S5.red[1] ? <Hand frame={frame} x={o.x} y={o.y} layer="dial" /> : null}
      {active ? (
        <g transform={place}>
          <clipPath id="tint">
            {active.grow === "center" ? (
              <circle r={ROUTE.r * 1.05 * grow} />
            ) : (
              <rect x={-600} y={-460 * grow} width={1200} height={500} />
            )}
          </clipPath>
          <g clipPath="url(#tint)" fill={active.color}>
            {o.d.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </g>
      ) : null}
    </>
  );
};
