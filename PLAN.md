# Tetris Game - Design Document

## 1. Overview

- **Project Name**: Tetris
- **Platform**: Web Browser (HTML5 + JavaScript)
- **Engine**: Vanilla JavaScript + Canvas API
- **Target**: Single-player classic Tetris

---

## 2. Game Rules

### 2.1 Board
- 10 columns x 20 rows grid
- Blocks spawn at the top center (columns 4-6, rows 0-1)
- Game over when a new block cannot spawn

### 2.2 Tetrominoes (7 types)
| Name | Shape | Color |
|------|-------|-------|
| I | 4-in-a-row | Cyan |
| O | 2x2 square | Yellow |
| T | T-shape | Purple |
| S | S-shape (right skew) | Green |
| Z | Z-shape (left skew) | Red |
| J | J-shape | Blue |
| L | L-shape | Orange |

### 2.3 Movement
- **Left/Right Arrow**: Move horizontally
- **Down Arrow**: Soft drop (accelerate)
- **Up Arrow**: Rotate clockwise
- **Space**: Hard drop (instant)
- **P**: Pause/Resume
- **R**: Restart (game over state only)

### 2.4 Line Clear
- A fully filled row is cleared
- Multiple rows can be cleared simultaneously (1-4 rows)
- Blocks above cleared rows fall down

### 2.5 Scoring
| Action | Points |
|--------|--------|
| Single (1 line) | 100 x level |
| Double (2 lines) | 300 x level |
| Triple (3 lines) | 500 x level |
| Tetris (4 lines) | 800 x level |
| Soft drop | 1 per cell |
| Hard drop | 2 per cell |

### 2.6 Level System
- Start at Level 1
- Level up every 10 lines cleared
- Drop speed increases each level
- Speed formula: `max(100, 1000 - (level - 1) * 80)` ms per tick

---

## 3. UI Layout

```
+-------------------------------+
|         TETRIS                |
+-------------------+-----------+
|                   | SCORE     |
|                   |  00000    |
|                   |           |
|   10x20 BOARD    | LEVEL     |
|                   |  01       |
|                   |           |
|                   | LINES     |
|                   |  000      |
|                   |           |
|                   | NEXT      |
|                   | [preview] |
|                   |           |
+-------------------+-----------+
|   CONTROLS INFO               |
+-------------------------------+
```

### 3.1 Screens
1. **Start Screen**: Title + "Press ENTER to Start"
2. **Game Screen**: Board + Score panel + Next piece preview
3. **Pause Overlay**: "PAUSED" text overlay
4. **Game Over Overlay**: Final score + "Press R to Restart"

---

## 4. Technical Architecture

### 4.1 File Structure
```
Project_Claude_1/
  index.html          # Entry point
  css/
    style.css         # Layout and styling
  js/
    constants.js      # Board size, colors, shapes, key codes
    tetromino.js      # Tetromino class (shape, rotation, position)
    board.js          # Board class (grid, collision, line clear)
    game.js           # Game loop, state management, scoring
    renderer.js       # Canvas rendering (board, pieces, UI)
    input.js          # Keyboard input handler
    main.js           # Initialization, screen management
```

### 4.2 Core Classes

#### `Tetromino`
- `type`: I, O, T, S, Z, J, L
- `rotation`: 0-3 (4 states)
- `x, y`: position on board
- `getBlocks()`: returns occupied cells
- `rotate()`: clockwise rotation with wall kick

#### `Board`
- `grid[20][10]`: 2D array (0 = empty, color value = filled)
- `isValidPosition(tetromino)`: collision detection
- `place(tetromino)`: lock piece into grid
- `clearLines()`: remove full rows, return count
- `reset()`: clear entire board

#### `Game`
- `state`: start / playing / paused / gameover
- `score`, `level`, `lines`: statistics
- `currentPiece`, `nextPiece`: active and preview
- `update()`: tick logic (gravity drop)
- `handleInput(action)`: process player actions
- `spawnPiece()`: generate next tetromino (random bag)

#### `Renderer`
- `drawBoard()`: render grid cells
- `drawPiece()`: render active tetromino
- `drawGhost()`: render ghost piece (drop preview)
- `drawNextPiece()`: render next piece preview
- `drawUI()`: render score, level, lines
- `drawOverlay(text)`: pause/game over screen

#### `InputHandler`
- Keyboard event listener
- Key repeat handling (DAS: Delayed Auto Shift)
- Action mapping (key -> game action)

### 4.3 Game Loop
```
requestAnimationFrame loop:
  1. Process input queue
  2. Update game state (gravity timer)
  3. Render frame
  4. Repeat
```

### 4.4 Random Bag System
- Shuffle all 7 tetrominoes into a bag
- Draw pieces sequentially from the bag
- When bag is empty, generate a new shuffled bag
- Ensures fair distribution of pieces

---

## 5. Visual Design

### 5.1 Style
- Dark background (#1a1a2e)
- Grid lines visible but subtle (#333)
- Each tetromino has a distinct bright color
- Ghost piece: semi-transparent version of active piece
- Clean, retro-inspired aesthetic

### 5.2 Effects
- Line clear: brief flash animation
- Hard drop: brief landing effect
- Game over: board grays out

---

## 6. Implementation Phases

### Phase 1 - Core
- [ ] HTML/CSS layout with Canvas
- [ ] Board data structure and rendering
- [ ] Tetromino definitions and rotation
- [ ] Basic gravity and collision detection
- [ ] Piece placement and line clearing

### Phase 2 - Gameplay
- [ ] Scoring system
- [ ] Level progression and speed curve
- [ ] Next piece preview
- [ ] Ghost piece
- [ ] Random bag system

### Phase 3 - Polish
- [ ] Start/Pause/Game Over screens
- [ ] Keyboard input with DAS
- [ ] Line clear animation
- [ ] Responsive canvas sizing
- [ ] Wall kick for rotation near edges

---

## 7. Browser Compatibility

- Modern browsers (Chrome, Firefox, Edge, Safari)
- No external dependencies
- ES6+ JavaScript (modules)
- Responsive canvas (scales to window size)
