import {createContext, useContext, useSyncExternalStore} from 'react';

export const JuegoContext = createContext(null);

// Las acciones del juego. No provoca repintados
export const useJuego = () => useContext(JuegoContext);

// El estado actual, que repinta a quien lo usa cuando cambia
export function useEstado() {
  const {suscribir, leer} = useJuego();
  return useSyncExternalStore(suscribir, leer);
}
