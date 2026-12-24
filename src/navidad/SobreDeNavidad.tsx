import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FotoCifrada } from '@/componentes/FotoCifrada'
import { Petalos } from '@/componentes/Petalos'
import { CARTA_DE_RESPALDO, SOBRE, type CartaDelMes } from '@/content/navidad'
import { abrirSobreUnaVez, claveRecordada } from '@/lib/cripto'
import { anioDeNavidad, esNochebuena, frasearMeses, mesesDeNovios, nochebuena, sobreAbierto } from '@/lib/temporada'
import { fechaLarga } from '@/lib/tiempo'
import { Tintas } from '@/navidad/piezas'
import { ahoraMismo } from '@/navidad/reloj'
import { useFondoQuieto } from '@/navidad/useFondoQuieto'

/**
 * El sobre del mes que cumplen.
 *
 * Desde el 1 de diciembre está ahí, con el lacre puesto y la cuenta corriendo.
 * A la medianoche en que empieza el 24 se puede abrir, sin recargar la página,
 * y sigue abierto hasta que se va la temporada.
 *
 * La carta viaja cifrada en navidad.enc y **no se pide hasta que toca**: antes
 * de la hora no está ni en la memoria del teléfono.
 */

const LLAVE = 'dosositos:carta-del-24'

type Fase = 'cerrado' | 'abriendo' | 'carta' | 'leido'

function yaLeida(anio: number) {
  try {
    return localStorage.getItem(LLAVE) === String(anio)
  } catch {
    return false
  }
}

