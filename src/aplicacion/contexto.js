import {createContext, useContext, useSyncExternalStore} from 'react';
import {BARAJA_INICIAL} from '../barajas/catalogo.js';

export const JuegoContext = createContext(null);

// El identificador de la baraja con la que se dibujan los números. Lo pone App
export const BarajaContext = createContext(BARAJA_INICIAL);
export const useBaraja = () => useContext(BarajaContext);

// Las acciones del juego. No provoca repintados
export const useJuego = () => useContext(JuegoContext);

// En qué se juega: este dispositivo o una sala
export const ModosContext = createContext(null);
export const useAccionesDeModos = () => useContext(ModosContext);

export function useModos() {
  const {suscribir, leer} = useAccionesDeModos();
  return useSyncExternalStore(suscribir, leer);
}

// El estado actual, que repinta a quien lo usa cuando cambia
export function useEstado() {
  const {suscribir, leer} = useJuego();
  return useSyncExternalStore(suscribir, leer);
}
