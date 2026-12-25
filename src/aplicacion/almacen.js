import {restaurarPartida} from '../nucleo/migracion.js';

// el nombre antiguo del juego: cambiarlo perdería las partidas guardadas
const CLAVE = 'sin-repetir-multi';

export function guardarPartida(partida) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(partida));
  } catch {}   // sin almacenamiento se juega igual, pero no se recuerda la partida
}

export function cargarPartida() {
  try {
    return restaurarPartida(JSON.parse(localStorage.getItem(CLAVE)));
  } catch {
    return null;
  }
}
