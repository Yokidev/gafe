import {FASES, VALORES} from '../nucleo/reglas.js';
import {ESPECIALES, IDS_ESPECIALES, esEspecial} from '../nucleo/especiales.js';
import {useJuego} from '../aplicacion/contexto.js';
import {Icono} from './Icono.jsx';

export function Pie({partida, actual, confirmando}) {
  const juego = useJuego();
  const {fase, mazo, mudo} = partida, enConfiguracion = fase === FASES.CONFIGURACION;
  return (
    <footer>
      <Baraja mazo={enConfiguracion ? null : mazo} mano={actual?.mano ?? []}/>
      <p>{!enConfiguracion && textoQuedan(mazo)} Hay un 1, dos 2, tres 3… y diez 10. Cada carta suma su valor; si repites uno de tus números, pierdes los puntos de la ronda. Con siete cartas distintas en una ronda ganas la partida. En amarillo, los números que ya tiene quien juega ahora. La baraja se mezcla entera en cada ronda y el crupier reparte una primera carta a cada jugador.</p>
      <Guia/>
      {!enConfiguracion && fase !== FASES.FINAL && (   // al final ya está Revancha
        <button id="reiniciar" onClick={juego.reiniciar}>{confirmando === 'reiniciar' ? 'Pulsa otra vez para volver a 0 puntos' : 'Reiniciar partida'}</button>
      )}
      {!enConfiguracion && (
        <button id="reset" onClick={juego.cambiarJugadores}>{confirmando === 'reset' ? 'Pulsa otra vez para abandonar esta partida' : 'Cambiar jugadores'}</button>
      )}
      <button id="sonido" onClick={juego.alternarSonido}>{mudo ? 'Activar sonido' : 'Quitar sonido'}</button>
    </footer>
  );
}

function textoQuedan(mazo) {
  const especiales = mazo.filter(esEspecial).length;
  return `Quedan ${mazo.length} cartas, ${especiales} de ellas ${especiales === 1 ? 'especial' : 'especiales'}.`;
}

// Recuento de las cartas que han salido. Sin mazo, la baraja está entera
function Baraja({mazo, mano}) {
  return (
    <div id="baraja" aria-hidden="true">
      {VALORES.map(valor => {
        const salidas = mazo ? valor - mazo.filter(carta => carta === valor).length : 0;
        return (
          <div key={valor} className={mano.includes(valor) ? 'tengo' : undefined}>
            {Array.from({length: valor}, (_, i) => <i key={i} className={i < salidas ? 'fuera' : undefined}/>)}
            <span className="num">{valor}</span>
          </div>
        );
      })}
    </div>
  );
}

function Guia() {
  return (
    <details>
      <summary>Las cartas especiales (dos de cada)</summary>
      <ul id="guia">
        {IDS_ESPECIALES.map(id => (
          <li key={id}><Icono id={id}/><span><b>{ESPECIALES[id].nombre}.</b> {ESPECIALES[id].descripcion}</span></li>
        ))}
      </ul>
      <p>Si al pedir te sale una especial, tu turno termina. Usarla después, en cambio, no gasta el turno. Las que no uses se pierden al acabar la ronda, al plantarte o al repetir; el Escudo se conserva al plantarte.</p>
      <p>Descarte, Robo, Carta forzada, Mitad y Cambiazo también valen contra quien ya se ha plantado, y pueden cambiar los puntos que había sumado en la ronda. Si esa persona tiene un Escudo, elige si lo gasta para protegerse.</p>
    </details>
  );
}
