import { useInView } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { FECHAS } from '@/content/config'
import { JARDIN } from '@/content/navidad'
import { frasearMeses, mesesDeNovios } from '@/lib/temporada'
import { fechaLarga, fechaNI, partesLocales } from '@/lib/tiempo'
import { useTemporada } from '@/navidad/ProveedorTemporada'

/**
 * Un jardín en la nieve: una flor por cada mes de novios.
 *
 * No hay nada que mantener. Las flores salen de contar los 24 que han pasado,
 * así que el próximo aparece una más sola, y el capullo del final siempre es
 * el mes que viene. Son las de siempre: las de lego y las de los ramos.
 */

/** De a seis: así, cada 24 de diciembre, el capullo queda al lado de la última. */
const POR_FILA = 6

type Clase = 'girasol' | 'rosa' | 'tulipan' | 'hibisco' | 'margarita'

/** El orden en que se siembran. La primera es una rosa roja, como las del ramo. */
const SIEMBRA: { clase: Clase; color: string; sombra: string }[] = [
  { clase: 'rosa', color: '#c33b52', sombra: '#7c1a2c' },
  { clase: 'tulipan', color: '#f5c451', sombra: '#c48a1c' },
  { clase: 'margarita', color: '#f8f4e8', sombra: '#cfc6ae' },
  { clase: 'hibisco', color: '#ea6f9b', sombra: '#a93a66' },
  { clase: 'girasol', color: '#f0a52e', sombra: '#b06d12' },
  { clase: 'tulipan', color: '#b7a5e0', sombra: '#7a64ae' },
  { clase: 'rosa', color: '#f3b9c8', sombra: '#c47a8e' },
  { clase: 'margarita', color: '#f4c02c', sombra: '#b98508' },
  { clase: 'rosa', color: '#f3d377', sombra: '#bf9a35' },
]

