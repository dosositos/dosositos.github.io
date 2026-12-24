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
