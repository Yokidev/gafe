import {dibujarCarta} from '../barajas/catalogo.js';
import {useBaraja} from '../aplicacion/contexto.js';

// Un naipe con su número, dibujado con la baraja elegida. "clase" añade su situación: nueva, mala o tapada.
// El dibujo son trazados fijos de src/barajas, nunca texto de los jugadores
export function Carta({valor, clase, grande, style}) {
  const baraja = useBaraja();
  return <span role="img" aria-label={String(valor)} data-valor={valor} className={clase ? `carta ${clase}` : 'carta'} style={style} dangerouslySetInnerHTML={{__html: dibujarCarta(baraja, valor, grande)}}/>;
}
