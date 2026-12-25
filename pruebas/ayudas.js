import {FASES} from '../src/nucleo/reglas.js';
import {crearJugador} from '../src/nucleo/jugador.js';
import {crearPartida} from '../src/nucleo/partida.js';

// Partida en juego con una situación concreta. El mazo se da en el orden en que saldrán las cartas
export function partidaCon({jugadores, mazo = [], turno = 0}) {
  return {
    ...crearPartida(),
    fase: FASES.JUGANDO,
    nombres: jugadores.map((_, i) => `J${i + 1}`),
    turno,
    mazo: [...mazo].reverse(),
    jugadores: jugadores.map((cambios, i) => ({...crearJugador(`J${i + 1}`), ...cambios})),
  };
}
