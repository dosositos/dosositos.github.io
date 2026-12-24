import type { ReactNode } from 'react'

/**
 * Los personajes y las cosas de la Navidad, dibujados a mano en SVG.
 *
 * Todos comparten el mismo trato: el punto (0, 0) es donde tocan el suelo, y
 * hacia arriba la `y` es negativa. Así, ponerlos en una escena es decir dónde
 * se paran, sin sacar cuentas de su tamaño.
 *
 * Nada de filtros de SVG: en un teléfono se vuelven a calcular en cada cuadro
 * y calientan. El volumen sale de los degradados y el pelo de rayitas.
 */

/** Un azar que da siempre lo mismo, para que el dibujo no baile entre visitas. */
export function azarFijo(semilla: number) {
  let s = semilla
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Pelusa alrededor de un óvalo: rayitas cortas que rompen el borde liso. */
export function pelusa(cx: number, cy: number, rx: number, ry: number, n: number, largo: number, semilla = 7) {
  const azar = azarFijo(semilla)
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + azar() * 0.1
    const l = largo * (0.6 + azar() * 0.8)
    const g = a + (azar() - 0.5) * 0.9
    const x = cx + Math.cos(a) * (rx - 1)
    const y = cy + Math.sin(a) * (ry - 1)
    d += `M${x.toFixed(1)},${y.toFixed(1)}l${(Math.cos(g) * l).toFixed(1)},${(Math.sin(g) * l).toFixed(1)}`
  }
  return d
}

/** Los degradados que comparten todas las piezas. Uno por svg que las use. */
export function Tintas() {
  return (
    <defs>
      <radialGradient id="nv-cafe" cx="0.38" cy="0.3" r="0.8">
        <stop offset="0%" stopColor="#d9a56f" />
        <stop offset="55%" stopColor="#a97142" />
        <stop offset="100%" stopColor="#6d4322" />
      </radialGradient>
      <radialGradient id="nv-rosa" cx="0.38" cy="0.3" r="0.8">
        <stop offset="0%" stopColor="#fbdde4" />
        <stop offset="55%" stopColor="#f0aebf" />
        <stop offset="100%" stopColor="#bd6e85" />
      </radialGradient>
      <radialGradient id="nv-crema" cx="0.4" cy="0.3" r="0.85">
        <stop offset="0%" stopColor="#fff8ea" />
        <stop offset="100%" stopColor="#dcbf98" />
      </radialGradient>
      <radialGradient id="nv-roja" cx="0.34" cy="0.28" r="0.85">
        <stop offset="0%" stopColor="#ff8c93" />
        <stop offset="35%" stopColor="#d2364b" />
        <stop offset="100%" stopColor="#6d1020" />
      </radialGradient>
      <radialGradient id="nv-dorada" cx="0.34" cy="0.28" r="0.85">
        <stop offset="0%" stopColor="#fff3c9" />
        <stop offset="40%" stopColor="#eab24a" />
        <stop offset="100%" stopColor="#8a5712" />
      </radialGradient>
      <linearGradient id="nv-tela" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e0485d" />
        <stop offset="55%" stopColor="#b82b41" />
        <stop offset="100%" stopColor="#751325" />
      </linearGradient>
      <linearGradient id="nv-verde" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6fa77f" />
        <stop offset="55%" stopColor="#3f7552" />
        <stop offset="100%" stopColor="#1f4530" />
      </linearGradient>
      <linearGradient id="nv-kraft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#dcb98c" />
        <stop offset="60%" stopColor="#bd9364" />
        <stop offset="100%" stopColor="#85603a" />
      </linearGradient>
      <linearGradient id="nv-azul" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5b8fd6" />
        <stop offset="100%" stopColor="#264f8d" />
      </linearGradient>
      <radialGradient id="nv-nieve" cx="0.38" cy="0.28" r="0.85">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#e6eef9" />
        <stop offset="100%" stopColor="#a9bdd8" />
      </radialGradient>
      <linearGradient id="nv-gorro" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stopColor="#a9b0bb" />
        <stop offset="50%" stopColor="#7d8693" />
        <stop offset="100%" stopColor="#4c5461" />
      </linearGradient>
      <radialGradient id="nv-sombra">
        <stop offset="0%" stopColor="#16283a" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#16283a" stopOpacity="0" />
      </radialGradient>
      <pattern id="nv-escoces" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <rect width="9" height="9" fill="#b82336" />
        <rect width="3" height="9" fill="#7c1122" opacity="0.75" />
        <rect width="9" height="3" fill="#7c1122" opacity="0.75" />
        <path d="M6,0V9M0,6H9" stroke="#f6e3b0" strokeWidth="0.7" opacity="0.85" />
      </pattern>
    </defs>
  )
}

interface Puesto {
  x?: number
  y?: number
  escala?: number
  giro?: number
  children?: ReactNode
}

export function En({ x = 0, y = 0, escala = 1, giro = 0, children }: Puesto) {
  return <g transform={`translate(${x} ${y}) scale(${escala}) rotate(${giro})`}>{children}</g>
}

const Sombra = ({ rx = 34, ry = 7 }: { rx?: number; ry?: number }) => (
  <ellipse cx="0" cy="0" rx={rx} ry={ry} fill="url(#nv-sombra)" />
)

