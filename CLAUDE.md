# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Gafe" (formerly "Sin repetir") is a push-your-luck card game (similar to Flip 7) for 1–6 players taking turns on one device, or 2–6 online, each on their own. React 19 + Vite, plain JavaScript (no TypeScript). Online rooms run on Cloudflare (`servidor/`); local play needs no backend. The only external resource at runtime is Google Fonts.

UI text, identifiers, CSS classes, file names and comments are all in Spanish (no accents or ñ in identifiers); keep it that way.

## Commands

```bash
npm install
npm run dev                                   # development server, online rooms included
npm test                                      # all tests once (test:watch to keep watching)
npx vitest run pruebas/nucleo                 # one folder or file
npx vitest run -t "robo: puede"               # tests whose name contains the text
npm run lint
npm run build                                 # to .cloudflare/output/; check it with npm run preview
npm run deploy                                # PUBLISHES to Cloudflare; only when the user asks
```

`iniciar.cmd` is the double-click launcher for Windows: it installs dependencies if missing and opens the dev server.

## Architecture

Dependencies point inwards: `App`/`componentes` → `aplicacion`, `animaciones` → `nucleo`. `barajas`, `sonido`, `ritmo.js`, `aspecto.js` and `textos.js` are shared helpers.

- `src/nucleo/`: the rules. No React, DOM, timers, sound or storage (ESLint enforces most of this). `partida.js` is its entry point.
- `src/aplicacion/`: the state, in stores outside React. Components read the current one with `useEstado()` and call actions from `useJuego()` (`contexto.js`).
  - `escena.js`: what is on screen, shared by both modes: published state, pending interaction, round curtain, bust and end screens. It shows games already played; it never decides moves.
  - `juego.js`: `crearJuego()`, the local game. Runs the rules, saves.
  - `juegoEnLinea.js`: `crearJuegoEnLinea()`, same shape as `crearJuego()`, but its actions ask the room.
  - `modos.js`: which of the two is active, the `?sala=CODE` address and the saved seat. Read it with `useModos()` / `useAccionesDeModos()`.
- `src/componentes/`: rendering. Only `App` reads the game state; the rest receive props. `Raiz` provides the contexts and remounts `App` when the mode changes.
- `src/animaciones/`: imperative Web Animations code that measures and moves elements React has already rendered.
- `src/barajas/`: how the number cards look. Pure functions that return SVG text; `catalogo.js` is the entry point.
- `src/sonido/`: `motor.js` plays "instruments", functions `(ctx, salida, t, ...)` that synthesise with Web Audio. It handles mute; never create an `AudioContext` elsewhere.
- `src/red/`: `protocolo.js` has the messages between browser and room, shared by both sides; `conexion.js` is the browser's WebSocket, which reconnects by itself.
- `servidor/`: the online rooms. `sala.js` is pure (a serialisable room, the time passed in as `ahora`) and runs the same `src/nucleo` rules; `SalaDurable.js` is a thin Durable Object around it (sockets, storage, one alarm); `index.js` routes `/api/salas`. `cloudflare.config.ts` is the only TypeScript file because the Cloudflare tools require that name.
- `src/ritmo.js`: durations shared between modules, in ms, and `movimientoReducido()`. `CELEBRACION` drives both the celebration and its fanfare, and `BURLA` both the bust screen and its crash.

**Rules → events → state → animation.** Functions in `nucleo/partida.js` mutate the game object they receive and return `sucesos` (see `sucesos.js`), a one-shot record of what just happened. `aplicar()` in `juego.js` runs them on a `structuredClone`, so published snapshots are never modified. `CapaEfectos` animates and plays sound whenever `sucesos` is a new object. New visual feedback therefore means adding a field to `sucesos`, not calling the interface from the rules.

**Online rooms.** The server is the authority: browsers send intentions (`PIDE`, `ACCIONES`) with the `jugada` number they saw, and anything late, out of turn or not allowed is ignored. Each player receives `vistaPara()`, never the raw room: the deck goes sorted, and what Vidente reveals (`partida.revelacion`, apart from `partida.mensaje`) only reaches who used it. Do not put secrets in `mensaje`. A seat is identified by its secret `ficha`, not its index, because leaving the waiting room shifts the indices; during a game seats and players share order. `vence` is when the room plays for someone or starts the next round, `null` when nobody is connected.

**Online in the browser.** `enLinea` in the state is `null` in local play and `{codigo, tu, anfitrion, asientos, conectado, vence, error}` in a room; `App` passes it down as `sala`. Views that arrive during a bust screen or a curtain wait in `porVer` and are shown in order. A view without `sucesos` (reload, reconnection, missed moves) is shown without animating. Unlike local play, the state can change while the player is doing something else: do not steal focus or close what they have open. The local game underneath stays saved and untouched.

**Never run rules inside a reducer or state updater.** They are random and StrictMode calls those twice.

**`CapaEfectos` is a class on purpose**: Descarte needs the position of a card just before it disappears, which only `getSnapshotBeforeUpdate` gives. React renders its `#efectos` element empty; `capa.js` fills it.

**DOM contract.** Animations find elements by `#jugadores` (children in player order), `#mazo`, `#brazo`, `.mano`, `.esp` (unused specials), `.carta`, `.nueva`, `.activo` and `.siete`. Renaming them in a component breaks animations. `mazo` and `brazo` exist only in the table's `Crupier`. `Jugadores` is keyed by `reparto`, so every deal starts with fresh panels.

