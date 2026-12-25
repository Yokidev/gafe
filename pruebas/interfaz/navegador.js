// Lo que jsdom no trae y el juego usa. Con "reducido", como si se pidiera movimiento reducido
import {vi} from 'vitest';

export function simularNavegador({reducido = false} = {}) {
  vi.stubGlobal('matchMedia', () => ({matches: reducido}));
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('Animation', class {});
  vi.stubGlobal('requestAnimationFrame', () => 0);
  Element.prototype.animate = vi.fn(() => ({cancel() {}}));
  Element.prototype.getAnimations = () => [{cancel() {}}];
  Element.prototype.scrollIntoView = vi.fn();
  HTMLCanvasElement.prototype.getContext = () => ({});
}

export const guardar = partida => localStorage.setItem('sin-repetir-multi', JSON.stringify(partida));
export const leerGuardada = () => JSON.parse(localStorage.getItem('sin-repetir-multi'));
