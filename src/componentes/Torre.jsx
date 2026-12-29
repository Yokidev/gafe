import {CARA_DE_GATO} from '../barajas/supersticiones.js';
import {PODIO} from '../ritmo.js';
import {GATO, altoDeElipse, altoDeTorre} from './torres.js';

// Fichas del podio, con el color según el puesto: canto, muescas y cara de arriba
const COLORES = [
  ['#e3c27a', '#4a2c1c', '#f0d596'],
  ['#fbfaf6', '#8a1c3c', '#ffffff'],
  ['#8a1c3c', '#e3c27a', '#a42a4e'],
  ['#2d4590', '#fbfaf6', '#3f59ab'],
  ['#c9651f', '#fbfaf6', '#e07c34'],
  ['#1b211e', '#e3c27a', '#333c37'],
];
const MARGEN = 4;
const MEDIA_MUESCA = 11;   // en grados

const redondo = x => Math.round(x * 10) / 10;
const trazo = puntos => `M${puntos.join('L')}Z`;

// Torre con volumen: cada ficha cae sobre la anterior
export function Torre({puesto, fichas, ancho, grosor}) {
  const radio = ancho / 2, achatado = altoDeElipse(ancho), alto = altoDeTorre(fichas, ancho, grosor), lado = ancho + 2 * MARGEN;
  const suelo = alto - achatado - 2;
  return (
    <svg className="torre" viewBox={`0 0 ${redondo(lado)} ${redondo(alto)}`} width={lado} height={alto} aria-hidden="true">
      <ellipse cx={lado / 2} cy={suelo + 4} rx={radio + MARGEN} ry={achatado + 5} fill="#0005"/>
      {Array.from({length: fichas}, (_, i) => (
        <g key={i} style={{animationDelay: `${i * PODIO.entreFichas}ms`}}>
          <Disco colores={COLORES[puesto % COLORES.length]} x={lado / 2 + Math.sin(i * 1.7 + puesto) * ancho / 80} y={suelo - (i + 1) * grosor} radio={radio} achatado={achatado} grosor={grosor} giro={(i * 37 + puesto * 20) % 60} arriba={i === fichas - 1}/>
        </g>
      ))}
    </svg>
  );
}

function Disco({colores: [canto, muescas, cara], x, y, radio, achatado, grosor, giro, arriba}) {
  // punto del borde a "grados" (0 a la derecha, 90 al frente), a una parte del radio y bajando
  const punto = (grados, parte = 1, baja = 0) => {
    const angulo = grados * Math.PI / 180;
    return `${redondo(x + Math.cos(angulo) * radio * parte)} ${redondo(y + Math.sin(angulo) * achatado * parte + baja)}`;
  };
  const franja = (desde, hasta) => {
    const grados = [desde, (desde + hasta) / 2, hasta];
    return trazo([...grados.map(g => punto(g)), ...grados.reverse().map(g => punto(g, 1, grosor))]);
  };
  const deCanto = [-60, 0, 60, 120, 180].map(g => [Math.max(0, g + giro - MEDIA_MUESCA), Math.min(180, g + giro + MEDIA_MUESCA)]).filter(([desde, hasta]) => hasta - desde > 3);
  const deCara = [0, 60, 120, 180, 240, 300].map(g => g + giro);
  return (
    <>
      <path fill={canto} stroke="#0006" d={`M${punto(180)}V${redondo(y + grosor)}A${radio} ${achatado} 0 0 0 ${punto(0, 1, grosor)}V${redondo(y)}Z`}/>
      <path fill={muescas} d={deCanto.map(([desde, hasta]) => franja(desde, hasta)).join('')}/>
      <path fill="#0003" d={franja(140, 180) + franja(0, 40)}/>
      <ellipse cx={x} cy={y} rx={radio} ry={achatado} fill={cara} stroke="#0004"/>
      {arriba && (
        <>
          <path fill={muescas} d={deCara.map(g => trazo([punto(g - MEDIA_MUESCA), punto(g), punto(g + MEDIA_MUESCA), punto(g + MEDIA_MUESCA, .76), punto(g - MEDIA_MUESCA, .76)])).join('')}/>
          <ellipse cx={x} cy={y} rx={radio * .6} ry={achatado * .6} fill="none" stroke={muescas} strokeWidth="2"/>
        </>
      )}
    </>
  );
}

export function CoronaDelPodio({ancho, retraso}) {
  return (
    <svg className="coronado" viewBox="0 0 48 36" width={ancho} height={ancho * .75} style={{animationDelay: `${retraso}ms`}} aria-hidden="true">
      <path fill="#e3c27a" d="M4 26L1 7l12 9L24 1l11 15 12-9-3 19z"/>
      <path fill="#cfa853" d="M4 28h40v6H4z"/>
    </svg>
  );
}

const COLA_COLGANDO = 'M86 134C112 132 116 152 110 172 107 184 114 192 122 188';
const COLA_RECOGIDA = 'M84 134C106 140 124 134 121 119 119 109 107 111 109 120';

// Sentado en lo alto de una torre le cuelga la cola; en el suelo la recoge
export function Gato({ancho, retraso, enSuelo}) {
  return (
    <svg className="gato" viewBox="0 0 120 146" width={ancho} height={ancho * GATO.alto} style={{animationDelay: `${retraso}ms`}} aria-hidden="true">
      <path fill="none" stroke="#16201c" strokeWidth="11" strokeLinecap="round" d={enSuelo ? COLA_RECOGIDA : COLA_COLGANDO}/>
      <path fill="#16201c" d="M60 44C38 50 26 86 25 118 24 136 36 142 60 142S96 136 95 118C94 86 82 50 60 44Z"/>
      <path fill="none" stroke="#4a5a52" strokeWidth="2" strokeLinecap="round" d="M50 141V118M70 141V118"/>
      <g transform="translate(26 -2) scale(1.42)" dangerouslySetInnerHTML={{__html: CARA_DE_GATO}}/>
    </svg>
  );
}
