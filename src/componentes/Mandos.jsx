import {useEffect, useLayoutEffect, useRef} from 'react';
import {FASES} from '../nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS} from '../nucleo/especiales.js';
import {objetivosDe} from '../nucleo/efectos.js';
import {puntosDeRonda} from '../nucleo/jugador.js';
import {useJuego} from '../aplicacion/contexto.js';
import {nombreDe, textoRevanchaAjena} from '../textos.js';
import {CuentaAtras} from './CuentaAtras.jsx';
import {Ficha} from './Ficha.jsx';
import {Aspa, Icono} from './Icono.jsx';

/** Deja en una variable de CSS lo que ocupan las fichas, para que el velo llegue hasta donde tapan. */
function medirFichas(seccion) {
  document.documentElement.style.setProperty('--alto-fichas', `${seccion.offsetHeight}px`);
}

// Lo que puede hacer ahora quien tiene el turno, en fichas sobre el borde de la mesa. En una sala, si no le toca a quien
// mira, en su lugar se ve a quién se espera
export function Mandos({partida, actual, elegida, montonAbierto, foco, sala, leToca}) {
  const seccion = useRef(null);

  // las fichas cambian con casi cada jugada, así que se miden siempre
  useLayoutEffect(() => medirFichas(seccion.current));

  useEffect(() => {
    const alCambiarTamano = () => medirFichas(seccion.current);
    addEventListener('resize', alCambiarTamano);
    return () => removeEventListener('resize', alCambiarTamano);
  }, []);

  // el primer botón de las acciones es siempre el principal. En línea el turno llega solo, y no debe cerrar las opciones
  useEffect(() => {
    if (foco && !document.querySelector('#opciones .burbuja')) seccion.current.querySelector('#acciones button')?.focus({preventScroll: true});
  }, [foco]);

  return (
    <section id="mandos" aria-label="Turno" ref={seccion}>
      {sala && leToca !== sala.tu ? <Espera partida={partida} leToca={leToca} sala={sala}/> : (
        <>
          {sala?.vence && <p className="te-quedan">Te quedan <b><CuentaAtras vence={sala.vence}/></b> segundos</p>}
          <Opciones partida={partida} actual={actual} idElegida={actual?.especiales[elegida]} montonAbierto={montonAbierto}/>
        </>
      )}
    </section>
  );
}

function Espera({partida, leToca, sala}) {
  if (partida.fase === FASES.FINAL) {
    return sala.tu === sala.anfitrion ? <EntreRondas fase={partida.fase}/> : <p className="se-espera">{textoRevanchaAjena(sala)}</p>;
  }
  if (leToca < 0) return <p className="se-espera">Ahora se reparte otra ronda</p>;
  return (
    <div className="ficha oscura grande cuenta">
      <span className="disco">{sala.vence ? <><b><CuentaAtras vence={sala.vence}/></b><small>segundos</small></> : '…'}</span>
      <span className="pie">{partida.defensa ? 'Decide' : 'Le toca a'} {nombreDe(partida, leToca)}</span>
    </div>
  );
}

function Opciones({partida, actual, idElegida, montonAbierto}) {
  if (partida.defensa) return <Defensa/>;
  if (idElegida) return <Objetivos partida={partida} actual={actual} id={idElegida}/>;
  if (actual) return <Turno actual={actual} montonAbierto={montonAbierto}/>;
  return <EntreRondas fase={partida.fase}/>;
}

function Turno({actual, montonAbierto}) {
  const juego = useJuego();
  const {nombre, especiales, mano} = actual, puntos = puntosDeRonda(actual);
  return (
    <>
      {montonAbierto && <Especiales ids={especiales}/>}
      <div className="fichas turno">
        {especiales.length > 0 && <Monton cuantas={especiales.length} abierto={montonAbierto}/>}
        <div id="acciones">
          <Ficha id="pedir" tipo="oro grande" aria-label="Pedir carta" onClick={juego.pedirCarta}>Pedir<small>{nombre}</small></Ficha>
          {mano.length > 0 && <Ficha id="plantarse" tipo="granate" pie="Plantarse" aria-label={`Plantarse con ${puntos}`} onClick={juego.plantarse}>{puntos}</Ficha>}
        </div>
      </div>
    </>
  );
}

