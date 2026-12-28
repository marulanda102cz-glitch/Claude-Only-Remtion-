---
name: personajes-silueta
description: Personajes de silueta plana articulados en SVG para Remotion — sin cara, reconocibles por su forma, que caminan, se sientan, levantan la mano y respiran — y el recurso de lleno y vacío (relleno = está, solo contorno = se fue). Úsala siempre que se pidan personajes, siluetas, muñecos, gente caminando o sentada en un motion graphic, animar personas sin fotos ni ilustraciones, o mostrar que alguien desaparece, se va o falta, aunque no digan "silueta".
---

# Personajes de silueta

Personajes de un solo color, sin rasgos de cara. Se reconocen por la forma: moño y delantal, gorra y morral. Están hechos de piezas que giran desde sus articulaciones y sirven para todas las escenas.

Mira `references/posturas.jpg` y `references/lleno-y-vacio.jpg` antes de empezar.

## Kit

Copia `assets/kit/` a `src/<video>/kit/`. Si otra skill de este grupo ya puso `config.ts` y `anim.ts`, son los mismos: no los pises. De `assets/ejemplos/` copia a `src/<video>/personajes/` solo lo que se parezca a lo que necesitas.

| Archivo | Trae |
|---|---|
| `kit/rig.tsx` | `Piece`, `Ink`, `Limb` (brazo o pierna que llega a un punto) y `Silhouette` |
| `kit/Person.tsx` | Cuerpo neutro y posturas `seated`, `standing`, `walking`, `mixPose` |
| `ejemplos/ClienteGorra.tsx` | Persona con gorra, visera y morral |
| `ejemplos/Duena.tsx` | Mujer con moño y delantal, de perfil y de espaldas |
| `ejemplos/Muebles.tsx` | Silla y mesa que encajan con `seated` |

## Diseña uno nuevo

1. Escoge **dos rasgos grandes que cambien el contorno**: un sombrero, una mochila, una barriga, un bastón. Un detalle interior no cuenta porque a tamaño de celular no se ve.
2. Si el cuerpo es normal, usa `Person` con `hat`, `back`, `strap` y `build` (0,86 delgado, 1,12 ancho). Si es distinto, arma uno propio con `Limb` y `Piece`, como `Duena.tsx`.
3. Haz la prueba del contorno: ponlo vacío, al lado de los otros. Si no se distinguen, exagera los rasgos.

Los que hacen de multitud van sin accesorios, con `build` y `seed` distintos para que no parezcan copias.

## Muévelo

- El origen es el piso, bajo la cadera. Manos relativas a la cadera; pies relativos al piso. `Limb` calcula codo y rodilla.
- Para cambiar de postura usa `mixPose(a, b, p)`. No muevas articulaciones sueltas.
- Para caminar pasa a `walking` la distancia recorrida dividida por la escala; si usas el tiempo, los pies patinan.
- Para que mire al otro lado usa `scale(-1 1)`. Para girar anima esa escala con un coseno en 5 o 6 frames.
- Levanta la mano con el brazo de atrás: el de adelante tapa la cara.
- Para sostener algo, calcula la mano desde la posición del objeto.
- Todos respiran con `breathAt`. Ninguno queda quieto del todo.

## Lleno y vacío

**Relleno = está. Solo contorno = se fue, o ahí se pierde.** Úsalo solo para eso: si también adorna, deja de significar.

```tsx
const gone = ramp(frame, [105, 118]);
<Silhouette cut={gone > 0 ? { axis: "y", at: -700 + gone * 730 } : undefined}>
  <ClienteGorra pose={pose} />
</Silhouette>
```

- `axis: "y"` escurre lo lleno hacia los pies. `axis: "x"` lo pierde al cruzar una línea, por ejemplo una puerta.
- El que se va deja de hacer gestos: queda quieto y respira.
- Con el grupo escalado usa `outline={10 / escala}`, para que el trazo tenga el mismo grosor en todas las escenas.
- Un objeto se vacía igual: un círculo del color de fondo que crece desde su centro.

## Problemas que ya resolvimos

| Se ve | Arreglo |
|---|---|
| Puntitos dentro del contorno vacío | Huecos entre piezas: sube `CLOSE` en `rig.tsx` |
| Dos formas del mismo color se funden | Borde del color de fondo entre ellas; `Piece` ya lo pone |
| La mano tapa la cara | Usa el brazo de atrás o baja la mano |
| Las dos piernas dejan una astilla | Separa más los pies o ponlos casi iguales |
| La cuchara o el plato atraviesa la mesa | Cambia el orden de dibujo: persona, mesa, objeto |

Revisa con `node <esta-skill>/scripts/hoja.mjs <Composición> hoja.png 5 <frames…>` y amplía una imagen a tamaño real: los huecos pequeños no se ven en la hoja.
