/**
 * Nuestra playlist. Cada canción con la razón de por qué está aquí.
 *
 * IMPORTANTE (te lo explico en el plan): no podemos subir los MP3 al
 * repositorio — son canciones con derechos de autor y además pesarían
 * más que toda la web junta. Lo que sí podemos: incrustar el reproductor
 * de Spotify (buscá la canción, Compartir → Copiar enlace, y pegalo aquí).
 * Como música de fondo suave usaremos una pieza instrumental libre.
 */
/** La playlist de Spotify que armaste. Solo el id, no la URL completa. */
export const PLAYLIST_SPOTIFY = '3EzASNGuqCMeUW6ggep6IW'

export interface Cancion {
  titulo: string
  artista: string
  /** Enlace de Spotify: https://open.spotify.com/track/XXXX */
  spotify?: string
  /**
   * Por qué es nuestra. Esto es lo que más importa. Mientras no la escribás,
   * la tarjeta sale sin nota. Para ponerla: porQue: 'lo que quieras contar',
   */
  porQue?: string
  dedicadaPor?: 'osito 🐻' | 'osita 🎀' | 'ambos'
}

export const playlist: Cancion[] = [
  { titulo: 'Te amo', artista: 'Franco de Vita', dedicadaPor: 'osita 🎀' },
  { titulo: 'Buscarte lejos', artista: 'Duki', dedicadaPor: 'osito 🐻' },
  { titulo: 'Por ti me casaré', artista: 'Eros Ramazzotti', dedicadaPor: 'osita 🎀' },
  { titulo: 'Especial', artista: 'Eladio Carrión', dedicadaPor: 'osito 🐻' },
  { titulo: 'Motivos', artista: 'Luis Miguel', dedicadaPor: 'osita 🎀' },
  { titulo: 'Alma dinamita', artista: 'WOS', dedicadaPor: 'osito 🐻' },
  { titulo: 'Somos novios', artista: 'Luis Miguel', dedicadaPor: 'osita 🎀' },
  { titulo: 'Soy yo', artista: 'Luis Miguel', dedicadaPor: 'osita 🎀' },
  { titulo: 'Mi favorita', artista: 'Rios y Chanell', dedicadaPor: 'osito 🐻' },
  { titulo: 'Ojos color sol', artista: 'Calle 13 y Silvio Rodríguez', dedicadaPor: 'osita 🎀' },
  
]
