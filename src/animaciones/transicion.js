import {flushSync} from 'react-dom';
import {movimientoReducido} from '../ritmo.js';

// Cambia de pantalla moviendo a su nuevo sitio lo que comparte view-transition-name (estilos/transicion.css).
// Donde el navegador no sabe hacerlo, el cambio es inmediato
export function conTransicion(cambiar) {
  if (!document.startViewTransition || movimientoReducido()) cambiar();
  // si el navegador cancela la animación (pestaña oculta), el cambio se hace igual
  else document.startViewTransition(() => flushSync(cambiar)).ready.catch(() => {});
}
