import {useEffect, useRef} from 'react';
import {useJuego} from '../aplicacion/contexto.js';
import {textoRevanchaAjena} from '../textos.js';

// Lo que se puede hacer al acabar la partida. Al aparecer, el foco va al primer botón, y Escape vuelve a la mesa.
// En una sala, la revancha y quién se sienta los decide quien reparte
export function BotonesDelFinal({conCambio, sala}) {
  const manda = !sala || sala.tu === sala.anfitrion;
  const {empezarPartida, cambiarJugadores, volverALaMesa} = useJuego();
  const principal = useRef(null);

  useEffect(() => {
    principal.current.focus({preventScroll: true});
    const alPulsarTecla = ev => { if (ev.key === 'Escape') volverALaMesa(); };
    addEventListener('keydown', alPulsarTecla);
    return () => removeEventListener('keydown', alPulsarTecla);
  }, [volverALaMesa]);

  return (
    <>
      {manda && <button id="revancha" className="fuerte" ref={principal} onClick={empezarPartida}>Revancha</button>}{' '}
      {manda && conCambio && <button onClick={cambiarJugadores}>{sala ? 'Volver a la sala' : 'Cambiar jugadores'}</button>}{' '}
      {!manda && <p>{textoRevanchaAjena(sala)}</p>}
      <button ref={manda ? undefined : principal} onClick={volverALaMesa}>Ver la mesa</button>
    </>
  );
}
