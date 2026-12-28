# Claude-Only-Remtion-

## Uso

```bash
npm install
npm run dev                             # abre Remotion Studio
npx remotion render Promo out/promo.mp4 # exporta el video
npm run audio                           # regenera la música y los efectos
```

## Promo de 30 segundos

Todo lo que cambia entre productos (marca, textos, colores, tiempos y sonidos) está en
`src/promo/config.ts`. Después de cambiar textos o tiempos, ejecuta `npm run audio` para que
los clics de tecleo y los efectos sigan sincronizados.

## El balde (20 segundos)

```bash
npx remotion render Balde out/el-balde.mp4 --pixel-format=yuv420p --color-space=bt709
node .claude/skills/subtitulos-y-voz/scripts/montar-voz.mjs assets/balde/voz.json  # rearma la voz
node scripts/make-balde-audio.mjs                                                 # rearma música y efectos
```

Los textos y tiempos están en `src/balde/timing.ts`. El nombre MJS del cierre es provisional: se cambia
en `Name`, dentro de `src/balde/Bucket.tsx`.
