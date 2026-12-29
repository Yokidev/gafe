import {useEffect, useRef} from 'react';
import {useJuego} from '../aplicacion/contexto.js';

// Lo que se puede hacer al acabar la partida. Al aparecer, el foco va a la revancha, y Escape vuelve a la mesa
export function BotonesDelFinal({conCambio}) {
  const {empezarPartida, cambiarJugadores, volverALaMesa} = useJuego();
  const revancha = useRef(null);

  useEffect(() => {
    revancha.current.focus({preventScroll: true});
    const alPulsarTecla = ev => { if (ev.key === 'Escape') volverALaMesa(); };
    addEventListener('keydown', alPulsarTecla);
    return () => removeEventListener('keydown', alPulsarTecla);
  }, [volverALaMesa]);

  return (
    <>
      <button id="revancha" className="fuerte" ref={revancha} onClick={empezarPartida}>Revancha</button>{' '}
      {conCambio && <button onClick={cambiarJugadores}>Cambiar jugadores</button>}{' '}
      <button onClick={volverALaMesa}>Ver la mesa</button>
    </>
  );
}
