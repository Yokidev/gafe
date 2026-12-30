import {useEffect, useRef, useState} from 'react';
import {FASES} from '../nucleo/reglas.js';
import {useJuego} from '../aplicacion/contexto.js';
import {textoConfirmacion} from '../textos.js';
import {Ficha} from './Ficha.jsx';
import {Trazo} from './Icono.jsx';

const CERRADA = null;
const MENU = 'menu';

// Lo que no es jugar: sonido, jugadores, reiniciar y salir. Lo que hace perder la partida se confirma en la misma burbuja,
// así que "vista" es CERRADA, MENU o la acción de juego.js que espera confirmación
export function Opciones({partida, enLinea}) {
  const juego = useJuego();
  const [vista, setVista] = useState(CERRADA);
  const zona = useRef(null), boton = useRef(null);
  const abierta = vista !== CERRADA, enFinal = partida.fase === FASES.FINAL;

  function volver() {
    setVista(CERRADA);
    boton.current.focus({preventScroll: true});
  }

  function hacer(accion) {
    setVista(CERRADA);
    juego[accion]();
  }

  // con la partida acabada no hay nada que perder
  const pedir = accion => enFinal ? hacer(accion) : setVista(accion);

  useEffect(() => {
    if (!abierta) return;
    const alPulsarFuera = ev => { if (!zona.current.contains(ev.target)) setVista(CERRADA); };
    const alPulsarTecla = ev => { if (ev.key === 'Escape') volver(); };
    document.addEventListener('pointerdown', alPulsarFuera);
    document.addEventListener('focusin', alPulsarFuera);
    document.addEventListener('keydown', alPulsarTecla);
    return () => {
      document.removeEventListener('pointerdown', alPulsarFuera);
      document.removeEventListener('focusin', alPulsarFuera);
      document.removeEventListener('keydown', alPulsarTecla);
    };
  }, [abierta]);

  return (
    <div id="opciones" ref={zona}>
      <Ficha tipo="menuda oscura" pie="Opciones" ref={boton} aria-expanded={abierta} onClick={() => setVista(abierta ? CERRADA : MENU)}><Trazo nombre="opciones"/></Ficha>
      {vista === MENU && (
        <div className="burbuja menu">
          <button role="switch" aria-checked={!partida.mudo} onClick={juego.alternarSonido}><Trazo nombre={partida.mudo ? 'mudo' : 'sonido'}/>Sonido<i/></button>
          <hr/>
          {!enLinea && <button onClick={() => pedir('cambiarJugadores')}><Trazo nombre="jugadores"/>Cambiar jugadores</button>}
          {!enLinea && !enFinal && <button onClick={() => pedir('reiniciar')}><Trazo nombre="reiniciar"/>Reiniciar partida</button>}
          <button onClick={() => pedir('salir')}><Trazo nombre="salir"/>Salir de la partida</button>
        </div>
      )}
      {abierta && vista !== MENU && <Confirmacion {...textoConfirmacion(vista, partida, enLinea)} alAceptar={() => hacer(vista)} alCancelar={volver}/>}
    </div>
  );
}

// El foco va a la salida segura: un doble Intro no hace perder la partida
function Confirmacion({pregunta, consecuencia, aceptar, alAceptar, alCancelar}) {
  const cancelar = useRef(null);

  useEffect(() => cancelar.current.focus({preventScroll: true}), []);

  return (
    <div className="burbuja" role="alertdialog" aria-labelledby="pregunta" aria-describedby="consecuencia">
      <h2 id="pregunta">{pregunta}</h2>
      <p id="consecuencia">{consecuencia}</p>
      <div className="respuestas">
        <button className="aceptar" onClick={alAceptar}>{aceptar}</button>
        <button ref={cancelar} onClick={alCancelar}>Seguir jugando</button>
      </div>
    </div>
  );
}
