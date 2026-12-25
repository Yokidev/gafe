import {useEffect, useRef, useState} from 'react';
import {conTransicion} from '../animaciones/transicion.js';
import {sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {Portada} from './Portada.jsx';
import {Recepcion} from './Recepcion.jsx';

// Antes de jugar: la portada explica el juego y da paso a la mesa donde se sientan los jugadores.
// Quien vuelve de una partida ya conoce la portada y va directo a la mesa
export function Inicio({nombres, yaHanJugado}) {
  const [enPortada, setEnPortada] = useState(!yaHanJugado);
  const titulo = useRef(null), haCambiado = useRef(false);

  // el botón pulsado desaparece: el foco pasa al título de la pantalla nueva
  useEffect(() => {
    if (haCambiado.current) titulo.current.focus({preventScroll: true});
  }, [enPortada]);

  function irA(portada) {
    haCambiado.current = true;
    if (!portada) sonar(sonarMezcla);
    conTransicion(() => {
      setEnPortada(portada);
      scrollTo(0, 0);
    });
  }

  return enPortada
    ? <Portada titulo={titulo} alComenzar={() => irA(false)}/>
    : <Recepcion titulo={titulo} nombres={nombres} alVolver={() => irA(true)}/>;
}
