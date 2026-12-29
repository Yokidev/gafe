// Tiempos de juego, animaciones y sonidos, en ms. Los comparten varios módulos

export const PAUSA_ENTRE_ACCIONES = 400;   // evita que un doble clic juegue por el siguiente
export const VER_RESULTADO = 1800;         // de fin de ronda al cambio automático
export const ESPERA_EFECTO = 650;          // lo que espera la carta a que se vea la especial
export const VUELO_CARTA = 500;

// En línea: lo que hay para jugar, y lo que se ve cada jugada si llegan varias seguidas
export const PLAZO_TURNO = 45_000;
export const ENTRE_JUGADAS = 700;

// Al repetir: las dos cartas chocan "impacto" ms después de aparecer la pantalla, y entonces suena el golpe
export const BURLA = {aparece: 550, impacto: 270, dura: 3950, reintento: 900};

// Primer reparto de la ronda
export const REPARTO = {espera: 500, entreCartas: 280};

export const CAMBIO_DE_RONDA = {recoger: 800, repartir: 1500, telon: 2000};

// Celebración de las siete cartas: la animación y la fanfarria van al compás
export const CELEBRACION = {primeraCarta: 300, entreCartas: 330, vuelo: 280, explosion: 3300, botones: 4900};
export const LLEGADA_SEPTIMA_CARTA = 700;   // lo que espera la celebración a que se vea la carta en la mesa

// Final por puntos: las torres crecen ficha a ficha
export const PODIO = {entreFichas: 75, caida: 400};

export const movimientoReducido = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// Lo que esperan la carta, la burla y la siguiente jugada a que se vea una especial
export const retrasoPorEfecto = ({especialAplicada}) => especialAplicada && !movimientoReducido() ? ESPERA_EFECTO : 0;
