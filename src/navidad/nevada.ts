import { Manto, PASO, TOPE } from '@/navidad/manto'

/**
 * El motor de la nieve: los copos que caen, los mantos que se juntan encima
 * de las tarjetas y el dedo que los barre.
 *
 * Los copos van en un lienzo fijo sobre la pantalla. Los mantos **no**: cada
 * tarjeta tiene el suyo en una capa que rueda con la página. Dibujados en el
 * lienzo fijo habría que perseguir el scroll desde JavaScript, y en un
 * teléfono eso siempre llega un cuadro tarde: la nieve se despegaba de la
 * tarjeta al bajar.
 *
 * No toca nada de React: mira qué superficies planas hay (`.papel` y
 * `[data-nieve]`) y les pone nieve encima. Una página nueva no tiene que
 * enterarse de que esto existe.
 */

const SUPERFICIES = '.papel, [data-nieve]'
/** El aire de cada lienzo por encima y por debajo del filo de la tarjeta. */
const AIRE = TOPE + 5
const LABIO = 9
const MS_ENTRE_BUSQUEDAS = 400
/** Cuánto se guarda la nieve de una tarjeta que se fue, por si llega su reemplazo. */
const MS_DE_ESPERA = 2500

/** La nieve de una tarjeta que React quitó, y dónde estaba en la página. */
interface Huerfano {
  manto: Manto
  x: number
  y: number
  ancho: number
  hasta: number
}

interface Superficie {
  el: HTMLElement
  lienzo: HTMLCanvasElement
  manto: Manto
  ancho: number
  alto: number
  /** Dónde está el filo de arriba en la pantalla ahora mismo. */
  x: number
  y: number
  giro: number
  opacidad: number
  /** Hasta cuándo se le sigue la pista de cerca (está entrando). */
  inquietaHasta: number
  visible: boolean
  sucia: boolean
  puesto: string
  /** El último sitio en la página, que no cambia al rodar. */
  px: number
  py: number
}

interface Copo {
  x: number
  y: number
  v: number
  fase: number
  vaiven: number
  tamanio: number
  capa: 0 | 1 | 2
  giro: number
  aterriza: boolean
}

interface Polvo {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  vida: number
}

const azar = (a: number, b: number) => a + Math.random() * (b - a)

/** Los copos ya dibujados: pintar una imagen cuesta mucho menos que un trazo. */
function dibujarCopo(capa: 0 | 1 | 2): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const g = c.getContext('2d')!
  g.translate(24, 24)
  if (capa < 2) {
    const luz = g.createRadialGradient(0, 0, 0, 0, 0, 22)
    luz.addColorStop(0, 'rgba(255,255,255,1)')
    luz.addColorStop(capa === 0 ? 0.35 : 0.55, 'rgba(244,249,255,0.85)')
    luz.addColorStop(1, 'rgba(230,240,255,0)')
    g.fillStyle = luz
    g.fillRect(-24, -24, 48, 48)
    return c
  }
  // El de cerca es un cristal de seis brazos
  g.strokeStyle = 'rgba(255,255,255,0.95)'
  g.lineCap = 'round'
  g.lineWidth = 2.6
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, -20)
    g.moveTo(-5, -17)
    g.lineTo(0, -12)
    g.lineTo(5, -17)
    g.moveTo(-4, -10)
    g.lineTo(0, -6)
    g.lineTo(4, -10)
    g.stroke()
    g.rotate(Math.PI / 3)
  }
  return c
}

class Nevada {
  private capa: HTMLElement | null = null
  private superficies = new Map<HTMLElement, Superficie>()
  private huerfanos: Huerfano[] = []
  private vigia: MutationObserver | null = null
  private lienzo: HTMLCanvasElement | null = null
  private g: CanvasRenderingContext2D | null = null
  private sprites: HTMLCanvasElement[] = []
  private copos: Copo[] = []
  private polvo: Polvo[] = []
  private ancho = 0
  private alto = 0
  private cuadro = 0
  private antes = 0
  private ultimaBusqueda = 0
  private ultimoCrecer = 0
  private scrollAntes = 0
  private dedo: { x: number; y: number } | null = null
  private quieta = false

  /* ── Encender y apagar ─────────────────────────────────────────── */

