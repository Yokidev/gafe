import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {BARAJAS, IDS_BARAJAS} from '../barajas/catalogo.js';
import {BarajaContext, useBaraja, useJuego} from '../aplicacion/contexto.js';
import {Carta} from './Carta.jsx';
import {Crupier} from './Crupier.jsx';
import {Esquinas} from './Esquinas.jsx';

const VALORES = Array.from({length: 10}, (_, i) => i + 1);
const DE_MUESTRA = 7;

// Para elegir el dibujo de los números. La baraja cambia al tocar su nombre; el botón de abajo solo vuelve
export function Vitrina({mudo, titulo, alVolver}) {
  const {cambiarBaraja} = useJuego();
  const elegida = useBaraja(), {nombre} = BARAJAS[elegida];
  return (
    <main id="vitrina">
      <Esquinas mudo={mudo}/>
      <div className="bienvenida">
        <Crupier cartas={CARTAS_EN_TOTAL}/>
        <div className="rotulo">
          <h1 ref={titulo} tabIndex={-1}>Elige tu baraja</h1>
          <p>Se usará en todas las partidas</p>
        </div>
      </div>
      <div className="interruptor" role="group" aria-label="Baraja">
        {IDS_BARAJAS.map(id => (
          <button key={id} aria-pressed={id === elegida} onClick={() => cambiarBaraja(id)}>
            <BarajaContext value={id}><span aria-hidden="true"><Carta valor={DE_MUESTRA}/></span></BarajaContext>
            {BARAJAS[id].nombre}
          </button>
        ))}
      </div>
      <div className="muestra" role="img" aria-label={`Las diez cartas de ${nombre}`}>
        {VALORES.map(valor => <Carta key={valor} valor={valor} grande/>)}
      </div>
      <button id="usar-baraja" className="fuerte" onClick={alVolver}>Usar {nombre}</button>
    </main>
  );
}
