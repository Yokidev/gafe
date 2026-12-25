import {COPIAS_POR_ESPECIAL, FASES, VALORES} from '../../nucleo/reglas.js';
import {IDS_ESPECIALES, esEspecial} from '../../nucleo/especiales.js';
import {porId} from '../dom.js';

const CARTAS_EN_TOTAL = VALORES.reduce((a, b) => a + b, 0) + COPIAS_POR_ESPECIAL * IDS_ESPECIALES.length;

// Recuento de las cartas que quedan, en el pie y en el mazo del crupier
export function pintarBaraja({fase, mazo}, actual) {
  const enConfiguracion = fase === FASES.CONFIGURACION;
  const especiales = mazo.filter(esEspecial).length;
  porId('baraja').innerHTML = VALORES.map(valor => {
    const salidas = enConfiguracion ? 0 : valor - mazo.filter(carta => carta === valor).length;
    const marcas = Array.from({length: valor}, (_, i) => `<i class="${i < salidas ? 'fuera' : ''}"></i>`).join('');
    return `<div class="${actual?.mano.includes(valor) ? 'tengo' : ''}">${marcas}<span class="num">${valor}</span></div>`;
  }).join('');
  porId('cuantas').textContent = enConfiguracion ? CARTAS_EN_TOTAL : mazo.length;
  porId('quedan').textContent = enConfiguracion ? ''
    : `Quedan ${mazo.length} cartas, ${especiales} de ellas ${especiales === 1 ? 'especial' : 'especiales'}.`;
}
