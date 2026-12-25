import {sonar} from '../../sonido/motor.js';
import {pedo} from '../../sonido/pedo.js';
import {movimientoReducido} from '../dom.js';
import {colocar, limpiarCapa, mover} from './capa.js';

// El panel vibra lo que dura el sonido y sale una nube verdosa
export function animarPlantarse(panel) {
  const segundos = .55 + Math.random() * .5, dura = segundos * 1000;
  sonar(pedo, segundos);
  limpiarCapa();
  if (movimientoReducido()) return;
  const r = panel.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .7;
  mover(panel, Array.from({length: 17}, (_, i) => ({transform: i % 16 ? `translate(${i % 2 ? 4 : -4}px,${i % 4 < 2 ? 2 : -2}px)` : 'none'})), dura, 0, 'linear');
  for (let i = 0; i < 9; i++) {
    const lado = (i - 4) * r.width / 11 + Math.random() * 20 - 10, sube = 50 + Math.random() * 80, tam = .8 + Math.random() * .9;
    mover(colocar('nube', '', x, y), [{transform: 'scale(.1)', opacity: 0}, {opacity: .9, offset: .15}, {transform: `translate(${lado * .8}px,${-sube * .5}px) scale(${tam})`, opacity: .85, offset: .5}, {transform: `translate(${lado * 1.3}px,${-sube * 1.5}px) scale(${tam * 1.5})`, opacity: 0}],
      dura + 800, i * dura / 14, 'ease-out');
  }
  mover(colocar('prrt', '¡Prrrt!', x, r.top + r.height * .4), [{transform: 'scale(.2) rotate(-12deg)', opacity: 0}, {transform: 'scale(1.15) rotate(6deg)', opacity: 1, offset: .2}, {transform: 'scale(1) rotate(-5deg)', offset: .4}, {transform: 'scale(1.08) rotate(4deg)', offset: .6}, {transform: 'scale(1) rotate(-3deg)', opacity: 1, offset: .8}, {transform: 'scale(1.3) rotate(0deg)', opacity: 0}], dura + 600, 60);
}
