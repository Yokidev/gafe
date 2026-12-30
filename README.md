# Gafe

Un juego de cartas de tentar a la suerte, parecido a Flip 7, para 1 a 6 jugadores: por turnos en el mismo dispositivo, o en línea, cada uno con el suyo. Pides cartas para sumar puntos y te plantas antes de que salga un número que ya tienes. Si repites, pierdes todo lo de la ronda.

**[Jugar a Gafe](https://gafe.yokidev.workers.dev)**, en el navegador y sin instalar nada.

![Portada de Gafe, con el crupier y las tres jugadas básicas: pide, plántate y no repitas](capturas/portada.png)

- [Empezar a jugar](#empezar-a-jugar)
- [Cómo se juega](#cómo-se-juega)
- [Cartas especiales](#cartas-especiales)
- [Jugar en línea](#jugar-en-línea)
- [Elegir baraja](#elegir-baraja)
- [Preguntas frecuentes](#preguntas-frecuentes)
- [Publicarlo en internet](#publicarlo-en-internet)
- [Desarrollo](#desarrollo)

## Empezar a jugar

Puedes jugar directamente en [gafe.yokidev.workers.dev](https://gafe.yokidev.workers.dev). Para tenerlo en tu ordenador necesitas [Node.js](https://nodejs.org) 22.22.2 o posterior.

**En Windows**, haz doble clic en `iniciar.cmd`. La primera vez instala lo necesario y después abre el juego en el navegador. Para apagarlo, cierra la ventana negra.

**En cualquier sistema**, desde la carpeta del proyecto:

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal, normalmente `http://localhost:5173`. Abrir `index.html` directamente no funciona: el juego necesita ese servidor local.

## Cómo se juega

**Gana quien tenga más puntos cuando alguien llegue a 200 al acabar una ronda.** También se gana al instante reuniendo siete números distintos en una misma ronda.

### 1. Sentad a los jugadores

Pulsa **Comenzar a jugar** y elige **Local** para compartir un dispositivo, o **Multijugador en línea** para que [cada uno use el suyo](#jugar-en-línea).

![La portada pregunta dónde jugáis: Local o Multijugador en línea](capturas/modos.png)

En local, escribe un nombre en cada asiento (hasta 20 letras) y añade los que falten con **Sentar a otro jugador**. Después, **Repartir cartas**: el crupier da una primera carta a cada uno.

![Mesa con Ana, Luis y Marta sentados y tres asientos libres](capturas/jugadores.png)

### 2. En tu turno, pide o plántate

Lo que puedes hacer está en las fichas del borde de la mesa:

![Turno de Ana, que tiene 9, 4 y 7: ficha con sus 2 especiales, ficha para pedir y ficha para plantarse con 20](capturas/turno.png)

- **Pedir**, la ficha dorada del centro: recibes una carta y el turno pasa al siguiente. Cada número suma su valor.
- **Plantarse**, la ficha granate con los puntos que te llevas: guardas los puntos de la ronda y no juegas más hasta la siguiente. Necesitas tener al menos un número.
- **Especiales**, la pila blanca con el número de cartas que guardas: solo aparece si tienes alguna. [Más abajo](#cómo-usarlas) se explica cómo usarlas.

En cada asiento se ve, de arriba abajo:

| Elemento | Qué indica |
| --- | --- |
| Dibujos que asoman por detrás | Las cartas especiales que guarda para usar |
| Cartas | Los números que tiene en esta ronda |
| Sellos dorados | Los efectos que tiene activos, como un Escudo |
| Siete tramos | Cuántos números distintos lleva de los siete que dan la victoria |
| «En juego» | Los puntos de la ronda, que aún puede perder |
| Número grande | El total ya guardado; la corona señala a quien va ganando |
| Barra | Lo que lleva hacia los 200, con los puntos en juego en blanco |

### 3. No repitas número

Si te sale un número que ya tienes, pierdes los puntos de esta ronda y quedas fuera hasta la siguiente. Lo guardado en rondas anteriores no se toca. Aquí Ana tenía un 9 y le ha salido otro:

![Ana ha repetido el 9: 0 puntos esta ronda, pero conserva sus 64](capturas/repetida.png)

El juego, además, no se lo calla:

![Las dos cartas de 9 chocan sobre un estallido amarillo: ¡Otro 9! Ana pierde 20 puntos](capturas/burla.png)

**Cuanto más alto es el número, más fácil es repetirlo**: hay un 1, dos 2, tres 3… y diez 10. Debajo de la mesa puedes ver qué cartas han salido (los huecos punteados) y qué números tiene quien juega (en dorado):

![Recuento de la baraja, con una torre de fichas por número del 1 al 10](capturas/baraja.png)

### 4. Fin de la ronda y de la partida

La ronda termina cuando todos se han plantado o han repetido. Si nadie llega a 200, la siguiente empieza sola, con la baraja completa y mezclada, y la abre otro jugador. Si alguien llega, gana el total más alto; puede haber empate.

Al final cada jugador ve sus puntos en fichas, una por cada diez, y a quien queda último le toca el gato:

![Marta gana la partida: su torre de fichas lleva la corona, y en la de Ana, la más baja, se sienta el gato negro](capturas/final.png)

Quien reúne siete números distintos gana la partida en ese momento, vaya como vaya el marcador:

![Celebración de Ana por reunir siete cartas distintas](capturas/siete.png)

## Cartas especiales

Hay diez tipos, dos cartas de cada uno, mezcladas con los números.

![Las diez cartas especiales en fichas, con la explicación del Escudo debajo](capturas/especiales.png)

| Carta | Para quién | Qué hace |
| --- | --- | --- |
| Escudo | Para ti | La próxima vez que repitas, esa carta se descarta y no pierdes nada |
| Doble | Para ti | Tus puntos de la ronda valen el doble |
| Vidente | Para ti | Descubre la próxima carta de la baraja |
| Carta segura | Para ti | Recibes el número más bajo que te falte |
| Descarte | Para ti o un rival | Elimina la carta más alta de un jugador |
| Robo | Contra un rival | Le quitas su carta más alta que tú no tengas |
| Carta forzada | Contra un rival | Tiene que sacar una carta ahora mismo |
| Mitad | Contra un rival | Sus puntos de la ronda valen la mitad |
| Cambiazo | Contra un rival | Intercambiáis todas las cartas de números |
| Siesta | Contra un rival | Pierde su próximo turno |

### Cómo usarlas

Si al pedir te sale una especial, tu turno termina y podrás usarla a partir del próximo. **Usarla no gasta el turno**: después aún puedes pedir, plantarte o usar otra.

1. Pulsa la pila **Especiales** para ver las que guardas.
2. Elige una. El crupier explica qué hace.
3. Pulsa la ficha del rival, o **Usar** si es para ti. Con **Cancelar** no la gastas.

![Ana ha elegido Robo: el crupier lo explica y debajo hay una ficha para Luis y otra para Marta](capturas/especial.png)

¿No sabes qué hace la carta que guarda otro? Pulsa el dibujo que asoma por detrás de su mano y el crupier te lo cuenta, sin gastar turno:

![El crupier explica el Cambiazo que guarda Marta, con la carta levantada](capturas/consulta.png)

Las que no uses se pierden al plantarte, al repetir o al acabar la ronda. Solo el Escudo se conserva al plantarte.

### Plantarse no te pone a salvo

Descarte, Robo, Carta forzada, Mitad y Cambiazo también valen contra quien ya se ha plantado, y pueden cambiar los puntos que sumó en esa ronda. Si esa persona tiene un Escudo, decide si lo gasta para protegerse:

![Ana quiere usar Mitad contra Luis, que puede protegerse o dejarla pasar](capturas/defensa.png)

## Jugar en línea

Pueden jugar de 2 a 6 personas, sin crear cuentas, en [gafe.yokidev.workers.dev](https://gafe.yokidev.workers.dev).

1. Una persona pulsa **Multijugador en línea**, escribe su nombre y pulsa **Crear sala**.
2. Comparte el código de cinco letras y números o el enlace, con **Invitar** o **Copiar enlace**.
3. Los demás escriben su nombre y el código. Con el enlace, solo el nombre.
4. Cuando estáis todos, quien creó la sala pulsa **Repartir cartas**. Desde ese momento ya no entra nadie más.

![Sala de espera con el código, Ana, Luis y Marta sentados y tres asientos libres](capturas/sala.png)

Las reglas son las mismas. Las fichas para jugar solo le salen a quien tiene el turno; los demás ven a quién se espera y cuánto le queda:

![La mesa vista por Luis: a Ana le quedan 41 segundos](capturas/en-linea.png)

- **Cada turno dura 45 segundos.** Si se acaban, te plantas automáticamente, o pides carta si aún no tienes números. Si te estaban atacando y tienes un Escudo, se gasta para protegerte.
- **Si se te corta la conexión o cierras la página**, vuelve a abrir el enlace en el mismo navegador y recuperas tu asiento. Mientras tanto, tus turnos se resuelven solos.
- **Lo que descubre Vidente solo lo ve quien la usa.**
- **La baraja y el sonido los elige cada uno** para su pantalla.
- **La revancha la da quien creó la sala.** Si se va, pasa a hacerlo el siguiente.

La sala se borra tras 24 horas sin actividad.

## Elegir baraja

En la portada, pulsa **Baraja** y toca un nombre para ver sus diez cartas. El botón de abajo te devuelve a la portada con la baraja elegida.

![Vitrina con las siete barajas en un interruptor y las diez cartas de Sol déco](capturas/vitrina.png)

| Baraja | Cómo es |
| --- | --- |
| Sol déco | Un sol con tantos rayos como el número, de un color distinto en cada carta |
| Amanecer | El sol sube del 1, de noche, al 10, a mediodía |
| Sol bicolor | El mismo sol de rayos, solo en rojo y negro |
| Fichas | Tantas fichas como el número |
| Colores | Un color liso para cada número |
| Supersticiones | Un amuleto o un mal presagio en cada carta |
| Clásica | Solo el número, en rojo o negro |

Las reglas no cambian: solo el dibujo de los números. En local, toda la mesa juega con la misma baraja; en línea, cada uno ve la suya. El navegador la recuerda para las siguientes partidas.

## Preguntas frecuentes

**¿Se puede jugar solo?** Sí, en local. Intentas llegar a 200 en las menos rondas posibles, y la baraja solo incluye las especiales que no necesitan un rival.

**¿Se guarda la partida?** Sí, en el navegador. Puedes cerrar la página y seguir después en ese mismo navegador. Jugar en línea no borra la partida local que tengas a medias.

**¿Cómo quito el sonido, reinicio, cambio de jugadores o salgo?** Con el botón **Opciones**, arriba a la derecha. Reiniciar, cambiar de jugadores y salir pierden la partida en curso, así que antes piden confirmación. Salir vuelve a la portada y conserva los nombres para la siguiente. En línea solo están el sonido y salir, y los demás siguen sin ti.

![Burbuja de opciones: sonido, cambiar jugadores, reiniciar partida y salir de la partida](capturas/opciones.png)

**¿Puedo cambiar de baraja a mitad de partida?** No. Tendrías que abandonarla con **Opciones** y **Salir de la partida**, que vuelve a la portada, donde se elige.

**¿Se adapta al móvil?** Sí, la mesa se ajusta a pantallas pequeñas. Lo que queda debajo de las fichas se ve difuminado; desplaza la página para leerlo. En horizontal, las fichas van a la derecha de la mesa:

<img src="capturas/movil.png" alt="La mesa en la pantalla de un móvil" width="280">

## Publicarlo en internet

Con `npm run dev` las salas funcionan solo en tu ordenador. Para jugar con otras personas hay que publicar el juego en [Cloudflare](https://www.cloudflare.com), que aloja la web y las salas. Basta con el plan gratuito.

1. Crea una cuenta en Cloudflare.
2. Desde la carpeta del proyecto, inicia sesión con `npx cf auth login`. Se abre el navegador para que des permiso.
3. Publica con `npm run deploy`. Al terminar muestra la dirección del juego.

Cualquiera que conozca la dirección podrá abrirla. Para actualizar el juego, repite el tercer paso.

El plan gratuito tiene un límite diario de uso. Si se supera, el modo en línea deja de funcionar hasta el día siguiente.

## Desarrollo

Está hecho con React 19 y Vite, en JavaScript. El modo local no necesita servidor; las salas en línea funcionan sobre Cloudflare Workers y Durable Objects, y aplican las mismas reglas que el modo local. Lo único que carga de internet son las tipografías de Google Fonts.

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Servidor de desarrollo, con las salas en línea |
| `npm test` | Todas las pruebas, una vez |
| `npm run test:watch` | Pruebas que se repiten al guardar |
| `npm run lint` | Revisión del código con ESLint |
| `npm run build` | Versión para publicar, en `.cloudflare/output/` |
| `npm run preview` | Ver en local la versión para publicar |
| `npm run deploy` | Publicar en Cloudflare |

```text
src/
├── nucleo/        reglas del juego, sin interfaz
├── barajas/       dibujo de los números en cada baraja
├── aplicacion/    estado de la partida, local o en línea, y guardado
├── componentes/   pantallas y piezas de React
├── animaciones/   movimiento de cartas y efectos
├── sonido/        sonidos generados con Web Audio
├── red/           conexión y mensajes con las salas en línea
└── estilos/       un archivo CSS por componente
servidor/          salas del modo en línea
pruebas/           pruebas de las reglas, las salas y la interfaz
capturas/          imágenes de este documento
```

Las reglas no dependen de la interfaz: cada jugada modifica la partida y devuelve lo que ha pasado, y con eso la interfaz pone la animación y el sonido. La arquitectura en detalle y los pasos para añadir una carta especial o una baraja están en [CLAUDE.md](CLAUDE.md) (en inglés).
