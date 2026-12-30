import {dibujoDe} from '../aspecto.js';

// Dibujo de una carta especial. Son trazados fijos de aspecto.js, nunca texto de los jugadores
export function Icono({id}) {
  return <svg className="ico" viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{__html: dibujoDe(id)}}/>;
}

// Iconos de línea de los botones que no son del juego
const TRAZOS = {
  opciones: <><path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></>,
  sonido: <path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>,
  mudo: <path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM16 9.5l5 5M21 9.5l-5 5"/>,
  jugadores: <><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.5-4 3-6 6.5-6s6 2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14c2 .8 3.2 2.7 3.5 5.5"/></>,
  reiniciar: <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7L4.5 8.7M4.5 4v4.7h4.7"/>,
  local: <><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></>,
  enLinea: <><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 2.6 4.2 5.8 4.2 9.5s-1.2 6.9-4.2 9.5c-3-2.6-4.2-5.8-4.2-9.5S9 5.1 12 2.5z"/></>,
  enviar: <path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M5 12v8.5h14V12"/>,
  copiar: <><rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-5h-12v12h5"/></>,
  sinConexion: <path d="M3 3l18 18M2.5 9a14 14 0 0 1 5-3M11 5.2A14 14 0 0 1 21.5 9M6 13a9 9 0 0 1 4-2.2M15 11.7a9 9 0 0 1 3 1.3M12 18.5h.01"/>,
  desplegar: <path d="M5 9l7 7 7-7"/>,
  volver: <path d="M20 12H4.5M11 5.5 4.5 12l6.5 6.5"/>,
  salir: <path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>,
};

export function Trazo({nombre}) {
  return <svg className="trazo" viewBox="0 0 24 24" aria-hidden="true">{TRAZOS[nombre]}</svg>;
}

export function Aspa() {
  return <svg className="aspa" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>;
}

export function Corona() {
  return (
    <svg className="corona" viewBox="0 0 26 22" role="img" aria-label="Va ganando">
      <path d="M2 5l6 5 5-9 5 9 6-5-2 12H4zM4 19h18v3H4z"/>
    </svg>
  );
}