/** El gorrito rojo. (0, 0) es el centro del ribete. */
export function Gorrito({ x, y, escala, giro }: Puesto) {
  return (
    <En x={x} y={y} escala={escala} giro={giro}>
      <path d="M-17,1C-14,-19 -3,-29 9,-28C20,-27 27,-17 27,-6C23,-13 18,-15 14,-13C16,-8 17,-3 17,1Z" fill="url(#nv-tela)" />
      <path d="M-8,-9C-3,-18 4,-22 12,-21" fill="none" stroke="#ff9aa6" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <path d="M14,-13C12,-9 11,-5 11,0" fill="none" stroke="#5f0f1e" strokeWidth="1.3" opacity="0.5" />
      <rect x="-20" y="-3" width="40" height="9.5" rx="4.7" fill="url(#nv-nieve)" />
      <path d={pelusa(0, 1.7, 20, 4.8, 34, 2.2, 5)} stroke="#fff" strokeWidth="1" strokeLinecap="round" />
      <circle cx="27" cy="-4" r="5.4" fill="url(#nv-nieve)" />
      <path d={pelusa(27, -4, 5.4, 5.4, 18, 2, 9)} stroke="#fff" strokeWidth="1" strokeLinecap="round" />
    </En>
  )
}

function Monio({ x, y, escala, giro, tela = '#e2607f' }: Puesto & { tela?: string }) {
  return (
    <En x={x} y={y} escala={escala} giro={giro}>
      <path d="M0,0C-6,-10 -18,-11 -18,-2C-18,7 -7,7 0,0Z" fill={tela} />
      <path d="M0,0C6,-10 18,-11 18,-2C18,7 7,7 0,0Z" fill={tela} />
      <path d="M-3,-1C-8,-6 -13,-6 -14,-3M3,-1C8,-6 13,-6 14,-3" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="0" cy="-0.5" rx="4" ry="4.6" fill={tela} stroke="#000" strokeOpacity="0.2" strokeWidth="0.8" />
    </En>
  )
}

/* ── Los dos ositos ──────────────────────────────────────────────── */

function Peluchito({ tinta, pelo, claro, hilo }: { tinta: string; pelo: string; claro: string; hilo: string }) {
  return (
    <>
      {/* orejas */}
      <circle cx="-21" cy="-99" r="10.5" fill={tinta} />
      <circle cx="21" cy="-99" r="10.5" fill={tinta} />
      <circle cx="-20.5" cy="-98" r="5.8" fill={claro} opacity="0.85" />
      <circle cx="20.5" cy="-98" r="5.8" fill={claro} opacity="0.85" />
      {/* cuerpo y panza */}
      <ellipse cx="0" cy="-32" rx="28" ry="31" fill={tinta} />
      <path d={pelusa(0, -32, 28, 31, 130, 2, 3)} stroke={pelo} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="0" cy="-28" rx="17" ry="20" fill={claro} opacity="0.9" />
      <path d="M0,-47V-10" stroke={hilo} strokeWidth="1" strokeDasharray="2.6 2.6" opacity="0.55" />
      {/* patas */}
      <ellipse cx="-21" cy="-9" rx="15" ry="12" fill={tinta} />
      <ellipse cx="21" cy="-9" rx="15" ry="12" fill={tinta} />
      {[-22, 22].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="-7" rx="7" ry="6" fill={claro} />
          <circle cx={x - 6} cy="-15" r="2" fill={claro} />
          <circle cx={x} cy="-17" r="2" fill={claro} />
          <circle cx={x + 6} cy="-15" r="2" fill={claro} />
        </g>
      ))}
      {/* cabeza */}
      <ellipse cx="0" cy="-79" rx="29" ry="26" fill={tinta} />
      <path d={pelusa(0, -79, 29, 26, 140, 2.1, 11)} stroke={pelo} strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="0" cy="-71" rx="13" ry="10.5" fill={claro} />
      <path d="M-4.6,-77.5Q0,-80.5 4.6,-77.5Q3.4,-72.6 0,-72.4Q-3.4,-72.6 -4.6,-77.5Z" fill="#3a2118" />
      <path d="M0,-72.4V-69M0,-69Q-3.6,-65.4 -7,-68M0,-69Q3.6,-65.4 7,-68" fill="none" stroke="#3a2118" strokeWidth="1.4" strokeLinecap="round" />
    </>
  )
}

/** Los ojitos cerrados de contento. */
const OjosContentos = () => (
  <path d="M-16,-82Q-12,-87 -8,-82M8,-82Q12,-87 16,-82" fill="none" stroke="#2c1710" strokeWidth="2.1" strokeLinecap="round" />
)

const Cachetes = ({ color }: { color: string }) => (
  <>
    <ellipse cx="-18.5" cy="-73" rx="4.6" ry="3" fill={color} opacity="0.5" />
    <ellipse cx="18.5" cy="-73" rx="4.6" ry="3" fill={color} opacity="0.5" />
  </>
)

