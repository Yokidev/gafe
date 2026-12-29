# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Gafe" (formerly "Sin repetir") is a push-your-luck card game (similar to Flip 7) for 1–6 players taking turns on one device. React 19 + Vite, plain JavaScript (no TypeScript), no backend. The only external resource at runtime is Google Fonts.

UI text, identifiers, CSS classes, file names and comments are all in Spanish (no accents or ñ in identifiers); keep it that way.

## Commands

```bash
npm install
npm run dev                                   # development server
npm test                                      # all tests once (test:watch to keep watching)
npx vitest run pruebas/nucleo                 # one folder or file
npx vitest run -t "robo: puede"               # tests whose name contains the text
npm run lint
npm run build                                 # to dist/; check it with npm run preview
```

`iniciar.cmd` is the double-click launcher for Windows: it installs dependencies if missing and opens the dev server.

## Architecture

Dependencies point inwards: `App`/`componentes` → `aplicacion`, `animaciones` → `nucleo`. `barajas`, `sonido`, `ritmo.js`, `aspecto.js` and `textos.js` are shared helpers.

- `src/nucleo/`: the rules. No React, DOM, timers, sound or storage (ESLint enforces most of this). `partida.js` is its entry point.
- `src/aplicacion/juego.js`: `crearJuego()`, a store outside React that owns the game, the pending interaction, the input guards and the round timers. Components read it with `useEstado()` and call actions from `useJuego()` (`contexto.js`).
- `src/componentes/`: rendering. Only `App` reads the state; the rest receive props.
- `src/animaciones/`: imperative Web Animations code that measures and moves elements React has already rendered.
- `src/barajas/`: how the number cards look. Pure functions that return SVG text; `catalogo.js` is the entry point.
- `src/sonido/`: `motor.js` plays "instruments", functions `(ctx, salida, t, ...)` that synthesise with Web Audio. It handles mute; never create an `AudioContext` elsewhere.
- `src/ritmo.js`: durations shared between modules, in ms, and `movimientoReducido()`. `CELEBRACION` drives both the celebration and its fanfare, and `BURLA` both the bust screen and its crash.

**Rules → events → state → animation.** Functions in `nucleo/partida.js` mutate the game object they receive and return `sucesos` (see `sucesos.js`), a one-shot record of what just happened. `aplicar()` in the store runs them on a `structuredClone`, so published snapshots are never modified. `CapaEfectos` animates and plays sound whenever `sucesos` is a new object. New visual feedback therefore means adding a field to `sucesos`, not calling the interface from the rules.

**Never run rules inside a reducer or state updater.** They are random and StrictMode calls those twice.

**`CapaEfectos` is a class on purpose**: Descarte needs the position of a card just before it disappears, which only `getSnapshotBeforeUpdate` gives. React renders its `#efectos` element empty; `capa.js` fills it.

**DOM contract.** Animations find elements by `#jugadores` (children in player order), `#mazo`, `#brazo`, `.mano`, `.esp` (unused specials), `.carta`, `.nueva`, `.activo` and `.siete`. Renaming them in a component breaks animations. `mazo` and `brazo` exist only in the table's `Crupier`. `Jugadores` is keyed by `reparto`, so every deal starts with fresh panels.

**Pending interaction.** `NADA_A_MEDIAS` in the store lists what a player opens before playing: the pile of specials (`montonAbierto`), the chosen one (`elegida`) and the one the dealer is explaining (`mirada`, any player's). Every rule run through `aplicar()` resets it. `avisoDe()` in `textos.js` turns it into what the dealer says.

**Full-screen moments.** `Burla` (two copies of the repeated card crash) opens with `sucesos.perdida`. A game ends in one of two screens, never both: `Celebracion` for seven distinct cards (`sucesos.ganador`) or `Podio` for winning on points, which waits for the bust screen to close. `cerrarFinal()` closes or cancels either. They are not reopened when a finished game is restored. `Podio` measures its area and `torres.js` works out how thick the chips can be; its animations are CSS, so `movimiento-reducido.css` turns them off.

**Options.** `Opciones`, in the header, holds sound, change players, restart and leave. Its bubble also asks for confirmation, and which view is open is local state: the store actions (`reiniciar`, `cambiarJugadores`, `salir`) run at once, so any new button that loses a game must confirm first. Once the game is over nothing is confirmed. `Pie` only shows the sound button before a game.

**One-shot requests.** `foco` and `subida` in the state are objects whose identity matters: a new `{}` asks to focus the first button in `#acciones` (always the main action) or to scroll to the top.

**Saved games.** The storage key keeps the old name, `sin-repetir-multi`; changing it would lose saved games. The game object is saved as JSON on every change, so it must stay serialisable (indices, not references to players). `ESTADOS`, `FASES` and special card ids are persisted, and `ESTADOS` values double as CSS classes. When the format changes, extend `migracion.js`, which already converts the original abbreviated format.

**Decks.** A deck only changes the drawing of the numbers, never the rules, and the whole table shares it. `baraja` lives in the store and is saved apart from the game (`gafe-baraja`); its ids are persisted, so do not rename them. Components draw every number with `Carta`, which reads the deck from `BarajaContext`; animations receive it as an argument and call `dibujarCarta()`. The SVG goes in as raw HTML, so it must never contain player text.

**Scoring.** `plantar()` adds the round's points to `total` right away. Specials can still hit a player who has stood, so `resolverEspecial()` subtracts their points, applies the effect and adds them back. Seven distinct numbers win immediately in `anadirNumero()`, on any path that adds a number.

**Start.** Before a game, `Inicio` switches between `Portada` (what the game is), `Vitrina` (choose a deck) and `Recepcion` (seats and names); the app always opens on `Portada`, and only "Cambiar jugadores" (`cambiandoJugadores` in the store) goes straight to `Recepcion`, while "Salir de la partida" goes back to `Portada`. `conTransicion()` animates the switch with the View Transitions API: elements travel between screens when they share a `view-transition-name` in `transicion.css`, and each name must be unique on a screen.

**Motion.** Every JS animation must check `movimientoReducido()`; the game has to work without animations.

**Styles.** Global CSS. Colours and fonts are variables in `estilos/base.css`. The look is a casino table: `Presidencia` (dealer and message) sticks to the top, `Mandos` (casino chips, `Ficha`) floats over the bottom rim without a bar, `.velo` blurs the seats under the chips (inside `#mesa` so the rim stays sharp; its height comes from `--alto-fichas`, measured by `Mandos`), and each player is a seat. Hands overlap as much as the seat needs, computed in `cartas.css` from `--cartas`. `estilos/principal.css` imports one file per component. Import order matters: some rules of equal specificity are resolved by position.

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

Files are `pruebas/**/*.prueba.{js,jsx}`. `partidaCon()` in `ayudas.js` builds a specific situation, with `mazo` given in drawing order. `pruebas/interfaz/` covers the store and the whole app in jsdom; `simularNavegador()` stubs what jsdom lacks, so layout, real animations and sound have to be checked in the browser.
