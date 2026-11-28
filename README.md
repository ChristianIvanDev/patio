# Patio

**¿Para qué sirve programar?** Seis actividades para descubrirlo jugando. Están pensadas para que un alumno las pruebe en un minuto y para que mamá o papá vean qué se aprende en clase. En cada una, el código está a la vista y cambia cuando tú cambias algo.

🔗 **Probar:** https://christianivandev.github.io/patio/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portada-oscuro.png">
  <img alt="La portada de Patio con las seis actividades en tarjetas" src="docs/portada-claro.png">
</picture>

## Las actividades

| | Actividad | Qué se ve |
| --- | --- | --- |
| 🎮 | **Cambia el juego** | Un nivel de plataformas que con las reglas normales no se puede ganar. Se cambian la gravedad, el salto, la velocidad, la fricción, el tamaño y los saltos en el aire mientras se juega, y cada control es una línea de código que se resalta al cambiar. |
| 🤖 | **Programa al robot** | Ocho niveles con bloques: avanzar, girar, repetir, mientras y si. El mismo programa aparece en Python, con la línea que se ejecuta resaltada. Hay estrella dorada si se resuelve con pocos bloques. |
| 🎨 | **Arte con código** | Una tortuga que solo avanza y gira. Con repeticiones, ángulo y crecimiento salen espirales, flores y estrellas, junto con el programa de Python (turtle) que dibuja lo mismo. La imagen se puede guardar. |
| 🧱 | **Arma tu obby** | Un editor de cuadrícula para dibujar un nivel, probarlo ahí mismo, compartirlo con un enlace y llevarlo a Roblox Studio con un script de Luau que lo construye. |
| 🧮 | **Programar para la vida real** | «¿Cuándo me alcanza?» calcula en cuántas semanas se junta el dinero para algo, con su gráfica. «Reparto justo» divide las tareas de la casa según lo pesadas que son. Las dos muestran su código. |
| 🗺️ | **El camino de un alumno** | Las etapas de las clases (lógica, Python, Roblox y páginas web), con lo que se aprende, lo que se logra y una mini demo en cada una. |

<picture>
  <img alt="Programa al robot: un programa con mientras y si recorriendo un caracol, y el mismo programa en Python" src="docs/robot.png">
</picture>

<img alt="Arte con código: un remolino de colores dibujado con 150 líneas que giran 91 grados" src="docs/arte.png">

<img alt="Arma tu obby: el editor con bloques, pinchos, un trampolín, monedas y la meta" src="docs/obby.png">

<img alt="¿Cuándo me alcanza? en el teléfono" src="docs/movil.png" width="300">

## Cómo está hecho

- **Un motor de plataformas propio.** Es una función pura de paso fijo (60 por segundo) con colisiones separadas por eje. Así se puede probar sin pantalla: la altura del salto coincide con v²/2g, no hay salto automático al mantener la tecla, el doble salto funciona y dos corridas iguales dan lo mismo. Lo usan «Cambia el juego» y el editor de obbys.
- **Un intérprete para el robot.**
  - El programa es un árbol de bloques. El intérprete guarda una foto por acción, y la animación solo recorre esas fotos.
  - Un límite de pasos detiene los `mientras` que no terminan.
  - Las pruebas resuelven los ocho niveles con su solución y comprueban que cabe en la estrella dorada.
- **El código que se muestra es real.**
  - El Python del robot sale del mismo árbol de bloques.
  - El de la tortuga usa `colorsys` con los mismos colores que el lienzo.
  - El script de Roblox lleva el mapa dibujado como texto y un ciclo que crea las piezas. Se revisó con [Lupa](https://github.com/ChristianIvanDev/lupa) y no tiene errores de sintaxis.
- **Enlaces para compartir.** El obby se comprime en el enlace (cada casilla con cuántas veces se repite), así un nivel cabe en una URL corta. El progreso del robot y el último obby se guardan en el navegador.
- **Teclado y táctil.** Flechas o WASD en las plataformas, con botones en pantalla en el teléfono. El editor pinta arrastrando con mouse o con el dedo.

**Pruebas (Vitest):** 53.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
```

---

Hecho por [Christian Ivan Espinoza Gaytan](https://github.com/ChristianIvanDev). Licencia MIT.
