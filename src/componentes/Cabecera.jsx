import {CARTAS_PARA_GANAR, PUNTOS_META} from '../nucleo/reglas.js';
import {NOMBRE_JUEGO} from '../textos.js';
import {Opciones} from './Opciones.jsx';

export function Cabecera({partida, enLinea}) {
  return (
    <header>
      <h1>{NOMBRE_JUEGO}</h1>
      <Opciones partida={partida} enLinea={enLinea}/>
      <p id="info">{`Ronda ${partida.ronda}, a ${PUNTOS_META} puntos o ${CARTAS_PARA_GANAR} cartas distintas`}</p>
    </header>
  );
}
