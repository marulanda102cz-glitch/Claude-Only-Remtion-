import React, { useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { fontsReady } from "../promo/fonts";
import { dibujarContenido, dibujarMundo } from "./dibujos";
import { camaraEn, estadoEn } from "./fisica";
import { FPS, HEIGHT, SALTOS, WIDTH } from "./tiempos";
import { COPIA, FRAG, N_VENTANAS, VERT } from "./vidrio";

/** Tinte del vidrio por escena: color y cuánto tapa. */
const TINTES = [
  [0.36, 0.0, 0.0, 0.62],
  [0.32, 0.15, 0.14, 0.5],
  [0.3, 0.0, 0.0, 0.55],
  [0.72, 0.03, 0.0, 0.7],
];

const programa = (gl: WebGL2RenderingContext, frag: string) => {
  const p = gl.createProgram() as WebGLProgram;
  for (const [tipo, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(tipo) as WebGLShader;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "pos");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return p;
};

const textura = (gl: WebGL2RenderingContext) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

const crearPintor = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error("Este clip necesita WebGL2. Al renderizar usa --gl=angle (o --gl=swangle sin GPU).");
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("Falta EXT_color_buffer_float");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const vidrio = programa(gl, FRAG);
  const copia = programa(gl, COPIA);
  const u = (n: string) => gl.getUniformLocation(vidrio, n);

  const mundo = dibujarMundo();
  const texMundo = textura(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mundo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const texHoja = textura(gl);
  const texSuma = textura(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, WIDTH, HEIGHT, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const suma = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, suma);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texSuma, 0);
  gl.viewport(0, 0, WIDTH, HEIGHT);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const pintarInstante = (t: number, peso: number, dt: number, muestra: number) => {
    const cam = camaraEn(t);
    const cam2 = camaraEn(t + dt);
    const paso: number[] = [];
    const centro: number[] = [];
    const media: number[] = [];
    const panza: number[] = [];
    const inversa: number[] = [];
    const unir: number[] = [];
    for (let i = 0; i < N_VENTANAS; i++) {
      const e = estadoEn(i, t);
      const e2 = estadoEn(i, t + dt);
      paso.push(e2.x - cam2[0] - e.x + cam[0], e2.y - cam2[1] - e.y + cam[1]);
      const x = e.x - cam[0];
      const y = e.y - cam[1];
      // Cuanto más juntas, más se funden; si coinciden del todo son una sola.
      let cerca = 1e5;
      for (let j = 0; j < i; j++) cerca = Math.min(cerca, Math.hypot(x - centro[j * 2], y - centro[j * 2 + 1]));
      const c = Math.min(1, cerca / 220);
      unir.push(i ? 74 * c * c * (3 - 2 * c) : 0);
      centro.push(x, y);
      media.push(Math.max(20, e.w / 2), Math.max(20, e.h / 2));
      // En ventanas chicas la panza se limita, o el borde se doblaría sobre sí mismo.
      const maxP = 0.2 * Math.min(e.w, e.h) * 0.5 + 8;
      const f = maxP / Math.hypot(maxP, e.lx, e.ly);
      panza.push(e.lx * f, e.ly * f);
      // Inversa del estirón: exp(-T), con T simétrica y sin traza, conserva el área.
      const m = Math.hypot(e.a, e.b);
      const ch = Math.cosh(m);
      const sh = m > 1e-6 ? Math.sinh(m) / m : 1;
      inversa.push(ch - sh * e.a, -sh * e.b, -sh * e.b, ch + sh * e.a);
    }
    const tinte = TINTES[0].map((v, k) =>
      SALTOS.reduce((acc, s, i) => {
        const p = Math.min(1, Math.max(0, (t - s - 0.08) / 0.28));
        return acc + (TINTES[i + 1][k] - acc) * p;
      }, v),
    );
    const v = estadoEn(0, t);
    const ang = -2.2 + Math.sin(t * 0.8) * 0.25 + (v.lx - v.ly) * 0.008;
    gl.uniform2fv(u("cam"), cam);
    gl.uniform2f(u("pasoCam"), cam2[0] - cam[0], cam2[1] - cam[1]);
    gl.uniform2fv(u("paso"), paso);
    gl.uniform1f(u("muestra"), muestra);
    gl.uniform2fv(u("centro"), centro);
    gl.uniform2fv(u("media"), media);
    gl.uniform2fv(u("panza"), panza);
    gl.uniform4fv(u("inversa"), inversa);
    gl.uniform1fv(u("unir"), unir);
    gl.uniform4fv(u("tinte"), tinte);
    gl.uniform2f(u("luz"), Math.cos(ang), Math.sin(ang));
    gl.uniform1f(u("peso"), peso);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return (frame: number) => {
    const t = frame / FPS;
    const hoja = dibujarContenido(t);
    gl.useProgram(vidrio);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texHoja);
    if (hoja) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoja);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texMundo);
    gl.uniform1i(u("mundo"), 0);
    gl.uniform1i(u("hoja"), 1);
    gl.uniform2f(u("res"), WIDTH, HEIGHT);
    gl.uniform2f(u("mundoRes"), mundo.width, mundo.height);

    // Desenfoque de movimiento: más muestras cuanto más rápido va todo.
    const obturador = 0.55 / FPS;
    const mueve = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const [c0, c1] = [camaraEn(t), camaraEn(t + obturador)];
    let px = mueve(c0, c1);
    for (let i = 0; i < N_VENTANAS; i++) {
      const [a, b] = [estadoEn(i, t), estadoEn(i, t + obturador)];
      px = Math.max(px, mueve([a.x - c0[0], a.y - c0[1]], [b.x - c1[0], b.y - c1[1]]));
    }
    const k = Math.min(10, Math.max(1, Math.ceil(px / 4)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, suma);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let s = 0; s < k; s++) pintarInstante(t + (s / k) * obturador, 1 / k, obturador / k, s);
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(copia);
    gl.bindTexture(gl.TEXTURE_2D, texSuma);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  };
};

/** Prueba de ventanas Liquid Glass que se estiran al viajar y rebotan al frenar. */
export const LiquidGlass: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const pintor = useRef<ReturnType<typeof crearPintor> | null>(null);
  const [listo, setListo] = useState(false);
  const [espera] = useState(() => delayRender("Fuentes del clip Liquid Glass"));

  useLayoutEffect(() => {
    fontsReady.then(() => setListo(true)).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!listo || !ref.current) return;
    pintor.current ??= crearPintor(ref.current);
    pintor.current(frame);
    continueRender(espera);
  }, [listo, frame, espera]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#B00500" }}>
      <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile("liquid-glass/audio.mp3")} />
    </AbsoluteFill>
  );
};
