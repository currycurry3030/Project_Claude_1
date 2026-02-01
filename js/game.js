// ============================================
// game.js - Game Logic & State Management
// ============================================

class Game {
    constructor(board, renderer, input) {
        this.board = board;
        this.renderer = renderer;
        this.input = input;

        // Game state
        this.state = STATE.START;
        this.score = 0;
        this.level = 1;
        this.lines = 0;

        // Pieces
        this.bag = new BagRandomizer();
        this.currentPiece = null;
        this.nextType = null;

        // Gravity
        this.gravityTimer = 0;
        this.lockDelay = 0;
        this.lockDelayMax = 500; // ms before auto-lock
        this.isLanding = false;

        // Pending line clear count (stored during animation)
        this.pendingLines = 0;

        // Timing
        this.lastTime = 0;

        // Wire input
        this.input.onAction = (action) => this.handleAction(action);
    }

    /**
     * Get current drop speed based on level
     */
    getSpeed() {
        return Math.max(MIN_SPEED, BASE_SPEED - (this.level - 1) * SPEED_DECREASE);
    }

    /**
     * Start a new game
     */
    start() {
        this.board.reset();
        this.bag.reset();
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gravityTimer = 0;
        this.lockDelay = 0;
        this.isLanding = false;
        this.pendingLines = 0;

        this.nextType = this.bag.next();
        this.spawnPiece();

        this.state = STATE.PLAYING;
        this.renderer.updateUI(this.score, this.level, this.lines);
    }

    /**
     * Spawn a new piece at the top
     */
    spawnPiece() {
        this.currentPiece = new Tetromino(this.nextType);
        this.nextType = this.bag.next();
        this.gravityTimer = 0;
        this.lockDelay = 0;
        this.isLanding = false;

        // Check if spawn position is valid
        if (!this.board.isValidPosition(this.currentPiece)) {
            // Try moving up one row
            this.currentPiece.y = -1;
            if (!this.board.isValidPosition(this.currentPiece)) {
                this.gameOver();
            }
        }
    }

    /**
     * Game over
     */
    gameOver() {
        this.state = STATE.GAMEOVER;
        this.currentPiece = null;
    }

    /**
     * Handle player action
     */
    handleAction(action) {
        switch (this.state) {
            case STATE.START:
                if (action === 'start') this.start();
                break;

            case STATE.PLAYING:
                if (this.board.isAnimating) return; // Block input during line clear
                this._handlePlayingAction(action);
                break;

            case STATE.PAUSED:
                if (action === 'pause') {
                    this.state = STATE.PLAYING;
                    this.input.reset(); // Reset DAS to prevent action burst on unpause
                }
                break;

            case STATE.GAMEOVER:
                if (action === 'restart' || action === 'start') this.start();
                break;
        }
    }

    /**
     * Handle actions during playing state
     */
    _handlePlayingAction(action) {
        if (!this.currentPiece) return;

        switch (action) {
            case 'left':
                this._movePiece(-1, 0);
                break;
            case 'right':
                this._movePiece(1, 0);
                break;
            case 'softDrop':
                this._softDrop();
                break;
            case 'hardDrop':
                this._hardDrop();
                break;
            case 'rotate':
                this._rotatePiece();
                break;
            case 'pause':
                this.state = STATE.PAUSED;
                break;
        }
    }

    /**
     * Move piece horizontally or vertically
     */
    _movePiece(dx, dy) {
        const test = this.currentPiece.clone();
        test.move(dx, dy);
        if (this.board.isValidPosition(test)) {
            this.currentPiece.move(dx, dy);
            // Reset lock delay if moved while landing
            if (this.isLanding && dy === 0) {
                this.lockDelay = 0;
            }
            return true;
        }
        return false;
    }

    /**
     * Soft drop — move down one, add score
     */
    _softDrop() {
        if (this._movePiece(0, 1)) {
            this.score += SOFT_DROP_SCORE;
            this.gravityTimer = 0; // Reset gravity timer
            this.renderer.updateUI(this.score, this.level, this.lines);
        }
    }

