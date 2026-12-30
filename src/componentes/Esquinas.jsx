import {useJuego} from '../aplicacion/contexto.js';
import {Ficha} from './Ficha.jsx';
import {Trazo} from './Icono.jsx';

// Las esquinas de arriba antes de jugar: a la izquierda, si hace falta, la salida; a la derecha, el sonido,
// que durante la partida está en las opciones de la cabecera
export function Esquinas({mudo, salida, alSalir}) {
  const {alternarSonido} = useJuego();
  return (
    <div className="esquinas">
      {salida && <FichaDeVolver onClick={alSalir}>{salida}</FichaDeVolver>}
      <Ficha tipo={mudo ? 'menuda oscura sonido' : 'menuda oscura sonido suena'} type="button" role="switch" aria-checked={!mudo} aria-label="Sonido" onClick={alternarSonido}><Trazo nombre={mudo ? 'mudo' : 'sonido'}/></Ficha>
    </div>
  );
}

export function FichaDeVolver({children, onClick}) {
  return <Ficha tipo="menuda oscura" type="button" pie={children} onClick={onClick}><Trazo nombre="volver"/></Ficha>;
}