// Las especiales de quien juega, agrupadas para que quepan
function Monton({cuantas, abierto}) {
  const {alternarMonton} = useJuego();
  return abierto
    ? <Ficha id="monton" tipo="oscura" pie="Cerrar" aria-expanded aria-label="Cerrar especiales" onClick={alternarMonton}><Aspa/></Ficha>
    : <Ficha id="monton" tipo="blanca apilada" pie="Especiales" aria-expanded={false} aria-label={`Especiales: ${cuantas}`} onClick={alternarMonton}>{cuantas}</Ficha>;
}

const MAX_EN_ARCO = 4;   // las que caben en una fila del móvil

function Especiales({ids}) {
  const juego = useJuego();
  const centro = (ids.length - 1) / 2;
  const altura = i => ids.length > MAX_EN_ARCO || !centro ? 0 : 1 - ((i - centro) / centro) ** 2;
  return (
    <div id="especiales" className="fichas">
      {ids.map((id, i) => (
        <Ficha key={`${i}-${id}`} tipo="blanca" pie={ESPECIALES[id].nombre} style={{'--altura': altura(i)}} onClick={() => juego.elegirEspecial(i)}><Icono id={id}/></Ficha>
      ))}
    </div>
  );
}

/** Clase del nombre dentro de la ficha: cuanto menos cabe, más pequeña la letra. */
function claseDeNombre(nombre) {
  const palabraMayor = Math.max(...nombre.split(' ').map(palabra => palabra.length));
  if (palabraMayor > 9) return 'nombre muy-largo';
  return palabraMayor > 7 || nombre.length > 14 ? 'nombre largo' : 'nombre';
}

function Objetivos({partida, actual, id}) {
  const juego = useJuego();
  return (
    <>
      <div className="ficha blanca elegida" aria-hidden="true"><span className="disco"><Icono id={id}/></span></div>
      <div id="acciones" className="fichas">
        {objetivosDe(partida, id).map(rival => {
          const indice = partida.jugadores.indexOf(rival);
          const usar = () => juego.usarEspecial(indice);
          if (ESPECIALES[id].objetivo === OBJETIVOS.YO) return <Ficha key={indice} tipo="oro objetivo" onClick={usar}>Usar</Ficha>;
          if (rival === actual) return <Ficha key={indice} tipo="oro objetivo" onClick={usar}>En mí</Ficha>;
          return <Ficha key={indice} tipo="oro objetivo" aria-label={`Contra ${rival.nombre}`} title={rival.nombre} onClick={usar}><span className={claseDeNombre(rival.nombre)}>{rival.nombre}</span></Ficha>;
        })}
        <Ficha tipo="oscura" pie="Cancelar" onClick={juego.cancelarEspecial}><Aspa/></Ficha>
      </div>
    </>
  );
}

function Defensa() {
  const juego = useJuego();
  return (
    <div id="acciones" className="fichas">
      <Ficha tipo="blanca" pie="Protegerme" onClick={() => juego.responderDefensa(true)}><Icono id="escudo"/></Ficha>
      <Ficha tipo="oscura" pie="Dejarla pasar" onClick={() => juego.responderDefensa(false)}><Aspa/></Ficha>
    </div>
  );
}

function EntreRondas({fase}) {
  const {seguir} = useJuego();
  return (
    <div id="acciones" className="fichas">
      <Ficha id="seguir" tipo="oro grande texto" onClick={seguir}>{fase === FASES.FINAL ? 'Revancha' : 'Siguiente ronda'}</Ficha>
    </div>
  );
}
