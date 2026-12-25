import {useLayoutEffect, useRef} from 'react';
import {ESTADOS, FASES, PUNTOS_META} from '../nucleo/reglas.js';
import {efectosVisibles, puntosDeRonda} from '../nucleo/jugador.js';
import {movimientoReducido} from '../ritmo.js';
import {Corona, Icono} from './Icono.jsx';

export function Marcador({partida: {jugadores, fase}, cabeza}) {
  const filas = jugadores.map((jugador, indice) => ({
    jugador,
    indice,
    esLider: cabeza.includes(jugador),
    enJuego: jugador.estado === ESTADOS.JUEGA && fase === FASES.JUGANDO ? puntosDeRonda(jugador) : 0,
  })).sort((a, b) => b.esLider - a.esLider || b.jugador.total - a.jugador.total);
  const tope = Math.max(PUNTOS_META, ...filas.map(({jugador, enJuego}) => jugador.total + enJuego));
  const puesto = ({jugador}) => 1 + filas.filter(otra => otra.esLider || otra.jugador.total > jugador.total).length;

  return (
    <ol id="marcador" aria-label="Clasificación">
      {filas.map(fila => {
        const {jugador, indice, esLider, enJuego} = fila;
        return (
          <li key={indice} className={esLider ? 'lider' : undefined}>
            <span className="puesto">{esLider ? <Corona/> : `${puesto(fila)}.º`}</span>
            <span className="quien">{jugador.nombre} {efectosVisibles(jugador).map(({id}, i) => <Icono key={i} id={id}/>)}</span>
            <Barra total={`${jugador.total / tope * 100}%`} enJuego={`${enJuego / tope * 100}%`}/>
            <span className="cifra">{enJuego > 0 && <><small>+{enJuego}</small> </>}{jugador.total}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Barra({total, enJuego}) {
  const relleno = useRef(null), anterior = useRef(total);

  useLayoutEffect(() => {
    if (anterior.current !== total && !movimientoReducido()) {
      relleno.current.animate([{width: anterior.current}, {width: total}], {duration: 700, easing: 'ease-out'});
    }
    anterior.current = total;
  }, [total]);

  return <span className="barra"><i ref={relleno} style={{width: total}}/><i style={{width: enJuego}}/></span>;
}
