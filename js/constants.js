// ============================================
// constants.js - Game Constants & Configuration
// ============================================

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const NEXT_BLOCK_SIZE = 25;

// Board canvas dimensions
const BOARD_WIDTH = COLS * BLOCK_SIZE;
const BOARD_HEIGHT = ROWS * BLOCK_SIZE;

// Next piece preview canvas
const NEXT_CANVAS_SIZE = 5 * NEXT_BLOCK_SIZE;

// Game states
const STATE = {
    START: 'start',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAMEOVER: 'gameover'
};

// Scoring
const SCORE_TABLE = {
    1: 100,   // Single
    2: 300,   // Double
    3: 500,   // Triple
    4: 800    // Tetris
};

const SOFT_DROP_SCORE = 1;
const HARD_DROP_SCORE = 2;

// Speed (ms per gravity tick)
const BASE_SPEED = 1000;
const SPEED_DECREASE = 80;
const MIN_SPEED = 100;

// Lines per level
const LINES_PER_LEVEL = 10;

// DAS (Delayed Auto Shift)
const DAS_DELAY = 170;   // Initial delay (ms)
const DAS_REPEAT = 50;   // Repeat interval (ms)

// Animation
const LINE_CLEAR_DURATION = 300; // ms
const FLASH_DURATION = 150;      // ms

// Tetromino colors
const COLORS = {
    I: '#00d4ff',
    O: '#ffd700',
    T: '#b44dff',
    S: '#00e676',
    Z: '#ff1744',
    J: '#2979ff',
    L: '#ff9100',
    ghost: 'rgba(255, 255, 255, 0.15)',
    border: 'rgba(0, 0, 0, 0.3)',
    highlight: 'rgba(255, 255, 255, 0.2)'
};

// Tetromino shapes — each rotation state is a 4x4 grid
// Stored as [rotation][row][col]
const SHAPES = {
    I: [
        [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
        [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
        [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
        [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]]
    ],
    O: [
        [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]]
    ],
    T: [
        [[0,1,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,0,0],[0,1,1,0],[0,1,0,0],[0,0,0,0]],
        [[0,0,0,0],[1,1,1,0],[0,1,0,0],[0,0,0,0]],
        [[0,1,0,0],[1,1,0,0],[0,1,0,0],[0,0,0,0]]
    ],
    S: [
        [[0,1,1,0],[1,1,0,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,0,0],[0,1,1,0],[0,0,1,0],[0,0,0,0]],
        [[0,0,0,0],[0,1,1,0],[1,1,0,0],[0,0,0,0]],
        [[1,0,0,0],[1,1,0,0],[0,1,0,0],[0,0,0,0]]
    ],
    Z: [
        [[1,1,0,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,0,1,0],[0,1,1,0],[0,1,0,0],[0,0,0,0]],
        [[0,0,0,0],[1,1,0,0],[0,1,1,0],[0,0,0,0]],
        [[0,1,0,0],[1,1,0,0],[1,0,0,0],[0,0,0,0]]
    ],
    J: [
        [[1,0,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,1,0],[0,1,0,0],[0,1,0,0],[0,0,0,0]],
        [[0,0,0,0],[1,1,1,0],[0,0,1,0],[0,0,0,0]],
        [[0,1,0,0],[0,1,0,0],[1,1,0,0],[0,0,0,0]]
    ],
    L: [
        [[0,0,1,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
        [[0,1,0,0],[0,1,0,0],[0,1,1,0],[0,0,0,0]],
        [[0,0,0,0],[1,1,1,0],[1,0,0,0],[0,0,0,0]],
        [[1,1,0,0],[0,1,0,0],[0,1,0,0],[0,0,0,0]]
    ]
};

// Wall kick data (SRS - Super Rotation System)
// Tests for each rotation transition (from -> to)
const WALL_KICKS = {
    // For all pieces except I
    normal: {
        '0>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
        '1>2': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
        '2>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
        '3>0': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]]
    },
    // For I piece
    I: {
        '0>1': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
        '1>2': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
        '2>3': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
        '3>0': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]]
    }
};

// Piece types array for bag generation
const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
