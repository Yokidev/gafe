import {useEffect, useRef, useState} from 'react';
import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {PUNTOS_META} from '../nucleo/reglas.js';
import {BARAJAS} from '../barajas/catalogo.js';
import {useBaraja} from '../aplicacion/contexto.js';
import {NOMBRE_JUEGO} from '../textos.js';
import {Carta} from './Carta.jsx';
import {Crupier} from './Crupier.jsx';
import {Esquinas, FichaDeVolver} from './Esquinas.jsx';
import {Trazo} from './Icono.jsx';

const JUGADAS = [
  {
    titulo: 'Pide',
    texto: 'En tu turno, el crupier te da una carta. Cada una suma su valor.',
    cartas: [{valor: 3}, {valor: 8}, {valor: 6, clase: 'tapada'}],
    resultado: 'Llevas 11 puntos',
  },
  {
    titulo: 'Plántate',
    texto: `Guarda los puntos cuando quieras. La meta es llegar a ${PUNTOS_META} o reunir siete cartas distintas.`,
    cartas: [{valor: 3}, {valor: 8}, {valor: 6}],
    resultado: 'Te llevas 17 puntos',
  },
  {
    titulo: 'No repitas',
    texto: 'Si te sale un número que ya tienes, pierdes los puntos de la ronda.',
    cartas: [{valor: 3}, {valor: 8, clase: 'mala'}, {valor: 8, clase: 'mala'}],
    resultado: 'Te quedas en 0',
  },
];

const DE_MUESTRA = [4, 6, 9];

// Explica el juego con tres manos de ejemplo, dibujadas con la baraja elegida
export function Portada({mudo, titulo, alJugarAqui, alJugarEnLinea, alCambiarBaraja}) {
  const [desplegada, setDesplegada] = useState(false);
  const {nombre} = BARAJAS[useBaraja()];
  return (
    <main id="portada">
      <Esquinas mudo={mudo}/>
      <div className="bienvenida">
        <Crupier cartas={CARTAS_EN_TOTAL}/>
        <div className="rotulo">
          <h1 ref={titulo} tabIndex={-1}>{NOMBRE_JUEGO}</h1>
          <p>Se aprende en tres jugadas</p>
        </div>
      </div>
      <ol id="jugadas">
        {JUGADAS.map(jugada => <Jugada key={jugada.titulo} {...jugada}/>)}
      </ol>
      {desplegada ? <Modos alJugarAqui={alJugarAqui} alJugarEnLinea={alJugarEnLinea} alPlegar={() => setDesplegada(false)}/> : (
        <>
          <button id="cambiar-baraja" onClick={alCambiarBaraja}>
            <span className="mano" aria-hidden="true">{DE_MUESTRA.map(valor => <Carta key={valor} valor={valor}/>)}</span>
            <span>Baraja: {nombre}</span> <span className="cambiar">Cambiar</span>
          </button>
          <button id="comenzar" className="fuerte" onClick={() => setDesplegada(true)}>Comenzar a jugar</button>
        </>
      )}
    </main>
  );
}

// En lo que se despliega "Comenzar a jugar"
function Modos({alJugarAqui, alJugarEnLinea, alPlegar}) {
  const primero = useRef(null);

  useEffect(() => primero.current.focus({preventScroll: true}), []);

  return (
    <section id="modos" aria-labelledby="donde" onKeyDown={ev => { if (ev.key === 'Escape') alPlegar(); }}>
      <div className="donde">
        <FichaDeVolver onClick={alPlegar}>Volver</FichaDeVolver>
        <h2 id="donde">¿Dónde jugáis?</h2>
      </div>
      <button className="fuerte" ref={primero} onClick={alJugarAqui}><Trazo nombre="local"/><span>Local <small>Todos en este dispositivo</small></span></button>
      <button onClick={alJugarEnLinea}><Trazo nombre="enLinea"/><span>Multijugador en línea <small>Cada uno con el suyo</small></span></button>
    </section>
  );
}

function Jugada({titulo, texto, cartas, resultado}) {
  return (
    <li>
      <div className="mano" aria-hidden="true">{cartas.map((carta, i) => <Carta key={i} {...carta}/>)}</div>
      <p className="resultado">{resultado}</p>
      <h2>{titulo}</h2>
      <p>{texto}</p>
    </li>
  );
}