/** «1 día 4 h 12 min», o «3 h 12 min 08 s» cuando ya falta poco. */
function cuentaRegresiva(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const dias = Math.floor(s / 86_400)
  const h = Math.floor((s % 86_400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (dias > 0) return `${dias} ${dias === 1 ? 'día' : 'días'} ${h} h ${m} min`
  return `${h} h ${String(m).padStart(2, '0')} min ${String(s % 60).padStart(2, '0')} s`
}

export function SobreDeNavidad() {
  const sinMovimiento = useReducedMotion() ?? false
  const [ahora, setAhora] = useState(ahoraMismo)
  const anio = anioDeNavidad(ahora)
  const abierto = sobreAbierto(ahora)
  const el24 = nochebuena(ahora)
  // Los meses del 24, no los de hoy: en enero la carta sigue hablando de él.
  const meses = frasearMeses(mesesDeNovios(el24))

  const [fase, setFase] = useState<Fase>(() => (sobreAbierto(ahoraMismo()) && yaLeida(anioDeNavidad(ahoraMismo())) ? 'leido' : 'cerrado'))
  const [carta, setCarta] = useState<CartaDelMes | null>(null)
  const [fallo, setFallo] = useState(false)
  const [apuros, setApuros] = useState(0)
  const reloj = useRef(0)

  useEffect(() => {
    const id = setInterval(() => setAhora(ahoraMismo()), abierto ? 30_000 : 1000)
    return () => clearInterval(id)
  }, [abierto])

  useEffect(() => () => clearTimeout(reloj.current), [])

  async function traerCarta() {
    const clave = claveRecordada()
    if (!clave) throw new Error('sin clave')
    const todas = await abrirSobreUnaVez<Record<string, CartaDelMes>>('navidad', clave)
    return todas[anio] ?? CARTA_DE_RESPALDO
  }

  async function tocar() {
    if (!abierto) {
      setApuros((n) => n + 1)
      return
    }
    if (fase === 'abriendo' || fase === 'carta') return
    setFallo(false)
    const repetida = fase === 'leido'
    if (!repetida) setFase('abriendo')
    const desde = performance.now()
    try {
      setCarta(await traerCarta())
    } catch {
      setFallo(true)
      setFase(repetida ? 'leido' : 'cerrado')
      return
    }
    try {
      localStorage.setItem(LLAVE, String(anio))
    } catch {
      // Sin memoria, el lacre vuelve a estar puesto la próxima vez.
    }
    // Lo que tardó en descifrar se descuenta de la animación.
    const falta = repetida || sinMovimiento ? 0 : Math.max(0, 1750 - (performance.now() - desde))
    reloj.current = window.setTimeout(() => setFase('carta'), falta)
  }

  const destapado = fase !== 'cerrado'
  const cuando = esNochebuena(ahora) ? SOBRE.hoy : abierto ? SOBRE.despues : SOBRE.antes

  return (
    <section aria-label="La carta del 24" className="flex w-full flex-col items-center text-center">
      <p className="text-[0.72rem] uppercase tracking-[0.3em] text-texto-suave">{cuando}</p>
      <h2 className="resplandor mt-3 font-display text-[2.7rem] leading-none text-acento min-[400px]:text-5xl sm:text-6xl">
        {meses}
        {/* A mano y no con `useTrazo`: a la medianoche el sobre cambia de
            lugar, y aquel trazo se quedaba donde estaba antes. */}
        <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden className="mt-2 h-2.5 w-full">
          <path d="M3,6C70,2 180,4 297,5C210,6 90,7 14,10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </h2>
      <p className="fuente-mano mt-4 text-xl text-texto-suave">{SOBRE.deNovios}</p>

      <motion.button
        key={apuros}
        type="button"
        onClick={tocar}
        aria-label={abierto ? (fase === 'leido' ? SOBRE.otraVez : SOBRE.abrir) : `${SOBRE.sellado}. Faltan ${cuentaRegresiva(el24.getTime() - ahora.getTime())}`}
        animate={apuros > 0 && !abierto && !sinMovimiento ? { rotate: [0, -3, 3, -2, 2, 0] } : undefined}
        whileTap={sinMovimiento ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.45 }}
        className={`relative block aspect-[300/200] w-[min(82vw,21rem)] cursor-pointer transition-[margin] duration-700 ${destapado ? 'mt-40' : 'mt-10'}`}
      >
        <span aria-hidden className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgb(var(--t-brillo)/0.28),transparent)]" />
        <Sobre destapado={destapado} sinMovimiento={sinMovimiento} estreno={fase === 'abriendo'} />
        {/* La nieve se junta en el filo solo mientras está cerrado */}
        {!destapado && <span data-nieve aria-hidden className="absolute inset-0 rounded-md" />}
      </motion.button>

      <div className="mt-7 min-h-16">
        {abierto ? (
          <p className={`fuente-mano text-2xl text-acento ${fase === 'cerrado' ? 'anima-latido' : ''}`}>
            {fase === 'leido' || fase === 'carta' ? SOBRE.otraVez : SOBRE.abrir}
          </p>
        ) : (
          <>
            <p className="font-display text-2xl tabular-nums text-texto">{cuentaRegresiva(el24.getTime() - ahora.getTime())}</p>
            <p className="fuente-mano mt-1 text-lg text-texto-suave" aria-live="polite">
              {apuros > 0 ? SOBRE.apurada : SOBRE.sellado}
            </p>
          </>
        )}
        {fallo && <p role="alert" className="mt-3 max-w-xs text-sm text-hibisco">{SOBRE.noAbre}</p>}
      </div>

      <AnimatePresence>
        {fase === 'carta' && carta && (
          <Carta key="carta" carta={carta} meses={meses} fecha={fechaLarga(el24)} alCerrar={() => setFase('leido')} />
        )}
      </AnimatePresence>
    </section>
  )
}

/* ── El sobre ────────────────────────────────────────────────────── */

