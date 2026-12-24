# dos ositos

Web-regalo de osito (Armando) para osita (Jennifer). Se publica en GitHub Pages
el **24 de agosto de 2026**, dos años de haberse conocido. Ver `PLAN.md`.

## Stack

Vite 8 · React 19 · TypeScript 7 · Tailwind 4 (config en CSS, no en JS) ·
Motion · React Router 7 en modo hash.

## Reglas del proyecto

**Idioma.** Todo en español de Nicaragua, con *vos* («contame», «acordate»,
«tenés»). Los nombres de variables, funciones y archivos también van en español;
es el idioma del proyecto, no una traducción.

**Privacidad — lo más importante.** Nada de `private/` llega jamás al
repositorio. El material sensible (chats, frases del juego, cartas) se publica
cifrado con AES-GCM vía `scripts/cifrar-contenido.mjs` y se abre en el navegador
con `src/lib/cripto.ts`. Antes de cualquier commit, verificar que no se coló
contenido del chat en claro dentro de `src/` **ni dentro de `scripts/`**, que se
publica igual. Los bancos de dibujo son justo donde más tienta copiar contenido
de verdad para probar con datos reales: van con relleno de los mismos largos, y
ya pasó una vez con la carta. `npm run revisar` no lo va a pillar.

**Ninguna frase real de la conversación vive en `src/`.** Las conversaciones de
los momentos están en `private/publicable/chats.json`, con el id del momento como
llave; en `src/content/momentos.ts` solo queda la ficha (`chat: { mensajes, fuente }`)
y `ChatCifrado` las descifra en el teléfono. Lo que sí va en claro son los
relatos y las notas: son la voz de Armando contando, no citas de ella.

**El frasco de mensajitos también va cifrado**, y no por ser de ella sino porque
la mitad son mensajes textuales que él le mandó: `private/publicable/frasco.json`
→ `public/cifrado/frasco.enc`. En `src/content/mensajitos.ts` solo quedan las
reglas y los textos de la pantalla. Si alguna vez hay que agregar mensajitos, van
al JSON de `private/`, nunca al archivo de `src/`.

**En claro no se nombra a nadie más que a ellos dos.** Los relatos, notas, pies
de foto y `alt` van sin cifrar, así que ahí los terceros se mencionan por
parentesco: «mi hermanita», «su amiga», «un amigo», «mi primo». Nunca el nombre
de las hermanas ni de los amigos. Dentro de los chats cifrados sí aparecen tal
cual salieron del export, y ahí se quedan.

**Las frases del juego van emparejadas en su forma de escribir.** Armando
escribe en minúscula, abrevia («m», «t», «q», «cn», «vdd») y se come tildes;
Jennifer empieza en mayúscula, escribe completo y tildea. Sin emparejar eso, «¿quién
dijo esto?» se resuelve con la primera letra. `scripts/preparar-juego.mjs` aplica
la tabla de `private/juego-normalizacion.json` (abreviaciones, ortografía,
interrogativas, nombres propios y correcciones frase por frase) y avisa si queda
alguna fuga. **Los dedazos, las risas y los alargues no se tocan nunca**: eso es
lo gracioso y está repartido entre los dos. La primera pantalla del juego lo
explica — normalizar callado sería trampa.

**Las fotos también van cifradas, todas.** `fotos-originales/` (crudo, ignorado)
→ `npm run fotos:optimizar` → `private/media/` (AVIF, ignorado) → cifrado →
`public/cifrado/media/`, que es lo único que se sube. Nunca escribas fotos en
`public/media/`: eso las publica en claro y `npm run revisar` se cae si aparece
algo ahí. Los nombres publicados son opacos, el índice va cifrado, y en
`src/content/` las fotos se referencian por su nombre lógico sin extensión
(`{ src: 'momento9-1', alt: '…' }`). En el navegador las abre `<FotoCifrada>`.

**La música de fondo del juego va cifrada también, y en el mismo lote que
las fotos.** `musica-original/` (crudo, ignorado) → `npm run musica:preparar`
→ 64 kbps en mono dentro de `private/media/musica/` → cifrado →
`public/cifrado/media/`. Comparte la sal con las fotos aposta: así el teléfono
deriva la llave una sola vez para todo. Como el repositorio es público, subir
cuatro canciones enteras en claro no es una opción; y como una canción cifrada
se baja y se descifra entera antes de sonar, la siguiente se va bajando
mientras suena la de ahora. **El nombre del archivo es lo único que las
identifica**: `preparar-musica.mjs` les borra los metadatos al convertirlas.

