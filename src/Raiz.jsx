import {App} from './App.jsx';
import {JuegoContext, ModosContext, useModos} from './aplicacion/contexto.js';

export function Raiz({modos}) {
  return <ModosContext value={modos}><Partida/></ModosContext>;
}

// Al pasar de este dispositivo a una sala, o al revés, la pantalla se estrena entera
function Partida() {
  const {juego} = useModos();
  const {codigo = 'local'} = juego.leer().enLinea ?? {};
  return <JuegoContext value={juego}><App key={codigo}/></JuegoContext>;
}
