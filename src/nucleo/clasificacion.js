// Resultado de una partida ganada por puntos, de más a menos. Los empatados comparten puesto,
// y solo hay "ultimo" si nadie comparte con él el peor total
export function clasificar(jugadores) {
  const totales = jugadores.map(jugador => jugador.total);
  const mayor = Math.max(...totales), menor = Math.min(...totales);
  const hayUltimo = mayor !== menor && totales.filter(total => total === menor).length === 1;
  return jugadores.map(({nombre, total}) => ({
    nombre,
    total,
    puesto: 1 + totales.filter(otro => otro > total).length,
    gana: total === mayor,
    ultimo: hayUltimo && total === menor,
  })).sort((a, b) => b.total - a.total);
}
