import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {CELEBRACION, movimientoReducido} from '../ritmo.js';
import {animarCelebracion, poseDe} from '../animaciones/celebracion.js';
import {fanfarria} from '../sonido/fanfarria.js';
import {sonarCortable} from '../sonido/motor.js';
import {BotonesDelFinal} from './BotonesDelFinal.jsx';
import {Carta} from './Carta.jsx';
import {Crupier} from './Crupier.jsx';
import {Corona} from './Icono.jsx';

// Pantalla completa para quien reúne las siete cartas. Los botones aparecen al terminar la animación
export function Celebracion({jugador, cartas, sala}) {
  const pantalla = useRef(null);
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
        {jugador.mano.map((valor, i) => <Carta key={valor} valor={valor} style={{transform: poseDe(i)}}/>)}
      </div>
      <div className="botones">{conBotones && <BotonesDelFinal conCambio={sala !== null} sala={sala}/>}</div>
      <div className="fogonazo"/>
    </div>
  );
}
