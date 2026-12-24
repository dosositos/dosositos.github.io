/**
 * La nieve que se junta encima de una tarjeta.
 *
 * Es una fila de columnas angostas, cada una con su altura. Aquí solo está la
 * cuenta (cuánta hay, dónde cae, cuánta se lleva el dedo), sin pantalla ni
 * React, para poder comprobarla con node: `npm run navidad:probar`.
 */

/** Lo que mide de ancho cada columna, en píxeles. */
export const PASO = 3
/** Lo más alto que llega la nieve. Más arriba tapa lo que hay encima. */
export const TOPE = 11
/** Cuánta diferencia aguanta entre dos columnas antes de derrumbarse. */
const PENDIENTE = 2.6
/** Con cuánta nieve empieza una tarjeta: una capa fina, recién empezó. */
const AL_EMPEZAR = 0.16

const suave = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export class Manto {
  readonly ancho: number
  readonly semilla: number
  readonly columnas: number
  /** Cuánta nieve hay en cada columna. */
  readonly alturas: Float32Array
  /** Hasta dónde puede llegar cada una: en lomas, y nada en las puntas. */
  readonly topes: Float32Array
  /** Cuánto baja el borde de la tarjeta ahí, por la esquina redonda. */
  readonly base: Float32Array

  constructor(ancho: number, radio: number, semilla = 1) {
    this.ancho = ancho
    this.semilla = semilla
    this.columnas = Math.max(2, Math.ceil(ancho / PASO) + 1)
    this.alturas = new Float32Array(this.columnas)
    this.topes = new Float32Array(this.columnas)
    this.base = new Float32Array(this.columnas)

    const r = Math.min(Math.max(0, radio), ancho / 2)
    // En lo angosto cabe menos: una pastilla con 11 px encima parece un hongo.
    const alto = TOPE * Math.min(1, 0.45 + ancho / 420)
    for (let i = 0; i < this.columnas; i++) {
      const x = Math.min(ancho, i * PASO)
      const orilla = Math.min(x, ancho - x)
      this.base[i] = orilla < r ? r - Math.sqrt(r * r - (r - orilla) ** 2) : 0
      const lomas =
        0.7 +
        0.2 * Math.sin(x * 0.021 + semilla * 1.7) +
        0.1 * Math.sin(x * 0.057 + semilla * 4.1)
      this.topes[i] = alto * lomas * suave(orilla / Math.max(12, r * 1.1))
      this.alturas[i] = this.topes[i] * AL_EMPEZAR
    }
  }

  /** Sigue con la nieve que traía otra tarjeta, esté barrida o llena. */
  heredar(otro: Manto) {
    for (let i = 0; i < this.columnas; i++) {
      const j = Math.round((i / (this.columnas - 1)) * (otro.columnas - 1))
      const lleno = otro.topes[j] > 0 ? otro.alturas[j] / otro.topes[j] : 0
      this.alturas[i] = this.topes[i] * Math.min(1, lleno)
    }
  }

  /** La altura en un punto, y el borde de la tarjeta ahí. */
  en(x: number) {
    const i = Math.min(this.columnas - 1, Math.max(0, Math.round(x / PASO)))
    return { altura: this.alturas[i], base: this.base[i] }
  }

  /** Un copo que aterriza: levanta un montoncito y se reparte a los lados. */
  depositar(x: number, cantidad: number) {
    const c = Math.round(x / PASO)
    for (let d = -3; d <= 3; d++) {
      const i = c + d
      if (i < 0 || i >= this.columnas) continue
      const peso = Math.exp(-(d * d) / 4)
      this.alturas[i] = Math.min(this.topes[i], this.alturas[i] + cantidad * peso)
    }
  }

  /** Lo que se va juntando solo. Entre más lleno, más despacio. */
  crecer(segundos: number, ritmo = 0.022) {
    const f = 1 - Math.exp(-ritmo * segundos)
    for (let i = 0; i < this.columnas; i++) {
      this.alturas[i] += (this.topes[i] - this.alturas[i]) * f
    }
  }

  /** Los bordes muy parados se derrumban hacia el hueco, sin perder nieve. */
  asentar() {
    const h = this.alturas
    for (let i = 0; i < this.columnas - 1; i++) {
      const dif = h[i] - h[i + 1]
      const sobra = Math.abs(dif) - PENDIENTE
      if (sobra <= 0) continue
      const pasa = (sobra / 2) * 0.5 * Math.sign(dif)
      h[i] -= pasa
      h[i + 1] += pasa
    }
  }

  /** Pasa el dedo. Devuelve cuánta nieve se llevó, para tirarla al aire. */
  barrer(x: number, radio: number): number {
    let quitada = 0
    const desde = Math.max(0, Math.floor((x - radio) / PASO))
    const hasta = Math.min(this.columnas - 1, Math.ceil((x + radio) / PASO))
    for (let i = desde; i <= hasta; i++) {
      const d = Math.abs(i * PASO - x) / radio
      if (d >= 1) continue
      const antes = this.alturas[i]
      this.alturas[i] = antes * d ** 4
      quitada += antes - this.alturas[i]
    }
    return quitada
  }

  total(): number {
    let suma = 0
    for (const h of this.alturas) suma += h
    return suma
  }
}