/** Osito y osita, abrazados. (0, 0) es el suelo en medio de los dos. */
export function LosDosOsitos({ x, y, escala }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={74} ry={10} />
      <En x={-34} giro={4}>
        <Peluchito tinta="url(#nv-cafe)" pelo="#c99a67" claro="url(#nv-crema)" hilo="#7a5230" />
        <path d="M-16,-83.5a3.6,3.8 0 1,0 7.2,0a3.6,3.8 0 1,0 -7.2,0M8.8,-83.5a3.6,3.8 0 1,0 7.2,0a3.6,3.8 0 1,0 -7.2,0" fill="#20110b" />
        <circle cx="-11.2" cy="-85" r="1.3" fill="#fff" />
        <circle cx="13.6" cy="-85" r="1.3" fill="#fff" />
        <Cachetes color="#e0705a" />
        {/* bufanda azul */}
        <path d="M-25,-60C-14,-50 14,-50 25,-60L26,-51C14,-41 -14,-41 -26,-51Z" fill="url(#nv-azul)" />
        <path d="M-21,-51L-14,-47L-17,-20L-29,-23Z" fill="url(#nv-azul)" />
        <path d="M-28,-29L-16.5,-26M-27,-34L-16,-31" stroke="#f5dfb4" strokeWidth="1.8" />
        <path d="M-18,-53C-7,-47 8,-47 19,-53" fill="none" stroke="#f5dfb4" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
        {/* brazo de afuera */}
        <ellipse cx="-28" cy="-36" rx="8.5" ry="17" transform="rotate(20 -28 -36)" fill="url(#nv-cafe)" />
        <Gorrito x={-3} y={-101} escala={0.92} giro={-8} />
      </En>
      <En x={33} giro={-6}>
        <Peluchito tinta="url(#nv-rosa)" pelo="#fbdde4" claro="url(#nv-crema)" hilo="#c07a8e" />
        <OjosContentos />
        <Cachetes color="#e2607f" />
        <Monio x={18} y={-103} escala={0.82} giro={18} tela="#c33b52" />
        <ellipse cx="28" cy="-36" rx="8.5" ry="17" transform="rotate(-20 28 -36)" fill="url(#nv-rosa)" />
        {/* la mano de él, que le da la vuelta por la espalda */}
        <ellipse cx="27" cy="-54" rx="8" ry="6.6" transform="rotate(28 27 -54)" fill="url(#nv-cafe)" />
        <path d="M29,-58l3,2M31,-54l3,1" stroke="#6d4322" strokeWidth="1.1" strokeLinecap="round" />
      </En>
      {/* el brazo de ella encima de la panza de él */}
      <ellipse cx="-9" cy="-40" rx="19" ry="8" transform="rotate(-10 -9 -40)" fill="url(#nv-rosa)" />
      <path d="M-24,-40l-3,1.5M-24,-36.5l-3,2.5" stroke="#bd6e85" strokeWidth="1.1" strokeLinecap="round" />
    </En>
  )
}

/* ── El gnomo del arbolito ───────────────────────────────────────── */

export function Gnomo({ x, y, escala }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={36} />
      <path d="M-22,-3C-22,-10 -4,-11 -3,-3ZM3,-3C4,-11 22,-10 22,-3Z" fill="#3b2a20" />
      <path d="M-25,-6C-31,-34 -22,-58 0,-60C22,-58 31,-34 25,-6C12,-2 -12,-2 -25,-6Z" fill="url(#nv-tela)" />
      <path d="M-26,-14C-12,-9 12,-9 26,-14L25,-6C12,-2 -12,-2 -25,-6Z" fill="url(#nv-crema)" />
      {/* brazos con mitones */}
      <path d="M-23,-46C-35,-38 -37,-27 -33,-21L-25,-25C-26,-31 -24,-35 -19,-39Z" fill="url(#nv-tela)" />
      <path d="M23,-46C35,-38 37,-27 33,-21L25,-25C26,-31 24,-35 19,-39Z" fill="url(#nv-tela)" />
      <circle cx="-30" cy="-20" r="6" fill="url(#nv-gorro)" />
      <circle cx="30" cy="-20" r="6" fill="url(#nv-gorro)" />
      {/* la barba, con sus mechones */}
      <path d="M-24,-60C-28,-38 -15,-17 -4,-7Q0,-14 3,-6C15,-17 28,-38 24,-60Z" fill="url(#nv-nieve)" />
      <path
        d="M-18,-54C-19,-40 -12,-26 -5,-15M-11,-54C-11,-40 -7,-28 -2,-18M18,-54C19,-40 12,-26 5,-15M11,-54C11,-40 7,-28 2,-18M0,-48V-22"
        fill="none" stroke="#a9bdd8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8"
      />
      {/* bigote y nariz */}
      <path d="M0,-54C-7,-50 -17,-50 -21,-56C-14,-61 -5,-61 0,-57C5,-61 14,-61 21,-56C17,-50 7,-50 0,-54Z" fill="#fff" />
      <ellipse cx="0" cy="-60" rx="7.4" ry="6.6" fill="#eeb092" />
      <ellipse cx="-2.2" cy="-62.2" rx="2.4" ry="1.7" fill="#fff" opacity="0.6" />
      {/* el gorro gris tejido, con la punta caída */}
      <path d="M-28,-64C-24,-96 -10,-124 8,-134C16,-138 25,-132 25,-124C20,-127 16,-126 15,-121C22,-104 27,-84 28,-64Z" fill="url(#nv-gorro)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-25,-80L-19,-86L-13,-80L-7,-86L-1,-80L5,-86L11,-80L17,-86L24,-80" stroke="#f6f1e7" strokeWidth="2.2" />
        <path d="M-20,-94H20" stroke="#f6f1e7" strokeWidth="2.4" strokeDasharray="0.1 5.6" />
        <path d="M-15,-103L-10,-108L-5,-103L0,-108L5,-103L10,-108L16,-103" stroke="#f6f1e7" strokeWidth="1.8" />
        <path d="M-6,-116H12" stroke="#f6f1e7" strokeWidth="2" strokeDasharray="0.1 5" />
      </g>
      <path d="M-31,-69C-14,-61 14,-61 31,-69L31,-60C14,-52 -14,-52 -31,-60Z" fill="#c3c9d2" transform="translate(0 -3)" />
      <path d="M-26,-68v8M-20,-66v8M-14,-65v8M-7,-64v8M0,-64v8M7,-64v8M14,-65v8M20,-66v8M26,-68v8" stroke="#7d8693" strokeWidth="1.2" opacity="0.6" />
      <circle cx="26" cy="-121" r="7" fill="url(#nv-nieve)" />
      <path d={pelusa(26, -121, 7, 7, 26, 2.6, 13)} stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
    </En>
  )
}

