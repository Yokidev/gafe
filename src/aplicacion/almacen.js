import {BARAJAS, BARAJA_INICIAL} from '../barajas/catalogo.js';
import {restaurarPartida} from '../nucleo/migracion.js';

// el nombre antiguo del juego: cambiarlo perdería las partidas guardadas
const CLAVE = 'sin-repetir-multi';
const CLAVE_BARAJA = 'gafe-baraja';
const CLAVE_ASIENTO = 'gafe-asiento';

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

// La baraja es un gusto de quien juega, no parte de la partida: vale para todas
export function guardarBaraja(baraja) {
  try {
    localStorage.setItem(CLAVE_BARAJA, baraja);
  } catch {}
}

export function cargarBaraja() {
  try {
    const baraja = localStorage.getItem(CLAVE_BARAJA);
    return Object.hasOwn(BARAJAS, baraja) ? baraja : BARAJA_INICIAL;
  } catch {
    return BARAJA_INICIAL;
  }
}

// El último asiento en línea: {codigo, nombre, ficha}. Al salir de la sala solo se recuerda el nombre
export function guardarAsiento(asiento) {
  try {
    localStorage.setItem(CLAVE_ASIENTO, JSON.stringify(asiento));
  } catch {}
}

export function cargarAsiento() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_ASIENTO)) ?? {};
  } catch {
    return {};
  }
}
