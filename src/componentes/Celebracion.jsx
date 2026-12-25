import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {CELEBRACION, movimientoReducido} from '../ritmo.js';
import {colorDeNumero} from '../aspecto.js';
import {animarCelebracion, poseDe} from '../animaciones/celebracion.js';
import {fanfarria} from '../sonido/fanfarria.js';
import {sonarCortable} from '../sonido/motor.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Crupier} from './Crupier.jsx';
import {Corona} from './Icono.jsx';

// Pantalla completa para quien reúne las siete cartas. Los botones aparecen al terminar la animación
export function Celebracion({jugador, cartas}) {
  const {empezarPartida, volverALaMesa} = useJuego();
  const pantalla = useRef(null), revancha = useRef(null);
  const [conBotones, setConBotones] = useState(movimientoReducido);

  useEffect(() => sonarCortable(fanfarria), []);

  useLayoutEffect(() => {
    if (movimientoReducido()) return;
    const parar = animarCelebracion(pantalla.current);
    const reloj = setTimeout(() => setConBotones(true), CELEBRACION.botones);
    return () => {
      clearTimeout(reloj);
      parar();
    };
  }, []);

  useEffect(() => {
    if (!conBotones) return;
    revancha.current.focus();
    const alPulsarTecla = ev => { if (ev.key === 'Escape') volverALaMesa(); };
    addEventListener('keydown', alPulsarTecla);
    return () => removeEventListener('keydown', alPulsarTecla);
  }, [conBotones, volverALaMesa]);

  return (
    <div id="gloria" role="dialog" aria-modal="true" aria-labelledby="gloria-nombre" ref={pantalla}>
      <div className="rayos"/>
      <div className="onda"/>
      <canvas/>
      <Crupier cartas={cartas}/>
      <div className="titulo">
        <Corona/><strong id="gloria-nombre">{jugador.nombre}</strong><span>¡Siete cartas distintas! Gana la partida</span>
      </div>
      <div className="siete" aria-hidden="true">
        {jugador.mano.map((valor, i) => <div key={valor} className="carta" style={{'--c': colorDeNumero(valor), transform: poseDe(i)}}>{valor}</div>)}
      </div>
      <div className="botones" style={{visibility: conBotones ? undefined : 'hidden'}}>
        <button id="gloria-revancha" className="fuerte" ref={revancha} onClick={empezarPartida}>Revancha</button>
        <button id="gloria-mesa" onClick={volverALaMesa}>Ver la mesa</button>
      </div>
      <div className="fogonazo"/>
    </div>
  );
}
