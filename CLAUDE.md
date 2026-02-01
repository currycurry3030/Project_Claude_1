# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Web-based single-player Tetris game built with vanilla JavaScript, HTML5 Canvas, and CSS. Zero external dependencies. No build step required — open `index.html` directly in a modern browser to run.

## Development

There is no build system, package manager, test suite, or linter. The project runs directly in the browser. To develop, edit the source files and reload `index.html`.

## Architecture

Six JS modules loaded via script tags in dependency order:

1. **constants.js** — Configuration values (board dimensions, colors, tetromino shapes/rotations, SRS wall kick tables, key mappings, timing constants)
2. **tetromino.js** — `Tetromino` class (piece state, rotation, movement, wall kicks) and `BagRandomizer` class (7-bag shuffle using Fisher-Yates)
3. **board.js** — `Board` class (20x10 grid array, collision detection via `isValidPosition()`, piece locking, line clear detection and animation)
4. **renderer.js** — `Renderer` class (Canvas 2D drawing for board, active piece, ghost piece, next-piece preview, score/level/lines UI, overlay screens)
5. **input.js** — `InputHandler` class (keyboard events, DAS with 170ms initial / 50ms repeat, action callbacks)
6. **game.js** — `Game` class (state machine: START/PLAYING/PAUSED/GAMEOVER, requestAnimationFrame loop, gravity with delta-time, lock delay, scoring with level multipliers)
7. **main.js** — IIFE that wires everything together and starts the game loop

### Key design patterns

- **Game loop**: `requestAnimationFrame` → calculate dt → process input → update state → render
- **Gravity**: Time-accumulator pattern; speed = `max(100, 1000 - (level-1) * 80)` ms
- **Lock delay**: 500ms timer resets on successful move/rotate, then locks piece to grid
- **Collision**: Each block of a tetromino tested against grid bounds and occupied cells; negative y allowed for spawning above the visible board
- **SRS wall kicks**: Separate kick tables for I-piece vs other pieces, tested in order on rotation failure

### Canvas setup

- Board canvas: 300x600px (10x20 cells at 30px each)
- Next-piece preview canvas: 125x125px (25px blocks)

## Design Document

`PLAN.md` contains the full game specification including rules, scoring tables, UI layout, and implementation phases.
