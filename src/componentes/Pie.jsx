import {useState} from 'react';
import {VALORES} from '../nucleo/reglas.js';
import {ESPECIALES, IDS_ESPECIALES} from '../nucleo/especiales.js';
import {Ficha} from './Ficha.jsx';
import {Icono, Trazo} from './Icono.jsx';

export function Pie({partida, actual, enConfiguracion}) {
  return (
    <footer>
      <h2>Qué hay en la baraja</h2>
      <p>Hay un 1, dos 2, tres 3… y diez 10.{!enConfiguracion && ' En dorado, los números que ya tiene quien juega ahora.'}</p>
      <Baraja mazo={enConfiguracion ? null : partida.mazo} mano={actual?.mano ?? []}/>
      <div className="reglas">
        <div><h3>Suma</h3><p>Cada carta suma su valor. Si repites uno de tus números, pierdes los puntos de la ronda.</p></div>
        <div><h3>Siete distintas</h3><p>Con siete cartas distintas en una ronda ganas la partida.</p></div>
        <div><h3>Ronda nueva</h3><p>La baraja se mezcla entera en cada ronda y el crupier reparte una primera carta a cada jugador.</p></div>
      </div>
      <Guia/>
    </footer>
  );
}

// Bandeja con una ficha por carta; las que han salido dejan su hueco. Sin mazo, la baraja está entera
function Baraja({mazo, mano}) {
  return (
    <div id="baraja" aria-hidden="true">
      {VALORES.map(valor => {
        const salidas = mazo ? valor - mazo.filter(carta => carta === valor).length : 0;
        return (
          <div key={valor} className={mano.includes(valor) ? 'tengo' : undefined}>
            <div className="hueco">{Array.from({length: valor}, (_, i) => <i key={i} className={i < salidas ? 'fuera' : undefined}/>)}</div>
            <span className="num">{valor}</span>
          </div>
        );
      })}
    </div>
  );
}

// Plegada para no alargar la página. Al desplegarla se toca una especial y se lee qué hace
function Guia() {
  const [abierta, setAbierta] = useState(false);
  const [elegida, setElegida] = useState(IDS_ESPECIALES[0]);
  return (
    <>
      <button id="ver-guia" aria-expanded={abierta} aria-controls="guia" onClick={() => setAbierta(!abierta)}><span>Cartas especiales <small>Hay dos de cada</small></span><Trazo nombre="desplegar"/></button>
      <section id="guia" aria-label="Cartas especiales" hidden={!abierta}>
        {abierta && (
          <>
            <div className="las-diez">
              {IDS_ESPECIALES.map(id => (
                <Ficha key={id} tipo={id === elegida ? 'blanca elegida' : 'blanca'} pie={ESPECIALES[id].nombre} aria-pressed={id === elegida} onClick={() => setElegida(id)}><Icono id={id}/></Ficha>
              ))}
            </div>
            <div className="explicada" role="status"><h3>{ESPECIALES[elegida].nombre}</h3><p>{ESPECIALES[elegida].descripcion}</p></div>
            <div className="notas">
              <p>Si al pedir te sale una especial, tu turno termina. Usarla después, en cambio, no gasta el turno. Las que no uses se pierden al acabar la ronda, al plantarte o al repetir; el Escudo se conserva al plantarte.</p>
              <p>Descarte, Robo, Carta forzada, Mitad y Cambiazo también valen contra quien ya se ha plantado, y pueden cambiar los puntos que había sumado en la ronda. Si esa persona tiene un Escudo, elige si lo gasta para protegerse.</p>
            </div>
          </>
        )}
      </section>
    </>
  );
}
