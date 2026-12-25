// Marco de pruebas mínimo: registra casos con prueba() y los ejecuta en orden
const casos = [];

export const prueba = (nombre, f) => casos.push({nombre, f});

export function igual(obtenido, esperado) {
  const [a, b] = [obtenido, esperado].map(valor => JSON.stringify(valor));
  if (a !== b) throw new Error(`se esperaba ${b} y ha salido ${a}`);
}

export function ejecutar(filtro) {
  const elegidos = casos.filter(({nombre}) => nombre.toLowerCase().includes(filtro.toLowerCase()));
  let fallos = 0;
  const lineas = elegidos.map(({nombre, f}) => {
    try {
      f();
      return `bien  ${nombre}`;
    } catch (error) {
      fallos++;
      return `MAL   ${nombre}\n      ${error.message}`;
    }
  });
  return {texto: [...lineas, '', `${elegidos.length} pruebas, ${fallos} fallos`].join('\n'), bien: elegidos.length > 0 && !fallos};
}
