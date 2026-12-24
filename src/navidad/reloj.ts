/**
 * El reloj de la madriguera.
 *
 * En la web publicada es la hora y ya. En `npm run dev` se puede adelantar
 * desde la barra, para ver un día antes de que llegue:
 *
 *   http://localhost:5173/?dia=2026-12-24
 *   http://localhost:5173/?dia=2026-12-23T23:59
 *
 * Desde ahí el reloj sigue corriendo, así que con el segundo enlace se ve
 * abrirse el sobre a la medianoche. Fuera de desarrollo no hace nada: si no,
 * ella podría abrir la carta antes de tiempo.
 */
function corrimiento(): number {
  if (!import.meta.env.DEV) return 0
  const dia = new URLSearchParams(window.location.search).get('dia')
  if (!dia) return 0
  const pedido = new Date(`${dia.includes('T') ? dia : `${dia}T10:00`}:00-06:00`)
  return Number.isNaN(pedido.getTime()) ? 0 : pedido.getTime() - Date.now()
}

const CORRIMIENTO = corrimiento()

export const ahoraMismo = () => new Date(Date.now() + CORRIMIENTO)
