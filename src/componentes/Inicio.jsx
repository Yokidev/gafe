import {useEffect, useRef} from 'react';
import {MAX_JUGADORES, PUNTOS_META} from '../nucleo/reglas.js';
import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Crupier} from './Crupier.jsx';

// Pantalla para elegir quién juega
export function Inicio({nombres}) {
  const juego = useJuego();
  const ultimo = useRef(null), recienAnadido = useRef(false);

  useEffect(() => {
    if (recienAnadido.current) ultimo.current.focus();
    recienAnadido.current = false;
  }, [nombres.length]);

  function empezar(ev) {
    ev.preventDefault();
    juego.empezarPartida();
  }

  function anadir() {
    recienAnadido.current = true;
    juego.anadirJugador();
  }

  return (
    <form id="config" onSubmit={empezar}>
      <Crupier cartas={CARTAS_EN_TOTAL}/>
      <h2>¿Quién juega?</h2>
      <div id="nombres">
        {nombres.map((nombre, i) => (
          <div className="fila" key={i}>
            <input id={`nombre-${i}`} ref={i === nombres.length - 1 ? ultimo : null} maxLength={16} autoComplete="off" aria-label={`Nombre del jugador ${i + 1}`} placeholder={`Jugador ${i + 1}`} value={nombre} onChange={ev => juego.renombrarJugador(i, ev.target.value)}/>
            {nombres.length > 1 && <button type="button" aria-label={`Quitar jugador ${i + 1}`} onClick={() => juego.quitarJugador(i)}>Quitar</button>}
          </div>
        ))}
      </div>
      <button type="button" id="anadir" disabled={nombres.length >= MAX_JUGADORES} onClick={anadir}>Añadir jugador</button>
      <button id="empezar" className="fuerte">Empezar partida</button>
      <p>Jugáis por turnos en esta pantalla y con la misma baraja: en tu turno pides una carta o te plantas. Gana quien tenga más puntos al acabar la ronda en la que alguien llegue a {PUNTOS_META}. Y si reúnes siete cartas distintas en una ronda, ganas la partida en el acto.</p>
      <p>En la baraja hay además 20 cartas especiales, dos de cada tipo. Si te toca una, guárdala y úsala en cualquiera de tus turnos de esa ronda, para ti o contra un rival. Abajo tienes la lista.</p>
    </form>
  );
}
