// ============================================
// tetromino.js - Tetromino Class
// ============================================

class Tetromino {
    constructor(type) {
        this.type = type;
        this.rotation = 0;
        this.x = 3; // Spawn position (centered)
        this.y = 0;
    }

    /**
     * Get the current shape matrix based on rotation
     */
    getShape() {
        return SHAPES[this.type][this.rotation];
    }

    /**
     * Get all occupied cell positions on the board
     * Returns array of {x, y} objects
     */
    getBlocks() {
        const shape = this.getShape();
        const blocks = [];
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (shape[row][col]) {
                    blocks.push({
                        x: this.x + col,
                        y: this.y + row
                    });
                }
            }
        }
        return blocks;
    }

    /**
     * Create a clone of this tetromino
     */
    clone() {
        const copy = new Tetromino(this.type);
        copy.rotation = this.rotation;
        copy.x = this.x;
        copy.y = this.y;
        return copy;
    }

    /**
     * Move the piece by dx, dy
     */
    move(dx, dy) {
        this.x += dx;
        this.y += dy;
    }

    /**
     * Rotate clockwise, return new rotation index
     */
    getNextRotation() {
        return (this.rotation + 1) % 4;
    }

    /**
     * Apply rotation
     */
    rotateCW() {
        this.rotation = this.getNextRotation();
    }

    /**
     * Get wall kick tests for the current rotation transition
     */
    getWallKicks() {
        const from = this.rotation;
        const to = this.getNextRotation();
        const key = `${from}>${to}`;
        if (this.type === 'I') {
            return WALL_KICKS.I[key] || [[0, 0]];
        }
        return WALL_KICKS.normal[key] || [[0, 0]];
    }

    /**
     * Calculate the ghost (hard drop preview) Y position
     */
    getGhostY(board) {
        let ghostY = this.y;
        const test = this.clone();
        while (true) {
            test.y = ghostY + 1;
            if (!board.isValidPosition(test)) {
                break;
            }
            ghostY++;
        }
        return ghostY;
    }
}

// ============================================
// Bag Randomizer — 7-bag system
// ============================================

class BagRandomizer {
    constructor() {
        this.bag = [];
    }

    /**
     * Get next piece type from the bag
     */
    next() {
        if (this.bag.length === 0) {
            this.bag = this._generateBag();
        }
        return this.bag.pop();
    }

    /**
     * Peek at the next piece type without consuming it
     */
    peek() {
        if (this.bag.length === 0) {
            this.bag = this._generateBag();
        }
        return this.bag[this.bag.length - 1];
    }

    /**
     * Generate a shuffled bag of all 7 piece types
     */
    _generateBag() {
        const bag = [...PIECE_TYPES];
        // Fisher-Yates shuffle
        for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        return bag;
    }

    /**
     * Reset the bag
     */
    reset() {
        this.bag = [];
    }
}