const petalos = (n: number, dibujo: (i: number) => ReactNode, corrido = 0) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(i * 360) / n + corrido})`}>{dibujo(i)}</g>
  ))

/** La cabeza de la flor, con (0, 0) en su centro. */
function Cabeza({ clase, color, sombra }: { clase: Clase; color: string; sombra: string }) {
  switch (clase) {
    case 'girasol':
      return (
        <>
          {petalos(13, () => <ellipse cy="-12.5" rx="3.4" ry="7.4" fill={sombra} />, 14)}
          {petalos(13, () => <path d="M0,-20C4,-15 3.6,-9 0,-6C-3.6,-9 -4,-15 0,-20Z" fill={color} />)}
          <circle r="7.6" fill="#5a3418" />
          <circle r="7.6" fill="none" stroke="#8a5a2a" strokeWidth="1.8" strokeDasharray="1.4 1.6" />
          <circle r="3.6" fill="#3a2010" />
        </>
      )
    case 'margarita':
      return (
        <>
          {petalos(11, () => <ellipse cy="-11.5" rx="3.6" ry="7.6" fill={sombra} />, 16)}
          {petalos(11, () => <ellipse cy="-11.5" rx="3.3" ry="7.4" fill={color} />)}
          <circle r="5.4" fill={color === '#f8f4e8' ? '#f0a52e' : '#8a4a14'} />
          <circle cx="-1.5" cy="-1.6" r="1.7" fill="#fff" opacity="0.35" />
        </>
      )
    case 'hibisco':
      return (
        <>
          {petalos(5, () => (
            <>
              <path d="M0,0C-11,-5 -12,-18 -4,-20Q0,-17 4,-20C12,-18 11,-5 0,0Z" fill={color} stroke={sombra} strokeWidth="0.8" />
              <path d="M0,-3V-14M0,-5L-4,-13M0,-5L4,-13" stroke={sombra} strokeWidth="0.8" opacity="0.6" />
            </>
          ))}
          <circle r="4.4" fill={sombra} />
          <path d="M0,0L8,-11" stroke="#f6e3b0" strokeWidth="2" strokeLinecap="round" />
          <path d="M8,-11h0M5.5,-10.4h0M8.6,-8.2h0" stroke="#f4c02c" strokeWidth="3" strokeLinecap="round" />
        </>
      )
    case 'tulipan':
      return (
        <>
          <path d="M-11,-12C-14,2 -10,11 0,12C10,11 14,2 11,-12L5,-5L0,-15L-5,-5Z" fill={sombra} />
          <path d="M-11,-12C-13,2 -9,11 0,12C-4,4 -5,-3 -5,-6Z" fill={color} />
          <path d="M11,-12C13,2 9,11 0,12C4,4 5,-3 5,-6Z" fill={color} />
          <path d="M0,-15C-7,-6 -7,6 0,12C7,6 7,-6 0,-15Z" fill={color} />
          <path d="M-2,-9C-4.4,-4 -4.4,2 -2.4,7" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )
    case 'rosa':
      return (
        <>
          {petalos(5, () => <path d="M0,2C-12,0 -12,-15 0,-16C12,-15 12,0 0,2Z" fill={sombra} />, 36)}
          {petalos(5, () => <path d="M0,1C-10,0 -10,-12.5 0,-13.5C10,-12.5 10,0 0,1Z" fill={color} stroke={sombra} strokeWidth="0.7" />)}
          <circle r="7.6" fill={color} stroke={sombra} strokeWidth="1" />
          <path d="M-5,1.5C-5,-5.5 4.6,-5.6 4.8,0.4C4.9,4.6 -1.9,4.8 -2,0.9C-2,-1.6 1.6,-1.7 1.8,0.4" fill="none" stroke={sombra} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-6,-8C-3,-11 2,-11.4 5,-9" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )
  }
}

/** Una mata entera: tallo, hojas, flor y el montoncito de nieve del pie. */
function Mata({ i, nueva }: { i: number; nueva: boolean }) {
  const semilla = SIEMBRA[i % SIEMBRA.length]
  // Que no parezcan soldados: cada una con su alto y su inclinación.
  const alto = 40 + ((i * 7) % 5) * 3.4
  const ladeo = (((i * 5) % 7) - 3) * 1.5
  return (
    <svg viewBox="-32 -84 64 92" aria-hidden className="h-full w-full overflow-visible">
      {nueva && <circle cx={ladeo} cy={-alto - 4} r="30" fill="url(#nv-flor-nueva)" />}
      <path d={`M0,2C${-ladeo},${-alto * 0.35} ${ladeo},${-alto * 0.6} ${ladeo},${-alto}`} fill="none" stroke="#4e7f5e" strokeWidth="3" strokeLinecap="round" />
      <path d={`M0,-9C-9,-12 -16,-20 -15,-27C-7,-26 -1,-19 0,-9Z`} fill="#5d9470" />
      <path d={`M0,-15C8,-17 14,-24 14,-31C6,-30 1,-24 0,-15Z`} fill="#47765a" />
      <g transform={`translate(${ladeo} ${-alto - 5}) rotate(${ladeo * 2}) scale(${nueva ? 1.18 : 1})`}>
        <Cabeza {...semilla} />
      </g>
      <path d="M-19,5C-16,-4 -7,-6 0,-5C8,-7 16,-3 19,5Z" fill="#fff" />
    </svg>
  )
}

function Capullo() {
  return (
    <svg viewBox="-32 -84 64 92" aria-hidden className="h-full w-full overflow-visible">
      <path d="M0,2C2,-10 -2,-20 1,-31" fill="none" stroke="#4e7f5e" strokeWidth="3" strokeLinecap="round" />
      <path d="M0,-8C-8,-10 -14,-17 -13,-23C-6,-22 -1,-16 0,-8Z" fill="#5d9470" />
      <path d="M1,-51C8,-44 8,-35 1,-31C-6,-35 -6,-44 1,-51Z" fill="#f3b9c8" />
      <path d="M1,-28C-8,-31 -8,-41 -4,-45C-3,-39 -1,-36 1,-35C3,-36 5,-39 6,-45C10,-41 10,-31 1,-28Z" fill="#5d9470" />
      <path d="M-5,-50C-2,-54 4,-54 7,-50C4,-51 -2,-51 -5,-50Z" fill="#fff" />
      <path d="M-19,5C-16,-4 -7,-6 0,-5C8,-7 16,-3 19,5Z" fill="#fff" />
    </svg>
  )
}

/** El 24 en que se cumplió el mes número `n`. */
function fechaDelMes(n: number): Date {
  const novios = partesLocales(new Date(FECHAS.novios.fecha))
  const corridos = novios.mes - 1 + n
  return fechaNI(novios.anio + Math.floor(corridos / 12), (corridos % 12) + 1, novios.dia)
}

export function JardinDeMeses() {
  const { ahora } = useTemporada()
  const meses = mesesDeNovios(ahora)
  const caja = useRef<HTMLDivElement>(null)
  const brota = useInView(caja, { once: true, margin: '-80px 0px' })
  const [tocada, setTocada] = useState<number | null>(null)

  // Las flores y, al final, el capullo del mes que viene.
  const matas = Array.from({ length: meses + 1 }, (_, i) => i + 1)
  const filas = Array.from({ length: Math.ceil(matas.length / POR_FILA) }, (_, f) => matas.slice(f * POR_FILA, (f + 1) * POR_FILA))

  const letrero = () => {
    if (tocada === null) return { arriba: `${meses} ${meses === 1 ? 'flor' : 'flores'}`, abajo: JARDIN.invitacion }
    const fecha = fechaLarga(fechaDelMes(tocada))
    if (tocada > meses) return { arriba: 'un capullo', abajo: `${JARDIN.capullo} ${fecha}` }
    const seña = tocada === 1 ? JARDIN.primera : tocada === meses ? JARDIN.laDeAhora : null
    return { arriba: frasearMeses(tocada), abajo: seña ? `${fecha}, ${seña}` : fecha }
  }
  const { arriba, abajo } = letrero()

  return (
    <section id="jardin" aria-label={JARDIN.titulo} className="flex w-full max-w-lg scroll-mt-20 flex-col items-center text-center">
      <h2 className="font-display text-3xl texto-degradado sm:text-4xl">{JARDIN.titulo}</h2>
      <p className="fuente-mano mt-2 text-xl text-texto-suave">{JARDIN.explicacion}</p>

      <div className="papel mt-9 w-full max-w-xs rounded-2xl px-5 py-4" aria-live="polite">
        <p className="font-display text-2xl text-acento">{arriba}</p>
        <p className="fuente-mano text-lg text-texto-suave">{abajo}</p>
      </div>

      <svg width="0" height="0" aria-hidden className="absolute">
        <defs>
          <radialGradient id="nv-flor-nueva">
            <stop offset="0%" stopColor="#ffe9b0" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#f7cf7c" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* En la computadora la loma sigue a los lados y se deshace. Se difumina
          todo junto: fila por fila se notaban las costuras. */}
      <div
        ref={caja}
        className="relative -mx-5 mt-4 w-screen max-w-lg self-center overflow-x-clip px-3 sm:w-[min(100vw,50rem)] sm:max-w-none sm:px-[max(0.75rem,calc((min(100vw,50rem)-32rem)/2))] sm:[mask-image:linear-gradient(to_right,transparent,#000_20%,#000_80%,transparent)]"
      >
        {filas.map((fila, f) => (
          <div key={fila[0]} className={`relative flex justify-center ${f > 0 ? '-mt-1.5' : ''}`} style={{ zIndex: f }}>
            {/* La loma de esta fila. Las de adelante son más claras. */}
            <span
              aria-hidden
              className="absolute -bottom-20 -left-3 -right-3 top-[60%] sm:-left-36 sm:-right-36"
              style={{
                background: `linear-gradient(to bottom, color-mix(in srgb, #ffffff ${52 + (f / filas.length) * 48}%, #7f98b6), color-mix(in srgb, #ffffff ${26 + (f / filas.length) * 48}%, #7f98b6) 7rem)`,
                borderRadius: f % 2 ? '58% 42% 0 0 / 26px 16px 0 0' : '40% 60% 0 0 / 15px 27px 0 0',
                maskImage: f === filas.length - 1 ? 'linear-gradient(to bottom, #000 50%, transparent)' : undefined,
              }}
            />
            {fila.map((n) => {
              const capullo = n > meses
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTocada(n === tocada ? null : n)}
                  aria-pressed={n === tocada}
                  aria-label={capullo ? 'El capullo del mes que viene' : `La flor del mes ${n}`}
                  className="relative h-[5.6rem] w-1/6 max-w-[5rem] cursor-pointer transition-transform duration-300 ease-rebote aria-pressed:-translate-y-2 aria-pressed:scale-110"
                >
                  <span
                    className={`block h-full w-full origin-[50%_92%] ${brota ? 'anima-brotar' : 'opacity-0'}`}
                    style={{ animationDelay: `${0.15 + n * 0.075}s` }}
                  >
                    {capullo ? <Capullo /> : <Mata i={n - 1} nueva={n === meses} />}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
        <div className="h-20" />
      </div>
    </section>
  )
}
