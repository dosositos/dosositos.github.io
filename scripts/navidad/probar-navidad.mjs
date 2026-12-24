/**
 * ¿La Navidad se pone y se quita el día que toca?
 *
 *   npm run navidad:probar
 *
 * Corre el código de verdad contra los días de borde, que son los que nadie
 * va a estar mirando cuando lleguen: el 30 de noviembre, el 16 de enero y la
 * medianoche en que se abre el sobre. Va en hora de Nicaragua aunque la
 * computadora esté en otra parte.
 */
import assert from 'node:assert/strict'
import { Manto, TOPE } from '@/navidad/manto'
import { celebracionDeHoy } from '@/lib/celebraciones'
import {
  anioDeNavidad, esNavidad, esNochebuena, frasearMeses, mesesDeNovios, sobreAbierto,
} from '@/lib/temporada'
import { diasQueFaltan, proximoAniversario, proximoMesiversario } from '@/lib/tiempo'

const a = (texto) => new Date(`${texto}:00-06:00`)
let hechas = 0
const es = (real, esperado, que) => {
  assert.deepEqual(real, esperado, que)
  hechas++
}

// ── La temporada ──────────────────────────────────────────────────
es(esNavidad(a('2026-11-30T23:59')), false, '30 de noviembre')
es(esNavidad(a('2026-12-01T00:00')), true, '1 de diciembre')
es(esNavidad(a('2027-01-15T23:59')), true, '15 de enero')
es(esNavidad(a('2027-01-16T00:00')), false, '16 de enero')
es(esNavidad(a('2026-08-24T12:00')), false, 'agosto')
es(esNavidad(a('2031-12-10T12:00')), true, 'y todos los años')
es(anioDeNavidad(a('2027-01-03T12:00')), 2026, 'el 3 de enero sigue siendo la de diciembre')

// ── El sobre ──────────────────────────────────────────────────────
es(sobreAbierto(a('2026-12-23T23:59')), false, 'el 23 sellado')
es(sobreAbierto(a('2026-12-24T00:00')), true, 'a medianoche se abre')
es(sobreAbierto(a('2027-01-10T12:00')), true, 'en enero sigue abierto')
es(sobreAbierto(a('2027-12-02T12:00')), false, 'y el otro diciembre vuelve a sellarse')

// ── Los meses ─────────────────────────────────────────────────────
es(mesesDeNovios(a('2026-12-23T23:59')), 24, 'el 23 van 24')
es(mesesDeNovios(a('2026-12-24T00:00')), 25, 'el 24 van 25')
es(frasearMeses(25), '2 años y 1 mes')
es(frasearMeses(24), '2 años')
es(frasearMeses(38), '3 años y 2 meses')
es(frasearMeses(1), '1 mes')
es(esNochebuena(a('2026-12-24T23:59')), true)

// ── Los cartelitos del 24, que no salían nunca ────────────────────
const el24 = a('2026-12-24T08:00')
es(diasQueFaltan(proximoMesiversario(24, el24), el24), 0, 'hoy es 24')
es(diasQueFaltan(proximoMesiversario(24, a('2026-12-25T08:00')), a('2026-12-25T08:00')), 30, 'el 25 faltan 30')
const aniv = a('2027-11-24T08:00')
es(diasQueFaltan(proximoAniversario(11, 24, aniv), aniv), 0, 'hoy es el aniversario')
es(diasQueFaltan(proximoAniversario(11, 24, el24), el24), 335, 'y si ya pasó, el otro año')

es(celebracionDeHoy(el24)?.clave, 'nochebuena')
es(celebracionDeHoy(el24)?.numero, 25)
es(celebracionDeHoy(a('2026-11-24T08:00'))?.clave, 'aniversarioNovios')
es(celebracionDeHoy(a('2027-01-24T08:00'))?.clave, 'mesiversario')

console.log(`  ✓ ${hechas} comprobaciones de fechas`)

// ── La nieve ──────────────────────────────────────────────────────
hechas = 0
const si = (algo, que) => es(Boolean(algo), true, que)

const m = new Manto(340, 16)
const alEmpezar = m.total()
si(alEmpezar > 0, 'arranca con algo de nieve')
si(m.alturas[0] === 0 && m.alturas[m.columnas - 1] < 0.5, 'en las puntas no hay')
si(m.base[0] > m.base[10] && m.base[40] === 0, 'el filo baja en la esquina redonda')

const quitada = m.barrer(170, 23)
si(quitada > 0, 'barrer quita')
si(m.en(170).altura < 0.01, 'y deja pelado donde pasó el dedo')
si(Math.abs(alEmpezar - m.total() - quitada) < 0.01, 'lo que quita es lo que falta')

const antesDeAsentar = m.total()
for (let i = 0; i < 50; i++) m.asentar()
si(Math.abs(m.total() - antesDeAsentar) < 0.05, 'al derrumbarse no se pierde nieve')
si(m.en(170 - 21).altura < m.en(100).altura, 'los bordes del hueco se suavizan')

for (let i = 0; i < 3000; i++) {
  m.crecer(0.2)
  m.depositar(170, 1)
}
si(m.alturas.every((h, i) => h <= m.topes[i] + 0.01), 'nunca pasa del tope de su columna')
si(Math.max(...m.alturas) <= TOPE, 'ni del tope de todos')
si(m.total() > alEmpezar, 'y con el rato vuelve a llenarse')

const otra = new Manto(340, 16, m.semilla)
m.barrer(170, 40)
otra.heredar(m)
si(Math.abs(otra.total() - m.total()) < 0.1, 'la tarjeta que reemplaza a otra trae su misma nieve')
si(otra.en(170).altura < 0.01, 'con el hueco donde estaba')

const pastilla = new Manto(200, 100)
si(pastilla.base.every(Number.isFinite), 'una pastilla no da números imposibles')
console.log(`  ✓ ${hechas} comprobaciones de la nieve`)