**La única excepción: los tres retratos de los peluches.** Viven en claro en
`src/assets/peluches/{id}.webp` y viajan en el bundle. Son ellos —no ustedes
dos—, de un panda nadie deduce nada, y el guiño necesita que se asomen al
instante: descifrar antes de aparecer mata la gracia. Son ilustraciones
bordadas generadas a partir de las fotos, no las fotos. Se preparan con
`npm run peluches:preparar`, que toma
`fotos-originales/peluches/{id}-estampado.png`, le limpia el halo verde del
recorte, lo centra y lo achica. **Ninguna otra foto se salta el cifrado.**

**El cifrado corre solo.** Un hook de `PostToolUse` (ver `.claude/settings.json`)
ejecuta `scripts/hook-cifrar.mjs` después de cada edición dentro de
`private/publicable/`, y eso vuelve a cifrar. Tocar `frases-candidatas.json`,
`frases-inventadas.json` o `juego-normalizacion.json` dispara antes
`preparar-juego.mjs`, que es quien escribe `private/publicable/juego.json`. Al tocar ese contenido, incluí
`public/cifrado/` en el mismo commit. Si nada cambió no se cifra de nuevo: cada
pasada usaría sal e IV nuevos y el `.enc` saldría distinto sin motivo.

La frase sale de `.env` (`CLAVE_DOSOSITOS`), que git ignora. **Nunca la escribas
en un archivo que se suba, ni la repitas en la conversación.**

**Separación contenido / código.** Armando toca `src/content/*` y nada más.
Esos archivos son datos con comentarios explicativos, sin lógica. Si algo
necesita que él edite código de verdad, está mal diseñado.

**Fechas.** Siempre a través de `src/lib/tiempo.ts`, que calcula en horario de
Nicaragua (UTC-6). Nunca `new Date().getMonth()` directo: en el teléfono de
alguien con otra zona horaria los contadores se descuadran un día.

**Estética.** Nocturna y sobria de fondo (modo osito azul/dorado, modo osita
ciruela/rosa) para que las flores y las fotos, que sí tienen mucho color, se
lleven el protagonismo. Scrapbook: papel, cinta adhesiva, polaroids torcidas,
letra manuscrita (`fuente-mano`) para lo íntimo y serif (`font-display`) para
los títulos.

**Los colores son personas y cosas.** `--color-girasol`, `--color-rosa-roja`,
`--color-tulipan-violeta`, `--color-hibisco` son las flores de lego y los ramos
reales. `--color-ovi`, `--color-boo-*`, `--color-nico` son sus peluches. No
inventar colores nuevos sin motivo: cada uno significa algo.

**Movimiento.** Generoso pero fluido, y siempre respetando
`prefers-reduced-motion` (ya está resuelto en `index.css`).

**Móvil primero.** Se va a ver sobre todo en el teléfono de ella. Nada se prueba
solo en escritorio.

**Repaso de lo redactado, antes de publicar.** Todo texto nuevo o editado se
pasa por el skill `repasar-textos`, que vive en el repositorio
(`.claude/skills/repasar-textos/`) para que viaje con el proyecto. Se invoca con
`/repasar-textos` sobre los archivos tocados. Es el skill `humanizer` con la
voz de aquí encima; se renombró para que no choque con la copia que Armando
tiene instalada en `~/.claude/skills/`, que es más vieja. Va **después** de
escribir y **antes** de `npm run revisar` y del commit. Qué se repasa, qué no se
toca y cómo suena el español de aquí está en
`.claude/skills/repasar-textos/voz-del-proyecto.md`.

La regla que manda sobre el skill: **las palabras reales de ellos dos no se
reescriben jamás**. Los chats, las frases del juego, las citas del diccionario y
los mensajitos textuales son voz de verdad; ahí los dedazos y los alargues son
el punto. El skill entra sobre los relatos, las notas, los pies de foto y los
textos de pantalla, que son la voz de Armando contando.

**La Navidad se pone sola.** Del 1 de diciembre al 15 de enero, por fecha de
Nicaragua (`src/lib/temporada.ts`). Los textos están en `src/content/navidad.ts`
y la carta del sobre en `private/publicable/navidad.json`, con el año como llave:
cada diciembre se agrega la suya, o sale una de respaldo. **El sobre es del
mesiversario, no de la Navidad**: se abre a la medianoche en que empieza el 24.
Para ver otro día en desarrollo: `/?dia=2026-12-24`.

