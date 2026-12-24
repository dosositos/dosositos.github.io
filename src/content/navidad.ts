import type { Foto } from '../types.ts'

/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  LA NAVIDAD                                                   ║
 * ║  Del 1 de diciembre al 15 de enero la madriguera se viste     ║
 * ║  sola, todos los años. Para moverlo, cambiá las dos fechas.   ║
 * ║                                                               ║
 * ║  ⚠  LA CARTA NO ESTÁ AQUÍ. Este archivo se publica en claro.  ║
 * ║  La carta vive en  private/publicable/navidad.json  con el    ║
 * ║  año como llave, y se cifra sola al guardarla. Para la del    ║
 * ║  año que viene, agregá "2027" debajo de "2026".               ║
 * ╚══════════════════════════════════════════════════════════════╝
 */
export const NAVIDAD = {
  empieza: { mes: 12, dia: 1 },
  termina: { mes: 1, dia: 15 },
} as const

/** Las fotos que salen de los tres regalos debajo del árbol, en ese orden. */
export const FOTOS_DE_NAVIDAD: Foto[] = [
  {
    src: 'navidad2025-1',
    alt: 'Vos con tu perrita en brazos, delante del arbolito con luces',
    pie: 'vos, Polly y tu arbolito, que ahora es más grande',
  },
  {
    src: 'navidad2025-2',
    alt: 'Vos guiñando un ojo con la trompita parada, apoyada en mi cabeza',
    pie: 'primero hiciste esta cara. por cierto, hemos cambiado muchísimo los dos',
  },
  {
    src: 'navidad2025-3',
    alt: 'Los dos en tu casa, vos riéndote apoyada en mi cabeza',
    pie: 'y después te dio risa',
  },
]

/** Los textos de la escena. `{n}` es el número del regalo que toca. */
export const ESCENA = {
  apagado: 'tocá el arbolito',
  encendido: 'cada regalo trae una foto, empezá por el 1',
  sigue: 'ahora abrí el {n}',
  ultimo: 'falta el {n}, el último',
  enOrden: 'ese todavía no, primero el {n}',
  globitoArbol: 'tocame',
  globitoRegalo: 'abrime',
  abiertos: 'son de la Navidad pasada, en tu casa',
  cerrarFoto: 'guardarla',
  santa: '¡jo, jo, jo!',
} as const

/** El que se para en la nieve al final de cada página, y lo que dice si lo tocan. */
export type Vecino = 'reno' | 'muneco' | 'duende' | 'gnomo' | 'galleta' | 'santa'

export const VECINOS: Record<string, { quien: Vecino; frase: string }> = {
  '/': { quien: 'reno', frase: 'yo jalo el trineo y el crédito se lo lleva otro' },
  '/linea-del-tiempo': { quien: 'muneco', frase: 'no me abracés mucho que me derrito' },
  '/juego': { quien: 'duende', frase: 'yo sé quién dijo todas, pero no te voy a decir' },
  '/diccionario': { quien: 'gnomo', frase: 'me trajeron de al lado de tu arbolito' },
  '/frasco': { quien: 'galleta', frase: 'a mí no me metás en ningún frasco' },
  '/playlist': { quien: 'santa', frase: 'poné otra, que falta mucho para llegar' },
  '/estadisticas': { quien: 'duende', frase: 'conté los mensajes a mano. mentira' },
}

/** El de las páginas que no están en la lista, como la de cada momento. */
export const VECINO_DE_SIEMPRE = { quien: 'muneco' as Vecino, frase: 'yo me quedo cuidando este recuerdo' }

/** Lo que llega descifrado de navidad.enc, una carta por año. */
export interface CartaDelMes {
  titulo: string
  parrafos: string[]
  cierre: string
  firma: string
}

/**
 * Los textos del sobre. Es de los dos y del mes que cumplen, no de la
 * Navidad: por eso se abre a la medianoche en que empieza el 24.
 * `{meses}` se cambia solo por «2 años y 1 mes».
 */
export const SOBRE = {
  antes: 'el 24 cumplimos',
  hoy: 'hoy cumplimos',
  despues: 'el 24 cumplimos',
  deNovios: 'de novios',
  para: 'para mi osita',
  sellado: 'se abre cuando empiece el 24',
  apurada: 'todavía no, osita',
  abrir: 'rompé el sello',
  otraVez: 'leerla otra vez',
  alJardin: 'ver el jardín',
  cerrar: 'cerrar la carta',
  noAbre: 'La carta no quiso bajar. Revisá el internet y volvé a tocar el sobre.',
  foto: { src: 'navidad2025-3', alt: 'Los dos en tu casa, vos riéndote apoyada en mi cabeza' },
} as const

/** La que sale si un año no se escribió carta. Así el sobre nunca queda vacío. */
export const CARTA_DE_RESPALDO: CartaDelMes = {
  titulo: 'otro 24 con vos',
  parrafos: [
    'Hoy cumplimos {meses}.',
    'Abajo te dejé un jardín con 24 flores, una por cada uno de los primeros 24 que cumplimos.',
  ],
  cierre: 'Feliz mes, osita.',
  firma: '— tu osito',
}

export const JARDIN = {
  titulo: 'el jardín de los 24',
  explicacion: '24 flores, una por cada 24 que cumplimos',
  invitacion: 'tocá una para ver cuál es',
  primera: 'la primera',
} as const
