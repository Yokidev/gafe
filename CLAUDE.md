# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Sin repetir" is a push-your-luck card game (similar to Flip 7) for 1–6 players taking turns on one device. Plain HTML, CSS and native ES modules: no build step, no dependencies, no package manager. The only external resource is Google Fonts.

UI text, identifiers, CSS classes, file names and comments are all in Spanish (no accents or ñ in identifiers); keep it that way.

## Commands

Node and Python are not required; the tooling is Windows PowerShell plus Edge.

```powershell
.\iniciar.cmd                                                                            # serve and open the game
powershell -ExecutionPolicy Bypass -File herramientas\servir.ps1 -Puerto 8080            # serve only (default port 8000)
powershell -ExecutionPolicy Bypass -File herramientas\probar.ps1                         # all tests, headless Edge; exit code 1 on failure
powershell -ExecutionPolicy Bypass -File herramientas\probar.ps1 -Filtro "robo: puede"   # only tests whose name contains the text
```

ES modules do not load over `file://`, so opening `index.html` directly only shows a notice. The tests also run in any browser at `/pruebas/` while serving. The `.ps1` files need a UTF-8 BOM, or Windows PowerShell 5.1 garbles the accents.

## Architecture

Dependencies point inwards: `aplicacion` → `interfaz` → `nucleo`. `sonido` and `src/ritmo.js` are leaves that the outer layers use.

- `src/nucleo/`: the rules. No DOM, timers, sound or storage, which is what makes it testable. `partida.js` is its entry point (start, draw, stand, use special, answer defence).
- `src/interfaz/`: `pantalla.js` coordinates `vistas/` (state → HTML) and `animaciones/`.
- `src/sonido/`: `motor.js` plays "instruments", functions `(ctx, salida, t, ...)` that synthesise with Web Audio. It handles mute; never create an `AudioContext` elsewhere.
- `src/aplicacion/`: `juego.js` owns the game object, the pending interaction (selected special, confirmations) and the round timers. `eventos.js` binds the DOM to it. `almacen.js` is `localStorage`.
- `src/ritmo.js`: durations shared between modules, in ms. `CELEBRACION` drives both the celebration and its fanfare.

**State → events → render.** Functions in `partida.js` mutate the game object and return `sucesos` (see `sucesos.js`): a one-shot record of what just happened. `juego.js` passes both to `pintar()`, which redraws everything and uses `sucesos` for animations, sound and the bust screen. New visual feedback therefore means adding a field to `sucesos`, not calling the interface from the rules.

**Rendering.** `pintar()` replaces the panels with `innerHTML`, so references and listeners inside them do not survive: use delegated listeners with `data-*`. Player names must go through `escaparHtml()`. Anything that depends on the previous DOM must be measured before the redraw, as `medirCartaPerdida()` does.

**Saved games.** The game object is saved as JSON on every redraw, so it must stay serialisable (indices, not references to players). `ESTADOS`, `FASES` and special card ids are persisted, and `ESTADOS` values double as CSS classes. When the format changes, extend `migracion.js`, which already converts the original abbreviated format.

**Scoring.** `plantar()` adds the round's points to `total` right away. Specials can still hit a player who has stood, so `resolverEspecial()` subtracts their points, applies the effect and adds them back. Seven distinct numbers win immediately in `anadirNumero()`, on any path that adds a number.

**Input guards.** Table actions go through `alActuar()` in `eventos.js`, which blocks double clicks, the bust screen and the celebration.

**Motion.** Every JS animation must check `movimientoReducido()`; the game has to work without animations.

**Styles.** `estilos/principal.css` imports one file per component. Import order matters: some rules of equal specificity are resolved by position.

### Adding a special card

1. `nucleo/especiales.js`: name, target and description. The deck, the guide and the buttons derive from it.
2. `nucleo/efectos.js`: `aplicar`, and `disponible` if it is not always usable.
3. `interfaz/iconos.js`: colour and 48×48 drawing.
4. `interfaz/animaciones/efectos.js`: its entry in `ANIMACIONES`. It is mandatory; a missing one throws.
5. `EFECTOS_ACTIVOS` in `interfaz/textos.js`, only if the effect stays on the player.
6. A test in `pruebas/especiales.prueba.js`.

`index.html` repeats some rules as plain text (`claude:search` meta, `#config`, footer): number of specials, the 200 points and the seven cards. Update it when `reglas.js` or the specials change.

### Tests

Test files are `pruebas/*.prueba.js` and must be imported in `pruebas/index.html`. `partidaCon()` in `ayudas.js` builds a specific situation, with `mazo` given in drawing order. They cover `nucleo` only; check interface changes in the browser.

An optional `recursos/escudo.png` replaces the drawn crest on the bust screen; the 404 when it does not exist is expected.