**Las tareas grandes van con ODD**, un documento por función en `odd/tasks/`.

## Comandos

```bash
npm run dev              # servidor local
npm run dev:telefono     # igual, pero abierto a la red (para probar en el teléfono)
npm run build            # compilar
npm run typecheck        # revisar tipos

npm run chat:parsear     # private/chat.txt → datos utilizables
npm run chat:instagram   # private/instagram_export.json → datos utilizables
npm run chat:dia -- 2024-08-25   # la conversación de un día (las dos fuentes)
npm run chat:frases      # genera candidatas para el juego
npm run juego:preparar   # aprobadas + contexto → private/publicable/juego.json
npm run diccionario:preparar # el expediente de cada palabra del diccionario
                         # (dónde nació, curva de uso) y lo cifra
npm run dia:preparar     # el «un día como hoy» de las 366 fechas (uno por mes)
npm run dia:preparar -- --ver 11-24   # qué eligió para ese día
npm run fotos:optimizar  # fotos-originales/ → private/media/ en AVIF, y las cifra
npm run fotos:cifrar     # solo el cifrado (private/media/ → public/cifrado/media/)
npm run musica:preparar  # musica-original/ → 64 kbps mono → private/media/, y las cifra
npm run peluches:preparar # los retratos bordados → src/assets/peluches/ (en claro)
npm run peluches:hoy     # ¿dónde está escondido cada uno hoy? (-- --semana, -- 2026-08-24)
npm run luna:probar      # ¿se puede pasar el nivel del juego de la luna?
npm run luna:mapa        # a qué distancias se puede aterrizar según lo que haya que subir
npm run luna:ver         # fotos del juego andando (necesita npm run dev en otra terminal)
npm run luna:tortuga     # el banco de poses de la tortuga
npm run luna:pista       # el banco del mundo de Boo: pista, bambú, lazos, impulso, desvanecido
npm run luna:cajas       # el banco del mundo de Ovi: cartón, cinta, peluches, la caja cediendo
npm run luna:almohadas   # el banco del mundo de Nico: la almohada y la cobija enredada
npm run luna:cae         # el banco de lo que cae: el apurón y el apagón
npm run luna:llegada     # el banco de la llegada a la luna, cuadro por cuadro
npm run luna:carta       # la carta en tres teléfonos (con relleno, no con el texto)
npm run luna:minimos     # ¿en cuántos pasitos se puede subir cada capítulo?
                         # (de ahí salen los récords de él; -- 2 enseña la ruta)
npm run luna:sonidos     # el banco de los nueve sonidos: los dibuja, los mide, y
                         # comprueba jugando que suenen (y que apagados no suene nada)
npm run luna:peluche     # el cierre del capítulo: el peluche baja de la luna al caparazón
npm run luna:colado      # el banco del pato: sus cuadros, su tamaño y la tortuga en su lomo
npm run luna:cuela       # ¿se cuela donde debe? (mil sorteos por capítulo)
npm run luna:asomo       # el banco del adelanto: la tortuga que se asoma al final de una página
npm run luna:asomo -- --semana   # ¿en qué página se asoma cada día? (o -- 2026-09-14)
npm run luna:puerta      # la luna de la portada en sus seis estados
                         # (necesita npm run dev en otra terminal)
npm run luna:ropero      # la ropita puesta, una por una y todas juntas
npm run luna:vestir      # la pantalla del ropero en el teléfono
npm run iconos:dibujar   # las dos caritas de la pestaña (con y sin gorrito) → public/
npm run navidad:probar   # ¿se pone y se quita el día que toca? (y la nieve)
npm run navidad:ver      # fotos de la Navidad, fijando la fecha (con npm run dev)
npm run secretos:cifrar  # private/publicable/ → public/cifrado/ (corre solo por hook)
npm run revisar          # ¿está todo cifrado y al día? (también antes de build)
```

## Estructura

```
src/content/    ← lo que edita Armando (momentos, playlist, peluches, config)
src/assets/     ← los retratos de los peluches, lo único visual en claro
src/componentes/
src/paginas/
src/lib/        ← tiempo, celebraciones, cripto
scripts/        ← herramientas de línea de comandos
private/        ← IGNORADO POR GIT: material crudo
public/cifrado/ ← lo único que se publica: chats y fotos, cifrados
```
