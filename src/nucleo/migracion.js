import {COPIAS_POR_ESPECIAL} from './reglas.js';
import {esEspecial} from './especiales.js';
import {especialesPara, mezclar, quitarCarta} from './baraja.js';

// Convierte lo guardado por cualquier versión al formato actual; null si no es una partida
export function restaurarPartida(guardada) {
  if (!guardada || !Array.isArray(guardada.nombres) || !Array.isArray(guardada.mazo)) return null;
  const partida = Array.isArray(guardada.jug) ? convertirAbreviada(guardada) : guardada;
  if (!Array.isArray(partida.jugadores)) return null;
  completarBaraja(partida);
  return partida;
}

// Las primeras versiones guardaban los campos con nombres abreviados
function convertirAbreviada({jug, msg, defensa, ...comunes}) {
  return {
    ...comunes,
    mensaje: msg,
    defensa: defensa ? {indiceCarta: defensa.k, indiceRival: defensa.t} : null,
    jugadores: jug.map(j => ({
      nombre: j.n,
      total: j.total,
      mano: j.mano,
      estado: j.est,
      especiales: j.esp ?? [],
      multiplicador: j.mult ?? 1,
      efectos: j.fx ?? ['escudo', 'siesta'].filter(id => j[id]).map(id => ({id, de: ''})),
    })),
  };
}

// Una ronda guardada con otra cantidad de especiales recibe las que le falten
function completarBaraja(partida) {
  const {jugadores, mazo, copias} = partida;
  if (copias === COPIAS_POR_ESPECIAL || !jugadores.length) return;
  const faltan = especialesPara(jugadores.length);
  jugadores.flatMap(jugador => jugador.especiales).forEach(id => quitarCarta(faltan, id));
  partida.mazo = mezclar(mazo.filter(carta => !esEspecial(carta)).concat(faltan));
  partida.copias = COPIAS_POR_ESPECIAL;
}
