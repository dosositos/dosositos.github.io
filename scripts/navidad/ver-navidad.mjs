/**
 * Mira la Navidad en un teléfono, con la fecha que se le pida.
 *
 *   npm run dev                      (en otra terminal)
 *   npm run navidad:ver -- <carpeta> [puerto] [solo]
 *
 * `solo` corre nada más las pasadas cuyo nombre lo contenga. Además de sacar
 * las fotos comprueba lo que una foto no dice: que barrer baje la nieve, que
 * la página no baile de lado y que la consola esté limpia. Sale con error si
 * algo de eso falla.
 *
 * La carpeta no tiene valor por defecto a propósito: las capturas llevan las
 * fotos descifradas y no pueden caer dentro del repositorio.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const [carpeta, puerto = '5173', solo = ''] = process.argv.slice(2)
if (!carpeta) {
  console.error('\n  Decime dónde dejo las capturas, fuera del repositorio.\n')
  process.exit(1)
}
const relativa = path.relative(process.cwd(), path.resolve(carpeta))
if (!relativa.startsWith('..') && !path.isAbsolute(relativa)) {
  console.error('\n  Esa carpeta está dentro del repositorio, y las capturas llevan fotos.\n')
  process.exit(1)
}
mkdirSync(carpeta, { recursive: true })

const clave = readFileSync('.env', 'utf8')
  .match(/CLAVE_DOSOSITOS\s*=\s*(.+)/)[1]
  .trim()
  .replace(/^["']|["']$/g, '')

const nav = await chromium.launch({ channel: 'chrome' })
const quejas = []
const foto = (pag, nombre, extra = {}) =>
  pag.screenshot({ path: path.join(carpeta, `${nombre}.png`), ...extra })

async function abrir({ fecha, ancho = 412, alto = 892, tema = 'osito', ruta = '/', memoria = {}, quieto = false, nombre }) {
  const contexto = await nav.newContext({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: ancho > 800 ? 1 : 2,
    isMobile: ancho < 800,
    hasTouch: ancho < 800,
    reducedMotion: quieto ? 'reduce' : 'no-preference',
  })
  const pag = await contexto.newPage()
  pag.on('pageerror', (e) => {
    // El reproductor de Spotify se queja solo, dentro de su marco.
    if (String(e).includes('initSemanticMetrics')) return
    quejas.push(`${nombre}: ${e}`)
  })
  pag.on('console', (m) => {
    if (m.type() !== 'error') return
    // El navegador pide un favicon que la web nunca tuvo. No es de aquí.
    if (m.location().url.endsWith('/favicon.ico')) return
    quejas.push(`${nombre}: ${m.text()} ${m.location().url}`)
  })
  await pag.clock.setFixedTime(new Date(`${fecha}:00-06:00`))
  await pag.addInitScript((m) => {
    for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v)
  }, { 'dosositos:tema': tema, ...memoria })
  await pag.goto(`http://localhost:${puerto}/#${ruta}`, { waitUntil: 'domcontentloaded' })
  const candado = pag.locator('input').first()
  await candado.waitFor()
  if (nombre === 'puerta') return pag
  await candado.fill(clave)
  await candado.press('Enter')
  await pag.waitForSelector('main')
  await pag.waitForTimeout(3200)
  return pag
}

/** Baja despacio para que todo lo que entra al verse, entre. */
async function recorrer(pag) {
  const alto = await pag.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < alto; y += 500) {
    await pag.evaluate((d) => window.scrollTo({ top: d, behavior: 'instant' }), y)
    await pag.waitForTimeout(260)
  }
}

async function sinBaile(pag, nombre) {
  const sobra = await pag.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  if (sobra > 0) quejas.push(`${nombre}: la página se sale ${sobra} px de lado`)
}

/** El dedo de verdad: eventos táctiles, no de mouse. */
async function deslizar(pag, x1, y, x2) {
  const cdp = await pag.context().newCDPSession(pag)
  const toque = (type, x) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  await toque('touchStart', x1)
  for (let i = 1; i <= 24; i++) {
    await toque('touchMove', x1 + ((x2 - x1) * i) / 24)
    await pag.waitForTimeout(12)
  }
  await toque('touchEnd', x2)
}

