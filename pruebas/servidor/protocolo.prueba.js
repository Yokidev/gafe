import {expect, test} from 'vitest';
import {LETRAS_CODIGO, esCodigo, limpiarCodigo} from '../../src/red/protocolo.js';

test('protocolo: el código se limpia al escribirlo o pegarlo', () => {
  expect(limpiarCodigo(' ga-fe 7 ')).toBe('GAFE7');
  expect(limpiarCodigo('gafe7xyz')).toBe('GAFE7');
});

test('protocolo: solo valen cinco letras que no se confundan', () => {
  expect(['GAFE7', 'GAFE', 'GAFE0', 'GAFEI', 'gafe7'].map(esCodigo)).toEqual([true, false, false, false, false]);
  expect(LETRAS_CODIGO).toHaveLength(32);
});
