import {expect, test} from 'vitest';
import {clasificar} from '../../src/nucleo/clasificacion.js';

const con = (...totales) => clasificar(totales.map((total, i) => ({nombre: `J${i + 1}`, total})));

test('clasificación: de más a menos, con un ganador y un último', () => {
  expect(con(96, 212, 187)).toEqual([
    {nombre: 'J2', total: 212, puesto: 1, gana: true, ultimo: false},
    {nombre: 'J3', total: 187, puesto: 2, gana: false, ultimo: false},
    {nombre: 'J1', total: 96, puesto: 3, gana: false, ultimo: true},
  ]);
});

test('clasificación: los empatados comparten puesto y el siguiente se salta', () => {
  expect(con(204, 204, 100).map(j => [j.puesto, j.gana])).toEqual([[1, true], [1, true], [3, false]]);
});

test('clasificación: no hay último si empatan abajo, si empatan todos o si se juega en solitario', () => {
  for (const puestos of [con(210, 50, 50), con(204, 204), con(204)]) expect(puestos.some(j => j.ultimo)).toBe(false);
});
