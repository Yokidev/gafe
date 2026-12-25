import {ESTADOS} from '../nucleo/reglas.js';
import {ESPECIALES} from '../nucleo/especiales.js';
import {efectosVisibles} from '../nucleo/jugador.js';
import {colorDeEspecial, colorDeNumero} from '../aspecto.js';
import {EFECTOS_ACTIVOS, textoEstado} from '../textos.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Corona, Icono} from './Icono.jsx';

const clases = (...nombres) => nombres.filter(Boolean).join(' ') || undefined;

export function Jugadores({partida, actual, cabeza, elegida, repartos}) {
  const defensor = partida.defensa && partida.jugadores[partida.defensa.indiceRival];
  return (
    <ul id="jugadores">
      {partida.jugadores.map((jugador, i) => (
        <Panel key={i} jugador={jugador} fase={partida.fase} tieneTurno={jugador === actual} vaGanando={cabeza.includes(jugador)}
          defiende={jugador === defensor} elegida={elegida} recibeNumero={repartos.get(i) === false} recibeEspecial={repartos.get(i) === true}/>
      ))}
    </ul>
  );
}

function Panel({jugador, fase, tieneTurno, vaGanando, defiende, elegida, recibeNumero, recibeEspecial}) {
  const efectos = efectosVisibles(jugador);
  const tiene = id => efectos.some(efecto => efecto.id === id);
  return (
    <li className={clases(jugador.estado, tieneTurno && 'activo', vaGanando && 'lider', defiende && 'defiende', tiene('escudo') && 'escudado', tiene('siesta') && 'dormido')}>
      <div className="cab">
        <h2>{jugador.nombre}</h2>
        <span className="num" aria-label={`Total: ${jugador.total}`}>{vaGanando && <Corona/>}{jugador.total}</span>
      </div>
      <p className="est">{textoEstado(jugador, {fase, tieneTurno})}</p>
      <div className="fx">{efectos.map((efecto, i) => <Distintivo key={i} {...efecto}/>)}</div>
      <Mano jugador={jugador} recibe={recibeNumero}/>
      <Especiales ids={jugador.especiales} tieneTurno={tieneTurno} elegida={elegida} recibe={recibeEspecial}/>
    </li>
  );
}

function Distintivo({id, de}) {
  return <span style={{'--e': colorDeEspecial(id)}}><Icono id={id}/>{EFECTOS_ACTIVOS[id]}{de && `, por ${de}`}</span>;
}

// La clase "nueva" marca la carta recién recibida, que se anima después
function Mano({jugador: {mano, estado}, recibe}) {
  const repetida = estado === ESTADOS.PERDIDA ? mano.at(-1) : null;
  return (
    <div className="mano">
      {mano.map((valor, i) => (
        <span key={`${i}-${valor}`} className={clases('carta', valor === repetida && 'mala', recibe && i === mano.length - 1 && 'nueva')} style={{'--c': colorDeNumero(valor)}}>{valor}</span>
      ))}
    </div>
  );
}

function Especiales({ids, tieneTurno, elegida, recibe}) {
  const juego = useJuego();
  return (
    <div className="esp">
      {ids.map((id, i) => {
        const comunes = {className: clases(recibe && i === ids.length - 1 && 'nueva'), style: {'--e': colorDeEspecial(id)}};
        const contenido = <><Icono id={id}/>{ESPECIALES[id].nombre}</>;
        return tieneTurno
          ? <button key={`${i}-${id}`} {...comunes} aria-pressed={i === elegida} onClick={() => juego.elegirEspecial(i)}>{contenido}</button>
          : <span key={`${i}-${id}`} {...comunes}>{contenido}</span>;
      })}
    </div>
  );
}
