import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FotoCifrada } from '@/componentes/FotoCifrada'
import { ESCENA, FOTOS_DE_NAVIDAD } from '@/content/navidad'
import { RETRATOS } from '@/lib/retratos'
import { anioDeNavidad } from '@/lib/temporada'
import { CuerpoDelArbolito, LucesDelArbolito, MS_DE_ENCENDIDO } from '@/navidad/Arbolito'
import { cartelDelDuende } from '@/navidad/cartel'
import { Carretita, Duende, Gnomo, Gorrito, LosDosOsitos, Paquete, Pino, Tintas, type Envoltorio } from '@/navidad/piezas'
import { useTemporada } from '@/navidad/ProveedorTemporada'
import { useFondoQuieto } from '@/navidad/useFondoQuieto'
import type { Foto } from '@/types'

/**
 * El árbol y todo lo que hay debajo.
 *
 * Llega apagado. Al tocarlo se encienden las luces de abajo hacia arriba y
 * la estrella al final, y ya se queda así toda la temporada: encender el
 * arbolito es algo que se hace una vez. Los tres regalos de adelante traen
 * las fotos de la Navidad de 2025, y se abren en orden porque la segunda y la
 * tercera son un chiste en dos partes. Un globito dice siempre qué toca ahora.
 */

const CAJA = '0 0 400 500'
const LLAVE = 'dosositos:arbolito'

const REGALITOS: { x: number; envoltorio: Envoltorio; ancho: number; alto: number }[] = [
  { x: 72, envoltorio: 'verde', ancho: 54, alto: 36 },
  { x: 200, envoltorio: 'rojo', ancho: 62, alto: 38 },
  { x: 328, envoltorio: 'kraft', ancho: 54, alto: 36 },
]

function leer(llave: string) {
  try {
    return localStorage.getItem(llave)
  } catch {
    return null
  }
}

/** Un peluche bordado, con su gorrito a la medida de su cabeza. */
function Bordado({ id, x, y, lado, gorro }: { id: string; x: number; y: number; lado: number; gorro: { x: number; y: number; escala: number; giro: number } }) {
  return (
    <g transform={`translate(${x - lado / 2} ${y - lado})`}>
      <ellipse cx={lado / 2} cy={lado - 2} rx={lado * 0.42} ry="5" fill="url(#nv-sombra)" />
      <image href={RETRATOS[id]} width={lado} height={lado} />
      <Gorrito x={gorro.x * lado} y={gorro.y * lado} escala={gorro.escala} giro={gorro.giro} />
    </g>
  )
}

