---
name: subtitulos-y-voz
description: Voz en off con ElevenLabs y subtítulos grandes sincronizados para videos verticales en Remotion — generar la voz, corregir cómo pronuncia una marca o sigla, regrabar solo una frase, igualar volumen, montar la pista y cortar subtítulos de 2 a 5 palabras. Úsala siempre que un video de Remotion lleve narración, locución o voz en off, subtítulos tipo Reels o TikTok, cuando la voz pronuncie mal algo, o cuando voz, texto e imagen no coincidan.
---

# Subtítulos y voz

La voz manda: se genera primero, se mide y con eso se ajustan escenas y subtítulos. El video también debe entenderse sin sonido.

## 1. Genera la voz (ElevenLabs)

Usa las herramientas de ElevenLabs conectadas. Si no están, deja el video listo sin voz y dilo; no pidas claves en el chat.

1. Lee la guía del modelo `eleven_v4` y elige la voz de la lista de voces, nunca de memoria. Para Latinoamérica filtra por acento.
2. Manda **todo el guion en una sola generación**, para que el tono sea parejo, con pausas y actitud: `[warmly]`, `[short pause]`, `[long pause]`.
3. Pide 2 tomas. Cada generación cobra créditos: no la repitas porque tarde, consulta el estado.
4. Guarda la toma en `assets/voz/`, el flujo y el `voice_id`. Sin ellos no podrás regrabar una frase con la misma voz.

No cambies las palabras del guion sin permiso. Tú no puedes oír el audio: di siempre en qué segundos debe escuchar la persona.

## 2. Mide y monta

```bash
node <esta-skill>/scripts/medir-voz.mjs assets/voz/original.mp3
node <esta-skill>/scripts/montar-voz.mjs voz.json
```

El primero lista cada frase con inicio, fin y volumen. Con eso escribe `voz.json` siguiendo `assets/voz.ejemplo.json`: qué pedazo (`de`, `a`) y en qué segundo del video (`en`). El segundo arma `public/voz.mp3` a −15 LUFS y avisa si dos frases se pisan. Necesita `ffmpeg` instalado.

Empieza el corte unos 0,05 a 0,1 s antes de la palabra y termínalo en la pausa, para no comerte letras. No aceleres ni estires la voz: mueve las escenas.

En la composición:

```tsx
import { Audio } from "@remotion/media";
<Audio src={staticFile("voz.mp3")} />
```

## 3. Corregir una palabra o una marca

1. Escribe el nombre **como debe sonar**: "MJS" → "Em-Yi-Es". Confirma la pronunciación con la persona si hay dos posibles ("yi" o "yei").
2. Genera un bloque corto que incluya la frase y la siguiente, con la misma voz, modelo y etiquetas. Una palabra sola suena distinta.
3. Mide la toma nueva y usa solo la frase corregida, como otra entrada en `tomas`.
4. Iguala el volumen: `ganancia` = volumen de la frase original menos el de la nueva.
5. Los subtítulos siguen con la escritura correcta ("MJS"), no con la fonética.

La transcripción de ElevenLabs sobre un audio suyo puede devolver el guion que escribiste, etiquetas incluidas. No la uses como prueba de que pronunció bien.

## 4. Subtítulos

Copia `assets/kit/` a `src/<video>/kit/`. Si otra skill de este grupo ya puso `config.ts` y `anim.ts`, son los mismos: no los pises. Hacen falta `@remotion/google-fonts`, `@remotion/layout-utils` y `@remotion/media` (con `npx remotion add`).

Saca el frame de cada palabra de los `words` que devuelve la generación:

```bash
node <esta-skill>/scripts/palabras-a-frames.mjs voz.json original palabras.json
```

Corta los bloques con esos frames:

```ts
export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 42, lines: ["Julián almorzaba", "aquí"] },
  { from: 42, to: 81, lines: ["todos los días."] },
];
```

- De 2 a 5 palabras por bloque, uno o dos renglones, cortados donde se respira.
- Cada bloque entra con su primera palabra y dura hasta el siguiente. Ninguno por menos de 20 frames.
- Lo que da el golpe va solo: "Un martes" / "no volvió."
- El primero está completo en el frame 0, porque suele ser la portada.
- `<Subtitles items={SUBTITLES} />` va fuera de lo que mueve la cámara y no tapa al objeto principal.
- Zona segura en 1080x1920: 250 px arriba, 400 abajo, 120 a los lados. Ahí van los botones de la red.

Mira `references/subtitulos.jpg` para el tamaño y la posición.

## 5. Antes de entregar

- Volumen final entre −16 y −14 LUFS, sin picos sobre −1 dB.
- El audio dura lo mismo que el video.
- Lista los segundos donde hay empalmes o nombres propios, para que la persona los escuche.
- Si es publicidad, recuérdale confirmar que su plan de ElevenLabs permite uso comercial.

En la nube, si las fuentes de Google no cargan al renderizar, usa el Chromium completo: `--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing`.
