---
name: movimiento-y-rebotes
description: Movimiento de animación en Remotion con el rebote justo — rebote de llegada con aplastamiento, entradas y salidas, golpes, latidos, respiración y ritmo, sólido y nunca gelatinoso. Úsala siempre que se pidan rebotes, squash and stretch, que algo "se sienta vivo", "con peso" o "menos robótico", easing o springs, o cuando una animación de Remotion se vea tiesa, gelatinosa o congelada, aunque no nombren la técnica.
---

# Movimiento y rebotes

El movimiento debe sentirse sólido: las cosas tienen peso, llegan y se quedan. El rebote es un acento. Si todo rebota, nada se nota.

## Kit

Copia `assets/kit/` a `src/<video>/kit/`. Si otra skill de este grupo ya puso `config.ts` y `anim.ts`, son los mismos: no los pises. Todo sale de `useCurrentFrame()`. No uses transiciones ni animaciones CSS, porque en el render no se sincronizan con los frames.

## Qué usar

| Quiero que… | Función | Valores que funcionan (30 fps) |
|---|---|---|
| un objeto se mueva o cambie | `solid(frame, [a, b])` | 14 a 26 frames |
| un personaje llegue con rebote | `hop(frame, at)` | 10 frames en el aire, 10 aplastado, 34 px de alto, 7 % de aplaste |
| aparezca un detalle | `popIn(frame, at, dur)` | 6 a 10 frames |
| algo entre deslizándose | `ramp` con `EASE_OUT` | 5 a 9 frames |
| algo salga | `ramp` con `EASE_IN` | 5 a 8 frames, más rápido que la entrada |
| algo viaje entre escenas | `glide` | 20 a 24 frames |
| algo reaccione a un toque | `1 + bump(frame, at)` | 16 frames, 30 % |
| algo pida atención | `1 + pulse(frame, from)` | cada 26 frames, 7 % |
| un personaje respire | `breathAt(frame, seed)` | una `seed` distinta por personaje |

## Rebote de llegada

```tsx
<g transform={`translate(${x} ${piso})`}>
  <g transform={hop(frame, 62)}>
    <g transform={`scale(${escala})`}>…</g>
  </g>
</g>
```

El origen del grupo tiene que estar en el piso. Si está en el centro, el personaje se aplasta hacia arriba y parece flotar. Mira `references/rebote-llegada.jpg`.

- Máximo uno por escena, cuando el personaje llega o se sienta.
- Ninguno en momentos tristes o de espera: quita seriedad.
- Dispáralo 2 o 3 frames antes de que la cámara frene, para que caiga con ella.
- Si lleva algo en la mano que se mueve aparte, no lo hagas rebotar: la mano se despega.

## Reglas que hacen la diferencia

- **Ya hay movimiento en el frame 0.** En redes el primer cuadro decide si se quedan. Arranca la acción a medias, no desde quieto.
- **Nadie se congela.** Mientras esperan, los personajes respiran y hacen un gesto mínimo.
- **El contorno no rebota.** En una transformación, el rebote va en posición y escala; la forma se limita a 1 con `Math.min(1, p)` o se deforma de más.
- **Un reloj avanza a golpes.** Redondea al minuto y anima solo el 70 % de cada paso.
- **Los pasos siguen a la distancia.** La caminata se calcula con los píxeles recorridos, no con el tiempo; si no, los pies patinan.
- **Pausa después de lo importante.** Medio segundo quieto deja leer. Más de un segundo sin nada moviéndose parece error.

## Ajustes cuando piden otra sensación

| Piden | Cambia |
|---|---|
| "más rebote" | `hop` a 50 px y aplaste de 0,10; en `solid`, `damping` a 16 |
| "más serio" | quita `hop`, `damping` a 32 |
| "más rápido" | acorta ventanas 20 a 30 %; no subas `stiffness` |
| "está gelatinoso" | `damping` a 28 o más, y revisa que no se sumen dos rebotes |

## Revisa

```bash
node <esta-skill>/scripts/hoja.mjs <Composición> hoja.png 6 <at> <at+5> <at+9> <at+13> <at+16> <at+22>
```

Comprueba que en el aire no toque el piso, que al caer los pies queden en su línea y que termine exactamente donde empezó. Las imágenes no muestran el ritmo: pide a la persona que lo vea en Studio.
