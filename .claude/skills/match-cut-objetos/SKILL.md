---
name: match-cut-objetos
description: Transiciones de video en Remotion donde un objeto se transforma en el siguiente (match cut por transformación, morph de formas SVG) mientras la cámara viaja de lado, sin cortes, fades ni wipes. Úsala siempre que se pida un match cut, un morph, "que un objeto se convierta en otro", escenas conectadas sin cortes, cámara lateral que sigue a un objeto o un logo que se forma a partir de otra cosa, aunque no digan "match cut". Es para motion graphics en SVG dentro de Remotion, no para editar clips grabados.
---

# Match cut por transformación de objetos

Un solo objeto vive todo el video y cambia de forma para llevar de una escena a la otra. Si una transición se ve como fade, wipe o corte seco, está mal hecha: el espectador debe sentir que nunca se cortó.

Mira primero `references/*.jpg`: son transformaciones reales que quedaron bien (mesa → calendario, reloj → ruta, sello → barras → silla, silla → letras).

## 1. Diseña la cadena antes de programar

Haz una tabla y muéstrasela a la persona:

| Escena | Objeto que sale | Objeto que llega | Por qué se parecen |
|---|---|---|---|

- El objeto tiene que ser protagonista en las dos escenas: la mesa donde come, el calendario que pierde hojas.
- Busca parecido de silueta: rectángulo → rectángulo, círculo → círculo, alto y delgado → alto y delgado. Si no se parecen, mete un paso intermedio (plato → sello → reloj).
- Un detalle puede volverse parte de lo siguiente: el minutero del reloj se estira y termina siendo la línea de la ruta.
- Entre escenas se viaja con cámara. Dentro de una misma escena, y en el cierre, la cámara se queda quieta.

## 2. Copia el kit

Copia `assets/kit/` a `src/<video>/kit/`. Si otra skill de este grupo ya puso `config.ts` y `anim.ts`, son los mismos archivos: no los pises, pueden tener los colores de la marca. Hace falta `@remotion/paths` (instálalo con `npx remotion add @remotion/paths`).

| Archivo | Para qué |
|---|---|
| `config.ts` | Tamaño, fondo y color de las formas |
| `shapes.ts` | Contornos que se transforman limpio |
| `morph.ts` | `createMorph(escenas, estados)`: objeto y cámara |
| `MorphLayer.tsx` | `World`, `Stage` y `MorphLayer` |

`assets/Ejemplo.tsx` es un video mínimo que ya funciona. Úsalo como plantilla.

## 3. Define los estados en un solo archivo

Exporta `morph` desde `estados.ts`. Cada estado dice su escena, sus contornos, su posición y la ventana `[inicio, fin]` en la que el anterior se convierte en él. Si cambia de `scene`, el viaje y la cámara salen solos.

Tiempos que se sienten bien a 30 fps:
- Cada cambio dura de 18 a 26 frames y termina cuando empieza la frase siguiente.
- La cámara sale 3 frames después que el objeto y frena 1 después. Con más retraso, el objeto se pega al borde.
- Entre un cambio y otro deja al menos 15 frames para que el objeto se entienda.

## 4. Elige la forma correcta

La clave es que las dos formas tengan los mismos puntos, en el mismo orden y empezando en el mismo lugar. No interpoles paths dibujados a mano.

| Caso | Usa |
|---|---|
| Rectángulos, círculos, sellos entre sí | `roundedRect`, `circle`, `stampShape` |
| Barras, patas, letras, tiras | `ribbon(ladoA, ladoB)` |
| Una pieza que se parte en varias | `from` con `stampSlice` o `ribbon`, una por cada pieza de llegada |
| Algo recto que termina en curva o en U | `bends` con `bend(desde, hasta, separación)` |

Para texto o logo, saca los contornos reales de la fuente o del SVG y parte cada letra en dos lados. La cantidad de piezas de salida y de llegada debe coincidir.

## 5. Arma la composición

Orden dentro del `<svg>`: `World` → un `Stage` por escena → `MorphLayer` al final → lo que deba tapar al objeto. Los subtítulos van fuera de `World`.

- `MorphLayer` se monta una sola vez. Dentro de una escena se desmontaría y la transformación se rompe.
- Los detalles (números, texto, íconos) van como hijos de `MorphLayer`: salen antes de que el contorno empiece a cambiar y entran cuando ya llegó.
- Lo que rodea al objeto ya está puesto cuando la cámara llega. No lo hagas aparecer.
- Si alguien sostiene el objeto, calcula la mano con `morph.objectAt(frame)`. Mientras el objeto viaja, deja la mano quieta en el punto de llegada.

## 6. Revisa

```bash
node <esta-skill>/scripts/revisar-morphs.mjs src/<video>/estados.ts <duración>
node <esta-skill>/scripts/hoja.mjs <Composición> hoja.png 6 <frames…>
```

El primero encuentra contornos cruzados, objetos que se salen de cuadro y tiempos malos. No detecta una pieza encima de otra ni si algo se ve feo. Por eso siempre haz la hoja con inicio, tres puntos intermedios y final de cada cambio, y mírala.

## Problemas que ya resolvimos

| Se ve | Causa | Arreglo |
|---|---|---|
| La forma se tuerce como un moño | Los lados de las tiras van en distinto sentido | Define salida y llegada en el mismo orden (las dos arriba-abajo o las dos izquierda-derecha) |
| Se adelgaza a la mitad | Giro en U punto a punto | `bend` |
| La pieza da una vuelta entera | Lados invertidos | Intercambia los dos lados en ambas formas |
| Una letra pisa a la vecina | Las piezas se doblan muy juntas | Sube la separación de `bend`: 100 a 170 px |
| Pasa por la cara de un personaje | Trayecto recto | `lift: 270` para que pase por encima |
| Un letrero queda tapado | El objeto cruza el texto | Cambia la `y` de llegada o usa `lift` |
| Se siente en dos tiempos | Primero se mueve y luego cambia | Un solo estado con las dos cosas |

Si una transformación falla tres veces, para, muestra la imagen y propone otro objeto intermedio. Suele ser la pareja de formas, no el código.
