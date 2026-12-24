/**
 * La serie de luces colgada arriba de todas las páginas.
 *
 * Es un dibujito de 144 px que se repite de lado a lado, así que cubre un
 * teléfono y una computadora sin medir nada. El cable y los bombillos van en
 * una capa quieta y cada color que titila en la suya.
 */

const ANCHO = 144
const ALTO = 58
/** x, y y color de cada bombillo sobre la curva del cable. */
const BOMBILLOS = [
  [10, 13, '#ff5468'],
  [38, 23, '#ffd166'],
  [72, 28, '#5fd38d'],
  [106, 23, '#5aa9ff'],
  [134, 13, '#ff8fb3'],
] as const

const comoFondo = (dentro: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${ANCHO}' height='${ALTO}' viewBox='0 0 ${ANCHO} ${ALTO}'>${dentro}</svg>`,
  )}")`

const CABLE = comoFondo(
  `<path d='M0 5Q72 47 ${ANCHO} 5' fill='none' stroke='#0a1f16' stroke-width='2.2'/>` +
    `<path d='M0 4.4Q72 46.4 ${ANCHO} 4.4' fill='none' stroke='#4e7f5e' stroke-width='1'/>` +
    BOMBILLOS.map(
      ([x, y, c]) =>
        `<g transform='translate(${x} ${y})'><rect x='-2.6' y='-3' width='5.2' height='5.4' rx='1' fill='#23513a'/>` +
        `<path d='M-3.4 2.4C-5.4 7 -3 12.4 0 14C3 12.4 5.4 7 3.4 2.4Z' fill='${c}'/>` +
        `<ellipse cx='-1.4' cy='6' rx='0.9' ry='2.2' fill='#fff' opacity='.7'/></g>`,
    ).join(''),
)

const BRILLOS = BOMBILLOS.map(([x, y, c], i) =>
  comoFondo(
    `<defs><radialGradient id='b${i}'><stop offset='0' stop-color='#fff' stop-opacity='.9'/><stop offset='.22' stop-color='${c}' stop-opacity='.8'/><stop offset='1' stop-color='${c}' stop-opacity='0'/></radialGradient></defs>` +
      `<circle cx='${x}' cy='${y + 8}' r='19' fill='url(#b${i})'/>`,
  ),
)

export function Guirnalda() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[4] overflow-hidden" style={{ height: ALTO }}>
      <div className="absolute inset-0 bg-repeat-x" style={{ backgroundImage: CABLE }} />
      {BRILLOS.map((fondo, i) => (
        <div
          key={BOMBILLOS[i][2]}
          className="anima-titila absolute inset-0 bg-repeat-x"
          style={{ backgroundImage: fondo, animationDelay: `${-i * 0.83}s` }}
        />
      ))}
    </div>
  )
}
