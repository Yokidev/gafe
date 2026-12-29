import {useLayoutEffect} from 'react';
import {FASES} from './nucleo/reglas.js';
import {jugadorActual, lideres} from './nucleo/partida.js';
import {BarajaContext, useEstado} from './aplicacion/contexto.js';
import {avisoDe} from './textos.js';
import {Burla} from './componentes/Burla.jsx';
import {Cabecera} from './componentes/Cabecera.jsx';
import {CapaEfectos} from './componentes/CapaEfectos.jsx';
import {Celebracion} from './componentes/Celebracion.jsx';
import {TramaDorso} from './componentes/Crupier.jsx';
import {Inicio} from './componentes/Inicio.jsx';
import {Jugadores} from './componentes/Jugadores.jsx';
import {Mandos} from './componentes/Mandos.jsx';
import {Pie} from './componentes/Pie.jsx';
import {Podio} from './componentes/Podio.jsx';
import {Presidencia} from './componentes/Presidencia.jsx';
import {Telon} from './componentes/Telon.jsx';

export function App() {
  const {partida, sucesos, elegida, montonAbierto, mirada, baraja, cambiandoJugadores, reparto, cambiandoRonda, telon, burla, celebracion, podio, foco, subida} = useEstado();
  const enConfiguracion = partida.fase === FASES.CONFIGURACION;
  const actual = partida.fase === FASES.JUGANDO ? jugadorActual(partida) : null;
  const cabeza = lideres(partida);

  useLayoutEffect(() => {
    if (subida) scrollTo(0, 0);
  }, [subida]);

  return (
    <BarajaContext value={baraja}>
      <TramaDorso/>
      {!enConfiguracion && <Cabecera partida={partida}/>}
      {enConfiguracion ? <Inicio nombres={partida.nombres} cambiandoJugadores={cambiandoJugadores}/> : (
        <main id="mesa">
          <Presidencia mazo={partida.mazo} aviso={avisoDe(partida, {elegida, montonAbierto, mirada})}/>
          <Jugadores key={reparto} partida={partida} actual={actual} cabeza={cabeza} repartos={sucesos.repartos} mirada={mirada}/>
          <div className="velo" aria-hidden="true"><i/></div>
        </main>
      )}
      {!enConfiguracion && <Mandos partida={partida} actual={actual} elegida={elegida} montonAbierto={montonAbierto} foco={foco}/>}
      <Pie partida={partida} actual={actual}/>
      <CapaEfectos conMesa={!enConfiguracion} sucesos={sucesos} baraja={baraja} cambiandoRonda={cambiandoRonda}/>
      {celebracion && <Celebracion jugador={celebracion} cartas={partida.mazo.length}/>}
      {telon && <Telon partida={telon}/>}
      {podio && <Podio partida={partida}/>}
      {burla && <Burla burla={burla} nombre={partida.jugadores[burla.jugador].nombre}/>}
    </BarajaContext>
  );
}
