import {useEffect, useRef} from 'react';
import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {LARGO_NOMBRE, MAX_JUGADORES} from '../nucleo/reglas.js';
import {useJuego} from '../aplicacion/contexto.js';
import {NOMBRE_JUEGO} from '../textos.js';
import {Crupier} from './Crupier.jsx';
import {Esquinas} from './Esquinas.jsx';

// La mesa antes de repartir: cada jugador escribe su nombre en su asiento
export function Recepcion({mudo, titulo, nombres, alVolver}) {
  const juego = useJuego();
  const ultimo = useRef(null), recienSentado = useRef(false);

  useEffect(() => {
    if (recienSentado.current) ultimo.current.focus();
    recienSentado.current = false;
  }, [nombres.length]);

  function empezar(ev) {
    ev.preventDefault();
    juego.empezarPartida();
  }

  function sentar() {
    recienSentado.current = true;
    juego.anadirJugador();
  }

  return (
    <main id="mesa" className="recepcion">
      <Esquinas mudo={mudo} salida="Cómo se juega" alSalir={alVolver}/>
      <form onSubmit={empezar}>
        <div className="bienvenida">
          <Crupier cartas={CARTAS_EN_TOTAL}/>
          <div className="rotulo">
            <h1 ref={titulo} tabIndex={-1}>{NOMBRE_JUEGO}</h1>
            <p>¿Quién se sienta a la mesa?</p>
          </div>
        </div>
        <div id="nombres">
          {nombres.map((nombre, i) => (
            <div className="sitio" key={i}>
              <div className="montoncito" aria-hidden="true"><span className="carta tapada"/><span className="carta tapada"/></div>
              <div className="campo">
                <label htmlFor={`nombre-${i}`}>Jugador {i + 1}</label>
                <input id={`nombre-${i}`} ref={i === nombres.length - 1 ? ultimo : null} maxLength={LARGO_NOMBRE} autoComplete="off" placeholder="Tu nombre" value={nombre} onChange={ev => juego.renombrarJugador(i, ev.target.value)}/>
              </div>
              {nombres.length > 1 && (
                <button type="button" className="quitar" aria-label={`Quitar jugador ${i + 1}`} onClick={() => juego.quitarJugador(i)}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>
                </button>
              )}
            </div>
          ))}
          {Array.from({length: MAX_JUGADORES - nombres.length}, (_, i) => (
            <button type="button" className="sitio libre" key={`libre-${i}`} onClick={sentar}>Sentar a otro jugador</button>
          ))}
        </div>
        <button id="empezar" className="fuerte">Repartir cartas</button>
      </form>
    </main>
  );
}