**Pending interaction.** `NADA_A_MEDIAS` in `escena.js` lists what a player opens before playing: the pile of specials (`montonAbierto`), the chosen one (`elegida`) and the one the dealer is explaining (`mirada`, any player's). Every move shown resets it. `avisoDe()` in `textos.js` turns it into what the dealer says.

**Full-screen moments.** `Burla` (two copies of the repeated card crash) opens with `sucesos.perdida`. A game ends in one of two screens, never both: `Celebracion` for seven distinct cards (`sucesos.ganador`) or `Podio` for winning on points, which waits for the bust screen to close. `cerrarFinal()` closes or cancels either. They are not reopened when a finished game is restored. `Podio` measures its area and `torres.js` works out how thick the chips can be; its animations are CSS, so `movimiento-reducido.css` turns them off.

**Options.** `Opciones`, in the header, holds sound, change players, restart and leave. Its bubble also asks for confirmation, and which view is open is local state: the store actions (`reiniciar`, `cambiarJugadores`, `salir`) run at once, so any new button that loses a game must confirm first. Once the game is over nothing is confirmed. Online only sound and leave are offered. Before a game, `Esquinas` puts the sound chip in the top right corner of every screen and, where there is a way back, its chip in the top left.

**One-shot requests.** `foco` and `subida` in the state are objects whose identity matters: a new `{}` asks to focus the first button in `#acciones` (always the main action) or to scroll to the top.

**Saved games.** The storage key keeps the old name, `sin-repetir-multi`; changing it would lose saved games. The game object is saved as JSON on every change, so it must stay serialisable (indices, not references to players). `ESTADOS`, `FASES` and special card ids are persisted, and `ESTADOS` values double as CSS classes. When the format changes, extend `migracion.js`, which already converts the original abbreviated format.

**Decks.** A deck only changes the drawing of the numbers, never the rules. In local play the whole table shares it; online each player sees their own. `baraja` lives in the store and is saved apart from the game (`gafe-baraja`); its ids are persisted, so do not rename them. Components draw every number with `Carta`, which reads the deck from `BarajaContext`; animations receive it as an argument and call `dibujarCarta()`. The SVG goes in as raw HTML, so it must never contain player text.

**Scoring.** `plantar()` adds the round's points to `total` right away. Specials can still hit a player who has stood, so `resolverEspecial()` subtracts their points, applies the effect and adds them back. Seven distinct numbers win immediately in `anadirNumero()`, on any path that adds a number.

**Start.** Before a game, `Inicio` switches between `Portada` (what the game is, unfolding Local / Multijugador en línea), `Vitrina` (choose a deck), `Recepcion` (seats and names) and `EntrarEnSala` (create or join a room). Once in a room, `App` shows `SalaDeEspera` instead. The app always opens on `Portada`, except from an invitation link (`EntrarEnSala`); only "Cambiar jugadores" (`cambiandoJugadores` in the store) goes straight to `Recepcion`, while "Salir de la partida" goes back to `Portada`. `conTransicion()` animates the switch with the View Transitions API: elements travel between screens when they share a `view-transition-name` in `transicion.css`, and each name must be unique on a screen.

**Motion.** Every JS animation must check `movimientoReducido()`; the game has to work without animations.

**Styles.** Global CSS. Colours and fonts are variables in `estilos/base.css`. The look is a casino table: `Presidencia` (dealer and message) sticks to the top, `Mandos` (casino chips, `Ficha`) floats over the bottom rim without a bar, `.velo` blurs the seats under the chips (inside `#mesa` so the rim stays sharp; its height comes from `--alto-fichas`, measured by `Mandos`), and each player is a seat. On a landscape phone `apaisado.css` turns `Mandos` into a column to the right of the table. Hands overlap as much as the seat needs, computed in `cartas.css` from `--cartas`. `estilos/principal.css` imports one file per component. Import order matters: some rules of equal specificity are resolved by position.

### Adding a special card

1. `nucleo/especiales.js`: name, target, `resumen` (one sentence the dealer says, two lines on a phone) and `descripcion` (full rule, for the guide). The deck, the guide and the buttons derive from it.
2. `nucleo/efectos.js`: `aplicar`, and `disponible` if it is not always usable.
3. `aspecto.js`: colour (used by the effects) and 48×48 drawing.
4. `animaciones/efectos.js`: its entry in `ANIMACIONES`. It is mandatory; a missing one throws.
5. `EFECTOS_ACTIVOS` in `textos.js`, only if the effect stays on the player.
6. A test in `pruebas/nucleo/especiales.prueba.js`. The interface tests already play every special.

### Adding a deck

1. A file in `src/barajas/` exporting `(valor, grande) => svg` on a 100×142 card, built with the helpers in `dibujo.js`. `naipe()` already draws the paper. Hands overlap, so the top left corner must show the number; `grande` (only the showcase) allows detail that would not be legible in a hand.
2. Its entry in `BARAJAS` in `catalogo.js`. The showcase and the tests derive from it.
3. If the drawing covers the paper, use the `filo` class on its border: a repeated card (`.mala`) recolours `.papel` and `.filo`.
4. The table of decks in `README.md`.

Some rules are repeated as plain text (`claude:search` meta in `index.html`, `Portada.jsx`, `Pie.jsx`): number of specials, the 200 points and the seven cards. Update it when `reglas.js` or the specials change.

### Tests

Files are `pruebas/**/*.prueba.{js,jsx}`. `partidaCon()` in `ayudas.js` builds a specific situation, with `mazo` given in drawing order. `pruebas/servidor/` covers the room without Cloudflare, with hundreds of random games. `salaDePrueba.js` connects the browser code to a real `sala.js` through a fake WebSocket. `pruebas/interfaz/` covers the store and the whole app in jsdom; `simularNavegador()` stubs what jsdom lacks, so layout, real animations and sound have to be checked in the browser.
