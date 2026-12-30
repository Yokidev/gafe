import {useEffect, useRef, useState} from 'react';
import {conTransicion} from '../animaciones/transicion.js';
import {sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {useAccionesDeModos, useModos} from '../aplicacion/contexto.js';
import {EntrarEnSala} from './EntrarEnSala.jsx';
import {Portada} from './Portada.jsx';
import {Recepcion} from './Recepcion.jsx';
import {Vitrina} from './Vitrina.jsx';

// Antes de jugar: la portada explica el juego y da paso a la vitrina de barajas, a la mesa donde se sientan los jugadores
// y a las salas en línea. La aplicación se abre en la portada, salvo con un enlace de invitación, que lleva a la sala;
// y quien deja una partida para cambiar jugadores va directo a la mesa
export function Inicio({nombres, cambiandoJugadores, mudo}) {
  const {invitacion} = useModos();
  const {rechazarInvitacion} = useAccionesDeModos();
  const [pantalla, setPantalla] = useState(primeraPantalla({invitacion, cambiandoJugadores}));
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

  if (pantalla === 'vitrina') return <Vitrina mudo={mudo} titulo={titulo} alVolver={() => irA('portada')}/>;
  if (pantalla === 'sala') return <EntrarEnSala mudo={mudo} titulo={titulo} alVolver={() => { rechazarInvitacion(); irA('portada'); }}/>;
  if (pantalla === 'recepcion') return <Recepcion mudo={mudo} titulo={titulo} nombres={nombres} alVolver={() => irA('portada')}/>;
  return <Portada mudo={mudo} titulo={titulo} alJugarAqui={() => irA('recepcion')} alJugarEnLinea={() => irA('sala')} alCambiarBaraja={() => irA('vitrina')}/>;
}

function primeraPantalla({invitacion, cambiandoJugadores}) {
  if (invitacion) return 'sala';
  return cambiandoJugadores ? 'recepcion' : 'portada';
}
