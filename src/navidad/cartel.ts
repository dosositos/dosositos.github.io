import { diasQueFaltan, fechaNI, partesLocales } from '@/lib/tiempo'

/**
 * Lo que dice el cartelito del duende, en dos renglones.
 *
 * Hasta el 24 cuenta para el 24, que es de ellos. La Navidad va el 25.
 */
export function cartelDelDuende(ahora: Date): [string, string] {
  const { anio, mes, dia } = partesLocales(ahora)
  if (mes === 1) return ['¡feliz', `${anio}!`]
  if (dia === 24) return ['hoy es', 'nuestro 24']
  if (dia === 25) return ['¡feliz', 'Navidad!']
  if (dia > 25) {
    const faltan = diasQueFaltan(fechaNI(anio + 1, 1, 1), ahora)
    return [faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`, `para el ${anio + 1}`]
  }
  if (dia === 23) return ['mañana es', 'nuestro 24']
  return [`faltan ${24 - dia} días`, 'para el 24']
}
