import {textoQuedan} from '../textos.js';
import {Crupier} from './Crupier.jsx';

// La cabecera de la mesa: el crupier, lo que dice y las cartas que le quedan.
// Mientras explica una especial, la explicación ocupa el sitio de las cartas
export function Presidencia({mazo, aviso: {titular, explicacion}}) {
  return (
    <div id="presidencia">
      <Crupier cartas={mazo.length} enMesa/>
      <div className="anuncio">
        <div id="aviso" role="status" className={explicacion && 'explica'}>
          <p>{titular}</p>
          {explicacion && <p className="explicacion">{explicacion}</p>}
        </div>
        {!explicacion && <p id="quedan">{textoQuedan(mazo)}</p>}
      </div>
    </div>
  );
}
