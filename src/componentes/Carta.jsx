import {colorDeNumero} from '../aspecto.js';

// Un naipe con su número. "clase" añade su situación: nueva, mala o tapada
export function Carta({valor, clase}) {
  return <span data-valor={valor} className={clase ? `carta ${clase}` : 'carta'} style={{'--c': colorDeNumero(valor)}}>{valor}</span>;
}
