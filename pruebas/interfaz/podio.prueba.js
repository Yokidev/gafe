import {expect, test} from 'vitest';
import {clasificar} from '../../src/nucleo/clasificacion.js';
import {altoDeTorre, fichasDe, medirTorres} from '../../src/componentes/torres.js';
import {textoPodio} from '../../src/textos.js';

const puestos = (...totales) => clasificar(totales.map((total, i) => ({nombre: `J${i + 1}`, total})));

test('podio: una ficha por cada diez puntos, y al menos una si hay algo', () => {
  expect([0, 3, 96, 212].map(fichasDe)).toEqual([0, 1, 10, 21]);
});

test.each([[820, 640], [370, 380], [300, 300]])('podio: en %i×%i caben las torres, por altas que sean', (ancho, alto) => {
  for (const totales of [[212, 187, 164, 96], [420, 415, 410, 400, 390, 385], [204, 0], [204]]) {
    const mesa = puestos(...totales), {columna, ficha, grosor} = medirTorres(mesa, {ancho, alto});
    expect(altoDeTorre(fichasDe(totales[0]), ficha, grosor)).toBeLessThan(alto);
    expect(columna * mesa.length).toBeLessThanOrEqual(ancho);
    expect(ficha).toBeLessThan(columna);
  }
});

test('podio: los textos distinguen ganador, empate, último y solitario', () => {
  expect(textoPodio(puestos(212, 96), 5)).toEqual({titular: 'J1 gana la partida', detalle: 'Y a J2 le ha tocado el gato.'});
  expect(textoPodio(puestos(204, 204, 204, 90), 5).titular).toBe('Empate entre J1, J2 y J3');
  expect(textoPodio(puestos(212, 50, 50), 5).detalle).toBeFalsy();
  expect(textoPodio(puestos(204), 7)).toEqual({titular: 'J1 llega a 204 puntos', detalle: 'En 7 rondas. El gato se queda sin torre.'});
});
