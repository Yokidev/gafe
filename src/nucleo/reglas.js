export const PUNTOS_META = 200;
export const CARTAS_PARA_GANAR = 7;
export const MAX_JUGADORES = 6;
export const MIN_EN_LINEA = 2;
export const LARGO_NOMBRE = 20;   // cabe «María de los Ángeles», de los nombres de pila más largos en uso
export const COPIAS_POR_ESPECIAL = 2;

// De cada número hay tantas cartas como indica su valor: un 1, dos 2… y diez 10
export const VALORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const FASES = Object.freeze({
  CONFIGURACION: 'config',
  JUGANDO: 'jugando',
  RONDA_TERMINADA: 'ronda',
  FINAL: 'final',
});

// Situación de un jugador dentro de la ronda. También son clases CSS de su panel
export const ESTADOS = Object.freeze({
  JUEGA: 'juega',
  PLANTADO: 'plantado',
  PERDIDA: 'perdida',
  SIETE: 'siete',
});
