import { useEffect, useRef } from 'react'

/** Mientras algo tapa la pantalla: la página de atrás no rueda y Escape cierra. */
export function useFondoQuieto(alCerrar: () => void) {
  const cerrar = useRef(alCerrar)
  cerrar.current = alCerrar

  useEffect(() => {
    const quien = document.activeElement as HTMLElement | null
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const alTecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar.current()
    window.addEventListener('keydown', alTecla)
    return () => {
      document.body.style.overflow = antes
      window.removeEventListener('keydown', alTecla)
      // Al cerrar, el foco vuelve a lo que se tocó y no al principio.
      quien?.focus?.({ preventScroll: true })
    }
  }, [])
}
