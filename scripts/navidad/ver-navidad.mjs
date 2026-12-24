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

  /** Barrer un año y pasar al otro: es la misma tarjeta, tiene que seguir barrida. */
  async cambio() {
    const pag = await abrir({ fecha: '2026-12-24T10:00', nombre: 'cambio' })
    const seccion = pag.getByLabel('Un día como hoy')
    const tarjeta = seccion.locator('section.papel')
    await tarjeta.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 300, behavior: 'instant' }))
    await pag.waitForTimeout(3000)
    const nieve = () => tarjeta.evaluate((el) => window.__nevada.cuantaHayEn(el))
    const entera = await nieve()
    const caja = await tarjeta.boundingBox()
    for (const _ of [1, 2]) await deslizar(pag, caja.x + 2, caja.y - 1, caja.x + caja.width - 2)
    const barrida = await nieve()
    await foto(pag, 'cambio-1-barrida')
    // Se mide en cada cuadro: un destello de una décima también cuenta.
    const medidas = await seccion.evaluate((sec) => new Promise((listo) => {
      const vistas = []
      sec.querySelector('button[aria-pressed=false]').click()
      const desde = performance.now()
      const mirar = () => {
        vistas.push(window.__nevada.cuantaHayEn(sec.querySelector('section.papel')))
        if (performance.now() - desde < 1500) requestAnimationFrame(mirar)
        else listo(vistas)
      }
      requestAnimationFrame(mirar)
    }))
    await foto(pag, 'cambio-2-otro-anio')
    const tope = Math.max(...medidas)
    const pelados = medidas.filter((n) => n < 0).length
    console.log(`    entera ${entera.toFixed(0)} → barrida ${barrida.toFixed(0)} → al cambiar de año, máximo ${tope.toFixed(0)}, ${pelados} cuadros sin nieve propia`)
    if (tope > barrida + entera * 0.25) quejas.push('cambio: la nieve se regeneró al cambiar de año')
    if (pelados > 2) quejas.push(`cambio: ${pelados} cuadros sin manto`)
    await pag.context().close()
  },

  /** El final de cada página en los tres anchos, que es donde se rompió una vez. */
  async pies() {
    const rutas = ['/', '/linea-del-tiempo', '/juego', '/diccionario', '/frasco', '/playlist', '/estadisticas', '/momento/dos-anios']
    await Promise.all([[360, 780], [1366, 768], [1920, 940]].map(async ([ancho, alto]) => {
      // De a tres por ancho, para que no tarde tanto ni ahogue la máquina.
      const cola = [...rutas]
      const turno = async () => {
        const ruta = cola.shift()
        if (!ruta) return
        const nombre = `pie-${ancho}${ruta === '/' ? '-portada' : ruta.replaceAll('/', '-')}`
        const pag = await abrir({ fecha: '2026-12-24T10:00', ruta, nombre, ancho, alto })
        await sinBaile(pag, nombre)
        await pag.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
        await pag.waitForTimeout(900)
        // La nieve es el suelo: debajo no puede quedar ni un píxel de página.
        const sobra = await pag.evaluate(() => {
          const suelo = document.querySelector('#nv-suelo').closest('svg').getBoundingClientRect().bottom
          return Math.round(document.documentElement.scrollHeight - (suelo + scrollY))
        })
        if (Math.abs(sobra) > 1) quejas.push(`${nombre}: sobran ${sobra} px debajo de la nieve`)
        await foto(pag, nombre)
        await pag.context().close()
        await turno()
      }
      await Promise.all([turno(), turno(), turno()])
    }))
  },

  /** La caja de agosto, ya guardada en su momento. */
  async regalo() {
    const pag = await abrir({ fecha: '2026-12-24T10:00', ruta: '/momento/dos-anios', nombre: 'regalo' })
    await foto(pag, 'regalo-1', { fullPage: true })
    await pag.getByLabel('Abrir el regalo').click()
    await pag.waitForTimeout(4500)
    await foto(pag, 'regalo-2-carta')
    if (!(await pag.getByRole('link', { name: 'abrilo' }).count())) quejas.push('regalo: no salió el botón del video')
    await pag.context().close()
    for (const dia of ['2026-12-24', '2027-02-10']) {
      const casa = await abrir({ fecha: `${dia}T10:00`, nombre: `sin-regalo-${dia}` })
      if (await casa.getByLabel('Abrir el regalo', { exact: true }).count()) quejas.push(`regalo: sigue en la portada el ${dia}`)
      await casa.context().close()
    }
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
    // El 3 y el 2 no se abren antes que el 1.
    for (const n of [3, 2]) {
      await pag.getByLabel(`Abrir el regalo ${n} de 3`).click({ force: true })
      await pag.waitForTimeout(500)
      if (await pag.locator('[role=dialog]').count()) quejas.push(`escena: el regalo ${n} se abrió antes de tiempo`)
    }
    await foto(pag, 'escena-3b-en-orden')
    for (const n of [1, 2, 3]) {
      await pag.getByLabel(`Abrir el regalo ${n} de 3`).click({ force: true })
      await pag.locator('[role=dialog] img').waitFor()
      await pag.waitForTimeout(1300)
      await foto(pag, `escena-4-foto-${n}`)
      await pag.getByRole('button', { name: 'guardarla' }).click()
      await pag.waitForTimeout(1200)
      if (n < 3) await foto(pag, `escena-4-sigue-${n + 1}`)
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

  async sobre() {
    // El 23, sellado: tocarlo no abre nada ni pide la carta
    const antes = await abrir({ fecha: '2026-12-23T23:59', nombre: 'sobre-23' })
    const pedidas = []
    antes.on('request', (r) => r.url().includes('navidad.enc') && pedidas.push(r.url()))
    const sellado = antes.getByLabel('La carta del 24').getByRole('button')
    await sellado.scrollIntoViewIfNeeded()
    await sellado.click()
    await antes.waitForTimeout(900)
    await foto(antes, 'sobre-1-sellado')
    if (await antes.locator('[role=dialog]').count()) quejas.push('sobre: se abrió antes del 24')
    if (pedidas.length) quejas.push('sobre: pidió la carta antes del 24')

    // Pasa la medianoche con la página abierta, sin recargar
    await antes.clock.setFixedTime(new Date('2026-12-24T00:00:02-06:00'))
    await antes.getByRole('button', { name: 'rompé el sello' }).waitFor({ timeout: 5000 })
    await antes.waitForTimeout(21_000)
    const boton = antes.getByRole('button', { name: 'rompé el sello' })
    await boton.scrollIntoViewIfNeeded()
    await antes.waitForTimeout(500)
    await foto(antes, 'sobre-2-listo')
    await boton.click()
    for (const [i, ms] of [350, 450, 500].entries()) {
      await antes.waitForTimeout(ms)
      await foto(antes, `sobre-3-abriendo-${i + 1}`)
    }
    await antes.locator('[role=dialog] img').waitFor()
    await antes.waitForTimeout(3200)
    await foto(antes, 'sobre-4-carta')
    const titular = await antes.locator('#carta-del-24').innerText()
    if (titular.trim() !== '2 años y 1 mes') quejas.push(`sobre: la carta dice «${titular}»`)
    await antes.locator('[role=dialog]').evaluate((el) => el.scrollTo(0, 620))
    await antes.waitForTimeout(400)
    await foto(antes, 'sobre-5-carta-texto')
    await antes.locator('[role=dialog]').evaluate((el) => el.scrollTo(0, 99_999))
    await antes.waitForTimeout(400)
    await foto(antes, 'sobre-6-carta-final')
    await antes.getByRole('button', { name: 'ver el jardín' }).click()
    await antes.waitForTimeout(5200)
    await antes.getByLabel('La flor del mes 24').click()
    await antes.waitForTimeout(600)
    await foto(antes, 'jardin')
    const flores = await antes.getByLabel(/^La flor del mes/).count()
    if (flores !== 24) quejas.push(`jardín: hay ${flores} flores y tocan 24`)
    const lados = await antes.getByLabel('La flor del mes 7').boundingBox()
    if (lados.width < 44 || lados.height < 44) quejas.push('jardín: las flores son muy chiquitas para el dedo')
    // Escape cierra y el foco vuelve al sobre
    await antes.getByRole('button', { name: 'leerla otra vez' }).click()
    await antes.locator('[role=dialog]').waitFor()
    await antes.keyboard.press('Escape')
    await antes.locator('[role=dialog]').waitFor({ state: 'detached' })
    await antes.context().close()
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
