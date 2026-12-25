import {useEffect} from 'react';
import {BURLA} from '../ritmo.js';
import {sonarCortable} from '../sonido/motor.js';
import {trompeta} from '../sonido/trompeta.js';
import {useJuego} from '../aplicacion/contexto.js';

// Si alguien añade recursos/escudo.png, sustituye al escudo dibujado
const escudos = import.meta.glob('../recursos/escudo.*', {eager: true, import: 'default'});
const ESCUDO = escudos['../recursos/escudo.png'] ?? escudos['../recursos/escudo.svg'];

// Pantalla para quien repite número. Espera a que se vea la carta repetida
export function Burla({texto, retraso}) {
  const {cerrarBurla} = useJuego();

  useEffect(() => {
    const reloj = setTimeout(cerrarBurla, BURLA.dura + retraso);
    const cortarTrompeta = sonarCortable(trompeta, BURLA.aparece + retraso);
    return () => {
      clearTimeout(reloj);
      cortarTrompeta();
    };
  }, [texto, retraso, cerrarBurla]);

  return (
    <div id="burla" aria-hidden="true" style={{'--b': `${retraso}ms`}} onClick={cerrarBurla}>
      <div id="escudo"><img src={ESCUDO} alt=""/></div>
      <div><strong>Fan del Atleti</strong><span id="burla-quien">{texto}</span></div>
    </div>
  );
}