function Sobre({ destapado, estreno, sinMovimiento }: { destapado: boolean; estreno: boolean; sinMovimiento: boolean }) {
  const suave = [0.22, 1, 0.36, 1] as const
  const de = (duration: number, delay = 0) => (estreno && !sinMovimiento ? { duration, delay, ease: suave } : { duration: 0 })
  const lamina = 'absolute inset-0 h-full w-full overflow-visible'

  return (
    <span aria-hidden className="absolute inset-0 block" style={{ perspective: 900 }}>
      {/* el fondo, forrado con la tela de los lazos del arbolito */}
      <svg viewBox="0 0 300 200" className={lamina} style={{ zIndex: 1, filter: 'drop-shadow(0 18px 26px rgb(0 0 0 / 0.55))' }}>
        <Tintas />
        <rect width="300" height="200" rx="7" fill="#cdb48a" />
        <rect x="5" y="5" width="290" height="120" rx="5" fill="url(#nv-escoces)" />
        <rect x="5" y="5" width="290" height="120" rx="5" fill="#000" opacity="0.28" />
      </svg>

      {/* la hoja, que sube */}
      <motion.span
        className="absolute left-[6%] top-[6%] block h-[88%] w-[88%] rounded-sm bg-[#fbf6ea] shadow-[0_2px_10px_rgb(0_0_0/0.3)]"
        style={{ zIndex: 3 }}
        initial={false}
        animate={{ y: destapado ? '-42%' : '0%' }}
        transition={de(0.85, 0.78)}
      >
        <span className="fuente-mano block pt-[7%] text-center text-xl text-[#7c1122]">{SOBRE.para}</span>
        <span className="mx-auto mt-2 block h-px w-1/2 bg-[#7c1122]/25" />
      </motion.span>

      {/* el bolsillo de adelante */}
      <svg viewBox="0 0 300 200" className={lamina} style={{ zIndex: 4 }}>
        <defs>
          <linearGradient id="nv-sobre-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7ecd4" />
            <stop offset="100%" stopColor="#d9c197" />
          </linearGradient>
          <linearGradient id="nv-sobre-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf5e3" />
            <stop offset="100%" stopColor="#e6d2ab" />
          </linearGradient>
        </defs>
        <path d="M0,3Q0,0 3,1L136,108L0,200Z" fill="url(#nv-sobre-a)" />
        <path d="M300,3Q300,0 297,1L164,108L300,200Z" fill="url(#nv-sobre-a)" />
        <path d="M4,199L134,98Q150,87 166,98L296,199Q297,200 293,200H7Q3,200 4,199Z" fill="url(#nv-sobre-b)" stroke="#b99c6a" strokeOpacity="0.5" />
      </svg>

      {/* la solapa: se levanta y al pasar la mitad queda detrás de la hoja */}
      <motion.span
        className="absolute inset-0 block"
        style={{ transformOrigin: '50% 0%', transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateX: destapado ? 180 : 0, zIndex: destapado ? 2 : 5 }}
        transition={{ rotateX: de(0.7, 0.3), zIndex: { duration: 0, delay: estreno && !sinMovimiento ? 0.55 : 0 } }}
      >
        <svg viewBox="0 0 300 200" className={lamina}>
          <path d="M1,4Q0,0 6,0H294Q300,0 299,4L166,116Q150,129 134,116Z" fill={destapado ? '#d2bb8f' : 'url(#nv-sobre-b)'} stroke="#b99c6a" strokeOpacity="0.55" />
          {destapado && <path d="M22,5H278L160,108Q150,116 140,108Z" fill="url(#nv-escoces)" />}
        </svg>
      </motion.span>

      {/* el lacre: una huellita de oso. Al abrir se parte en dos. */}
      {[-1, 1].map((lado) => (
        <motion.span
          key={lado}
          className="absolute left-1/2 top-[59%] block h-[5.2rem] w-[5.2rem]"
          style={{ zIndex: 6, x: '-50%', y: '-50%', clipPath: lado < 0 ? 'polygon(0 0,52% 0,45% 32%,55% 58%,48% 100%,0 100%)' : 'polygon(52% 0,100% 0,100% 100%,48% 100%,55% 58%,45% 32%)' }}
          initial={false}
          animate={destapado ? { x: `calc(-50% + ${lado * 46}px)`, y: '60%', rotate: lado * 48, opacity: 0 } : { x: '-50%', y: '-50%', rotate: 0, opacity: 1 }}
          transition={de(0.6)}
        >
          <svg viewBox="-42 -42 84 84" className="h-full w-full">
            <ellipse cy="4" rx="36" ry="37" fill="#4a2f1c" opacity="0.28" />
            <path d="M0,-37C12,-39 20,-32 28,-27C37,-20 34,-10 37,0C39,12 33,20 26,27C19,35 10,34 0,37C-11,38 -19,34 -27,27C-35,20 -35,11 -37,0C-38,-11 -34,-19 -27,-27C-20,-34 -11,-35 0,-37Z" fill="#a51d33" />
            <circle r="27" fill="#c22f47" />
            <circle r="27" fill="none" stroke="#7c1122" strokeWidth="2" opacity="0.6" />
            <path d="M-22,-16A28,28 0 0,1 8,-26" fill="none" stroke="#ff9aa6" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
            <g fill="#8a1428">
              <path d="M0,-2C9,-2 14,6 12,12C10,17 4,15 0,15C-4,15 -10,17 -12,12C-14,6 -9,-2 0,-2Z" />
              <ellipse cx="-13" cy="-4" rx="4" ry="5" transform="rotate(-24 -13 -4)" />
              <ellipse cx="-5" cy="-11" rx="4" ry="5.4" transform="rotate(-8 -5 -11)" />
              <ellipse cx="5" cy="-11" rx="4" ry="5.4" transform="rotate(8 5 -11)" />
              <ellipse cx="13" cy="-4" rx="4" ry="5" transform="rotate(24 13 -4)" />
            </g>
          </svg>
        </motion.span>
      ))}
    </span>
  )
}

