import { interpolatePath } from "@remotion/paths";
import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_OUT, mix, ramp, solid } from "./anim";
import { CLOCK, EMPTY, MORPH_STATES, ROUTE } from "./morphStates";
import { ObjectDetails, minuteAngle } from "./ObjectDetails";
import { RED, WHITE } from "./theme";
import { MORPH, S4, S5, S6 } from "./timing";
import { glide, stageX } from "./world";

/** Estado interpolado del objeto en un frame, en coordenadas del mundo. */
export const objectAt = (frame: number) => {
  let i = 0;
  while (i + 1 < MORPH_STATES.length && frame >= MORPH_STATES[i + 1].window[0]) i++;
  const to = MORPH_STATES[i];
  const home = stageX(to.scene);
  if (i === 0) return { ...to, x: home + to.x, d: to.parts, edge: 0 };
  const from = MORPH_STATES[i - 1];
  const left = stageX(from.scene);
  const travels = left !== home;
  // Si cambia de escena, avanza y se transforma a la vez, con el mismo ritmo.
  const p = travels ? glide(frame, to.window) : solid(frame, to.window);
  const shape = Math.min(1, p);
  const start = to.from ?? from.parts;
  return {
    ...to,
    // Filo rojo entre letras solo mientras se forman.
    edge: to.bends ? Math.sin(shape * Math.PI) * 22 : 0,
    // El rebote mínimo vive en posición y escala; el contorno nunca se pasa.
    d:
      shape <= 0
        ? from.parts
        : to.parts.map((d, k) => {
            if (shape >= 1 || start[k] === d) return d;
            return to.bends?.[k]?.(shape) ?? interpolatePath(shape, start[k], d);
          }),
    x: mix(left + from.x, home + to.x, p),
    y: mix(from.y, to.y, p) - (to.lift ?? 0) * Math.sin(Math.min(1, p) * Math.PI),
    scale: mix(from.scale, to.scale, p),
    rotation: mix(from.rotation, to.rotation, p),
  };
};

/** "Espera" crece y late mientras está vacía. */
const alarm = (frame: number) => {
  const on = solid(frame, S5.empty) * (1 - ramp(frame, S6.fill));
  return 1 + on * (0.34 + Math.sin(((frame - S5.empty[1]) / 26) * Math.PI * 2) * 0.07);
};

/**
 * El minutero. Dentro de la esfera es rojo; al estirarse sale del objeto y sigue en
 * blanco hasta tocar los otros tres puntos: esa es la ruta de la escena 5, y ahí se
 * queda cuando "Espera" sigue su camino.
 */
const Hand: React.FC<{ frame: number; layer: "route" | "dial" }> = ({ frame, layer }) => {
  if (frame < S4.dialIn || frame > MORPH.pointToTray[1]) return null;
  const { x, y } = objectAt(Math.min(frame, MORPH.pointToTray[0] - 1));
  const grow = ramp(frame, [S4.dialIn, S4.dialIn + 8], EASE_OUT);
  const p = glide(frame, MORPH.clockToPoint);
  const tip = mix(CLOCK.hand * grow, ROUTE.y[2] - ROUTE.y[0], p);
  const tail = mix(CLOCK.tail * grow, ROUTE.y[3] - ROUTE.y[2], p);
  const line = (
    <path
      d={`M 0 ${tail} L 0 ${-tip}`}
      transform={`translate(${x} ${y}) rotate(${minuteAngle(frame)})`}
      stroke={layer === "route" ? WHITE : RED}
      strokeWidth={mix(18, 14, p)}
      strokeLinecap="round"
    />
  );
  if (layer === "route") return line;
  // Al final el punto queda lleno: vacío solo está lo que se pierde.
  const inside = mix(CLOCK.r - 26, 0, p);
  return (
    <>
      <clipPath id="dial-inside">
        <circle cx={x} cy={y} r={inside} />
      </clipPath>
      <g clipPath="url(#dial-inside)">
        {line}
        <circle cx={x} cy={y} r={mix(20 * grow, 0, p)} fill={RED} />
      </g>
    </>
  );
};

/** Capa que vive los 1350 frames por encima de las escenas. Nunca se desmonta. */
export const MorphObject: React.FC = () => {
  const frame = useCurrentFrame();
  const o = objectAt(frame);
  const place = `translate(${o.x} ${o.y}) rotate(${o.rotation}) scale(${o.scale * alarm(frame)})`;
  const hollow = ramp(frame, EMPTY.window) * (1 - ramp(frame, EMPTY.refill));
  return (
    <>
      <Hand frame={frame} layer="route" />
      <g transform={place}>
        {/* Borde rojo que lo separa de cualquier forma blanca que cruce */}
        {o.d.map((d, i) => (
          <path key={i} d={d} fill={RED} stroke={RED} strokeWidth={18} strokeLinejoin="round" />
        ))}
        {o.d.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={WHITE}
            stroke={o.edge > 0.5 ? RED : "none"}
            strokeWidth={o.edge}
            style={{ paintOrder: "stroke" }}
          />
        ))}
        {hollow > 0 ? <circle r={(ROUTE.r - EMPTY.wall) * hollow} fill={RED} /> : null}
        <ObjectDetails frame={frame} />
      </g>
      <Hand frame={frame} layer="dial" />
    </>
  );
};
