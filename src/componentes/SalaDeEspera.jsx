import {useState} from 'react';
import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {MAX_JUGADORES, MIN_EN_LINEA} from '../nucleo/reglas.js';
import {useJuego} from '../aplicacion/contexto.js';
import {direccionDe} from '../aplicacion/modos.js';
import {NOMBRE_JUEGO, textoEspera} from '../textos.js';
import {Crupier} from './Crupier.jsx';
import {Esquinas} from './Esquinas.jsx';
import {Trazo} from './Icono.jsx';

// La mesa antes de repartir una partida en línea: el código para invitar y quién se ha sentado ya
export function SalaDeEspera({sala: {codigo, tu, anfitrion, asientos}, mudo}) {
  const {empezarPartida, salir} = useJuego();
  const reparto = tu === anfitrion, libres = MAX_JUGADORES - asientos.length;
  return (
    <main id="mesa" className="recepcion sala">
      <h1 className="oculto">{NOMBRE_JUEGO}: sala de espera</h1>
      <Esquinas mudo={mudo} salida="Salir de la sala" alSalir={salir}/>
      <div className="invitacion">
        <Crupier cartas={CARTAS_EN_TOTAL}/>
        <p>Código de la sala <strong>{codigo}</strong></p>
        <Invitar codigo={codigo}/>
      </div>
      <ul id="nombres">
        {asientos.map(({nombre, conectado}, i) => (
          <li className={conectado ? 'sitio' : 'sitio ausente'} key={i}>
            <div className="montoncito" aria-hidden="true"><span className="carta tapada"/><span className="carta tapada"/></div>
            <div><h2>{nombre}</h2><p>{situacion({esTu: i === tu, reparte: i === anfitrion, conectado})}</p></div>
          </li>
        ))}
        {Array.from({length: libres}, (_, i) => <li className="sitio libre" key={`libre-${i}`}>Asiento libre</li>)}
      </ul>
      {reparto && <button id="empezar" className="fuerte" disabled={asientos.length < MIN_EN_LINEA} onClick={empezarPartida}>Repartir cartas</button>}
      <p className="nota" role="status">{textoEspera({asientos, tu, anfitrion})}</p>
    </main>
  );
}

function situacion({esTu, reparte, conectado}) {
  if (!conectado) return 'Sin conexión';
  if (esTu) return reparte ? 'Tú, repartes las cartas' : 'Tú';
  return reparte ? 'Reparte las cartas' : 'En la mesa';
}

// El móvil abre su menú de compartir; donde no lo hay, queda copiar el enlace
function Invitar({codigo}) {
  const [copia, setCopia] = useState(null);   // null | 'copiado' | 'a-mano'
  const enlace = direccionDe(codigo);

  const compartir = () => navigator.share({title: NOMBRE_JUEGO, text: `Juega conmigo a ${NOMBRE_JUEGO}. Código: ${codigo}`, url: enlace}).catch(() => {});   // quien cierra el menú no quiere un aviso

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopia('copiado');
    } catch {
      setCopia('a-mano');   // sin permiso, o sin https
    }
  }

  return (
    <div className="invitar">
      {navigator.share && <button className="fuerte" onClick={compartir}><Trazo nombre="enviar"/>Invitar</button>}
      <button className={navigator.share ? undefined : 'fuerte'} onClick={copiar}><Trazo nombre="copiar"/><span role="status">{copia === 'copiado' ? 'Enlace copiado' : 'Copiar enlace'}</span></button>
      {copia === 'a-mano' && <input aria-label="Enlace de la sala" readOnly value={enlace} onFocus={ev => ev.target.select()}/>}
    </div>
  );
}