  encender(lienzo: HTMLCanvasElement, sinMovimiento: boolean): () => void {
    this.lienzo = lienzo
    this.g = lienzo.getContext('2d')
    this.quieta = sinMovimiento
    this.sprites = [dibujarCopo(0), dibujarCopo(1), dibujarCopo(2)]
    this.ancho = 0
    this.medirPantalla()
    this.scrollAntes = window.scrollY

    const alRaton = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') this.pasar(e.clientX, e.clientY, 17)
    }
    const alDedo = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) this.pasar(t.clientX, t.clientY, 23)
    }
    const alSoltar = () => {
      this.dedo = null
    }
    const alMedir = () => this.medirPantalla()
    const alEsconder = () => {
      cancelAnimationFrame(this.cuadro)
      if (!document.hidden) this.arrancar()
    }

    // Todos pasivos: la nieve mira pasar el dedo, nunca lo detiene.
    const pasivo = { passive: true } as const
    window.addEventListener('pointermove', alRaton, pasivo)
    window.addEventListener('touchstart', alSoltar, pasivo)
    window.addEventListener('touchmove', alDedo, pasivo)
    window.addEventListener('touchend', alSoltar, pasivo)
    window.addEventListener('touchcancel', alSoltar, pasivo)
    window.addEventListener('resize', alMedir, pasivo)
    document.addEventListener('visibilitychange', alEsconder)
    this.arrancar()

    return () => {
      cancelAnimationFrame(this.cuadro)
      window.removeEventListener('pointermove', alRaton)
      window.removeEventListener('touchstart', alSoltar)
      window.removeEventListener('touchmove', alDedo)
      window.removeEventListener('touchend', alSoltar)
      window.removeEventListener('touchcancel', alSoltar)
      window.removeEventListener('resize', alMedir)
      document.removeEventListener('visibilitychange', alEsconder)
      this.lienzo = null
      this.g = null
      this.copos = []
      this.polvo = []
    }
  }

  /** La capa de la página de ahora. Cada página trae la suya y se la lleva. */
  ponerCapa(capa: HTMLElement): () => void {
    this.vaciar()
    this.capa = capa
    this.ultimaBusqueda = 0
    // Si React cambia una tarjeta por otra, se busca en el mismo cuadro: con
    // la espera normal se alcanzaba a ver la tarjeta pelada.
    this.vigia = new MutationObserver((cambios) => {
      if (cambios.some((c) => c.target !== capa)) this.ultimaBusqueda = 0
    })
    if (capa.parentElement) this.vigia.observe(capa.parentElement, { childList: true, subtree: true })
    return () => {
      if (this.capa !== capa) return
      this.vaciar()
      this.capa = null
    }
  }

  private vaciar() {
    for (const s of this.superficies.values()) s.lienzo.remove()
    this.superficies.clear()
    this.huerfanos = []
    this.vigia?.disconnect()
    this.vigia = null
  }

  private arrancar() {
    cancelAnimationFrame(this.cuadro)
    this.antes = performance.now()
    const paso = (t: number) => {
      this.cuadro = requestAnimationFrame(paso)
      this.tic(t)
    }
    this.cuadro = requestAnimationFrame(paso)
  }

  private medirPantalla() {
    const c = this.lienzo
    if (!c) return
    const ancho = window.innerWidth
    const alto = c.clientHeight || window.innerHeight
    // La barra del navegador aparece y se va al rodar: por eso no se vuelve
    // a armar nada, que los copos pegaban un brinco.
    if (ancho === this.ancho && Math.abs(alto - this.alto) < 160) return
    this.ancho = ancho
    this.alto = alto
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    c.width = Math.round(ancho * dpr)
    c.height = Math.round(alto * dpr)
    this.g?.setTransform(dpr, 0, 0, dpr, 0, 0)
    const cuantos = this.quieta ? 0 : Math.min(130, Math.max(46, Math.round((ancho * alto) / 5200)))
    this.copos = Array.from({ length: cuantos }, () => this.nuevoCopo(azar(-20, alto)))
  }

  private nuevoCopo(y: number): Copo {
    const suerte = Math.random()
    const capa = suerte < 0.45 ? 0 : suerte < 0.88 ? 1 : 2
    return {
      x: azar(-20, this.ancho + 20),
      y,
      capa,
      v: [azar(16, 28), azar(30, 50), azar(44, 66)][capa],
      tamanio: [azar(3, 5), azar(5.5, 9), azar(11, 17)][capa],
      fase: azar(0, Math.PI * 2),
      vaiven: azar(6, 20),
      giro: azar(-0.6, 0.6),
      // No todos: si aterrizaran todos, debajo de la primera tarjeta ya no
      // nevaría.
      aterriza: capa > 0 && Math.random() < 0.45,
    }
  }

  /* ── Las tarjetas ──────────────────────────────────────────────── */

  private sirve(el: HTMLElement, raiz: HTMLElement): boolean {
    if (el.closest('[role="dialog"], .fixed, [data-sin-nieve]')) return false
    if (el.parentElement?.closest('.papel')) return false
    if (el.offsetWidth < 70) return false
    // Lo que rueda de lado por su cuenta (la cinta de la historia en la
    // computadora) se recorta en su caja, y la nieve seguiría de largo.
    for (let p = el.parentElement; p && p !== raiz; p = p.parentElement) {
      const rueda = getComputedStyle(p).overflowX
      if (rueda === 'auto' || rueda === 'scroll') return false
    }
    return true
  }

  private buscar(t: number) {
    const raiz = this.capa?.parentElement
    if (!this.capa || !raiz) return
    for (const [el, s] of this.superficies) {
      if (el.isConnected && Math.abs(el.offsetWidth - s.ancho) <= 2 && Math.abs(el.offsetHeight - s.alto) <= 2) {
        this.mirarAncestros(s, raiz)
        continue
      }
      if (el.isConnected && Math.abs(el.offsetWidth - s.ancho) <= 2) {
        s.alto = el.offsetHeight // solo cambió de alto: el filo es el mismo
        s.puesto = ''
        continue
      }
      s.lienzo.remove()
      this.superficies.delete(el)
      this.huerfanos.push({ manto: s.manto, x: s.px, y: s.py, ancho: s.ancho, hasta: t + MS_DE_ESPERA })
    }
    this.huerfanos = this.huerfanos.filter((h) => h.hasta > t)
    for (const el of raiz.querySelectorAll<HTMLElement>(SUPERFICIES)) {
      if (!this.superficies.has(el) && this.sirve(el, raiz)) this.agregar(el, raiz, t)
    }
  }

  private agregar(el: HTMLElement, raiz: HTMLElement, t: number) {
    const ancho = el.offsetWidth
    const alto = el.offsetHeight
    const radio = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, alto / 2, ancho / 2)
    const lienzo = document.createElement('canvas')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const altoLienzo = AIRE + LABIO + Math.ceil(radio)
    lienzo.width = Math.round(ancho * dpr)
    lienzo.height = Math.round(altoLienzo * dpr)
    lienzo.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${altoLienzo}px;will-change:transform`
    lienzo.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.capa!.append(lienzo)
    const r = el.getBoundingClientRect()
    const marco = this.capa!.getBoundingClientRect()
    const px = r.left - marco.left
    const py = r.top - marco.top
    // Para ella es la misma tarjeta, aunque para React sea otra: si barrió la
    // de 2024, la de 2025 tiene que salir igual de barrida.
    const antes = this.reclamar(px, py, ancho)
    const manto = new Manto(ancho, radio, antes?.semilla ?? this.superficies.size + ancho * 0.13)
    if (antes) manto.heredar(antes)
    const s: Superficie = {
      el, lienzo, ancho, alto, manto, px, py,
      x: 0, y: 0, giro: 0, opacidad: 0,
      inquietaHasta: t + 2500,
      visible: false, sucia: true, puesto: '',
    }
    this.mirarAncestros(s, raiz)
    this.superficies.set(el, s)
  }

  /** La nieve de la tarjeta que estaba en ese mismo sitio hace un momento. */
  private reclamar(x: number, y: number, ancho: number): Manto | null {
    let mejor: Huerfano | null = null
    let cerca = 170
    for (const h of this.huerfanos) {
      // Al girar el teléfono cambia el ancho y el sitio, pero sigue siendo ella.
      if (Math.abs(h.x - x) > 40) continue
      const lejos = Math.abs(h.y - y) + Math.abs(h.ancho - ancho) * 0.2
      if (lejos < cerca) {
        cerca = lejos
        mejor = h
      }
    }
    if (!mejor) return null
    this.huerfanos.splice(this.huerfanos.indexOf(mejor), 1)
    return mejor.manto
  }

  /** La nieve se funde y se inclina con su tarjeta mientras esta entra. */
  private mirarAncestros(s: Superficie, raiz: HTMLElement) {
    let opacidad = 1
    let giro = 0
    for (let p: HTMLElement | null = s.el; p && p !== raiz; p = p.parentElement) {
      const e = getComputedStyle(p)
      opacidad *= Number(e.opacity)
      if (e.transform !== 'none') {
        const m = new DOMMatrixReadOnly(e.transform)
        giro += Math.atan2(m.b, m.a)
      }
    }
    if (Math.abs(opacidad - s.opacidad) > 0.01 || Math.abs(giro - s.giro) > 0.0005) {
      s.inquietaHasta = performance.now() + 900
      s.puesto = ''
    }
    s.opacidad = opacidad
    s.giro = giro
  }

  private colocar(s: Superficie, marco: DOMRect, raiz: HTMLElement, t: number) {
    if (!s.el.isConnected) return // el próximo buscar() la despide
    const r = s.el.getBoundingClientRect()
    s.px = r.left - marco.left
    s.py = r.top - marco.top
    s.visible = r.bottom > -40 && r.top < this.alto + 40
    if (!s.visible) return
    if (t < s.inquietaHasta) this.mirarAncestros(s, raiz)
    // El centro de una caja girada no se mueve: de ahí sale el resto.
    s.x = r.left + r.width / 2 - s.ancho / 2
    s.y = r.top + r.height / 2 - s.alto / 2
    const donde = `translate(${(s.x - marco.left).toFixed(1)}px, ${(s.y - marco.top - AIRE).toFixed(1)}px) rotate(${s.giro.toFixed(4)}rad)`
    if (donde === s.puesto) return
    s.puesto = donde
    s.lienzo.style.transformOrigin = `${s.ancho / 2}px ${AIRE + s.alto / 2}px`
    s.lienzo.style.transform = donde
    s.lienzo.style.opacity = s.opacidad.toFixed(3)
  }

  private pintarManto(s: Superficie) {
    s.sucia = false
    const g = s.lienzo.getContext('2d')!
    const { alturas, base, columnas } = s.manto
    g.clearRect(0, 0, s.ancho, 200)

    const arriba = (i: number) => AIRE + base[i] - alturas[i]
    // Por debajo se descuelga un poquito sobre la tarjeta, en gotas
    // disparejas. Un borde recto se veía como una barra blanca pegada.
    const abajo = (i: number) =>
      AIRE + base[i] + Math.min(LABIO - 2, alturas[i] * (0.24 + 0.2 * Math.sin(i * 0.31) + 0.12 * Math.sin(i * 0.83 + 2)))

    g.beginPath()
    g.moveTo(0, AIRE + base[0])
    for (let i = 0; i < columnas; i++) g.lineTo(i * PASO, arriba(i))
    for (let i = columnas - 1; i >= 0; i--) g.lineTo(i * PASO, abajo(i))
    g.closePath()

    const luz = g.createLinearGradient(0, AIRE - TOPE, 0, AIRE + LABIO)
    luz.addColorStop(0, '#ffffff')
    luz.addColorStop(0.55, '#f1f6fd')
    luz.addColorStop(1, '#bfd0e6')
    g.save()
    g.shadowColor = 'rgba(0,0,0,0.38)'
    g.shadowBlur = 5
    g.shadowOffsetY = 2
    g.fillStyle = luz
    g.fill()
    g.restore()

    // Unos destellos fijos, para que se lea nieve y no algodón
    g.fillStyle = 'rgba(255,255,255,0.95)'
    for (let i = 4; i < columnas; i += 11) {
      if (alturas[i] < 5) continue
      g.fillRect(i * PASO, arriba(i) + 2 + ((i * 7) % 4), 1.3, 1.3)
    }
  }

  /* ── Barrer ────────────────────────────────────────────────────── */

  private pasar(x: number, y: number, radio: number) {
    const antes = this.dedo ?? { x, y }
    this.dedo = { x, y }
    const dx = x - antes.x
    const dy = y - antes.y
    const largo = Math.hypot(dx, dy)
    // Un salto enorme es el mouse que salió y volvió a entrar.
    if (largo > 400) return
    const pasos = Math.max(1, Math.ceil(largo / 8))
    for (const s of this.superficies.values()) {
      if (!s.visible || s.opacidad < 0.5) continue
      for (let i = 1; i <= pasos; i++) {
        const px = antes.x + (dx * i) / pasos
        const py = antes.y + (dy * i) / pasos
        const local = px - s.x
        if (local < -radio || local > s.ancho + radio) continue
        const filo = s.y + (local - s.ancho / 2) * Math.tan(s.giro) + s.manto.en(local).base
        if (py < filo - TOPE - radio * 0.6 || py > filo + radio * 0.9) continue
        const quitada = s.manto.barrer(local, radio)
        if (quitada < 0.4) continue
        s.sucia = true
        this.soltarPolvo(px, filo - 4, dx / pasos, quitada)
      }
    }
  }

  private soltarPolvo(x: number, y: number, empuje: number, cuanta: number) {
    if (this.quieta) return
    const n = Math.min(9, Math.ceil(cuanta / 9))
    for (let i = 0; i < n && this.polvo.length < 160; i++) {
      this.polvo.push({
        x: x + azar(-12, 12),
        y: y + azar(-8, 3),
        vx: empuje * azar(5, 16) + azar(-26, 26),
        vy: azar(-95, -15),
        r: azar(1.1, 3.3),
        vida: azar(0.7, 1.4),
      })
    }
  }

  /* ── Cada cuadro ───────────────────────────────────────────────── */

  private tic(t: number) {
    const dt = Math.min(0.05, (t - this.antes) / 1000)
    this.antes = t

    const raiz = this.capa?.parentElement
    if (this.capa && raiz) {
      if (t - this.ultimaBusqueda > MS_ENTRE_BUSQUEDAS) {
        this.ultimaBusqueda = t
        this.buscar(t)
      }
      const marco = this.capa.getBoundingClientRect()
      const crece = t - this.ultimoCrecer > 200
      for (const s of this.superficies.values()) {
        this.colocar(s, marco, raiz, t)
        if (!s.visible) continue
        if (crece) {
          s.manto.crecer(0.2)
          s.manto.asentar()
          s.sucia = true
        }
        if (s.sucia) this.pintarManto(s)
      }
      if (crece) this.ultimoCrecer = t
    }

    this.pintarAire(t, dt)
  }

  private pintarAire(t: number, dt: number) {
    const g = this.g
    if (!g) return
    if (this.copos.length === 0 && this.polvo.length === 0) return
    g.clearRect(0, 0, this.ancho, this.alto)

    const rodado = Math.max(-60, Math.min(60, window.scrollY - this.scrollAntes))
    this.scrollAntes = window.scrollY
    const viento = Math.sin(t / 7000) * 9

    for (const c of this.copos) {
      const antes = c.y
      c.fase += dt * 0.9
      c.x += (Math.cos(c.fase) * c.vaiven + viento * (c.capa + 1)) * dt
      // Los de cerca se van más rápido al rodar: eso les da hondura.
      const arrastre = rodado * [0.12, 0.3, 0.5][c.capa]
      c.y += c.v * dt - arrastre
      if (c.x < -24) c.x = this.ancho + 20
      if (c.x > this.ancho + 24) c.x = -20

      if (c.aterriza && Math.abs(arrastre) < 2 && this.aterrizar(c, antes)) {
        Object.assign(c, this.nuevoCopo(-20))
        continue
      }
      if (c.y > this.alto + 24) Object.assign(c, this.nuevoCopo(-20))
      else if (c.y < -40) c.y = this.alto + 10

      g.globalAlpha = [0.5, 0.85, 0.72][c.capa]
      if (c.capa === 2) {
        g.save()
        g.translate(c.x, c.y)
        g.rotate((t / 1000) * c.giro)
        g.drawImage(this.sprites[2], -c.tamanio / 2, -c.tamanio / 2, c.tamanio, c.tamanio)
        g.restore()
      } else {
        g.drawImage(this.sprites[c.capa], c.x - c.tamanio / 2, c.y - c.tamanio / 2, c.tamanio, c.tamanio)
      }
    }

    g.fillStyle = '#fff'
    for (let i = this.polvo.length - 1; i >= 0; i--) {
      const p = this.polvo[i]
      p.vida -= dt
      if (p.vida <= 0) {
        this.polvo.splice(i, 1)
        continue
      }
      p.vy += 260 * dt
      p.vx *= 1 - 1.6 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt - rodado
      g.globalAlpha = Math.min(1, p.vida * 1.8)
      g.beginPath()
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }

  private aterrizar(c: Copo, antes: number): boolean {
    for (const s of this.superficies.values()) {
      if (!s.visible || s.opacidad < 0.8) continue
      const local = c.x - s.x
      if (local < 4 || local > s.ancho - 4) continue
      const { altura, base } = s.manto.en(local)
      const filo = s.y + base - altura
      if (antes >= filo || c.y < filo) continue
      s.manto.depositar(local, c.tamanio * 0.16)
      s.sucia = true
      return true
    }
    return false
  }

  /** Cuánta nieve hay a la vista. Lo usa `npm run navidad:ver`. */
  cuantaHay(): number {
    let suma = 0
    for (const s of this.superficies.values()) if (s.visible) suma += s.manto.total()
    return suma
  }

  /** La nieve de una sola tarjeta. También es para el arnés. */
  cuantaHayEn(el: HTMLElement): number {
    return this.superficies.get(el)?.manto.total() ?? -1
  }
}

export const nevada = new Nevada()

if (import.meta.env.DEV) Object.assign(window, { __nevada: nevada })