/* ── Regalos ─────────────────────────────────────────────────────── */

export type Envoltorio = 'kraft' | 'rojo' | 'verde'

const PAPELES: Record<Envoltorio, { papel: string; cinta: string; luz: string }> = {
  kraft: { papel: 'url(#nv-kraft)', cinta: '#3f8a58', luz: '#8fd0a2' },
  rojo: { papel: 'url(#nv-tela)', cinta: '#eab24a', luz: '#fff0c2' },
  verde: { papel: 'url(#nv-verde)', cinta: '#d2364b', luz: '#ff9aa6' },
}

/** Una caja. Si está abierta, la tapa queda recostada a un lado. */
export function Paquete({
  x, y, escala, giro, ancho = 56, alto = 40, envoltorio, abierto = false,
}: Puesto & { ancho?: number; alto?: number; envoltorio: Envoltorio; abierto?: boolean }) {
  const { papel, cinta, luz } = PAPELES[envoltorio]
  const m = ancho / 2
  const tapa = (
    <>
      <rect x={-m - 3} y={-alto - 9} width={ancho + 6} height="12" rx="2.5" fill={papel} />
      <rect x={-m - 3} y={-alto - 9} width={ancho + 6} height="3" rx="1.5" fill="#fff" opacity="0.22" />
      <rect x="-5" y={-alto - 9} width="10" height="12" fill={cinta} />
      <g transform={`translate(0 ${-alto - 10})`}>
        <path d="M0,0C-8,-15 -23,-15 -21,-5C-19,3 -7,2 0,0Z" fill={cinta} />
        <path d="M0,0C8,-15 23,-15 21,-5C19,3 7,2 0,0Z" fill={cinta} />
        <path d="M-4,-3C-9,-9 -15,-9 -16,-6M4,-3C9,-9 15,-9 16,-6" fill="none" stroke={luz} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <path d="M-2,0C-6,5 -11,6 -15,11M2,0C6,5 10,7 13,12" fill="none" stroke={cinta} strokeWidth="3" strokeLinecap="round" />
        <circle r="4.4" cy="-1" fill={cinta} stroke="#000" strokeOpacity="0.18" />
      </g>
    </>
  )
  return (
    <En x={x} y={y} escala={escala} giro={giro}>
      <Sombra rx={m + 10} ry={6} />
      <rect x={-m} y={-alto} width={ancho} height={alto} rx="2.5" fill={papel} />
      <rect x={-m} y={-alto} width={ancho} height="8" fill="#000" opacity="0.2" />
      <rect x="-5" y={-alto} width="10" height={alto} fill={cinta} />
      <rect x="-3" y={-alto} width="2.4" height={alto} fill={luz} opacity="0.6" />
      {abierto ? (
        <>
          <ellipse cx="0" cy={-alto} rx={m - 2} ry="4.5" fill="#fff3d2" opacity="0.9" />
          <g transform={`translate(${m + 7} ${alto - 4}) rotate(62 0 ${-alto})`} opacity="0.95">{tapa}</g>
        </>
      ) : (
        tapa
      )}
    </En>
  )
}