export function EscenaNavidad() {
  const { ahora } = useTemporada()
  const sinMovimiento = useReducedMotion() ?? false
  const temporada = String(anioDeNavidad(ahora))
  const [encendido, setEncendido] = useState(() => leer(LLAVE) === temporada)
  const [abiertos, setAbiertos] = useState<number[]>([])
  const [foto, setFoto] = useState<number | null>(null)
  // El que tocó sin que le tocara. El `vez` es para que vuelva a temblar.
  const [apurado, setApurado] = useState<{ i: number; vez: number } | null>(null)
  const [renglon1, renglon2] = cartelDelDuende(ahora)

  function encender() {
    if (encendido) return
    setEncendido(true)
    try {
      localStorage.setItem(LLAVE, temporada)
    } catch {
      // Sin memoria se vuelve a encender en la próxima visita, y ya.
    }
  }

  // Se abren en fila, así que el que sigue es siempre el primero cerrado.
  const toca = abiertos.length
  const todosAbiertos = toca === REGALITOS.length

  function abrir(i: number) {
    if (i > toca) {
      setApurado({ i, vez: (apurado?.vez ?? 0) + 1 })
      return
    }
    encender()
    setApurado(null)
    if (i === toca) setAbiertos([...abiertos, i])
    setFoto(i)
  }

  const indicacion = () => {
    const con = (frase: string) => frase.replace('{n}', String(toca + 1))
    if (todosAbiertos) return ESCENA.abiertos
    if (apurado) return con(ESCENA.enOrden)
    if (!encendido) return ESCENA.apagado
    if (toca === 0) return ESCENA.encendido
    return con(toca === REGALITOS.length - 1 ? ESCENA.ultimo : ESCENA.sigue)
  }

  return (
    <section aria-label="El arbolito de Navidad" className="relative -mx-5 -mt-10 flex w-screen max-w-lg flex-col items-center self-center">
      <motion.div
        initial={sinMovimiento ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px 0px' }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full"
        style={{ aspectRatio: '400 / 500' }}
      >
        {/* El calor que suelta el árbol encendido sobre toda la escena */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-6 -top-10 bottom-0 transition-opacity duration-[2200ms]"
          style={{
            opacity: encendido ? 1 : 0.22,
            background:
              'radial-gradient(ellipse 52% 46% at 50% 52%, rgb(247 207 124 / 0.42), rgb(240 165 46 / 0.16) 55%, transparent 100%)',
          }}
        />

        {/* ── Atrás ────────────────────────────────────────────── */}
        <svg viewBox={CAJA} aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
          <Tintas />
          <defs>
            <linearGradient id="nv-loma" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7faff" />
              <stop offset="50%" stopColor="#dfe9f6" />
              <stop offset="78%" stopColor="#c3d3e7" stopOpacity="0.92" />
              <stop offset="90%" stopColor="#b3c6de" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#b3c6de" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="nv-loma-atras" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a9bfd8" />
              <stop offset="100%" stopColor="#7f98b6" />
            </linearGradient>
            {/* En la computadora la loma se deshace a los lados. En el teléfono
                esa parte queda fuera de la pantalla. */}
            <linearGradient id="nv-lados" gradientUnits="userSpaceOnUse" x1="-160" x2="560" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.2" stopColor="#fff" />
              <stop offset="0.8" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="nv-orilla" maskUnits="userSpaceOnUse" x="-160" y="300" width="720" height="240">
              <rect x="-160" y="300" width="720" height="240" fill="url(#nv-lados)" />
            </mask>
            <radialGradient id="nv-farol">
              <stop offset="0%" stopColor="#ffe9b0" stopOpacity="0.85" />
              <stop offset="40%" stopColor="#f7cf7c" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f0a52e" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g opacity="0.75">
            <Pino x={24} y={352} escala={1.15} tono="#143a29" />
            <Pino x={104} y={346} escala={0.8} tono="#143a29" />
            <Pino x={296} y={344} escala={0.85} tono="#143a29" />
            <Pino x={382} y={354} escala={1.25} tono="#143a29" />
          </g>
          <path d="M-160,384C-110,372 -60,366 -14,356C60,330 130,346 200,342C280,338 350,328 414,352C460,366 510,374 560,386V425C510,415 460,407 414,400H-14C-60,411 -110,417 -160,425Z" fill="url(#nv-loma-atras)" mask="url(#nv-orilla)" />

          {/* el farol */}
          <circle cx="50" cy="196" r="74" fill="url(#nv-farol)" />
          <path d="M50,214V392" stroke="#23262e" strokeWidth="6" />
          <path d="M42,392H58M44,222H56M38,240Q50,232 62,240" stroke="#23262e" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M37,178H63L58,214H42Z" fill="#ffe6a3" />
          <path d="M37,178H63L58,214H42ZM50,178V214" fill="none" stroke="#23262e" strokeWidth="3" strokeLinejoin="round" />
          <path d="M33,179L50,160L67,179Z" fill="#23262e" />
          <path d="M31,179C36,171 44,164 50,159C57,163 64,171 69,179C61,176 56,180 50,177C44,180 38,176 31,179Z" fill="#fff" />

          {/* el duende con su cartelito */}
          <path d="M344,322V236" stroke="#7a5230" strokeWidth="5" strokeLinecap="round" />
          <Duende x={318} y={388} escala={0.98} saluda />
          <g transform="translate(338 212) rotate(3)">
            <rect x="-53" y="-29" width="106" height="58" rx="6" fill="#7a5230" />
            <rect x="-49" y="-25" width="98" height="50" rx="4" fill="#f4e6c8" />
            <path d="M-45,-10H30M-30,9H46" stroke="#d9bf90" strokeWidth="0.8" opacity="0.6" />
            <text textAnchor="middle" y="-3" fontSize="20" fill="#7c1122" style={{ fontFamily: 'var(--font-mano)', fontWeight: 700 }}>{renglon1}</text>
            <text textAnchor="middle" y="16" fontSize="20" fill="#7c1122" style={{ fontFamily: 'var(--font-mano)', fontWeight: 700 }}>{renglon2}</text>
            <path d="M-55,-27C-40,-37 -22,-31 -6,-34C14,-38 36,-31 55,-27C50,-21 44,-26 36,-23C26,-20 18,-26 6,-24C-8,-21 -18,-26 -30,-23C-40,-20 -48,-23 -55,-27Z" fill="#fff" />
          </g>

          <CuerpoDelArbolito />
        </svg>

        <LucesDelArbolito encendido={encendido} caja={CAJA} />

        {/* ── Adelante ─────────────────────────────────────────── */}
        <svg viewBox={CAJA} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path d="M-160,424C-110,416 -60,410 -14,398C40,374 110,384 180,380C262,375 340,374 414,394C460,406 510,414 560,424V524H-160Z" fill="url(#nv-loma)" mask="url(#nv-orilla)" />
          <Gnomo x={52} y={422} escala={0.86} />
          <Carretita x={326} y={424} escala={0.76}>
            <Bordado id="boo" x={2} y={-34} lado={60} gorro={{ x: 0.52, y: 0.15, escala: 0.58, giro: -6 }} />
          </Carretita>
          <LosDosOsitos x={196} y={428} escala={1.02} />
          <Bordado id="ovi" x={98} y={456} lado={66} gorro={{ x: 0.49, y: 0.1, escala: 0.5, giro: -8 }} />
          <Bordado id="nico" x={290} y={456} lado={62} gorro={{ x: 0.5, y: 0.1, escala: 0.56, giro: 6 }} />
        </svg>

        {/* ── Lo que se toca ───────────────────────────────────── */}
        <button
          type="button"
          onClick={encender}
          disabled={encendido}
          aria-label={encendido ? 'El arbolito está encendido' : 'Encender el arbolito'}
          className="absolute left-[27%] top-[9%] h-[52%] w-[46%] cursor-pointer rounded-[50%] disabled:cursor-default"
        >
          {!encendido && toca === 0 && <Globito className="top-[52%]">{ESCENA.globitoArbol}</Globito>}
        </button>
        {REGALITOS.map((r, i) => (
          <motion.button
            key={r.envoltorio}
            type="button"
            onClick={() => abrir(i)}
            aria-label={`Abrir el regalo ${i + 1} de ${REGALITOS.length}`}
            aria-disabled={i > toca}
            whileTap={sinMovimiento ? undefined : { scale: 0.92 }}
            // Solo se mueve el que toca, para que se sepa cuál es.
            animate={encendido && i === toca && !sinMovimiento ? { rotate: [0, -5, 5, -3, 2, 0] } : { rotate: 0 }}
            transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.8, delay: i === 0 ? MS_DE_ENCENDIDO / 1000 : 0.4 }}
            className="absolute bottom-0 aspect-[90/80] w-[22.5%] -translate-x-1/2 cursor-pointer"
            style={{ left: `${(r.x / 400) * 100}%` }}
          >
            <motion.svg
              key={apurado?.i === i ? apurado.vez : 'quieto'}
              viewBox="-45 -72 90 80"
              aria-hidden
              className="h-full w-full overflow-visible"
              animate={apurado?.i === i && !sinMovimiento ? { x: [0, -5, 5, -4, 3, 0] } : undefined}
              transition={{ duration: 0.4 }}
            >
              <Paquete ancho={r.ancho} alto={r.alto} envoltorio={r.envoltorio} abierto={abiertos.includes(i)} />
              {/* la etiqueta con su número */}
              <g transform={`translate(${r.ancho / 2 - 7} -11)`}>
                <circle r="9" fill="#f8f4e8" stroke="#7a5230" strokeWidth="1.2" />
                <text textAnchor="middle" y="5" fontSize="16" fill="#7c1122" style={{ fontFamily: 'var(--font-mano)', fontWeight: 700 }}>{i + 1}</text>
              </g>
            </motion.svg>
            {encendido && i === toca && (
              <Globito className="bottom-[74%]" tarda={i === 0 && foto === null ? 1.2 : 0.3}>{ESCENA.globitoRegalo}</Globito>
            )}
          </motion.button>
        ))}
      </motion.div>

      <p className="fuente-mano mt-7 px-6 text-center text-2xl text-texto" aria-live="polite">
        {indicacion()}
      </p>

      <AnimatePresence>
        {foto !== null && <FotoDelRegalo key={foto} foto={FOTOS_DE_NAVIDAD[foto]} alCerrar={() => setFoto(null)} />}
      </AnimatePresence>
    </section>
  )
}

