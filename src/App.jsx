import {useLayoutEffect} from 'react';
import {FASES} from './nucleo/reglas.js';
import {aQuienLeToca, jugadorActual, lideres} from './nucleo/partida.js';
import {BarajaContext, useEstado, useModos} from './aplicacion/contexto.js';
import {avisoDe} from './textos.js';
import {AvisoDeSala} from './componentes/AvisoDeSala.jsx';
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
import {SalaDeEspera} from './componentes/SalaDeEspera.jsx';
import {Telon} from './componentes/Telon.jsx';

export function App() {
  const {partida, sucesos, elegida, montonAbierto, mirada, enLinea, baraja, cambiandoJugadores, reparto, cambiandoRonda, telon, burla, celebracion, podio, foco, subida} = useEstado();
  const {invitacion} = useModos();   // tapa una partida local a medias, que sigue guardada
  const enConfiguracion = partida.fase === FASES.CONFIGURACION || invitacion !== null;
  const leToca = aQuienLeToca(partida), esMio = !enLinea || leToca === enLinea.tu;   // en línea cada uno solo juega por sí mismo
  const actual = partida.fase === FASES.JUGANDO ? jugadorActual(partida) : null;
  const cabeza = lideres(partida);

  useLayoutEffect(() => {
    if (subida) scrollTo(0, 0);
  }, [subida]);

  return (
    <BarajaContext value={baraja}>
      <TramaDorso/>
      {!enConfiguracion && <Cabecera partida={partida} enLinea={enLinea !== null}/>}
      {enLinea && <AvisoDeSala sala={enLinea}/>}
      {enConfiguracion && (enLinea ? <SalaDeEspera sala={enLinea} mudo={partida.mudo}/> : <Inicio nombres={partida.nombres} cambiandoJugadores={cambiandoJugadores} mudo={partida.mudo}/>)}
      {!enConfiguracion && (
        <main id="mesa">
          <Presidencia mazo={partida.mazo} aviso={avisoDe(partida, {elegida, montonAbierto, mirada, esMio})}/>
          <Jugadores key={reparto} partida={partida} actual={actual} cabeza={cabeza} repartos={sucesos.repartos} mirada={mirada} sala={enLinea}/>
          <div className="velo" aria-hidden="true"><i/></div>
        </main>
      )}
      {!enConfiguracion && <Mandos partida={partida} actual={actual} elegida={elegida} montonAbierto={montonAbierto} foco={foco} sala={enLinea} leToca={leToca}/>}
      <Pie partida={partida} actual={actual} enConfiguracion={enConfiguracion}/>
      <CapaEfectos conMesa={!enConfiguracion} sucesos={sucesos} baraja={baraja} cambiandoRonda={cambiandoRonda}/>
      {celebracion && <Celebracion jugador={celebracion} cartas={partida.mazo.length} sala={enLinea}/>}
      {telon && <Telon partida={telon}/>}
      {podio && <Podio partida={partida} sala={enLinea}/>}
      {burla && <Burla burla={burla} nombre={partida.jugadores[burla.jugador].nombre}/>}
    </BarajaContext>
  );
}
