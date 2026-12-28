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
