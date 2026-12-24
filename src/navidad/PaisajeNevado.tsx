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

/** La loma donde termina cada página, con alguien distinto parado ahí. */
export function PaisajeNevado() {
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
      <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute bottom-0 h-44 w-full">
        <Tintas />
        <defs>
          <linearGradient id="nv-suelo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5f9ff" />
            <stop offset="40%" stopColor="#dbe6f4" />
            <stop offset="72%" stopColor="#c0d1e6" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#b3c6de" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="nv-suelo-atras" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8ba4c2" />
            <stop offset="100%" stopColor="#8ba4c2" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <Pino x={36} y={92} escala={0.95} tono="#143a29" />
        <Pino x={84} y={84} escala={0.66} tono="#143a29" />
        <Pino x={318} y={82} escala={0.7} tono="#143a29" />
        <Pino x={368} y={92} escala={1.05} tono="#143a29" />
        <path d="M-200,86C-60,60 60,84 160,78C270,70 420,72 600,90V170H-200Z" fill="url(#nv-suelo-atras)" />
        <path d="M-200,112C-60,92 70,88 200,94C330,100 440,90 600,108V170H-200Z" fill="url(#nv-suelo)" />
      </svg>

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
    </div>
  )
}