/** La carretita de madera de la foto, llena de regalos de papel kraft. */
export function Carretita({ x, y, escala, children }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={66} ry={9} />
      <Paquete x={-22} y={-36} ancho={42} alto={40} giro={-7} envoltorio="kraft" />
      <Paquete x={24} y={-36} ancho={36} alto={28} giro={6} envoltorio="rojo" />
      {children}
      <path d="M50,-26C64,-30 70,-42 76,-56" fill="none" stroke="#7a5230" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M69,-59L83,-54" stroke="#c33b52" strokeWidth="6" strokeLinecap="round" />
      <path d="M-54,-44H54L49,-13H-49Z" fill="url(#nv-azul)" />
      <path d="M-52,-33H52M-50.5,-23H50.5" stroke="#1b3d70" strokeWidth="1.4" opacity="0.7" />
      <rect x="-58" y="-48" width="116" height="7.5" rx="3" fill="#f2c14e" />
      <rect x="-58" y="-48" width="116" height="2.6" rx="1.3" fill="#fff" opacity="0.4" />
      <path d="M-51,-16H51" stroke="#f2c14e" strokeWidth="4.5" strokeLinecap="round" />
      {[-33, 33].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="-11" r="12" fill="#4a2f1c" />
          <circle cx={cx} cy="-11" r="9" fill="#c33b52" />
          <path d={`M${cx - 8},-11h16M${cx},-19v16M${cx - 5.6},-16.6l11.2,11.2M${cx + 5.6},-16.6l-11.2,11.2`} stroke="#7c1122" strokeWidth="1.6" />
          <circle cx={cx} cy="-11" r="3" fill="#f2c14e" />
        </g>
      ))}
    </En>
  )
}

/* ── El duende ───────────────────────────────────────────────────── */

/** De la cintura para arriba también sirve: lo de abajo se tapa solo. */
export function Duende({ x, y, escala, saluda = false }: Puesto & { saluda?: boolean }) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={26} />
      {/* medias a rayas y zapatos de punta */}
      <path d="M-9,-34V-8M9,-34V-8" stroke="#f6f1e7" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M-13,-28H-5M-13,-20H-5M-13,-12H-5M5,-28H13M5,-20H13M5,-12H13" stroke="#c33b52" strokeWidth="3.6" />
      <path d="M-4,-1H-16C-24,-1 -27,-7 -24,-11C-22,-7 -17,-8 -14,-9L-4,-9Z" fill="#7a5230" />
      <path d="M4,-1H16C24,-1 27,-7 24,-11C22,-7 17,-8 14,-9L4,-9Z" fill="#7a5230" />
      <circle cx="-25" cy="-11.5" r="2.4" fill="#f2c14e" />
      <circle cx="25" cy="-11.5" r="2.4" fill="#f2c14e" />
      {/* casaca */}
      <path d="M-11,-66C-19,-56 -21,-42 -20,-32L-13,-28L-7,-33L0,-27L7,-33L13,-28L20,-32C21,-42 19,-56 11,-66Z" fill="url(#nv-verde)" />
      <path d="M-20,-45H20" stroke="#4a2f1c" strokeWidth="4.6" />
      <rect x="-5" y="-49" width="10" height="8" rx="1.5" fill="none" stroke="#f2c14e" strokeWidth="2" />
      <path d="M-13,-65L-7,-57L0,-63L7,-57L13,-65Z" fill="#c33b52" />
      {/* brazos */}
      {saluda ? (
        <path d="M13,-61C22,-66 26,-74 27,-82" fill="none" stroke="#3f7552" strokeWidth="8" strokeLinecap="round" />
      ) : (
        <path d="M13,-60C21,-56 24,-48 22,-41" fill="none" stroke="#3f7552" strokeWidth="8" strokeLinecap="round" />
      )}
      <circle cx={saluda ? 27.5 : 22} cy={saluda ? -86 : -38} r="4.6" fill="#f1bd9b" />
      <path d="M-13,-60C-21,-56 -24,-48 -22,-41" fill="none" stroke="#3f7552" strokeWidth="8" strokeLinecap="round" />
      <circle cx="-22" cy="-38" r="4.6" fill="#f1bd9b" />
      {/* cabeza, con orejas de duende */}
      <path d="M-15,-82C-24,-88 -29,-87 -32,-91C-30,-80 -24,-75 -15,-75ZM15,-82C24,-88 29,-87 32,-91C30,-80 24,-75 15,-75Z" fill="#e8ab87" />
      <ellipse cx="0" cy="-80" rx="17" ry="15.5" fill="#f6c8a8" />
      <path d="M-15,-86C-10,-80 -4,-82 -1,-88C3,-82 10,-81 15,-86L15,-92H-15Z" fill="#a9572b" />
      <circle cx="-6.4" cy="-79.5" r="2.2" fill="#2c1710" />
      <circle cx="6.4" cy="-79.5" r="2.2" fill="#2c1710" />
      <circle cx="-5.7" cy="-80.3" r="0.8" fill="#fff" />
      <circle cx="7.1" cy="-80.3" r="0.8" fill="#fff" />
      <ellipse cx="0" cy="-75.6" rx="2.6" ry="2" fill="#e59676" />
      <path d="M-6,-72.5Q0,-67 6,-72.5" fill="none" stroke="#8a3d2a" strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx="-11" cy="-75" rx="3.4" ry="2.2" fill="#e2607f" opacity="0.45" />
      <ellipse cx="11" cy="-75" rx="3.4" ry="2.2" fill="#e2607f" opacity="0.45" />
      {/* gorro */}
      <path d="M-18,-88C-15,-104 -4,-117 12,-120C22,-121 27,-114 25,-107C21,-112 16,-112 13,-108C17,-101 18,-95 18,-88Z" fill="url(#nv-verde)" />
      <path d="M-19,-91C-7,-86 7,-86 19,-91L19,-85C7,-80 -7,-80 -19,-85Z" fill="#c33b52" />
      <circle cx="25" cy="-105" r="3.8" fill="url(#nv-dorada)" />
    </En>
  )
}

