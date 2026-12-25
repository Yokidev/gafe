import {useLayoutEffect} from 'react';
import {FASES} from './nucleo/reglas.js';
import {jugadorActual, lideres} from './nucleo/partida.js';
import {useEstado} from './aplicacion/contexto.js';
import {Burla} from './componentes/Burla.jsx';
import {Cabecera} from './componentes/Cabecera.jsx';
import {CapaEfectos} from './componentes/CapaEfectos.jsx';
import {Celebracion} from './componentes/Celebracion.jsx';
import {TramaDorso} from './componentes/Crupier.jsx';
import {Inicio} from './componentes/Inicio.jsx';
import {Jugadores} from './componentes/Jugadores.jsx';
import {Mandos} from './componentes/Mandos.jsx';
import {Marcador} from './componentes/Marcador.jsx';
import {Pie} from './componentes/Pie.jsx';
import {Telon} from './componentes/Telon.jsx';

export function App() {
  const {partida, sucesos, elegida, confirmando, reparto, cambiandoRonda, telon, burla, celebracion, foco, subida} = useEstado();
  const enConfiguracion = partida.fase === FASES.CONFIGURACION;
  const actual = partida.fase === FASES.JUGANDO ? jugadorActual(partida) : null;
  const cabeza = lideres(partida);

  useLayoutEffect(() => {
    if (subida) scrollTo(0, 0);
  }, [subida]);

  return (
    <>
      <TramaDorso/>
      <Cabecera ronda={enConfiguracion ? null : partida.ronda}/>
      <main>
        {enConfiguracion ? <Inicio nombres={partida.nombres}/> : (
          <>
            <Marcador partida={partida} cabeza={cabeza}/>
            <Jugadores key={reparto} partida={partida} actual={actual} cabeza={cabeza} elegida={elegida} repartos={sucesos.repartos}/>
          </>
        )}
      </main>
      {!enConfiguracion && <Mandos partida={partida} actual={actual} elegida={elegida} foco={foco}/>}
      <Pie partida={partida} actual={actual} confirmando={confirmando}/>
      <CapaEfectos conMesa={!enConfiguracion} sucesos={sucesos} cambiandoRonda={cambiandoRonda}/>
      {celebracion && <Celebracion jugador={celebracion} cartas={partida.mazo.length}/>}
      {telon && <Telon partida={telon}/>}
      {burla && <Burla {...burla}/>}
    </>
  );
}