/** El globito que señala lo que se toca ahora. Nunca hay más de uno. */
function Globito({ children, className, tarda = 0.6 }: { children: string; className: string; tarda?: number }) {
  const sinMovimiento = useReducedMotion() ?? false
  return (
    <motion.span
      aria-hidden
      initial={{ opacity: 0, scale: 0.6, x: '-50%' }}
      animate={{ opacity: 1, scale: 1, x: '-50%', y: sinMovimiento ? 0 : [0, -7, 0] }}
      transition={{
        opacity: { delay: tarda, duration: 0.3 },
        scale: { delay: tarda, type: 'spring', stiffness: 260, damping: 14 },
        y: { delay: tarda, duration: 1.3, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`fuente-mano pointer-events-none absolute left-1/2 z-10 rounded-full bg-acento px-4 py-1 text-xl font-bold leading-tight text-fondo shadow-[0_6px_18px_rgb(0_0_0/0.45)] ${className}`}
    >
      {children}
      <span className="absolute left-1/2 top-full -mt-1.5 h-3 w-3 -translate-x-1/2 rotate-45 bg-acento" />
    </motion.span>
  )
}

/** La polaroid que sale de la caja, sola en medio de la pantalla. */
function FotoDelRegalo({ foto, alCerrar }: { foto: Foto; alCerrar: () => void }) {
  const sinMovimiento = useReducedMotion() ?? false
  const boton = useRef<HTMLButtonElement>(null)
  useFondoQuieto(alCerrar)
  useEffect(() => boton.current?.focus({ preventScroll: true }), [])

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal
      aria-label={foto.pie}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={alCerrar}
      className="fixed inset-0 z-[70] grid cursor-pointer place-items-center overflow-y-auto bg-fondo/90 p-6 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center">
        <motion.div
          initial={sinMovimiento ? false : { y: 220, scale: 0.35, rotate: -14 }}
          animate={{ y: 0, scale: 1, rotate: -2 }}
          transition={{ type: 'spring', stiffness: 120, damping: 15 }}
          className="relative w-[min(78vw,21rem)] rounded-sm bg-[#f4efe6] p-3 pb-5 shadow-[0_24px_70px_-20px_rgb(0_0_0/0.9)]"
        >
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 rounded-[2px] bg-rosa-roja/60" />
          <FotoCifrada foto={foto} proporcion="4 / 5" className="block w-full rounded-[1px]" />
          <p className="fuente-mano mt-4 text-center text-2xl leading-tight text-[#4a4038]">{foto.pie}</p>
        </motion.div>
        <button ref={boton} type="button" onClick={alCerrar} className="fuente-mano mt-8 min-h-11 px-6 text-lg text-texto-suave transition-colors hover:text-acento">
          {ESCENA.cerrarFoto}
        </button>
      </div>
    </motion.div>,
    document.body,
  )
}
