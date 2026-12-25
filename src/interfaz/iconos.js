// Aspecto de cada carta especial: color y dibujo (viewBox 0 0 48 48)
const ASPECTO = {
  escudo: {
    color: '#2f6fd0',
    dibujo: '<path fill="#2f6fd0" d="M24 3l18 6v14c0 11-8 18-18 22C14 41 6 34 6 23V9z"/><path fill="#6aa5f2" d="M24 3v42C14 41 6 34 6 23V9z"/><path fill="#fff" d="M24 12l3.500 7.500 8 .9-6 5.500 1.700 8L24 30l-7.200 3.900 1.700-8-6-5.500 8-.9z"/>'
  },
  doble: {
    color: '#a86b00',
    dibujo: '<circle cx="17" cy="29" r="15" fill="#c98a00"/><circle cx="29" cy="20" r="17" fill="#ffd23f" stroke="#c98a00" stroke-width="3"/><path fill="none" stroke="#7a4e00" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" d="M18 16l7 9M25 16l-7 9M30 17c0-5 8-5 8 0 0 3-7 5-8 9h8"/>'
  },
  vidente: {
    color: '#7b3fb5',
    dibujo: '<path fill="#5b3a2a" d="M13 37h22l5 8H8z"/><circle cx="24" cy="21" r="19" fill="#9a5fd6"/><path fill="#c9a4f0" d="M9 15A17 17 0 0 1 24 4 22 22 0 0 0 9 15z"/><path fill="#fff" d="M8 22c8-11 24-11 32 0-8 11-24 11-32 0z"/><circle cx="24" cy="22" r="7" fill="#3a1a66"/><circle cx="26.500" cy="19.500" r="2.200" fill="#fff"/>'
  },
  segura: {
    color: '#2e7d32',
    dibujo: '<rect x="7" y="4" width="28" height="38" rx="5" fill="#fff" stroke="#2e7d32" stroke-width="3"/><path fill="#7cc47f" d="M21 10l7 9-7 9-7-9z"/><circle cx="34" cy="34" r="12" fill="#2e7d32"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M28 34l5 5 8-9"/>'
  },
  descarte: {
    color: '#4b5563',
    dibujo: '<path fill="#fff" stroke="#c0392b" stroke-width="2" d="M19 3l14 3-3 14-14-3z"/><path fill="#6b7280" d="M9 18h30l-3 27H12z"/><path fill="#8b93a1" d="M9 18h14v27H12z"/><path fill="#4b5563" d="M6 14h36v6H6z"/><path stroke="#374151" stroke-width="3" stroke-linecap="round" d="M18 26l1 13M24 26v13M30 26l-1 13"/>'
  },
  robo: {
    color: '#2b2b33',
    dibujo: '<circle cx="24" cy="26" r="18" fill="#f0bd9c"/><path fill="#2b2b33" d="M5 20C6 8 14 2 24 2s18 6 19 18z"/><path fill="#c0392b" d="M4 17h40v5H4z"/><path fill="#2b2b33" d="M6 24h36l-2 10c-6 3-12 1-16-3-4 4-10 6-16 3z"/><ellipse cx="16" cy="28.500" rx="4.500" ry="3.200" fill="#fff"/><ellipse cx="32" cy="28.500" rx="4.500" ry="3.200" fill="#fff"/><circle cx="18" cy="28.500" r="2"/><circle cx="34" cy="28.500" r="2"/><path fill="none" stroke="#7a3b2a" stroke-width="2.500" stroke-linecap="round" d="M18 38q7 4 12-1"/>'
  },
  forzada: {
    color: '#c62828',
    dibujo: '<rect x="6" y="7" width="27" height="37" rx="5" fill="#c62828"/><rect x="10" y="11" width="19" height="29" rx="3" fill="#ef7a70"/><path fill="#fff" d="M17 15h6l-1 14h-4z"/><circle cx="20" cy="34" r="3" fill="#fff"/><path fill="#ffb300" stroke="#7a3b00" stroke-width="2" stroke-linejoin="round" d="M37 3v14h7L34 30 24 17h6V3z"/>'
  },
  mitad: {
    color: '#c2185b',
    dibujo: '<path fill="#9aa3b0" d="M12 3c4 8 10 17 16 24l-5 4C16 22 11 13 12 3z"/><path fill="#c5ccd6" d="M36 3c-4 8-10 17-16 24l5 4C32 22 37 13 36 3z"/><circle cx="24" cy="25" r="2" fill="#4b5563"/><circle cx="13" cy="37" r="7" fill="none" stroke="#c2185b" stroke-width="5"/><circle cx="35" cy="37" r="7" fill="none" stroke="#c2185b" stroke-width="5"/>'
  },
  cambio: {
    color: '#00796b',
    dibujo: '<path fill="#00796b" d="M6 20C8 9 18 3 29 6l2-5 11 11-14 5 2-5c-8-2-15 1-17 9z"/><path fill="#f57c00" d="M42 28c-2 11-12 17-23 14l-2 5L6 36l14-5-2 5c8 2 15-1 17-9z"/>'
  },
  siesta: {
    color: '#283593',
    dibujo: '<path fill="#283593" d="M27 5A20 20 0 1 0 44 33 17 17 0 0 1 27 5z"/><path fill="#ffd23f" d="M22 9A16 16 0 1 0 38 35 20 20 0 0 1 22 9z"/><path fill="none" stroke="#283593" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="M30 14h7l-7 8h7M39 4h5l-5 6h5"/>'
  },
};

const COLORES_NUMERO = ['', '#c2185b', '#d84315', '#a65f00', '#2e7d32', '#00796b', '#0277bd', '#283593', '#6a1b9a', '#5d4037', '#b71c1c'];

export const CORONA = '<svg class="corona" viewBox="0 0 26 22" role="img" aria-label="Va ganando"><path d="M2 5l6 5 5-9 5 9 6-5-2 12H4zM4 19h18v3H4z"/></svg>';

export const colorDeNumero = valor => COLORES_NUMERO[valor];
export const colorDeEspecial = id => ASPECTO[id].color;
export const icono = id => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ASPECTO[id].dibujo}</svg>`;