/* ── El reno ─────────────────────────────────────────────────────── */

export function Reno({ x, y, escala }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={34} />
      {/* sentado de frente, con bufanda */}
      <g fill="none" stroke="#8a6238" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-11,-92C-15,-106 -24,-112 -27,-126M-18,-106C-26,-107 -32,-112 -35,-119M-23,-115C-20,-120 -19,-124 -19,-129" strokeWidth="4.4" />
        <path d="M11,-92C15,-106 24,-112 27,-126M18,-106C26,-107 32,-112 35,-119M23,-115C20,-120 19,-124 19,-129" strokeWidth="4.4" />
        <path d="M-12,-95C-16,-106 -23,-112 -26,-122M12,-95C16,-106 23,-112 26,-122" stroke="#c99a67" strokeWidth="1.3" />
      </g>
      <ellipse cx="0" cy="-30" rx="25" ry="29" fill="url(#nv-cafe)" />
      <ellipse cx="0" cy="-26" rx="14" ry="19" fill="url(#nv-crema)" opacity="0.85" />
      <ellipse cx="-19" cy="-8" rx="12" ry="8.5" fill="url(#nv-cafe)" />
      <ellipse cx="19" cy="-8" rx="12" ry="8.5" fill="url(#nv-cafe)" />
      <path d="M-29,-9A9,7 0 0,0 -20,-0.5L-20,-11ZM29,-9A9,7 0 0,1 20,-0.5L20,-11Z" fill="#3b2a20" />
      <path d="M-19,-86C-31,-93 -38,-88 -39,-80C-31,-78 -24,-78 -18,-80ZM19,-86C31,-93 38,-88 39,-80C31,-78 24,-78 18,-80Z" fill="url(#nv-cafe)" />
      <path d="M-22,-85C-29,-89 -33,-86 -35,-82C-30,-81 -26,-81 -21,-82ZM22,-85C29,-89 33,-86 35,-82C30,-81 26,-81 21,-82Z" fill="#f3b9c8" opacity="0.75" />
      <path d="M-22,-82C-22,-101 22,-101 22,-82C22,-70 17,-54 0,-54C-17,-54 -22,-70 -22,-82Z" fill="url(#nv-cafe)" />
      <ellipse cx="0" cy="-65" rx="15" ry="11" fill="url(#nv-crema)" />
      <circle cx="0" cy="-70" r="7" fill="url(#nv-roja)" />
      <ellipse cx="-2.3" cy="-72.6" rx="2.2" ry="1.5" fill="#fff" opacity="0.85" />
      <path d="M-6,-60Q0,-55.5 6,-60" fill="none" stroke="#5a3118" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="-10.5" cy="-82" rx="3.2" ry="3.9" fill="#20110b" />
      <ellipse cx="10.5" cy="-82" rx="3.2" ry="3.9" fill="#20110b" />
      <circle cx="-9.5" cy="-83.6" r="1.2" fill="#fff" />
      <circle cx="11.5" cy="-83.6" r="1.2" fill="#fff" />
      <path d="M-21,-55C-10,-47 10,-47 21,-55L22,-46C10,-38 -10,-38 -22,-46Z" fill="url(#nv-escoces)" />
      <path d="M8,-45L18,-48L21,-22L10,-20Z" fill="url(#nv-escoces)" />
    </En>
  )
}

/* ── El muñeco de nieve ──────────────────────────────────────────── */

export function Muneco({ x, y, escala }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={38} />
      <path d="M-22,-56C-36,-62 -42,-72 -46,-84M-39,-70L-50,-71M-42,-76L-37,-86" fill="none" stroke="#6d4322" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M22,-56C36,-58 44,-52 50,-44M41,-54L48,-60M44,-51L54,-51" fill="none" stroke="#6d4322" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="0" cy="-25" rx="31" ry="27" fill="url(#nv-nieve)" />
      <ellipse cx="0" cy="-61" rx="23" ry="20" fill="url(#nv-nieve)" />
      <circle cx="0" cy="-92" r="17.5" fill="url(#nv-nieve)" />
      {[-66, -55, -34].map((cy) => (
        <circle key={cy} cx="0" cy={cy} r="2.6" fill="#2a2a33" />
      ))}
      <circle cx="-6" cy="-96" r="2.3" fill="#2a2a33" />
      <circle cx="6" cy="-96" r="2.3" fill="#2a2a33" />
      <path d="M-1,-93L20,-88.5L-1,-87.5Z" fill="#f0a52e" />
      <path d="M4,-91.5L14,-89.5" stroke="#b06d12" strokeWidth="0.8" />
      <path d="M-7,-84.5h0M-3.4,-82.2h0M1,-81.6h0M5.4,-82.6h0" stroke="#2a2a33" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="-11" cy="-89" rx="3.4" ry="2.2" fill="#f3b9c8" opacity="0.8" />
      <path d="M-18,-79C-7,-72 7,-72 18,-79L20,-71C7,-63 -7,-63 -20,-71Z" fill="url(#nv-tela)" />
      <path d="M-14,-70L-5,-67L-8,-42L-18,-45Z" fill="url(#nv-tela)" />
      <path d="M-17.5,-50L-7.5,-47" stroke="#f6f1e7" strokeWidth="2" />
      {/* el sombrero, con un girasol en la cinta */}
      <ellipse cx="0" cy="-107" rx="21" ry="4.6" fill="#1c1c24" />
      <path d="M-13,-107L-12,-130C-6,-133 6,-133 12,-130L13,-107Z" fill="#2a2a33" />
      <path d="M-12.8,-113H12.8L13,-107H-13Z" fill="#c33b52" />
      <path d="M-9,-128L-9.6,-115" stroke="#fff" strokeOpacity="0.2" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(9 -111)">
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx="0" cy="-5" rx="2" ry="3.6" fill="#f0a52e" transform={`rotate(${i * 40})`} />
        ))}
        <circle r="3" fill="#6d4322" />
      </g>
      <path d="M-20,-109C-12,-113 -2,-110 4,-111" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" fill="none" />
    </En>
  )
}

