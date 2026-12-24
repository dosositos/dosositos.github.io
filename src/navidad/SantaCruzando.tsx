import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ESCENA } from '@/content/navidad'
import { Trineo } from '@/navidad/piezas'

const PRIMERA_VEZ = 5_000
const ENTRE_VUELTAS = 34_000
const LO_QUE_TARDA = 15

const CHISPAS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  const lejos = 54 + (i % 3) * 22
  return { x: Math.cos(a) * lejos, y: Math.sin(a) * lejos, r: 3 + (i % 3) * 1.6 }
})

/** Santa cruza el cielo de la portada cada tanto. Si lo alcanza, saluda. */
export function SantaCruzando() {
  const sinMovimiento = useReducedMotion() ?? false
  const [vuelta, setVuelta] = useState(0)
  const [saludos, setSaludos] = useState(0)

  useEffect(() => {
    if (sinMovimiento) return
    const espera = setTimeout(
      () => {
        setSaludos(0)
        setVuelta((v) => v + 1)
      },
      vuelta === 0 ? PRIMERA_VEZ : ENTRE_VUELTAS + LO_QUE_TARDA * 1000,
    )
    return () => clearTimeout(espera)
  }, [vuelta, sinMovimiento])

  if (sinMovimiento || vuelta === 0) return null

  return (
    <motion.div
      key={vuelta}
      className="pointer-events-none absolute left-0 top-[4.4rem] z-[7] w-44 sm:w-60"
      initial={{ x: -250, y: 46, rotate: -5 }}
      animate={{ x: window.innerWidth + 60, y: [46, 4, -8, 6, -30], rotate: [-7, -5, 1, 3, -8] }}
      transition={{ duration: LO_QUE_TARDA, ease: 'linear' }}
    >
      <button
        type="button"
        onClick={() => setSaludos((n) => n + 1)}
        aria-label="Saludar a Santa"
        tabIndex={-1}
        className="pointer-events-auto relative block aspect-[330/120] w-full cursor-pointer"
      >
        <Trineo />
      </button>
      {saludos > 0 && (
        <span key={saludos} aria-live="polite" className="absolute left-1/4 top-1/3">
          {CHISPAS.map((c, i) => (
            <motion.span
              key={i}
              className={`absolute rounded-full ${i % 3 ? 'bg-margarita' : 'bg-girasol'}`}
              style={{ width: c.r * 2, height: c.r * 2 }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: c.x, y: c.y + 26, opacity: 0 }}
              transition={{ duration: 1.3, ease: 'easeOut' }}
            />
          ))}
          <motion.span
            className="fuente-mano absolute -translate-x-1/3 whitespace-nowrap rounded-full bg-margarita px-4 py-1 text-lg text-[#7c1122]"
            initial={{ y: 30, scale: 0.4, opacity: 0 }}
            animate={{ y: 48, scale: 1, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.6, times: [0, 0.1, 0.8, 1] }}
          >
            {ESCENA.santa}
          </motion.span>
        </span>
      )}
    </motion.div>
  )
}
