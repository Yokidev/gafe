import {FASES} from '../../nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS} from '../../nucleo/especiales.js';
import {objetivosDe} from '../../nucleo/efectos.js';
import {escaparHtml, porId} from '../dom.js';
import {textoAviso} from '../textos.js';

export function pintarMandos(partida, {actual, elegida, confirmando}) {
  const jugando = partida.fase === FASES.JUGANDO;
  const idElegida = elegida >= 0 ? actual.especiales[elegida] : null;
  const decidiendo = Boolean(idElegida || partida.defensa);

  porId('aviso').textContent = textoAviso(partida, elegida);
  porId('usar').hidden = !decidiendo;
  porId('usar').innerHTML = partida.defensa ? botonesDefensa() : idElegida ? botonesObjetivo(partida, idElegida, actual) : '';
  porId('pedir').hidden = porId('plantarse').hidden = !jugando || decidiendo;
  porId('plantarse').disabled = !actual?.mano.length;
  porId('seguir').hidden = jugando;
  porId('seguir').textContent = partida.fase === FASES.FINAL ? 'Revancha' : 'Siguiente ronda';
  porId('reiniciar').textContent = confirmando === 'reiniciar' ? 'Pulsa otra vez para volver a 0 puntos' : 'Reiniciar partida';
  porId('reset').textContent = confirmando === 'reset' ? 'Pulsa otra vez para abandonar esta partida' : 'Cambiar jugadores';
}

const botonesDefensa = () => '<button class="fuerte" data-t="si">Protegerme</button><button data-t="pasar">Dejarla pasar</button>';

function botonesObjetivo(partida, id, actual) {
  const texto = rival => ESPECIALES[id].objetivo === OBJETIVOS.YO ? 'Usar'
    : rival === actual ? 'En mí' : `Contra ${escaparHtml(rival.nombre)}`;
  return objetivosDe(partida, id)
    .map(rival => `<button class="fuerte" data-t="${partida.jugadores.indexOf(rival)}">${texto(rival)}</button>`)
    .join('') + '<button data-t="no">Cancelar</button>';
}

export function pintarBotonSonido(mudo) {
  porId('sonido').textContent = mudo ? 'Activar sonido' : 'Quitar sonido';
}
