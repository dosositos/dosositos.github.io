import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { VECINOS, VECINO_DE_SIEMPRE, type Vecino } from '@/content/navidad'
import { Duende, Galleta, Gnomo, Muneco, Pino, Reno, Santa, Tintas } from '@/navidad/piezas'

const DIBUJO: Record<Vecino, () => React.ReactNode> = {
  reno: () => <Reno />,
  muneco: () => <Muneco />,
  duende: () => <Duende saluda />,
  gnomo: () => <Gnomo />,
  galleta: () => <Galleta />,
  santa: () => <Santa />,
}

/** Los pinos de la loma. En la pantalla ancha hay más, no más grandes. */
const PINOS: { x: number; y: number; escala: number; solo?: string }[] = [
  { x: 9, y: 128, escala: 1.05 },
  { x: 22, y: 140, escala: 0.7 },
  { x: 79, y: 138, escala: 0.75 },
  { x: 92, y: 126, escala: 1.15 },
  { x: 3, y: 134, escala: 0.8, solo: 'hidden md:block' },
  { x: 15, y: 142, escala: 0.85, solo: 'hidden md:block' },
  { x: 31, y: 132, escala: 0.95, solo: 'hidden md:block' },
  { x: 68, y: 132, escala: 0.9, solo: 'hidden md:block' },
  { x: 86, y: 134, escala: 0.8, solo: 'hidden md:block' },
  { x: 38, y: 134, escala: 0.65, solo: 'hidden lg:block' },
  { x: 62, y: 136, escala: 0.7, solo: 'hidden lg:block' },
  { x: 97, y: 134, escala: 0.75, solo: 'hidden lg:block' },
]

/** Una loma de lado a lado, maciza hasta el borde de abajo: es el suelo de la página. */
function Loma({ alto, id, trazo, colores }: { alto: string; id: string; trazo: string; colores: [string, string] }) {
  const cima = trazo.match(/V(\d+)/)![1]
  return (
    <svg
      viewBox={`0 0 1000 ${cima}`}
      preserveAspectRatio="none"
      aria-hidden
      className={`absolute bottom-0 w-full ${alto}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colores[0]} />
          <stop offset="100%" stopColor={colores[1]} />
        </linearGradient>
      </defs>
      <path d={trazo} fill={`url(#${id})`} />
    </svg>
  )
}

/** La loma donde termina cada página, con alguien distinto parado ahí. */
export function PaisajeNevado({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation()
  const { quien, frase } = VECINOS[pathname] ?? VECINO_DE_SIEMPRE
  const sinMovimiento = useReducedMotion() ?? false
  const [habla, setHabla] = useState(0)

  useEffect(() => setHabla(0), [pathname])
  useEffect(() => {
    if (habla === 0) return
    const t = setTimeout(() => setHabla(0), 4200)
    return () => clearTimeout(t)
  }, [habla])

  return (
    <div className="pointer-events-none relative h-60 w-full overflow-x-clip">
      <svg width="0" height="0" aria-hidden className="absolute">
        <Tintas />
      </svg>

      {/* Las lomas se estiran a lo ancho y el alto queda en píxeles. Antes el
          dibujo entero crecía con la pantalla, y en la computadora se
          recortaba hasta quedar una franja gris de lado a lado. */}
      <Loma alto="h-[11.5rem]" id="nv-suelo-atras" trazo="M0,34C120,4 260,6 420,26C590,46 760,2 1000,30V184H0Z" colores={['#8ba4c2', '#6f8aa9']} />
      {PINOS.map((p) => (
        <svg
          key={p.x}
          viewBox="-40 -86 80 92"
          aria-hidden
          className={`absolute w-20 -translate-x-1/2 overflow-visible ${p.solo ?? ''}`}
          style={{ left: `${p.x}%`, bottom: p.y }}
        >
          <Pino x={0} y={0} escala={p.escala} tono="#143a29" />
        </svg>
      ))}
      <Loma alto="h-[8.6rem]" id="nv-suelo" trazo="M0,46C160,10 300,30 470,18C640,6 820,50 1000,22V138H0Z" colores={['#f5f9ff', '#c9d8ea']} />

      <div className="absolute bottom-[4.2rem] left-1/2 h-36 w-36 -translate-x-1/2">
        <motion.button
          key={habla}
          type="button"
          onClick={() => setHabla((n) => n + 1)}
          aria-label="Saludar al que está en la nieve"
          className="pointer-events-auto block h-full w-full cursor-pointer"
          animate={habla > 0 && !sinMovimiento ? { y: [0, -20, 0, -7, 0] } : undefined}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <svg viewBox="-68 -138 136 144" aria-hidden className="h-full w-full overflow-visible">
            {DIBUJO[quien]()}
          </svg>
        </motion.button>
        <AnimatePresence>
          {habla > 0 && (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fuente-mano absolute bottom-[calc(100%+0.4rem)] left-1/2 w-64 -translate-x-1/2 rounded-2xl bg-margarita px-4 py-2 text-center text-lg leading-tight text-[#4a2f1c] shadow-lg"
            >
              {frase}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* La firma y la tortuga van pisando la nieve. Debajo de ella dejaban
          una franja vacía, y la página tiene que terminar aquí. */}
      {children}
    </div>
  )
}
