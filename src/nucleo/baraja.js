import {COPIAS_POR_ESPECIAL, VALORES} from './reglas.js';
import {ESPECIALES, IDS_ESPECIALES, OBJETIVOS} from './especiales.js';

// La baraja es una lista de números e ids de especiales; se roba por el final.

export function mezclar(cartas) {
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

// En solitario no hay especiales contra rivales
export function especialesPara(numJugadores) {
  return IDS_ESPECIALES
    .filter(id => numJugadores > 1 || ESPECIALES[id].objetivo !== OBJETIVOS.RIVAL)
    .flatMap(id => Array(COPIAS_POR_ESPECIAL).fill(id));
}

export function crearBaraja(especiales = []) {
  return mezclar(VALORES.flatMap(valor => Array(valor).fill(valor)).concat(especiales));
}

export const proximaCarta = mazo => mazo[mazo.length - 1];

export function quitarCarta(cartas, carta) {
  const i = cartas.lastIndexOf(carta);
  if (i >= 0) cartas.splice(i, 1);
}

// En solitario hay menos: faltan las especiales contra rivales
export const CARTAS_EN_TOTAL = VALORES.reduce((a, b) => a + b, 0) + COPIAS_POR_ESPECIAL * IDS_ESPECIALES.length;
