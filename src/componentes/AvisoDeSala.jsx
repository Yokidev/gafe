import {useAccionesDeModos} from '../aplicacion/contexto.js';
import {textoErrorDeSala} from '../textos.js';

// Lo que pasa con la conexión: una cinta mientras se intenta recuperar, o el final si la sala ha dicho que no
export function AvisoDeSala({sala: {conectado, error}}) {
  const {volver} = useAccionesDeModos();
  if (error) {
    return (
      <div className="fin-de-sala" role="alertdialog" aria-modal="true" aria-labelledby="fin-de-sala">
        <h2 id="fin-de-sala">{textoErrorDeSala(error)}</h2>
        <button className="fuerte" autoFocus onClick={volver}>Volver al inicio</button>
      </div>
    );
  }
  return <p className="cinta" role="status">{!conectado && 'Sin conexión. Intentando volver a la mesa…'}</p>;
}
