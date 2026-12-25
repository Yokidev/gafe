import {useLayoutEffect, useRef} from 'react';
import {lideres} from '../nucleo/partida.js';
import {CAMBIO_DE_RONDA} from '../ritmo.js';
import {textoClasificacion} from '../textos.js';
import {pasarTelon} from '../animaciones/telon.js';
import {useJuego} from '../aplicacion/contexto.js';

// Anuncia la ronda siguiente a la de la partida que recibe
export function Telon({partida}) {
  const telon = useRef(null);
  const {quitarTelon} = useJuego();

  useLayoutEffect(() => {
    pasarTelon(telon.current);
    const reloj = setTimeout(quitarTelon, CAMBIO_DE_RONDA.telon);   // en segundo plano las animaciones se paran
    return () => clearTimeout(reloj);
  }, [quitarTelon]);

  return (
    <div id="paso" aria-hidden="true" ref={telon}>
      <div><strong>{`Ronda ${partida.ronda + 1}`}</strong><span>{textoClasificacion(partida, lideres(partida))}</span></div>
    </div>
  );
}
