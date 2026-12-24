import { azarFijo } from '@/navidad/piezas'

/**
 * El arbolito de la foto del 24: flaco, de ramas de escarcha, con esferas
 * rojas y doradas, lazos escoceses y una serie de luces de colores.
 *
 * Va en capas separadas. Lo que está quieto se pinta una vez, y cada grupo de
 * luces es su propio svg con la opacidad animada: así el teléfono titila
 * cuatro imágenes ya hechas en vez de volver a pintar las ramas en cada
 * cuadro.
 */

const CX = 200
const PUNTA = 74
const SUELO = 372
const PISOS = 9

/** Cuánto mide de ancho (la mitad) a cada altura. */
const anchoEn = (y: number) => 9 + 74 * ((y - PUNTA) / (SUELO - 30 - PUNTA)) ** 0.92

/** Las ramas: miles de agujas, juntas en un trazo por color. */
const RAMAS = (() => {
  const azar = azarFijo(24112024)
  const tonos = { fondo: '', medio: '', claro: '', escarcha: '' }
  for (let p = 0; p < PISOS; p++) {
    const y = PUNTA + 24 + (p * (SUELO - 52 - PUNTA)) / (PISOS - 1)
    const w = anchoEn(y)
    const ramas = 9 + p * 2
    for (let r = 0; r <= ramas; r++) {
      const t = (r / ramas) * 2 - 1
      const largo = 26 + p * 1.6
      // La rama nace del tronco y se abre hacia abajo
      const x0 = CX + t * w * 0.42
      const y0 = y - 20 + Math.abs(t) * 4
      const x1 = CX + t * w * (0.94 + azar() * 0.12)
      const y1 = y0 + largo * (0.72 - Math.abs(t) * 0.24)
      for (let n = 0; n < 13; n++) {
        const k = n / 12
        const x = x0 + (x1 - x0) * k
        const yy = y0 + (y1 - y0) * k
        const lado = n % 2 ? 1 : -1
        const a = Math.atan2(y1 - y0, x1 - x0) + lado * (0.5 + azar() * 0.5)
        const l = 7 + azar() * 6
        const trazo = `M${x.toFixed(1)},${yy.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`
        if (k > 0.82) tonos.escarcha += trazo
        else if (k > 0.55) tonos.claro += trazo
        else if (k > 0.25) tonos.medio += trazo
        else tonos.fondo += trazo
      }
    }
  }
  return tonos
})()

/** Dónde cuelga cada cosa: [cuánto a la derecha del centro, altura]. */
const ESFERAS: [number, number, 'roja' | 'dorada', number][] = [
  [-6, 118, 'dorada', 6.5], [12, 142, 'roja', 8], [-19, 158, 'roja', 8.5], [22, 184, 'dorada', 7.5],
  [-32, 206, 'dorada', 8], [4, 212, 'roja', 9.5], [38, 232, 'roja', 9.5], [-46, 250, 'roja', 10],
  [-12, 262, 'dorada', 8.5], [22, 278, 'dorada', 8], [56, 288, 'roja', 10], [-60, 302, 'dorada', 9],
  [-30, 312, 'roja', 10.5], [44, 326, 'dorada', 9], [72, 332, 'roja', 9], [-74, 338, 'roja', 9],
]

const LAZOS: [number, number, number, number][] = [
  [-3, 172, 0.78, -10], [33, 206, 0.86, 12], [-34, 230, 0.92, -14], [14, 246, 0.95, 8],
  [-58, 278, 1, -12], [62, 262, 0.9, 16], [6, 300, 1.05, -4],
]

const COLORES = ['#ff5468', '#ffd166', '#5fd38d', '#5aa9ff'] as const

/** Las luces suben enrolladas en espiral, y por eso van por altura. */
const LUCES = (() => {
  const lista: { x: number; y: number; grupo: number }[] = []
  const n = 40
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n
    const y = SUELO - 28 - k * (SUELO - 28 - PUNTA - 22)
    lista.push({ x: CX + Math.sin(i * 1.93) * anchoEn(y) * 0.86, y: y + Math.cos(i * 1.93) * 7, grupo: i % 4 })
  }
  return lista
})()

/** Lo que tarda la luz en llegar hasta arriba. */
export const MS_DE_ENCENDIDO = 2100
const esperaDe = (y: number) => ((SUELO - 28 - y) / (SUELO - 28 - PUNTA)) * MS_DE_ENCENDIDO