    /**
     * Hard drop — instant drop to bottom
     */
    _hardDrop() {
        let dropDistance = 0;
        while (this._movePiece(0, 1)) {
            dropDistance++;
        }
        this.score += dropDistance * HARD_DROP_SCORE;
        this.renderer.updateUI(this.score, this.level, this.lines);
        this._lockPiece();
    }

    /**
     * Rotate piece with wall kicks (SRS)
     */
    _rotatePiece() {
        const kicks = this.currentPiece.getWallKicks();
        const originalRotation = this.currentPiece.rotation;
        const nextRotation = this.currentPiece.getNextRotation();

        for (const [dx, dy] of kicks) {
            const test = this.currentPiece.clone();
            test.rotation = nextRotation;
            test.x += dx;
            test.y -= dy; // SRS uses inverted Y for kicks
            if (this.board.isValidPosition(test)) {
                this.currentPiece.rotation = nextRotation;
                this.currentPiece.x += dx;
                this.currentPiece.y -= dy;
                // Reset lock delay on successful rotation
                if (this.isLanding) {
                    this.lockDelay = 0;
                }
                return;
            }
        }
        // All kicks failed — no rotation
    }

    /**
     * Lock the current piece and handle line clears
     */
    _lockPiece() {
        this.board.place(this.currentPiece);
        this.currentPiece = null;

        const cleared = this.board.clearLines();
        if (cleared > 0) {
            this.pendingLines = cleared;
            // Score and level will be updated after animation
        } else {
            this.spawnPiece();
        }
    }

    /**
     * Update game state — called each frame
     */
    update(dt) {
        if (this.state !== STATE.PLAYING) return;

        // Update line clear animation
        if (this.board.isAnimating) {
            const animDone = this.board.updateAnimation(dt);
            if (animDone) {
                // Apply pending score
                this._applyLineScore(this.pendingLines);
                this.pendingLines = 0;
                this.spawnPiece();
            }
            return;
        }

        if (!this.currentPiece) return;

        // Check if piece is landing (can't move down)
        const testDown = this.currentPiece.clone();
        testDown.move(0, 1);
        const canMoveDown = this.board.isValidPosition(testDown);

        if (!canMoveDown) {
            // Piece is on the ground
            this.isLanding = true;
            this.lockDelay += dt;

            if (this.lockDelay >= this.lockDelayMax) {
                this._lockPiece();
            }
        } else {
            this.isLanding = false;
            this.lockDelay = 0;

            // Gravity
            this.gravityTimer += dt;
            if (this.gravityTimer >= this.getSpeed()) {
                this.gravityTimer = 0;
                this.currentPiece.move(0, 1);
            }
        }
    }

    /**
     * Apply score for cleared lines
     */
    _applyLineScore(count) {
        if (count <= 0) return;

        // Add score
        const points = SCORE_TABLE[count] || 0;
        this.score += points * this.level;

        // Add lines
        this.lines += count;

        // Level up
        const newLevel = Math.floor(this.lines / LINES_PER_LEVEL) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
        }

        this.renderer.updateUI(this.score, this.level, this.lines);
    }

    /**
     * Render the current state
     */
    render() {
        switch (this.state) {
            case STATE.START:
                this.renderer.renderStartScreen();
                break;

            case STATE.PLAYING:
                this.renderer.renderPlaying(
                    this.board,
                    this.currentPiece,
                    this.nextType
                );
                break;

            case STATE.PAUSED:
                // Render the board as-is then overlay
                this.renderer.renderPlaying(
                    this.board,
                    this.currentPiece,
                    this.nextType
                );
                this.renderer.renderPauseOverlay();
                break;

            case STATE.GAMEOVER:
                this.renderer.renderGameOver(this.board, this.score);
                break;
        }
    }

    /**
     * Main loop tick
     */
    tick(timestamp) {
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;

        // Clamp dt to avoid huge jumps
        const clampedDt = Math.min(dt, 100);

        // Only update DAS input during active play (not during animation, pause, etc.)
        if (this.state === STATE.PLAYING && !this.board.isAnimating) {
            this.input.update(clampedDt);
        }

        // Update game logic
        this.update(clampedDt);

        // Render
        this.render();

        // Continue loop
        requestAnimationFrame((t) => this.tick(t));
    }

    /**
     * Start the game loop
     */
    run() {
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.tick(t));
    }
}
