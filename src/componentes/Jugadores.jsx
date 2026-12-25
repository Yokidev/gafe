import {CARTAS_PARA_GANAR, ESTADOS, FASES, PUNTOS_META} from '../nucleo/reglas.js';
import {ESPECIALES} from '../nucleo/especiales.js';
import {efectosVisibles, puntosDeRonda} from '../nucleo/jugador.js';
import {colorDeNumero} from '../aspecto.js';
import {EFECTOS_ACTIVOS, textoEstado} from '../textos.js';
import {Corona, Icono} from './Icono.jsx';

const clases = (...nombres) => nombres.filter(Boolean).join(' ') || undefined;

const MAX_POR_FILA = 4;

export function Jugadores({partida, actual, cabeza, repartos}) {
  const {jugadores, defensa, fase} = partida;
  const columnas = jugadores.length > MAX_POR_FILA ? 3 : jugadores.length;
  const enCentro = indice => indice % columnas > 0 && indice % columnas < columnas - 1;
  return (
    <ul id="jugadores" style={{'--columnas': columnas}}>
      {jugadores.map((jugador, i) => (
        <Asiento key={i} jugador={jugador} fase={fase} tieneTurno={jugador === actual} vaGanando={cabeza.includes(jugador)} enCentro={enCentro(i)}
          defiende={defensa?.indiceRival === i} recibeNumero={repartos.get(i) === false} recibeEspecial={repartos.get(i) === true}/>
      ))}
    </ul>
  );
}

function Asiento({jugador, fase, tieneTurno, vaGanando, enCentro, defiende, recibeNumero, recibeEspecial}) {
  const efectos = efectosVisibles(jugador);
  const tiene = id => efectos.some(efecto => efecto.id === id);
  const enJuego = jugador.estado === ESTADOS.JUEGA && fase === FASES.JUGANDO ? puntosDeRonda(jugador) : 0;
  return (
    <li className={clases(jugador.estado, tieneTurno && 'activo', enCentro && 'centro', defiende && 'defiende', tiene('escudo') && 'escudado', tiene('siesta') && 'dormido')}>
      <Mano jugador={jugador} recibe={recibeNumero}/>
      <Tramos cartas={new Set(jugador.mano).size}/>
      <h2>{jugador.nombre}</h2>
      <p className="est">{textoEstado(jugador, {fase, tieneTurno})}</p>
      <span className="total num" role="img" aria-label={`Total: ${jugador.total}${vaGanando ? ', va ganando' : ''}`}>{vaGanando && <Corona/>}{jugador.total}</span>
      <Barra total={jugador.total} enJuego={enJuego}/>
      <div className="fx">{efectos.map(({id, de}, i) => <span key={i}><Icono id={id}/>{EFECTOS_ACTIVOS[id]}{de && `, por ${de}`}</span>)}</div>
      <div className="esp">
        {jugador.especiales.map((id, i) => (
          <span key={`${i}-${id}`} className={clases(recibeEspecial && i === jugador.especiales.length - 1 && 'nueva')}><Icono id={id}/>{ESPECIALES[id].nombre}</span>
        ))}
      </div>
    </li>
  );
}

// La clase "nueva" marca la carta recién recibida, que se anima después
function Mano({jugador: {mano, estado}, recibe}) {
  const repetida = estado === ESTADOS.PERDIDA ? mano.at(-1) : null;
  return (
    <div className="mano" style={{'--cartas': mano.length}}>
      {mano.map((valor, i) => (
        <span key={`${i}-${valor}`} data-valor={valor} className={clases('carta', valor === repetida && 'mala', recibe && i === mano.length - 1 && 'nueva')} style={{'--c': colorDeNumero(valor)}}>{valor}</span>
      ))}
    </div>
  );
}

function Tramos({cartas}) {
  return (
    <div className="tramos" role="img" aria-label={`${cartas} de ${CARTAS_PARA_GANAR} cartas distintas`}>
      {Array.from({length: CARTAS_PARA_GANAR}, (_, i) => <i key={i} className={i < cartas ? 'lleno' : undefined}/>)}
    </div>
  );
}

function Barra({total, enJuego}) {
  const ancho = puntos => `${puntos / Math.max(PUNTOS_META, total + enJuego) * 100}%`;
  return <span className="barra" aria-hidden="true"><i style={{width: ancho(total)}}/><i style={{width: ancho(enJuego)}}/></span>;
}