/* ── La galleta de jengibre ──────────────────────────────────────── */

export function Galleta({ x, y, escala }: Puesto) {
  const glaseado = { fill: 'none', stroke: '#fff8ea', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={30} />
      <path
        d="M0,-104C14,-104 23,-94 22,-82C21,-75 18,-71 14,-68C24,-66 34,-70 40,-66C46,-61 44,-51 36,-50C28,-49 22,-51 18,-50C17,-40 21,-28 26,-18C31,-8 26,-1 18,-1C9,-1 6,-12 0,-22C-6,-12 -9,-1 -18,-1C-26,-1 -31,-8 -26,-18C-21,-28 -17,-40 -18,-50C-22,-51 -28,-49 -36,-50C-44,-51 -46,-61 -40,-66C-34,-70 -24,-66 -14,-68C-18,-71 -21,-75 -22,-82C-23,-94 -14,-104 0,-104Z"
        fill="url(#nv-cafe)" stroke="#6d4322" strokeWidth="1.6"
      />
      <path d="M-36,-64Q-33,-58 -36,-53M36,-64Q33,-58 36,-53M-27,-13Q-20,-15 -14,-9M27,-13Q20,-15 14,-9" {...glaseado} />
      <path d="M-15,-93Q-10,-99 -5,-95Q0,-101 5,-95Q10,-99 15,-93" {...glaseado} />
      <circle cx="-7.5" cy="-85" r="2.6" fill="#fff8ea" />
      <circle cx="7.5" cy="-85" r="2.6" fill="#fff8ea" />
      <path d="M-8,-76Q0,-69.5 8,-76" {...glaseado} />
      <Monio x={0} y={-65} escala={0.62} />
      <circle cx="0" cy="-51" r="3.4" fill="url(#nv-roja)" />
      <circle cx="0" cy="-39" r="3.4" fill="#4e7f5e" />
    </En>
  )
}

/* ── Santa ───────────────────────────────────────────────────────── */

/** De la cintura para arriba, que es lo que se ve en el trineo. */
function BustoDeSanta() {
  return (
    <>
      <path d="M-25,0C-30,-28 -20,-46 0,-47C20,-46 30,-28 25,0Z" fill="url(#nv-tela)" />
      <path d="M-3.5,-30H3.5V0H-3.5Z" fill="url(#nv-nieve)" />
      <ellipse cx="0" cy="-55" rx="15.5" ry="15" fill="#f6c8a8" />
      <path d="M-17,-58C-21,-38 -10,-25 0,-23C10,-25 21,-38 17,-58C12,-50 -12,-50 -17,-58Z" fill="url(#nv-nieve)" />
      <path d="M0,-49C-5,-45 -11,-46 -13,-50C-8,-53 -3,-53 0,-51C3,-53 8,-53 13,-50C11,-46 5,-45 0,-49Z" fill="#fff" />
      <path d="M-3.4,-44Q0,-41 3.4,-44" stroke="#a5404a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-54" rx="3.6" ry="3" fill="#e88d76" />
      <circle cx="-5.8" cy="-58.5" r="1.9" fill="#2c1710" />
      <circle cx="5.8" cy="-58.5" r="1.9" fill="#2c1710" />
      <ellipse cx="-10" cy="-54" rx="3" ry="2" fill="#e2607f" opacity="0.5" />
      <ellipse cx="10" cy="-54" rx="3" ry="2" fill="#e2607f" opacity="0.5" />
      <Gorrito x={0} y={-66} escala={0.93} />
    </>
  )
}

