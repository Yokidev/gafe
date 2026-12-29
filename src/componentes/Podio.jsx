import {useLayoutEffect, useRef, useState} from 'react';
import {clasificar} from '../nucleo/clasificacion.js';
import {PODIO} from '../ritmo.js';
import {textoPodio} from '../textos.js';
import {BotonesDelFinal} from './BotonesDelFinal.jsx';
import {Crupier} from './Crupier.jsx';
import {CoronaDelPodio, Gato, Torre} from './Torre.jsx';
import {GATO, fichasDe, medirTorres} from './torres.js';

const FICHAS_PARA_LA_COLA = 6;   // con menos, la cola del gato taparía el nombre
const MUCHOS = 4;                // a partir de aquí se aprieta la letra
const TITULAR_LARGO = 34;

// Cuándo termina de crecer una torre
const alAcabar = fichas => fichas * PODIO.entreFichas + PODIO.caida;

// Final de una partida ganada por puntos: una torre de fichas por jugador, y el gato para quien queda último
export function Podio({partida: {jugadores, ronda, mazo}, sala}) {
  const puestos = clasificar(jugadores), {titular, detalle} = textoPodio(puestos, ronda);
  const zona = useRef(null);
  const [tamano, setTamano] = useState(null);
  const fin = alAcabar(fichasDe(puestos[0].total));

  useLayoutEffect(() => {
    const medir = () => setTamano({ancho: zona.current.clientWidth, alto: zona.current.clientHeight});
    medir();
    addEventListener('resize', medir);
    return () => removeEventListener('resize', medir);
  }, []);

  return (
    <div id="podio" role="dialog" aria-modal="true" aria-labelledby="podio-titular">
      <div className="titular">
        <h1 id="podio-titular" className={titular.length > TITULAR_LARGO ? 'largo' : undefined}>{titular}</h1>
        {detalle && <p>{detalle}</p>}
      </div>
      <div className="anfitrion"><Confeti cuantos={12} desde={fin}/><Crupier cartas={mazo.length}/></div>
      <div className="torres" ref={zona}>
        <Confeti cuantos={60} desde={fin}/>
        {tamano && <Torres puestos={puestos} medidas={medirTorres(puestos, tamano)} fin={fin}/>}
      </div>
      <div className="botones"><BotonesDelFinal conCambio sala={sala}/></div>
    </div>
  );
}

function Torres({puestos, medidas: {columna, ficha, grosor, gato, corona}, fin}) {
  const solo = puestos.length === 1;
  return (
    <>
      <ol className={puestos.length > MUCHOS ? 'muchos' : undefined}>
        {puestos.map(({nombre, total, puesto, gana, ultimo}, i) => {
          const fichas = fichasDe(total);
          return (
            <li key={i} className={gana ? 'gana' : undefined} style={{width: columna}}>
              {gana && <CoronaDelPodio ancho={corona} retraso={fin}/>}
              {ultimo && <GatoConLuna ancho={gato} retraso={alAcabar(fichas)} hundido={fichas > 0} enSuelo={fichas < FICHAS_PARA_LA_COLA}/>}
              {fichas > 0 && <Torre puesto={i} fichas={fichas} ancho={ficha} grosor={grosor}/>}
              <h2 title={nombre}>{!solo && <span className="puesto">{puesto}. </span>}{nombre}</h2>
              <p>{total}</p>
            </li>
          );
        })}
      </ol>
      {solo && <div className="gato-suelto"><Gato ancho={gato} retraso={fin} enSuelo/></div>}
    </>
  );
}

function GatoConLuna({ancho, retraso, hundido, enSuelo}) {
  return (
    <div className={enSuelo ? 'gato-con-luna en-suelo' : 'gato-con-luna'} style={{marginBottom: hundido ? -ancho * GATO.hundido : 0}}>
      <i style={{width: ancho * GATO.luna, animationDelay: `${retraso}ms`}}/>
      <Gato ancho={ancho} retraso={retraso} enSuelo={enSuelo}/>
    </div>
  );
}

const TONOS = ['#e3c27a', '#d94f74', '#fbfaf6', '#6aa5f2', '#7cc47f'];

// Papeles que caen y se quedan quietos detrás de las torres. Las multiplicaciones los reparten sin que se note el orden
function Confeti({cuantos, desde}) {
  return (
    <div className="confeti" aria-hidden="true">
      {Array.from({length: cuantos}, (_, i) => (
        <i key={i} style={{
          left: `${i * 61.8 % 98}%`,
          top: `${i * 37.7 % 97}%`,
          width: 6 + i * 5 % 7,
          height: 13 + i * 5 % 7,
          rotate: `${i * 47 % 180}deg`,
          background: TONOS[i % TONOS.length],
          animationDelay: `${desde + 100 + i * 71 % 900}ms`,
        }}/>
      ))}
    </div>
  );
}
