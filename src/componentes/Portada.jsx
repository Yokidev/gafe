import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {PUNTOS_META} from '../nucleo/reglas.js';
import {NOMBRE_JUEGO} from '../textos.js';
import {Carta} from './Carta.jsx';
import {Crupier} from './Crupier.jsx';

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

// Explica el juego con tres manos de ejemplo
export function Portada({titulo, alComenzar}) {
  return (
    <main id="portada">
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
      <button id="comenzar" className="fuerte" onClick={alComenzar}>Comenzar a jugar</button>
    </main>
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
