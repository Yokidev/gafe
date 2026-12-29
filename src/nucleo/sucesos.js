// Lo que ha pasado en una jugada, para que la interfaz pueda animarlo y ponerle sonido.
// Las reglas lo rellenan, no se guarda con la partida y los jugadores se citan por su índice.
export function crearSucesos() {
  return {
    repartos: new Map(),     // índice de quien recibe carta → si es especial
    victimaDeRobo: null,     // índice de aquel de cuya mano sale la carta recibida
    efecto: null,            // {id, autor, objetivo, valor?, indiceCarta?, ataque?, atacante?}
    especialAplicada: false,
    plantado: null,          // índice de quien se acaba de plantar
    perdida: null,           // {jugador, valor, puntos} cuando alguien repite número
    ganador: null,           // índice de quien reúne siete cartas distintas
  };
}
