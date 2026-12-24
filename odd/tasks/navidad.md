# Navidad en la madriguera

**Rama:** `feat/navidad` · **Espejo en Engram:** `odd/navidad/tasks`

## Objetivo
Que del 1 de diciembre al 15 de enero la web entera se ponga navideña sola, y
que el 24 el centro sea el mesiversario (dos años y un mes en 2026).

## Por qué
El 24 de diciembre es Nochebuena y también el 24 de cada mes. La web se ve
sobre todo en el teléfono de ella (Android).

## Alcance
- Temporada automática por fecha de Nicaragua, sin tocar nada al empezar ni al terminar.
- Nieve que cae, se acumula encima de las tarjetas y se barre con dedo o mouse.
- Árbol que se enciende al tocarlo, dos ositos debajo, regalos con las fotos de
  la Navidad de 2025, Santa con sus renos, duendes, gnomo, muñeco de nieve.
- Sobre sellado hasta el 24, con la carta cifrada.
- Jardín: una flor por cada mes de novios, y un capullo para el que viene.
- Las tres fotos quedan también, para siempre, en la línea del tiempo.

## Fuera
- El juego de la luna no se toca. Nada de PWA. Sin sonido.
- Subir a `main`: lo decide Armando.

## Restricciones
Fotos y carta siempre cifradas. Terceros por parentesco. Español con vos.
`prefers-reduced-motion`. Móvil primero. Sin dependencias nuevas.

## Modo de trabajo
- TDD: apagado (no hay corredor de pruebas configurado). Comprobación con
  `navidad:probar` (lógica), `navidad:ver` (pantalla), `typecheck`, `revisar`, `build`.
- RDD: apagado globalmente por el usuario. No se hacen revisiones con recibo.
- Entrega: `exception-ok`. Pronóstico de unas 1.800 líneas. Este repositorio no
  usa pull requests, publica con push a `main`, así que se parte en commits.

## Tareas
- [x] **T1** Temporada y fechas (`src/lib/temporada.ts`, arreglo del 24). Ruta: directa.
- [x] **T2** Nieve que se acumula y se barre. Ruta: escritor delegado (2+ archivos no triviales).
- [x] **T3** Escena del árbol, fotos, adornos y paisaje por página. Ruta: escritor delegado (2+ archivos no triviales).
- [x] **T4** Sobre, carta cifrada y jardín de los meses. Ruta: escritor delegado (2+ archivos no triviales).
- [x] **T5** Repaso de textos, pruebas en pantalla de teléfono y computadora, documentación.

## Criterios de aceptación
1. 30 nov y 16 ene: la web se ve como siempre. 1 dic a 15 ene: navideña.
2. El 23 el sobre está sellado y el 24 a las 00:00 de Nicaragua se abre, sin recargar.
3. El 24 de diciembre de 2026 dice «2 años y 1 mes» y el jardín tiene 24 flores.
4. Barrer quita nieve de verdad y vuelve a acumularse hasta un tope.
5. Sin barra de desplazamiento lateral a 360 px. Sin errores en consola.
6. `npm run revisar` y `npm run build` pasan.

## Evidencia
- **T1** `effa7d5`: `navidad:probar` 26 comprobaciones en verde, `typecheck` limpio.
- **T2**: manto con 12 comprobaciones en verde; en Chrome táctil, una barrida bajó la nieve de 1918 a 1354 y a los 9 s iba por 1663, sin mover la página. Se apagó el «atrás» por arrastre lateral, que sacaba de la web al barrer.
- **T2** quedó en `08dbbd8`.
- **T3**: árbol apagado, encendido y con los tres regalos abiertos, Santa saludando y las siete páginas miradas en captura a 360 y 412 px. `revisar` cuenta 29 fotos (antes 26) porque ya mira también las de `navidad.ts`.
- **T3** quedó en `1739b5a`.
- **T4**: `navidad:ver sobre` pasa de las 23:59 del 23 a las 00:00 del 24 con la página abierta: antes no abre ni pide la carta, después sí, y el jardín llega a 25 flores. Escape cierra. Portada a 360 y 412 px, computadora, movimiento reducido y puerta, sin errores ni baile de lado. `revisar` se cae si falta `navidad.enc`.
- **T5**: páginas, movimiento reducido, sobre y barrido repetidos sin errores ni baile de lado (nieve 1875 → 1301 → 1630). `navidad:probar`, `typecheck`, `revisar` y `build` en verde. Los pétalos se esconden con movimiento reducido. No probado: teléfono real ni Safari.

## Siguiente paso
Publicado en `main` el 23 dic 2026. Falta que Armando lo mire en su iPhone. En diciembre de 2027, la carta de ese año.

## Correcciones de Armando (23 dic, noche)
Ruta: directa, son ajustes de lo ya entendido en T2, T3 y T4.
- [x] **T2** Nieve fina al entrar, y su tope es lo que antes era el arranque. Una tarjeta que reemplaza a otra hereda su nieve: barrida 7 de 180, y al cambiar de año sigue barrida, medido cuadro por cuadro.
- [x] **T3** El paisaje del pie se recortaba en pantallas anchas. Rehecho con alto fijo. `navidad:ver pies` mira el final de ocho páginas a 360, 1366 y 1920 px.
- [x] **T3** El regalo de agosto salió de la portada y vive en el momento `dos-anios`.
- [x] **T4** Jardín cerrado en 24 flores, sin capullo (cambia el criterio 3: 24 y no 25).
- [x] **T4** Carta reescrita con sus indicaciones y aprobada por él.
- [x] **T3** Ícono de la pestaña: las dos caritas, con gorrito del 1 dic al 15 ene (`5092cd8`). Comprobado con tres fechas.
- [x] **T3** La página termina en la nieve, con la firma y la tortuga encima (`278cec7`). `navidad:ver pies` se queja si sobra un píxel debajo.
- [x] **T3** Regalos numerados y en orden, con un globito que dice cuál toca (`bff4391`). `navidad:ver escena` intenta abrir el 3 y el 2 antes del 1.
- [x] Las notas de relleno de la playlist ya no se ven: `porQue` es opcional hasta que Armando las escriba.
