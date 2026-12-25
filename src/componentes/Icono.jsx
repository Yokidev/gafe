import {dibujoDe} from '../aspecto.js';

// Dibujo de una carta especial. Son trazados fijos de aspecto.js, nunca texto de los jugadores
export function Icono({id}) {
  return <svg className="ico" viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{__html: dibujoDe(id)}}/>;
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
