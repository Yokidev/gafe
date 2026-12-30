import {useState} from 'react';
import {CARTAS_EN_TOTAL} from '../nucleo/baraja.js';
import {LARGO_NOMBRE} from '../nucleo/reglas.js';
import {LARGO_CODIGO, limpiarCodigo} from '../red/protocolo.js';
import {cargarAsiento} from '../aplicacion/almacen.js';
import {useAccionesDeModos, useModos} from '../aplicacion/contexto.js';
import {NOMBRE_JUEGO, textoErrorDeSala} from '../textos.js';
import {Crupier} from './Crupier.jsx';
import {Esquinas} from './Esquinas.jsx';

// Crear una sala o entrar en la de otra persona. Con un enlace de invitación solo falta el nombre
export function EntrarEnSala({mudo, titulo, alVolver}) {
  const {invitacion, entrando, error} = useModos();
  const {crearSala, entrarEnSala, olvidarError} = useAccionesDeModos();
  const [nombre, setNombre] = useState(() => cargarAsiento().nombre ?? '');
  const [codigo, setCodigo] = useState(invitacion ?? '');

  function entrar(ev) {
    ev.preventDefault();
    entrarEnSala(codigo, nombre);
  }

  function escribirCodigo(ev) {
    setCodigo(limpiarCodigo(ev.target.value));
    olvidarError();
  }

  return (
    <main id="mesa" className="recepcion">
      <Esquinas mudo={mudo} salida="Volver" alSalir={alVolver}/>
      <form onSubmit={entrar}>
        <div className="bienvenida">
          <Crupier cartas={CARTAS_EN_TOTAL}/>
          <div className="rotulo">
            <h1 ref={titulo} tabIndex={-1}>{NOMBRE_JUEGO}</h1>
            <p>{invitacion ? 'Te esperan en la mesa' : 'Partida en línea'}</p>
          </div>
        </div>
        <div className="campo nombre">
          <label htmlFor="tu-nombre">Tu nombre</label>
          <input id="tu-nombre" maxLength={LARGO_NOMBRE} autoComplete="nickname" placeholder="Tu nombre" value={nombre} onChange={ev => setNombre(ev.target.value)}/>
        </div>
        <div className="puertas">
          {!invitacion && (
            <section>
              <h2>Crear una sala</h2>
              <p>Te damos un código para mandar a los demás.</p>
              <button type="button" className="fuerte" disabled={entrando} onClick={() => crearSala(nombre)}>Crear sala</button>
            </section>
          )}
          <section>
            <h2>{invitacion ? 'Entrar en la sala' : 'Entrar con un código'}</h2>
            <div className="campo">
              <label htmlFor="codigo-sala">Código de la sala</label>
              <input id="codigo-sala" className="codigo" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={LARGO_CODIGO * 2} value={codigo} onChange={escribirCodigo}/>
            </div>
            <button className={invitacion ? 'fuerte' : undefined} disabled={entrando || codigo.length < LARGO_CODIGO}>{entrando ? 'Entrando…' : 'Entrar'}</button>
          </section>
        </div>
        <p className="fallo" role="alert">{error && textoErrorDeSala(error)}</p>
      </form>
    </main>
  );
}
