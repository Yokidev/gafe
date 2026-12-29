import {useEffect} from 'react';
import {enPuntos} from '../nucleo/textos.js';
import {BURLA} from '../ritmo.js';
import {sonarChoque} from '../sonido/golpe.js';
import {sonarCortable} from '../sonido/motor.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Carta} from './Carta.jsx';

// Pantalla para quien repite número: las dos cartas iguales chocan. Espera a que se vea la repetida en la mesa.
// Lo mismo lo dice el crupier, así que se oculta a los lectores de pantalla
export function Burla({burla, nombre}) {
  const {cerrarBurla} = useJuego();
  const {valor, puntos, retraso} = burla;

  useEffect(() => {
    const reloj = setTimeout(cerrarBurla, BURLA.dura + burla.retraso);
    const callar = sonarCortable(sonarChoque, burla.retraso + BURLA.aparece + BURLA.impacto);
    return () => {
      clearTimeout(reloj);
      callar();
    };
  }, [burla, cerrarBurla]);

  const aparece = retraso + BURLA.aparece;
  return (
    <div id="burla" className={valor > 9 ? 'dos-cifras' : undefined} aria-hidden="true" style={{'--aparece': `${aparece}ms`, '--impacto': `${aparece + BURLA.impacto}ms`}} onClick={cerrarBurla}>
      <div className="sacudida">
        <Estallido/>
        <div className="choque">
          <div><Carta valor={valor} clase="mala" grande/></div>
          <div><Carta valor={valor} clase="mala" grande/></div>
        </div>
        <strong>¡Otro {valor}!</strong>
        <span>{nombre} pierde {enPuntos(puntos)}</span>
      </div>
    </div>
  );
}

// Estrella de tebeo de 18 puntas desiguales, centrada en el origen
const PUNTAS = Array.from({length: 36}, (_, i) => {
  const angulo = i * Math.PI / 18, radio = i % 2 ? 330 + i * 7 % 5 * 12 : 470 + i * 11 % 7 * 26;
  return `${Math.round(Math.cos(angulo) * radio)} ${Math.round(Math.sin(angulo) * radio)}`;
}).join('L');

function Estallido() {
  return (
    <svg className="estallido" viewBox="-626 -626 1252 1252" preserveAspectRatio="none">
      <path className="sombra" d={`M${PUNTAS}Z`} transform="translate(11 20)"/>
      <path d={`M${PUNTAS}Z`}/>
    </svg>
  );
}
