import {CARTAS_PARA_GANAR, ESTADOS, FASES, PUNTOS_META} from '../nucleo/reglas.js';
import {ESPECIALES} from '../nucleo/especiales.js';
import {efectosVisibles, puntosDeRonda} from '../nucleo/jugador.js';
import {EFECTOS_ACTIVOS, textoEstado} from '../textos.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Carta} from './Carta.jsx';
import {Corona, Icono, Trazo} from './Icono.jsx';

const clases = (...nombres) => nombres.filter(Boolean).join(' ') || undefined;

const MAX_POR_FILA = 4;

export function Jugadores({partida, actual, cabeza, repartos, mirada, sala}) {
  const {jugadores, defensa, fase} = partida;
  const columnas = jugadores.length > MAX_POR_FILA ? 3 : jugadores.length;
  const enCentro = indice => indice % columnas > 0 && indice % columnas < columnas - 1;
  return (
    <ul id="jugadores" style={{'--columnas': columnas}}>
      {jugadores.map((jugador, i) => (
        <Asiento key={i} indice={i} jugador={jugador} mirada={mirada?.jugador === i ? mirada.indice : null} fase={fase} tieneTurno={jugador === actual} vaGanando={cabeza.includes(jugador)} enCentro={enCentro(i)}
          defiende={defensa?.indiceRival === i} recibeNumero={repartos.get(i) === false} recibeEspecial={repartos.get(i) === true} sala={sala} asiento={sala?.asientos[i]}/>
      ))}
    </ul>
  );
}

function Asiento({indice, jugador, mirada, fase, tieneTurno, vaGanando, enCentro, defiende, recibeNumero, recibeEspecial, sala, asiento}) {
  const efectos = efectosVisibles(jugador);
  const tiene = id => efectos.some(efecto => efecto.id === id);
  const esTu = sala?.tu === indice, ausente = asiento && !asiento.conectado;
  const enJuego = jugador.estado === ESTADOS.JUEGA && fase === FASES.JUGANDO ? puntosDeRonda(jugador) : 0;
  return (
    <li className={clases(jugador.estado, tieneTurno && 'activo', enCentro && 'centro', defiende && 'defiende', tiene('escudo') && 'escudado', tiene('siesta') && 'dormido', ausente && 'ausente')}>
      <Guardadas indice={indice} jugador={jugador} mirada={mirada} recibe={recibeEspecial}/>
      <Mano jugador={jugador} recibe={recibeNumero}/>
      <div className="fx">{efectos.map(({id, de}, i) => <span key={i}><Icono id={id}/><b>{EFECTOS_ACTIVOS[id]}</b>{de && <small>por {de}</small>}</span>)}</div>
      <Tramos cartas={new Set(jugador.mano).size}/>
      <h2 title={jugador.nombre} className={clases(esTu && 'tu')}><span>{jugador.nombre}</span>{esTu && <small> (tú)</small>}</h2>
      {ausente && <p className="sin-conexion"><Trazo nombre="sinConexion"/>{asiento.fuera ? 'Ha salido' : 'Sin conexión'}</p>}
      <p className="est">{textoEstado(jugador, {fase, tieneTurno, esAjeno: sala !== null && !esTu})}</p>
      <span className="total num" role="img" aria-label={`Total: ${jugador.total}${vaGanando ? ', va ganando' : ''}`}>{vaGanando && <Corona/>}{jugador.total}</span>
      <Barra total={jugador.total} enJuego={enJuego}/>
    </li>
  );
}

// Especiales sin usar, que asoman por detrás de la mano. Al tocar una, el crupier la explica
function Guardadas({indice, jugador: {nombre, especiales}, mirada, recibe}) {
  const {mirarEspecial} = useJuego();
  return (
    <div className="esp">
      {especiales.map((id, i) => (
        <button key={`${i}-${id}`} className={clases(recibe && i === especiales.length - 1 && 'nueva')} aria-pressed={i === mirada}
          aria-label={`Qué hace ${ESPECIALES[id].nombre}, de ${nombre}`} onClick={() => mirarEspecial(indice, i)}><Icono id={id}/></button>
      ))}
    </div>
  );
}

// La clase "nueva" marca la carta recién recibida, que se anima después
function Mano({jugador: {mano, estado}, recibe}) {
  const repetida = estado === ESTADOS.PERDIDA ? mano.at(-1) : null;
  return (
    <div className="mano" style={{'--cartas': mano.length}}>
      {mano.map((valor, i) => (
        <Carta key={`${i}-${valor}`} valor={valor} clase={clases(valor === repetida && 'mala', recibe && i === mano.length - 1 && 'nueva')}/>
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