/* ── La carta ────────────────────────────────────────────────────── */

function Carta({ carta, meses, fecha, alCerrar }: { carta: CartaDelMes; meses: string; fecha: string; alCerrar: () => void }) {
  const hoja = useRef<HTMLDivElement>(null)
  useFondoQuieto(alCerrar)
  useEffect(() => hoja.current?.focus({ preventScroll: true }), [])

  // Las entradas van en CSS y con `backwards`: si no corren, el texto se
  // queda a la vista (ver `anima-aparecer` en index.css).
  const espera = (s: number) => ({ animationDelay: `${s}s` })

  function irAlJardin() {
    alCerrar()
    // Un respiro para que la carta se quite y la página vuelva a rodar.
    setTimeout(() => document.getElementById('jardin')?.scrollIntoView({ block: 'start' }), 350)
  }

  return createPortal(
    <motion.div
      ref={hoja}
      role="dialog"
      aria-modal
      aria-labelledby="carta-del-24"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-fondo outline-none"
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgb(var(--t-brillo)/0.3),transparent)]" />
      <Petalos cantidad={18} />

      <div className="relative mx-auto max-w-xl px-5 pb-20 pt-[max(3.5rem,env(safe-area-inset-top))] text-center">
        <p className="anima-aparecer text-[0.7rem] uppercase tracking-[0.3em] text-texto-suave" style={espera(0.1)}>{fecha}</p>
        <h2 id="carta-del-24" className="anima-aparecer resplandor mt-4 font-display text-[3.4rem] leading-[0.95] text-acento sm:text-7xl" style={espera(0.2)}>
          {meses}
        </h2>

        <div className="anima-aparecer relative z-10 mx-auto mt-10 w-[min(62vw,15rem)]" style={espera(0.45)}>
          <div className="relative rotate-2 rounded-sm bg-[#fffaf0] p-2.5 pb-9 shadow-[0_18px_44px_-14px_rgb(0_0_0/0.75)]">
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-3 rounded-[2px] bg-rosa-roja/60" />
            <FotoCifrada foto={SOBRE.foto} proporcion="1 / 1" className="block w-full rounded-[1px]" />
          </div>
        </div>

        <article
          className="anima-aparecer relative -mt-20 rounded-xl bg-[#f8f1e0] px-6 pb-10 pt-28 text-left text-[#3a2a22] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] sm:px-10"
          style={{
            ...espera(0.6),
            backgroundImage:
              'repeating-linear-gradient(0deg, rgb(58 42 34 / 0.018) 0 1px, transparent 1px 3px), radial-gradient(120% 60% at 50% 0%, rgb(255 255 255 / 0.8), transparent 65%)',
          }}
        >
          <h3 className="anima-aparecer text-center font-display text-3xl text-[#7c1122]" style={espera(0.8)}>{carta.titulo}</h3>
          {carta.parrafos.map((p, i) => (
            <p key={p} className="anima-aparecer fuente-mano mt-5 text-[1.4rem] leading-[1.35]" style={espera(0.95 + i * 0.18)}>
              {p.replaceAll('{meses}', meses)}
            </p>
          ))}
          <p className="anima-aparecer fuente-mano mt-8 text-center text-[1.7rem] leading-tight text-[#7c1122]" style={espera(1.9)}>{carta.cierre}</p>
          <p className="anima-aparecer fuente-mano mt-3 text-center text-xl" style={espera(2)}>{carta.firma}</p>
        </article>

        <div className="mt-9 flex flex-col items-center gap-3">
          <button type="button" onClick={irAlJardin} className="resplandor-caja min-h-12 rounded-full bg-acento px-8 py-3 font-display text-lg text-fondo">
            {SOBRE.alJardin}
          </button>
          <button type="button" onClick={alCerrar} className="fuente-mano min-h-11 px-6 text-lg text-texto-suave transition-colors hover:text-acento">
            {SOBRE.cerrar}
          </button>
        </div>
      </div>
    </motion.div>,
    document.body,
  )
}