function Lazo({ x, y, escala, giro }: { x: number; y: number; escala: number; giro: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala}) rotate(${giro})`}>
      <path d="M-1,1L-10,17L-5,16L-2,20L2,3ZM1,1L9,18L5,16L1,20L-1,3Z" fill="url(#nv-escoces)" />
      <path d="M0,0C-6,-10 -19,-11 -18,-2C-17,7 -7,6 0,0Z" fill="url(#nv-escoces)" />
      <path d="M0,0C6,-10 19,-11 18,-2C17,7 7,6 0,0Z" fill="url(#nv-escoces)" />
      <path d="M-4,-2C-8,-7 -13,-7 -14,-3M4,-2C8,-7 13,-7 14,-3" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
      <ellipse rx="4" ry="4.5" fill="#8f1728" />
    </g>
  )
}

/** Lo quieto: ramas, lazos, esferas y los bombillos apagados. */
export function CuerpoDelArbolito() {
  return (
    <g>
      {/* el tronco y la base */}
      <rect x={CX - 7} y={SUELO - 34} width="14" height="34" fill="#4a2f1c" />
      <path d={`M${CX - 26},${SUELO - 12}H${CX + 26}L${CX + 20},${SUELO + 8}H${CX - 20}Z`} fill="url(#nv-tela)" />

      {/* una sombra verde de fondo, para que no se vea el cielo entre agujas */}
      <path
        d={`M${CX},${PUNTA + 2}C${CX + 20},${PUNTA + 90} ${CX + 50},${SUELO - 90} ${CX + 80},${SUELO - 30}Q${CX},${SUELO - 8} ${CX - 80},${SUELO - 30}C${CX - 50},${SUELO - 90} ${CX - 20},${PUNTA + 90} ${CX},${PUNTA + 2}Z`}
        fill="#0e3323"
      />
      <g fill="none" strokeLinecap="round">
        <path d={RAMAS.fondo} stroke="#123f2b" strokeWidth="2.4" />
        <path d={RAMAS.medio} stroke="#1f6143" strokeWidth="2" />
        <path d={RAMAS.claro} stroke="#3d8a62" strokeWidth="1.7" />
        <path d={RAMAS.escarcha} stroke="#dcebe6" strokeWidth="1.4" opacity="0.92" />
      </g>

      {LAZOS.map(([dx, y, escala, giro]) => (
        <Lazo key={`${dx}-${y}`} x={CX + dx} y={y} escala={escala} giro={giro} />
      ))}

      {ESFERAS.map(([dx, y, color, r]) => (
        <g key={`${dx}-${y}`} transform={`translate(${CX + dx} ${y})`}>
          <rect x="-1.9" y={-r - 2.6} width="3.8" height="3.8" rx="1" fill="#d9a441" />
          <circle r={r} fill={`url(#nv-${color})`} />
          <ellipse cx={-r * 0.34} cy={-r * 0.4} rx={r * 0.26} ry={r * 0.17} fill="#fff" opacity="0.75" transform={`rotate(-30 ${-r * 0.34} ${-r * 0.4})`} />
        </g>
      ))}

      {LUCES.map((l) => (
        <circle key={`${l.x}-${l.y}`} cx={l.x} cy={l.y} r="2" fill={COLORES[l.grupo]} opacity="0.42" />
      ))}
    </g>
  )
}

const ESTRELLA = (() => {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 8.4 : 19
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`
  }
  return `${d}Z`
})()

/** Las luces y la estrella. Encendidas suben una por una, de abajo hacia arriba. */
export function LucesDelArbolito({ encendido, caja }: { encendido: boolean; caja: string }) {
  const clase = 'pointer-events-none absolute inset-0 h-full w-full overflow-visible'
  return (
    <>
      {COLORES.map((color, grupo) => (
        <svg key={color} viewBox={caja} aria-hidden className={`${clase} ${encendido ? 'anima-titila' : ''}`} style={{ animationDelay: `${3 + grupo * 0.9}s` }}>
          <defs>
            <radialGradient id={`nv-luz-${grupo}`}>
              <stop offset="0%" stopColor="#fff" />
              <stop offset="16%" stopColor={color} />
              <stop offset="42%" stopColor={color} stopOpacity="0.36" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          </defs>
          {LUCES.filter((l) => l.grupo === grupo).map((l) => (
            <circle
              key={l.y}
              cx={l.x}
              cy={l.y}
              r="13"
              fill={`url(#nv-luz-${grupo})`}
              style={{
                opacity: encendido ? 1 : 0,
                transition: 'opacity 0.28s ease-out',
                transitionDelay: encendido ? `${esperaDe(l.y)}ms` : '0ms',
              }}
            />
          ))}
        </svg>
      ))}

      <svg viewBox={caja} aria-hidden className={clase}>
        <defs>
          <radialGradient id="nv-halo">
            <stop offset="0%" stopColor="#fff3cf" stopOpacity="0.95" />
            <stop offset="30%" stopColor="#f7cf7c" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f0a52e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(${CX} ${PUNTA - 6})`}>
          <circle
            r="66"
            fill="url(#nv-halo)"
            style={{ opacity: encendido ? 1 : 0, transition: `opacity 0.9s ease-out ${encendido ? MS_DE_ENCENDIDO : 0}ms` }}
          />
          <path d={ESTRELLA} fill="url(#nv-dorada)" stroke="#8a5712" strokeWidth="1" strokeLinejoin="round" />
          <path d="M0,-19V0M18,-5.9L0,0M11.2,15.4L0,0M-11.2,15.4L0,0M-18,-5.9L0,0" stroke="#8a5712" strokeWidth="0.8" opacity="0.5" />
          <path
            d={ESTRELLA}
            fill="#fff6d8"
            style={{ opacity: encendido ? 0.75 : 0, transition: `opacity 0.6s ease-out ${encendido ? MS_DE_ENCENDIDO : 0}ms` }}
          />
        </g>
      </svg>
    </>
  )
}
