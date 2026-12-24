import { FECHAS } from '../content/config.ts'
import { NAVIDAD } from '../content/navidad.ts'
import { fechaNI, partesLocales } from './tiempo.ts'

/**
 * La temporada de Navidad: cuándo empieza, cuándo se va y qué día es hoy
 * dentro de ella. Todo sale de la fecha en Nicaragua, así que se pone y se
 * quita sola cada año y nadie tiene que acordarse de nada.
 */

/** 24 de diciembre → 1224. Para comparar días sin pelearse con el año. */
const enNumero = (mes: number, dia: number) => mes * 100 + dia

/** ¿Toca Navidad? La temporada cruza el año, por eso es un «o» y no un «y». */
export function esNavidad(ahora: Date = new Date()): boolean {
  const { mes, dia } = partesLocales(ahora)
  const hoy = enNumero(mes, dia)
  return (
    hoy >= enNumero(NAVIDAD.empieza.mes, NAVIDAD.empieza.dia) ||
    hoy <= enNumero(NAVIDAD.termina.mes, NAVIDAD.termina.dia)
  )
}

/** El año de la Navidad que se está celebrando: el 3 de enero sigue siendo la de diciembre. */
export function anioDeNavidad(ahora: Date = new Date()): number {
  const { anio, mes } = partesLocales(ahora)
  return mes <= NAVIDAD.termina.mes ? anio - 1 : anio
}

/** La medianoche en que se abre el sobre. */
export function nochebuena(ahora: Date = new Date()): Date {
  return fechaNI(anioDeNavidad(ahora), 12, 24)
}

/** ¿Ya se puede abrir el sobre? */
export const sobreAbierto = (ahora: Date = new Date()) => ahora.getTime() >= nochebuena(ahora).getTime()

/** ¿Es exactamente el 24 de diciembre, el día que manda? */
export function esNochebuena(ahora: Date = new Date()): boolean {
  const { mes, dia } = partesLocales(ahora)
  return mes === 12 && dia === 24
}

/** Los meses de novios que ya se cumplieron. El 24 de diciembre de 2026 son 25. */
export function mesesDeNovios(ahora: Date = new Date()): number {
  const novios = partesLocales(new Date(FECHAS.novios.fecha))
  const hoy = partesLocales(ahora)
  const meses = (hoy.anio - novios.anio) * 12 + (hoy.mes - novios.mes)
  return Math.max(0, hoy.dia < novios.dia ? meses - 1 : meses)
}

/** «2 años y 1 mes», sin los días sueltos. */
export function frasearMeses(meses: number): string {
  const anios = Math.floor(meses / 12)
  const resto = meses % 12
  const a = anios > 0 ? `${anios} ${anios === 1 ? 'año' : 'años'}` : ''
  const m = resto > 0 || anios === 0 ? `${resto} ${resto === 1 ? 'mes' : 'meses'}` : ''
  return [a, m].filter(Boolean).join(' y ')
}
