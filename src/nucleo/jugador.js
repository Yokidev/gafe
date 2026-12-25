import {ESTADOS} from './reglas.js';

export function crearJugador(nombre) {
  return {nombre, total: 0, ...situacionInicial()};
}

// Lo que se pone a cero en cada ronda
export function situacionInicial() {
  return {
    mano: [],
    estado: ESTADOS.JUEGA,
    especiales: [],
    multiplicador: 1,
    efectos: [],   // efectos activos: {id, de}, con el nombre del rival que lo ha lanzado
  };
}

export function puntosDeRonda(jugador) {
  const suma = jugador.mano.reduce((a, b) => a + b, 0);
  return Math.floor(suma * jugador.multiplicador);
}

export const cartaMasAlta = mano => Math.max(...mano);

export const tieneEfecto = (jugador, id) => jugador.efectos.some(efecto => efecto.id === id);

export function activarEfecto(jugador, id, de = '') {
  jugador.efectos.push({id, de});
}

export function gastarEfecto(jugador, id) {
  jugador.efectos = jugador.efectos.filter(efecto => efecto.id !== id);
}

export const efectosVisibles = jugador => jugador.estado === ESTADOS.PERDIDA ? [] : jugador.efectos;

// Quien se ha plantado puede protegerse con un Escudo activo o con uno sin usar
export function puedeDefenderse(jugador) {
  return jugador.estado === ESTADOS.PLANTADO && (tieneEfecto(jugador, 'escudo') || jugador.especiales.includes('escudo'));
}

export function conservarSoloEscudos(jugador) {
  jugador.especiales = jugador.especiales.filter(id => id === 'escudo');
}
