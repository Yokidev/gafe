import {useEffect, useRef, useState} from 'react';
import {conTransicion} from '../animaciones/transicion.js';
import {sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {Portada} from './Portada.jsx';
import {Recepcion} from './Recepcion.jsx';
import {Vitrina} from './Vitrina.jsx';

// Antes de jugar: la portada explica el juego y da paso a la vitrina de barajas y a la mesa donde se sientan los jugadores.
// La aplicación siempre se abre en la portada; solo quien deja una partida para cambiar jugadores va directo a la mesa
export function Inicio({nombres, cambiandoJugadores}) {
  const [pantalla, setPantalla] = useState(cambiandoJugadores ? 'recepcion' : 'portada');
  const titulo = useRef(null), haCambiado = useRef(false);

  // el botón pulsado desaparece: el foco pasa al título de la pantalla nueva
  useEffect(() => {
    if (haCambiado.current) titulo.current.focus({preventScroll: true});
  }, [pantalla]);

  function irA(destino) {
    haCambiado.current = true;
    if (destino === 'recepcion') sonar(sonarMezcla);
    conTransicion(() => {
      setPantalla(destino);
      scrollTo(0, 0);
    });
  }

  if (pantalla === 'vitrina') return <Vitrina titulo={titulo} alVolver={() => irA('portada')}/>;
  if (pantalla === 'recepcion') return <Recepcion titulo={titulo} nombres={nombres} alVolver={() => irA('portada')}/>;
  return <Portada titulo={titulo} alComenzar={() => irA('recepcion')} alCambiarBaraja={() => irA('vitrina')}/>;
}
