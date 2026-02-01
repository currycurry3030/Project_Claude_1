// ============================================
// main.js - Game Initialization
// ============================================

(function () {
    'use strict';

    // Get canvas elements
    const boardCanvas = document.getElementById('board-canvas');
    const nextCanvas = document.getElementById('next-canvas');

    // Create instances
    const board = new Board();
    const renderer = new Renderer(boardCanvas, nextCanvas);
    const input = new InputHandler();
    const game = new Game(board, renderer, input);

    // Render start screen and begin loop
    game.run();
})();
