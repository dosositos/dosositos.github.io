import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { esNavidad } from '@/lib/temporada'
import { ahoraMismo } from '@/navidad/reloj'

/** Les pone o les quita el gorrito a los ositos de la pestaña. */
function ponerIconos(nombre: 'icono' | 'icono-navidad') {
  document.querySelector('link[rel="icon"]')?.setAttribute('href', `/${nombre}.png`)
  document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', `/${nombre}-telefono.png`)
}

interface Temporada {
  ahora: Date
  navidad: boolean
}

const Contexto = createContext<Temporada | null>(null)

/** Cada cuánto se mira el reloj. Con esto la medianoche se nota sola. */
const MS_ENTRE_MIRADAS = 20_000

/**
 * Le dice a toda la web qué hora es y si es Navidad.
 *
 * Se revisa solo, y también al volver a la pestaña: si ella deja la web
 * abierta la noche del 23, el sobre se abre a las doce sin recargar nada.
 */
export function ProveedorTemporada({ children }: { children: ReactNode }) {
  const [ahora, setAhora] = useState(ahoraMismo)
  const navidad = esNavidad(ahora)

  useEffect(() => {
    const mirar = () => {
      if (!document.hidden) setAhora(ahoraMismo())
    }
    const id = setInterval(mirar, MS_ENTRE_MIRADAS)
    document.addEventListener('visibilitychange', mirar)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', mirar)
    }
  }, [])

  // La luz de la habitación: con el atributo puesto, index.css cambia el
  // fondo y los bordes. Al irse la temporada se quita y todo vuelve solo.
  useEffect(() => {
    if (!navidad) return
    document.documentElement.dataset.temporada = 'navidad'
    ponerIconos('icono-navidad')
    return () => {
      ponerIconos('icono')
      delete document.documentElement.dataset.temporada
    }
  }, [navidad])

  return <Contexto.Provider value={{ ahora, navidad }}>{children}</Contexto.Provider>
}

export function useTemporada(): Temporada {
  const ctx = use(Contexto)
  if (!ctx) throw new Error('useTemporada debe usarse dentro de <ProveedorTemporada>')
  return ctx
}
