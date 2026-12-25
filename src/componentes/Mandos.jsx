import {useEffect, useRef} from 'react';
import {FASES} from '../nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS} from '../nucleo/especiales.js';
import {objetivosDe} from '../nucleo/efectos.js';
import {textoAviso} from '../textos.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Crupier} from './Crupier.jsx';

// El crupier, lo que dice y lo que se puede hacer ahora
export function Mandos({partida, actual, elegida, foco}) {
  const seccion = useRef(null);

  // el primer botón es siempre la acción principal del momento
  useEffect(() => {
    if (foco) seccion.current.querySelector('button').focus({preventScroll: true});
  }, [foco]);

  return (
    <section id="mandos" aria-label="Turno" ref={seccion}>
      <div className="avisos">
        <Crupier cartas={partida.mazo.length} enMesa/>
        <p id="aviso" role="status">{textoAviso(partida, elegida)}</p>
      </div>
      <Botones partida={partida} actual={actual} idElegida={actual?.especiales[elegida]}/>
    </section>
  );
}

function Botones({partida, actual, idElegida}) {
  const juego = useJuego();
  if (partida.defensa) return <BotonesDefensa/>;
  if (idElegida) return <BotonesObjetivo partida={partida} id={idElegida} actual={actual}/>;
  return (
    <div className="botones">
      {actual ? (
        <>
          <button id="pedir" className="fuerte" onClick={juego.pedirCarta}>Pedir carta</button>
          <button id="plantarse" disabled={!actual.mano.length} onClick={juego.plantarse}>Plantarse</button>
        </>
      ) : <button id="seguir" className="fuerte" onClick={juego.seguir}>{partida.fase === FASES.FINAL ? 'Revancha' : 'Siguiente ronda'}</button>}
    </div>
  );
}

function BotonesDefensa() {
  const juego = useJuego();
  return (
    <div id="usar" className="botones">
      <button className="fuerte" onClick={() => juego.responderDefensa(true)}>Protegerme</button>
      <button onClick={() => juego.responderDefensa(false)}>Dejarla pasar</button>
    </div>
  );
}

function BotonesObjetivo({partida, id, actual}) {
  const juego = useJuego();
  const texto = rival => ESPECIALES[id].objetivo === OBJETIVOS.YO ? 'Usar'
    : rival === actual ? 'En mí' : `Contra ${rival.nombre}`;
  return (
    <div id="usar" className="botones">
      {objetivosDe(partida, id).map(rival => {
        const indice = partida.jugadores.indexOf(rival);
        return <button key={indice} className="fuerte" onClick={() => juego.usarEspecial(indice)}>{texto(rival)}</button>;
      })}
      <button onClick={juego.cancelarEspecial}>Cancelar</button>
    </div>
  );
}
