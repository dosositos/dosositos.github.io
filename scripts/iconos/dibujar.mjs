/**
 * El ícono de la pestaña: las dos caritas, con gorrito en Navidad.
 *
 *   npm run iconos:dibujar
 *
 * Va muy simple aposta. En la pestaña mide 16 px, y ahí un bordado se
 * vuelve una mancha: solo aguantan las orejas, los ojos y el color. Sale en
 * PNG porque Safari no lee el ícono en SVG de forma confiable.
 */
import sharp from 'sharp'

const cara = ({ x, y, pelo, borde, hocico, giro }) => `
  <g transform="translate(${x} ${y}) rotate(${giro})">
    <g fill="${pelo}" stroke="${borde}" stroke-width="2">
      <circle cx="-13" cy="-13" r="7.5"/><circle cx="13" cy="-13" r="7.5"/>
      <ellipse rx="19" ry="17.5"/>
    </g>
    <circle cx="-13" cy="-13" r="3.6" fill="${hocico}"/><circle cx="13" cy="-13" r="3.6" fill="${hocico}"/>
    <ellipse cx="-13" cy="-9" rx="6" ry="4" fill="${pelo}"/><ellipse cx="13" cy="-9" rx="6" ry="4" fill="${pelo}"/>
    <ellipse cy="6.5" rx="8.6" ry="6.6" fill="${hocico}"/>
    <circle cx="-7.6" cy="-2" r="2.7" fill="#20110b"/><circle cx="7.6" cy="-2" r="2.7" fill="#20110b"/>
    <ellipse cy="3.6" rx="3.2" ry="2.3" fill="#20110b"/>
  </g>`

const MONIO = `<g transform="translate(55 22) rotate(22)" fill="#c33b52" stroke="#7c1122" stroke-width="1.2">
  <path d="M0,0C-4,-8 -11,-8 -11,-1C-11,6 -4,6 0,0ZM0,0C4,-8 11,-8 11,-1C11,6 4,6 0,0Z"/><circle r="2.8"/></g>`

const GORRITO = `<g transform="translate(19 20) rotate(-10)">
  <path d="M-14,0C-12,-14 -4,-20 5,-18C13,-16 17,-9 17,-1C13,-7 11,-7 12,0Z" fill="#d3283f" stroke="#7c1122" stroke-width="1.4"/>
  <rect x="-17" y="-3.5" width="32" height="8" rx="4" fill="#fff" stroke="#b9c7da" stroke-width="1"/>
  <circle cx="17.5" cy="1" r="4.6" fill="#fff" stroke="#b9c7da" stroke-width="1"/></g>`

const dibujo = (navidad) => `
  ${cara({ x: 44, y: 41, pelo: '#f4b6c6', borde: '#a85f75', hocico: '#fff1ec', giro: 5 })}
  ${cara({ x: 21, y: 38, pelo: '#a8713f', borde: '#5f3a1c', hocico: '#f5dfb4', giro: -5 })}
  ${MONIO}${navidad ? GORRITO : ''}`

for (const [nombre, navidad, noche] of [['icono', false, '#0a0f24'], ['icono-navidad', true, '#0d2a1f']]) {
  const suelto = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -5 70 70">${dibujo(navidad)}</svg>`
  await sharp(Buffer.from(suelto), { density: 600 }).resize(96, 96).png().toFile(`public/${nombre}.png`)
  // El del teléfono lleva fondo: el iPhone pinta de negro lo transparente.
  const conFondo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${noche}"/><g transform="translate(8 7)">${dibujo(navidad)}</g></svg>`
  await sharp(Buffer.from(conFondo), { density: 600 }).resize(180, 180).png().toFile(`public/${nombre}-telefono.png`)
}