export function Santa({ x, y, escala }: Puesto) {
  return (
    <En x={x} y={y} escala={escala}>
      <Sombra rx={38} />
      {/* el saco, detrás */}
      <path d="M18,-4C14,-34 26,-52 38,-54C52,-52 60,-28 54,-4Z" fill="url(#nv-kraft)" />
      <path d="M29,-52C35,-60 44,-60 48,-52" fill="none" stroke="#85603a" strokeWidth="5" strokeLinecap="round" />
      <path d="M-20,-2V-14H-3V-2ZM3,-2V-14H20V-2Z" fill="#1c1c24" />
      <path d="M-21,-12C-22,-26 -14,-34 0,-34C14,-34 22,-26 21,-12Z" fill="url(#nv-tela)" />
      <rect x="-22" y="-16" width="20" height="6" rx="3" fill="url(#nv-nieve)" />
      <rect x="2" y="-16" width="20" height="6" rx="3" fill="url(#nv-nieve)" />
      <g transform="translate(0 -24)">
        <BustoDeSanta />
        <path d="M-26,-3H26V4H-26Z" fill="#1c1c24" />
        <rect x="-6" y="-4.5" width="12" height="10" rx="2" fill="none" stroke="#f2c14e" strokeWidth="2.4" />
        <path d="M-20,-36C-32,-30 -34,-16 -27,-8" fill="none" stroke="#a5283c" strokeWidth="10" strokeLinecap="round" />
        <circle cx="-26" cy="-6" r="6" fill="#3f7552" />
        <path d="M20,-36C32,-40 36,-34 36,-28" fill="none" stroke="#a5283c" strokeWidth="10" strokeLinecap="round" />
        <circle cx="36" cy="-25" r="6" fill="#3f7552" />
      </g>
    </En>
  )
}

function RenoVolando({ x, y, rojo = false }: { x: number; y: number; rojo?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-13,3L-21,12M-9,5L-14,15M11,4L20,10M8,5L15,14" stroke="#7d5230" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="17" ry="8" fill="url(#nv-cafe)" />
      <path d="M10,-3L19,-17L26,-13L16,3Z" fill="url(#nv-cafe)" />
      <ellipse cx="25" cy="-17" rx="8" ry="5" transform="rotate(14 25 -17)" fill="url(#nv-cafe)" />
      <path d="M20,-21C18,-28 13,-31 12,-36M17,-28L22,-34M22,-21C23,-28 27,-31 28,-36" fill="none" stroke="#c99a67" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24.5" cy="-18.6" r="1.1" fill="#20110b" />
      <circle cx="32.6" cy="-15" r={rojo ? 3 : 1.7} fill={rojo ? '#ff4d5e' : '#3b2a20'} />
      {rojo && <circle cx="32.6" cy="-15" r="8" fill="#ff4d5e" opacity="0.28" />}
      <path d="M-16,-3L-22,-6" stroke="#fff8ea" strokeWidth="4" strokeLinecap="round" />
      <path d="M8,-8L13,6" stroke="#c33b52" strokeWidth="3" />
      <circle cx="12" cy="5" r="1.8" fill="#f2c14e" />
    </g>
  )
}

/** Santa en el trineo, con tres renos adelante. Va hacia la derecha. */
export function Trineo() {
  return (
    <svg viewBox="0 0 330 120" aria-hidden className="block h-full w-full overflow-visible">
      <Tintas />
      <path d="M96,72C140,58 230,52 292,34" fill="none" stroke="#e9b96e" strokeWidth="1.5" opacity="0.8" />
      <RenoVolando x={165} y={62} />
      <RenoVolando x={222} y={50} />
      <RenoVolando x={280} y={38} rojo />
      <path d="M10,70C4,44 18,30 32,31C50,34 54,60 48,76Z" fill="url(#nv-kraft)" />
      <path d="M22,32C26,24 36,24 40,32" fill="none" stroke="#85603a" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(66 80) scale(0.74)">
        <BustoDeSanta />
        <path d="M18,-34C30,-34 38,-28 44,-22" fill="none" stroke="#a5283c" strokeWidth="10" strokeLinecap="round" />
        <circle cx="46" cy="-20" r="6" fill="#3f7552" />
      </g>
      <path d="M4,60C2,84 14,94 30,94H88C104,94 112,78 108,58C100,66 94,72 84,72H34C20,72 12,68 4,60Z" fill="url(#nv-tela)" />
      <path d="M6,64C14,72 22,75 34,75H84C95,75 101,70 107,62" fill="none" stroke="#f2c14e" strokeWidth="2.6" />
      <path d="M36,84q6,-8 12,0t12,0t12,0" fill="none" stroke="#f2c14e" strokeWidth="1.8" opacity="0.8" />
      <path d="M8,106H102C116,106 122,96 118,88M30,94V106M82,94V106" fill="none" stroke="#d9a441" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  )
}

/** Un pino del monte, con su nieve. */
export function Pino({ x, y, escala, tono = '#1d4a35' }: Puesto & { tono?: string }) {
  return (
    <En x={x} y={y} escala={escala}>
      <rect x="-4" y="-12" width="8" height="14" fill="#4a2f1c" />
      {[
        [0, 34, 30],
        [-22, 27, 28],
        [-42, 20, 26],
      ].map(([dy, w, h]) => (
        <g key={dy} transform={`translate(0 ${dy - 8})`}>
          <path d={`M0,${-h - 8}L${w},0Q${w * 0.6},5 ${w * 0.34},0Q0,7 ${-w * 0.34},0Q${-w * 0.6},5 ${-w},0Z`} fill={tono} />
          <path d={`M0,${-h - 8}L${w * 0.62},${-h * 0.32}Q${w * 0.3},${-h * 0.12} ${w * 0.1},${-h * 0.34}Q${-w * 0.2},${-h * 0.1} ${-w * 0.62},${-h * 0.32}Z`} fill="#eef4fc" opacity="0.92" />
        </g>
      ))}
    </En>
  )
}
