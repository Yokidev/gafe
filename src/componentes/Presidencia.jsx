import {textoAviso, textoQuedan} from '../textos.js';
import {Crupier} from './Crupier.jsx';

// La cabecera de la mesa: el crupier, lo que dice y las cartas que le quedan
export function Presidencia({partida, elegida}) {
  return (
    <div id="presidencia">
      <Crupier cartas={partida.mazo.length} enMesa/>
      <div className="anuncio">
        <p id="aviso" role="status">{textoAviso(partida, elegida)}</p>
        <p id="quedan">{textoQuedan(partida.mazo)}</p>
      </div>
    </div>
  );
}
