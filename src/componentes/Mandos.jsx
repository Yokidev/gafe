import {useEffect, useRef} from 'react';
import {FASES} from '../nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS} from '../nucleo/especiales.js';
import {objetivosDe} from '../nucleo/efectos.js';
import {puntosDeRonda} from '../nucleo/jugador.js';
import {DESTINOS} from '../textos.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Icono} from './Icono.jsx';

// Lo que puede hacer ahora quien tiene el turno
export function Mandos({partida, actual, elegida, foco}) {
  const seccion = useRef(null);
  const idElegida = actual?.especiales[elegida];

  // el primer botón de las acciones es siempre el principal
  useEffect(() => {
    if (foco) seccion.current.querySelector('#acciones button').focus({preventScroll: true});
  }, [foco]);

  return (
    <section id="mandos" aria-label="Turno" ref={seccion}>
      <div className={idElegida || partida.defensa ? 'barra-mandos decidiendo' : 'barra-mandos'}>
        {actual && !partida.defensa && <BotonesEspeciales ids={actual.especiales} elegida={elegida}/>}
        <div id="acciones" className="botones"><Botones partida={partida} actual={actual} idElegida={idElegida}/></div>
      </div>
    </section>
  );
}

function BotonesEspeciales({ids, elegida}) {
  const juego = useJuego();
  if (!ids.length) return null;
  return (
    <div id="especiales">
      {ids.map((id, i) => (
        <button key={`${i}-${id}`} aria-pressed={i === elegida} onClick={() => juego.elegirEspecial(i)}>
          <Icono id={id}/><span><b>{ESPECIALES[id].nombre}</b> {DESTINOS[ESPECIALES[id].objetivo]}</span>
        </button>
      ))}
    </div>
  );
}

function Botones({partida, actual, idElegida}) {
  const juego = useJuego();
  if (partida.defensa) return <BotonesDefensa/>;
  if (idElegida) return <BotonesObjetivo partida={partida} id={idElegida} actual={actual}/>;
  if (!actual) return <button id="seguir" className="fuerte" onClick={juego.seguir}>{partida.fase === FASES.FINAL ? 'Revancha' : 'Siguiente ronda'}</button>;
  const puntos = puntosDeRonda(actual);
  return (
    <>
      <button id="pedir" className="fuerte" onClick={juego.pedirCarta}>Pedir carta</button>
      <button id="plantarse" disabled={!actual.mano.length} onClick={juego.plantarse}>{puntos ? `Plantarse con ${puntos}` : 'Plantarse'}</button>
    </>
  );
}

function BotonesDefensa() {
  const juego = useJuego();
  return (
    <>
      <button className="fuerte" onClick={() => juego.responderDefensa(true)}>Protegerme</button>
      <button onClick={() => juego.responderDefensa(false)}>Dejarla pasar</button>
    </>
  );
}

function BotonesObjetivo({partida, id, actual}) {
  const juego = useJuego();
  const texto = rival => ESPECIALES[id].objetivo === OBJETIVOS.YO ? 'Usar'
    : rival === actual ? 'En mí' : `Contra ${rival.nombre}`;
  return (
    <>
      {objetivosDe(partida, id).map(rival => {
        const indice = partida.jugadores.indexOf(rival);
        return <button key={indice} className="fuerte" onClick={() => juego.usarEspecial(indice)}>{texto(rival)}</button>;
      })}
      <button onClick={juego.cancelarEspecial}>Cancelar</button>
    </>
  );
}
