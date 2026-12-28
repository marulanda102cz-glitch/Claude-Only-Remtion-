#!/usr/bin/env node
/**
 * Revisa una cadena de transformaciones sin renderizar nada.
 * Uso, desde la raíz del proyecto: node revisar-morphs.mjs src/mi-video/estados.ts [duración]
 * El archivo debe exportar `morph` (lo que devuelve createMorph).
 */
import { mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [file, end = "0"] = process.argv.slice(2);
if (!file) {
  console.error("Falta el archivo que exporta `morph`.");
  process.exit(2);
}
const require = createRequire(join(process.cwd(), "package.json"));
const { buildSync } = require("esbuild"); // viene con Remotion
const out = join(mkdtempSync(join(tmpdir(), "morph-")), "estados.cjs");
const built = buildSync({ entryPoints: [resolve(file)], bundle: true, format: "cjs", platform: "node", write: false, jsx: "automatic", logLevel: "error" });
writeFileSync(out, built.outputFiles[0].text);
const mod = await import(pathToFileURL(out));
const morph = mod.morph ?? mod.default?.morph;
if (!morph) {
  console.error("El archivo no exporta `morph`.");
  process.exit(2);
}

const W = Number(process.env.ANCHO ?? 1080);
const points = (d) => [...d.matchAll(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g)].map((m) => [+m[1], +m[2]]);
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = (d) => {
  const p = points(d);
  const n = p.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, e] = [p[i], p[(i + 1) % n], p[j], p[(j + 1) % n]];
      // Con margen: ignora roces de menos de medio píxel.
      if (turn(a, b, c) * turn(a, b, e) < -0.5 && turn(c, e, a) * turn(c, e, b) < -0.5) return true;
    }
  return false;
};

let problems = 0;
const say = (ok, text) => {
  if (!ok) problems++;
  console.log(`  ${ok ? "ok " : "MAL"} ${text}`);
};
const { states } = morph;
for (let i = 1; i < states.length; i++) {
  const from = states[i - 1];
  const to = states[i];
  const [a, b] = to.window;
  const start = to.from ?? from.parts;
  const travels = from.scene !== to.scene;
  console.log(`${from.id} → ${to.id}  [${a}, ${b}]${travels ? "  con cámara" : ""}`);
  const same = start.join() === to.parts.join();
  if (same) console.log(`  --  solo se mueve, no cambia de forma (${b - a} frames)`);
  else say(b - a >= 18 && b - a <= 26, `dura ${b - a} frames (entre 18 y 26)`);
  say(a >= from.window[1], "empieza cuando ya terminó la anterior");
  say(start.length === to.parts.length, `${start.length} pieza(s) → ${to.parts.length}`);
  to.parts.forEach((d, k) => {
    if (to.bends?.[k] || !start[k]) return;
    say(points(start[k]).length === points(d).length, `pieza ${k}: mismo número de puntos`);
  });
  const bad = [];
  let edge = Infinity;
  for (let f = a; f <= b + 1; f++) {
    const o = morph.objectAt(f);
    if (o.parts.some(crosses)) bad.push(f);
    const r = (o.rotation * Math.PI) / 180;
    for (const [px, py] of o.parts.flatMap(points)) {
      const x = o.x + (px * Math.cos(r) - py * Math.sin(r)) * o.scale - morph.cameraX(f);
      edge = Math.min(edge, x, W - x);
    }
  }
  say(!bad.length, bad.length ? `el contorno se cruza en los frames ${bad.join(", ")}` : "el contorno nunca se cruza");
  say(edge >= 0, edge >= 0 ? `siempre en cuadro (margen mínimo ${Math.round(edge)} px)` : `se sale ${Math.round(-edge)} px del cuadro`);
}
if (Number(end) && states.at(-1).window[1] > Number(end)) say(false, "la última transformación pasa del final del video");
console.log(problems ? `\n${problems} problema(s).` : "\nTodo bien. Ahora míralo en imágenes: que no haya cruces no significa que se vea bonito.");
process.exit(problems ? 1 : 0);
