---
name: motion-graphics
description: Guía de motion graphics de Snow para Remotion, con sus indicaciones de edición y el estilo Apple (Liquid Glass). Ventanas de vidrio que rebotan al moverse rápido, texto minimalista en escalones con la cámara siguiéndolo, una forma redonda que se expande y se vuelve interfaz, acercamientos y alejamientos entre escenas, y transiciones que no se repiten. Úsala siempre que se pida un motion graphic o motion graphics, un video animado para MJS o un cliente, estilo Apple o iOS, Liquid Glass, vidrio, cristal, glassmorphism animado, ventanas o tarjetas que rebotan, variar las transiciones, texto escalonado o zooms entre escenas, aunque no nombren el efecto.
---

# Motion graphics

Una sola toma: la cámara recorre un mundo continuo y cada escena lleva a la otra. Limpio y con aire, como un anuncio de Apple.

- **Este archivo:** las indicaciones de Snow, el recorrido y las transiciones. Se lee siempre.
- **`references/estilo-apple.md`:** cómo se hace el vidrio, con kit, tiempos, ajustes, exportación y errores resueltos. Léelo antes de programar en ese estilo, que es el de siempre si no piden otro.

Si piden otro estilo, siguen valiendo las indicaciones y las transiciones, sin el vidrio. Para objetos que se transforman usa también `match-cut-objetos`, para personajes `personajes-silueta` y para la voz `subtitulos-y-voz`.

## Lo que pidió Snow

Estas son sus indicaciones de edición. Valen para todos los motion graphics. Las nuevas se agregan aquí.

1. Ventanas de vidrio como las de Apple, que **rebotan** cuando se mueven rápido entre transiciones.
2. **Acercamientos y alejamientos** para introducir la siguiente escena.
3. En las escenas de solo texto, minimalistas, el texto cae **de arriba hacia abajo en escalonado y la cámara lo sigue**.
4. Una forma **redondeada**, no un cuadrado literal, se expande y se convierte en una interfaz con información.
5. **No repetir la misma transición.** En un video usó tres veces el acercamiento a la gota y pidió variar. Cada cambio de escena lleva una distinta (ver "Transiciones").

## Escribe el recorrido

| Escena | Qué se lee o se ve | Cómo se pasa a la siguiente |
|---|---|---|
| Texto solo | 2 o 3 líneas de 1 a 3 palabras | La gota que hace de punto final se expande |
| Interfaz | Una idea: calendario, barras, lista corta | Latigazo de cámara, o zambullida por un círculo |
| Cierre | Logo en forma de ícono y una pastilla | La cámara se aleja |

- Elige para cada paso una fila distinta de "Transiciones" y anótala en el recorrido antes de programar. Ninguna se usa dos veces en el video, aunque cambien los colores o el contenido.
- Lo que muestre cada ventana tiene que ser cierto para el negocio. No inventes cifras ni servicios.

## Transiciones

| Transición | Cómo se ve | Cómo se hace |
|---|---|---|
| Gota | Cae como punto final, la cámara se acerca y se abre en ventana | "Gota a interfaz" y "Acercamiento", en `estilo-apple.md` |
| Latigazo de lado | Ventana y cámara salen disparadas a la derecha | "Latigazo", en `estilo-apple.md` |
| Latigazo hacia arriba | Igual, pero la escena siguiente está encima | Escenas a 2100 px en vertical, con el cambio de fondo a mitad de camino |
| Zambullida | La cámara entra por un círculo que llena la pantalla | "Zambullida", en `estilo-apple.md` |
| Sube y empuja | La ventana llega desde abajo y saca el texto por arriba | `inicio` unos 1900 px más abajo; `cascada` con `sube` de 900 y `sale` 0,12 s después de la clave |
| Se encoge a un punto | La cámara se aleja y la escena termina siendo el punto de la frase siguiente | Portal con `cierra`, `radio` 28 y corte 0,42 s después; cámara a 0,16 con ritmo 10. Tras el corte, `empuje: 0` y un círculo del mismo tamaño que salta a su lugar |
| Entran por los costados | Las tarjetas llegan una por cada lado y frenan rebotando | Esperan a 1500 px a cada lado; claves con 0,07 s de diferencia |
| Crece o se parte | La misma ventana se agranda, o se separa en dos | Otra clave con más alto; dos ventanas juntas que toman lugares distintos |
| Caída al cierre | Todas bajan y se funden en el logo | Escena 2400 px más abajo, claves con `impulso` y cámara con ritmo 13 |

Un ejemplo con todas está en `src/mjs-gimnasios-vidrio/`, si el repo lo tiene.

## Antes de entregar

1. Recorre los cambios de escena uno por uno y confirma que ninguno se parece a otro.
2. Repasa la lista de "Lo que pidió Snow" y comprueba cada punto en el video.
3. Revisa los cuadros y exporta como dice `references/estilo-apple.md`.
