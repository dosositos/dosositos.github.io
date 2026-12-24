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
    pie: 'vos, tu perrita y el arbolito',
  },
  {
    src: 'navidad2025-2',
    alt: 'Vos guiñando un ojo con la trompita parada, apoyada en mi cabeza',
    pie: 'primero esta cara',
  },
  {
    src: 'navidad2025-3',
    alt: 'Los dos en tu casa, vos riéndote apoyada en mi cabeza',
    pie: 'y después te dio risa',
  },
]

/** Los textos de la escena. */
export const ESCENA = {
  apagado: 'tocá el arbolito',
  encendido: 'ahora abrí los regalos',
  abiertos: 'son de la Navidad pasada, en tu casa',
  cerrarFoto: 'guardarla',
  santa: '¡jo, jo, jo!',
} as const

/** El que se para en la nieve al final de cada página, y lo que dice si lo tocan. */
export type Vecino = 'reno' | 'muneco' | 'duende' | 'gnomo' | 'galleta' | 'santa'

export const VECINOS: Record<string, { quien: Vecino; frase: string }> = {
  '/': { quien: 'reno', frase: 'yo jalo el trineo y el crédito se lo lleva otro' },
  '/linea-del-tiempo': { quien: 'muneco', frase: 'en Managua yo duro como cuatro minutos' },
  '/juego': { quien: 'duende', frase: 'yo sé quién dijo todas, pero no te voy a decir' },
  '/diccionario': { quien: 'gnomo', frase: 'me trajeron de al lado de tu arbolito' },
  '/frasco': { quien: 'galleta', frase: 'a mí no me metás en ningún frasco' },
  '/playlist': { quien: 'santa', frase: 'poné otra, que falta mucho para llegar' },
  '/estadisticas': { quien: 'duende', frase: 'conté los mensajes a mano. mentira' },
}

/** El de las páginas que no están en la lista, como la de cada momento. */
export const VECINO_DE_SIEMPRE = { quien: 'muneco' as Vecino, frase: 'yo me quedo cuidando este recuerdo' }
