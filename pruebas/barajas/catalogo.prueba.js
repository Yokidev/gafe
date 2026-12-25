// @vitest-environment jsdom
import {beforeEach, expect, test} from 'vitest';
import {BARAJA_INICIAL, IDS_BARAJAS, dibujarCarta} from '../../src/barajas/catalogo.js';
import {cargarBaraja, guardarBaraja} from '../../src/aplicacion/almacen.js';

const VALORES = Array.from({length: 10}, (_, i) => i + 1);

beforeEach(() => localStorage.clear());

test.each(IDS_BARAJAS)('barajas: %s dibuja diez cartas distintas, con su número en la esquina', id => {
  for (const grande of [false, true]) {
    const cartas = VALORES.map(valor => dibujarCarta(id, valor, grande));
    expect(new Set(cartas).size).toBe(VALORES.length);
    cartas.forEach((carta, i) => {
      const svg = new DOMParser().parseFromString(carta.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml');
      expect(svg.querySelector('parsererror')).toBe(null);
      expect(svg.querySelector('text').textContent).toBe(String(VALORES[i]));
      expect(carta).not.toMatch(/NaN|undefined/);
    });
  }
});

test('barajas: se recuerda la elegida, y una desconocida vuelve a la inicial', () => {
  expect(cargarBaraja()).toBe(BARAJA_INICIAL);
  guardarBaraja('fichas');
  expect(cargarBaraja()).toBe('fichas');
  guardarBaraja('toString');
  expect(cargarBaraja()).toBe(BARAJA_INICIAL);
});
