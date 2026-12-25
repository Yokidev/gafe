import {CARTAS_PARA_GANAR, PUNTOS_META} from '../nucleo/reglas.js';
import {NOMBRE_JUEGO} from '../textos.js';

export function Cabecera({ronda}) {
  return (
    <header>
      <h1>{NOMBRE_JUEGO}</h1>
      <p id="info">{`Ronda ${ronda}, a ${PUNTOS_META} puntos o ${CARTAS_PARA_GANAR} cartas distintas`}</p>
    </header>
  );
}
