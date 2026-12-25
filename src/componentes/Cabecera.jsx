import {CARTAS_PARA_GANAR, PUNTOS_META} from '../nucleo/reglas.js';

export function Cabecera({ronda}) {
  return (
    <header>
      <h1>Sin repetir</h1>
      {ronda !== null && <p id="info">{`Ronda ${ronda}, a ${PUNTOS_META} puntos o ${CARTAS_PARA_GANAR} cartas distintas`}</p>}
    </header>
  );
}