const PASADAS = {
  async puerta() {
    const pag = await abrir({ fecha: '2026-12-23T22:00', nombre: 'puerta' })
    await pag.waitForTimeout(1500)
    await foto(pag, 'puerta')
  },

  async portada() {
    for (const [ancho, alto] of [[360, 780], [412, 892]]) {
      for (const dia of ['2026-12-23', '2026-12-24', '2026-11-30', '2027-01-16']) {
        for (const tema of ['osito', 'osita']) {
          if (ancho === 360 && tema === 'osita') continue
          const nombre = `portada-${ancho}-${dia}-${tema}`
          const pag = await abrir({ fecha: `${dia}T10:00`, ancho, alto, tema, nombre })
          await foto(pag, `${nombre}-arriba`)
          await recorrer(pag)
          await sinBaile(pag, nombre)
          const vestida = await pag.evaluate(() => document.documentElement.dataset.temporada === 'navidad')
          const toca = dia.startsWith('2026-12')
          if (vestida !== toca) quejas.push(`${nombre}: ${toca ? 'no se vistió' : 'sigue vestida'}`)
          await pag.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
          await pag.waitForTimeout(400)
          await foto(pag, nombre, { fullPage: true })
          await pag.context().close()
        }
      }
    }
  },

  async barrer() {
    const pag = await abrir({ fecha: '2026-12-24T10:00', nombre: 'barrer' })
    const tarjeta = pag.locator('main .papel').filter({ hasText: 'desde que nos conocimos' }).first()
    await tarjeta.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 300, behavior: 'instant' }))
    await pag.waitForTimeout(3500)
    const caja = await tarjeta.boundingBox()
    const antes = await pag.evaluate(() => window.__nevada.cuantaHay())
    await foto(pag, 'barrer-1-antes')
    const rodado = await pag.evaluate(() => scrollY)
    await deslizar(pag, caja.x + 60, caja.y - 2, caja.x + caja.width - 90)
    const luego = await pag.evaluate(() => window.__nevada.cuantaHay())
    await foto(pag, 'barrer-2-despues')
    if (luego > antes * 0.85) quejas.push(`barrer: apenas bajó, de ${antes.toFixed(0)} a ${luego.toFixed(0)}`)
    if ((await pag.evaluate(() => scrollY)) !== rodado) quejas.push('barrer: movió la página')
    await pag.waitForTimeout(9000)
    const alRato = await pag.evaluate(() => window.__nevada.cuantaHay())
    if (alRato <= luego) quejas.push('barrer: no vuelve a juntarse')
    console.log(`    nieve: ${antes.toFixed(0)} → barrida ${luego.toFixed(0)} → al rato ${alRato.toFixed(0)}`)
    await pag.context().close()
  },

  async escena() {
    const pag = await abrir({ fecha: '2026-12-23T10:00', nombre: 'escena' })
    const escena = pag.getByLabel('El arbolito de Navidad')
    await escena.scrollIntoViewIfNeeded()
    await escena.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }))
    await pag.waitForTimeout(1500)
    await foto(pag, 'escena-1-apagado')
    await pag.getByLabel('Encender el arbolito').click()
    await pag.waitForTimeout(1000)
    await foto(pag, 'escena-2-encendiendo')
    await pag.waitForTimeout(2600)
    await foto(pag, 'escena-3-encendido')
    for (const n of [1, 2, 3]) {
      await pag.getByLabel(`Abrir el regalo ${n} de 3`).click()
      await pag.locator('[role=dialog] img').waitFor()
      await pag.waitForTimeout(1300)
      await foto(pag, `escena-4-foto-${n}`)
      await pag.getByRole('button', { name: 'guardarla' }).click()
      await pag.waitForTimeout(500)
    }
    await foto(pag, 'escena-5-abiertos')
    await pag.context().close()
  },

  async santa() {
    const pag = await abrir({ fecha: '2026-12-23T10:00', nombre: 'santa' })
    const santa = pag.getByLabel('Saludar a Santa')
    await santa.waitFor({ timeout: 9000 })
    await pag.waitForTimeout(7000)
    await santa.click({ force: true })
    await pag.waitForTimeout(350)
    await foto(pag, 'santa')
    await pag.context().close()
  },

  async paginas() {
    for (const ruta of ['/linea-del-tiempo', '/juego', '/diccionario', '/frasco', '/playlist', '/estadisticas', '/momento/nace-ovi']) {
      const nombre = `pagina${ruta.replaceAll('/', '-')}`
      const pag = await abrir({ fecha: '2026-12-24T10:00', ruta, nombre, tema: 'osita', ancho: 360, alto: 780 })
      await foto(pag, `${nombre}-arriba`)
      await recorrer(pag)
      await sinBaile(pag, nombre)
      await pag.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
      await pag.waitForTimeout(900)
      await pag.getByLabel('Saludar al que está en la nieve').click()
      await pag.waitForTimeout(700)
      await foto(pag, `${nombre}-abajo`)
      await pag.context().close()
    }
  },

  async computadora() {
    for (const tema of ['osito', 'osita']) {
      const nombre = `computadora-${tema}`
      const pag = await abrir({ fecha: '2026-12-24T10:00', ancho: 1366, alto: 768, tema, nombre })
      await foto(pag, `${nombre}-arriba`)
      await recorrer(pag)
      await sinBaile(pag, nombre)
      await pag.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await foto(pag, nombre, { fullPage: true })
      await pag.context().close()
    }
  },

  async quieto() {
    const pag = await abrir({ fecha: '2026-12-24T10:00', nombre: 'quieto', quieto: true })
    await foto(pag, 'quieto')
    await sinBaile(pag, 'quieto')
    await pag.context().close()
  },
}

for (const [nombre, correr] of Object.entries(PASADAS)) {
  if (solo && !nombre.includes(solo)) continue
  try {
    await correr()
    console.log(`  · ${nombre}`)
  } catch (e) {
    quejas.push(`${nombre}: ${String(e).split('\n')[0]}`)
  }
}
await nav.close()

if (quejas.length > 0) {
  console.error(`\n  ✗ ${quejas.length} quejas\n${quejas.map((q) => `    · ${q}`).join('\n')}\n`)
  process.exit(1)
}
console.log('  ✓ sin errores, sin baile de lado')
