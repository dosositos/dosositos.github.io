import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { nevada } from '@/navidad/nevada'

/** Los copos que caen por delante de toda la web. No atrapa ningún toque. */
export function CoposDeNieve() {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const sinMovimiento = useReducedMotion() ?? false

  useEffect(() => {
    if (lienzo.current) return nevada.encender(lienzo.current, sinMovimiento)
  }, [sinMovimiento])

  return (
    <canvas ref={lienzo} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[6] h-lvh w-screen" />
  )
}

/**
 * Donde se pinta la nieve que ya cayó. Va dentro de la hoja de cada página:
 * rueda con ella, se funde con ella y se va con ella.
 */
export function CapaDeMantos() {
  const capa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (capa.current) return nevada.ponerCapa(capa.current)
  }, [])

  return <div ref={capa} aria-hidden className="pointer-events-none absolute inset-0 z-[5]" />
}
