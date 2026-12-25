// Las animaciones miden y mueven elementos ya pintados por React, y los localizan por su id
export const porId = id => document.getElementById(id);

export const panelDe = indice => porId('jugadores').children[indice];

export function centroDe(elemento) {
  const r = elemento.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}
