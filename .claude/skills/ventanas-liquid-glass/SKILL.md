---
name: ventanas-liquid-glass
description: Motion graphics estilo Apple en Remotion con ventanas de vidrio líquido (Liquid Glass) que doblan el fondo, se estiran al moverse rápido y rebotan al frenar; texto minimalista que cae en escalones con la cámara siguiéndolo; una gota redonda que se expande y se convierte en interfaz; acercamientos y alejamientos para entrar a la siguiente escena. Úsala siempre que se pida estilo Apple o iOS, Liquid Glass, vidrio, cristal, glassmorphism animado, ventanas o tarjetas que rebotan, algo que se expande y se vuelve interfaz, texto escalonado o zooms entre escenas, aunque no nombren el efecto.
---

# Ventanas Liquid Glass

Una sola toma: la cámara recorre un mundo continuo y el vidrio lleva de una escena a la otra. Limpio y con aire, como un anuncio de Apple. Lo único exagerado es el rebote.

Mira primero `references/*.jpg`. El video completo que salió de aquí está en `src/liquid-glass/` si el repo aún lo tiene.

Aquí el vidrio **sí** tiembla. La regla de `movimiento-y-rebotes` ("sólido, nunca gelatinoso") vale para objetos y personajes, no para estas ventanas.

## 1. Escribe el recorrido

| Escena | Qué se lee o se ve | Cómo se pasa a la siguiente |
|---|---|---|
| Texto solo | 2 o 3 líneas de 1 a 3 palabras | La gota que hace de punto final se expande |
| Interfaz | Una idea: calendario, barras, lista corta | Latigazo de cámara, o zambullida por un círculo |
| Cierre | Logo en forma de ícono y una pastilla | La cámara se aleja |

- Varía el paso entre escenas. No uses dos veces seguidas el mismo.
- Lo que muestre cada ventana tiene que ser cierto para el negocio. No inventes cifras ni servicios.

## 2. Copia el kit

Copia `assets/kit/` a `src/<video>/kit/` y `assets/fonts/` a `public/fonts/`. Hace falta `@remotion/fonts`. Este kit no usa `config.ts` ni `anim.ts` de las otras skills y puede convivir con ellos.

| Archivo | Para qué |
|---|---|
| `guion.ts` | Los tipos de todo lo que se configura, explicados |
| `VidrioLiquido.tsx` | El componente: `<VidrioLiquido guion={guion} />` |
| `dibujo.ts` | `cascada` (texto), `luces` (fondo), `texto`, `golpe`, `tramo`, `entre` |
| `fisica.ts` | Los resortes. `REBOTE` controla cuánto rebota |
| `vidrio.ts` | El vidrio. Casi nunca hay que tocarlo |

`assets/Ejemplo.tsx` es un video de 7 segundos que ya usa todo. Cópialo como plantilla y cambia textos, colores y ventanas. Audio, voz y subtítulos van como hermanos de `VidrioLiquido`, encima.

## 3. Reglas del guion

- **Tiempos en segundos y 60 fps.** A 30 el rebote se ve a saltos.
- **Ventanas:** de 1 a 4. Las que coinciden en lugar y tamaño se ven como una sola, y al separarse se despegan como gotas. Para que una ventana se divida, ponlas juntas desde el principio.
- **Gota a interfaz:** una clave de 58 x 58 donde termina la frase, y 0,6 s después otra con el tamaño grande. El contenido entra 0,14 s después de abrir.
- **Pastilla:** espera dentro de la ventana y sale 0,25 s más tarde.
- **Latigazo:** marca `impulso` en la ventana y mueve la cámara 0,02 s después con ritmo 17. La distancia entre escenas es de 1300 px o más.
- **Acercamiento:** cámara a 3 sobre la gota durante unos 0,35 s, y luego a 1 cuando se abre.
- **Zambullida:** cámara a 15 y ritmo 9,5 hacia un círculo, con `portales` y `cortes` en el mismo segundo, 0,5 s después de empezar. El color del portal es el fondo de la escena siguiente. Lo de después del corte vive lejos (x de 10000), para que las escenas no se mezclen.
- **Alejamiento:** cámara a 0,72 con ritmo 13, y algo grande atrás que se entienda solo al alejarse.
- **Texto:** 168 px, letra 700, cada línea unos 70 px más a la derecha. Empieza la primera en -0,2 s, para que el primer cuadro ya se mueva, y deja unos 0,5 s entre líneas. La cámara baja con cada una con ritmo 9.
- **Deja leer:** cada interfaz quieta al menos 1,2 s después del rebote.

## 4. Que se vea Apple

- Fondo casi liso con `luces` detrás de cada ventana. Sobre un color plano el vidrio parece plástico.
- Al abrirse la ventana el texto se va (`sale` en `cascada`). Letras a medio tapar se ven sucias.
- Un color de marca por escena y texto blanco sobre el vidrio. En `tintes`, tapa entre 0,5 y 0,72; con 0,97 la gota se ve sólida.
- Letra de peso 700 o menos en títulos. Nada de contornos ni filas de texto detrás de la información; una palabra repetida solo en el cierre y en tono suave.

## 5. Ajustes cuando piden otra sensación

| Piden | Cambia en `REBOTE` |
|---|---|
| "más rebote" | `viaje.amortigua` 0,45 y `estiron.max` 0,36 |
| "más suave" o "más serio" | `viaje.amortigua` 0,75, `estiron.amortigua` 0,4 y `panza.max` 40 |
| "tiembla mucho rato" | sube `amortigua` de `estiron` y `panza` a 0,35 |
| "más rápido" | sube `viaje.ritmo` a 16 y acorta las pausas |

## 6. Revisa y exporta

```bash
node <esta-skill>/scripts/hoja.mjs <Composición> hoja.png 8 <frames…>
TRAMOS=/tmp/tramos node <esta-skill>/scripts/exportar.mjs <Composición> <total de frames> video.mp4 public/<video>/audio.mp3
```

En la hoja mira el frame 0, cinco puntos de cada transición y cada escena ya quieta. Revisa que nada se corte a los lados, que el corte quede tapado y que el texto se lea.

En la nube no hay GPU: 14 segundos tardan unos 15 minutos. Corre la exportación en segundo plano. Si se corta, repite el mismo comando y retoma; si cambiaste el video, usa otra carpeta en `TRAMOS`. En un computador normal, `npx remotion render <Composición> --gl=angle` basta.

## Problemas que ya resolvimos

| Se ve | Causa | Arreglo |
|---|---|---|
| Pantalla negra o error de WebGL2 | Falta la opción de gráficos | `--gl=angle`, o `--gl=swangle` sin GPU |
| Asoma una gota antes de tiempo | Espera muy cerca y la cámara está alejada | Ponla más arriba en `inicio` y en `cortes`: y de -1700 |
| Se asoma la escena vecina | Escenas muy juntas | Sepáralas más de una pantalla |
| La ventana se dobla sobre sí misma | Va muy rápido para su tamaño | Baja `panza.max` |
| El texto se corta a los lados | Bloque más ancho que la pantalla | A 1,14 de acercamiento caben unos 940 px |
| Colores lavados en el celular | Video exportado en rango completo | Usa `exportar.mjs`, que lo convierte |
