export const porId = id => document.getElementById(id);

export const escaparHtml = texto => texto.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export const movimientoReducido = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export const enfocar = elemento => elemento.focus({preventScroll: true});

export const panelDe = indice => porId('jugadores').children[indice];

export function centroDe(elemento) {
  const r = elemento.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}
