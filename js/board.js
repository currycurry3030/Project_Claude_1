// ============================================
// board.js - Board Class
// ============================================

class Board {
    constructor() {
        this.grid = this._createEmptyGrid();
        this.clearingRows = [];       // Rows currently being cleared (for animation)
        this.clearAnimTimer = 0;      // Animation timer
        this.isAnimating = false;     // Whether line clear animation is active
    }

    /**
     * Create an empty grid (ROWS x COLS)
     * 0 = empty, string = color of locked piece
     */
    _createEmptyGrid() {
        const grid = [];
        for (let r = 0; r < ROWS; r++) {
            grid.push(new Array(COLS).fill(0));
        }
        return grid;
    }

    /**
     * Reset the board
     */
    reset() {
        this.grid = this._createEmptyGrid();
        this.clearingRows = [];
        this.clearAnimTimer = 0;
        this.isAnimating = false;
    }

    /**
     * Check if a tetromino is in a valid position
     */
    isValidPosition(tetromino) {
        const blocks = tetromino.getBlocks();
        for (const block of blocks) {
            // Out of bounds
            if (block.x < 0 || block.x >= COLS || block.y >= ROWS) {
                return false;
            }
            // Above the board is okay (for spawning)
            if (block.y < 0) {
                continue;
            }
            // Collision with locked piece
            if (this.grid[block.y][block.x] !== 0) {
                return false;
            }
        }
        return true;
    }

    /**
     * Lock a tetromino into the grid
     */
    place(tetromino) {
        const color = COLORS[tetromino.type];
        const blocks = tetromino.getBlocks();
        for (const block of blocks) {
            if (block.y >= 0 && block.y < ROWS && block.x >= 0 && block.x < COLS) {
                this.grid[block.y][block.x] = color;
            }
        }
    }

    /**
     * Find and clear completed lines
     * Returns number of lines cleared
     */
    clearLines() {
        const fullRows = [];
        for (let r = 0; r < ROWS; r++) {
            if (this.grid[r].every(cell => cell !== 0)) {
                fullRows.push(r);
            }
        }

        if (fullRows.length > 0) {
            this.clearingRows = fullRows;
            this.isAnimating = true;
            this.clearAnimTimer = LINE_CLEAR_DURATION;
        }

        return fullRows.length;
    }

    /**
     * Actually remove the cleared rows and shift down
     * Called after animation finishes
     */
    finishClearLines() {
        // Sort descending so we remove from bottom up
        const rows = [...this.clearingRows].sort((a, b) => b - a);
        for (const r of rows) {
            this.grid.splice(r, 1);
            this.grid.unshift(new Array(COLS).fill(0));
        }
        this.clearingRows = [];
        this.isAnimating = false;
        this.clearAnimTimer = 0;
    }

    /**
     * Update animation timer
     * Returns true if animation just finished
     */
    updateAnimation(dt) {
        if (!this.isAnimating) return false;
        this.clearAnimTimer -= dt;
        if (this.clearAnimTimer <= 0) {
            this.finishClearLines();
            return true;
        }
        return false;
    }

}
