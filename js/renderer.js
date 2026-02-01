// ============================================
// renderer.js - Canvas Rendering
// ============================================

class Renderer {
    constructor(boardCanvas, nextCanvas) {
        this.boardCanvas = boardCanvas;
        this.nextCanvas = nextCanvas;
        this.ctx = boardCanvas.getContext('2d');
        this.nextCtx = nextCanvas.getContext('2d');

        // Set canvas sizes
        this.boardCanvas.width = BOARD_WIDTH;
        this.boardCanvas.height = BOARD_HEIGHT;
        this.nextCanvas.width = NEXT_CANVAS_SIZE;
        this.nextCanvas.height = NEXT_CANVAS_SIZE;
    }

    /**
     * Clear the board canvas
     */
    clearBoard() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    }

    /**
     * Draw the grid lines
     */
    drawGrid() {
        this.ctx.strokeStyle = '#252540';
        this.ctx.lineWidth = 0.5;

        for (let r = 0; r <= ROWS; r++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, r * BLOCK_SIZE);
            this.ctx.lineTo(BOARD_WIDTH, r * BLOCK_SIZE);
            this.ctx.stroke();
        }

        for (let c = 0; c <= COLS; c++) {
            this.ctx.beginPath();
            this.ctx.moveTo(c * BLOCK_SIZE, 0);
            this.ctx.lineTo(c * BLOCK_SIZE, BOARD_HEIGHT);
            this.ctx.stroke();
        }
    }

    /**
     * Draw a single block at grid position
     */
    drawBlock(ctx, x, y, color, size, ghost = false) {
        const px = x * size;
        const py = y * size;
        const inset = 1;

        if (ghost) {
            ctx.fillStyle = COLORS.ghost;
            ctx.fillRect(px + inset, py + inset, size - inset * 2, size - inset * 2);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + inset, py + inset, size - inset * 2, size - inset * 2);
            return;
        }

        // Main fill
        ctx.fillStyle = color;
        ctx.fillRect(px + inset, py + inset, size - inset * 2, size - inset * 2);

        // Highlight (top-left)
        ctx.fillStyle = COLORS.highlight;
        ctx.fillRect(px + inset, py + inset, size - inset * 2, 3);
        ctx.fillRect(px + inset, py + inset, 3, size - inset * 2);

        // Shadow (bottom-right)
        ctx.fillStyle = COLORS.border;
        ctx.fillRect(px + inset, py + size - inset - 3, size - inset * 2, 3);
        ctx.fillRect(px + size - inset - 3, py + inset, 3, size - inset * 2);
    }

    /**
     * Draw the locked blocks on the board
     */
    drawLockedBlocks(board) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (board.grid[r][c] !== 0) {
                    // Check if this row is being cleared (flash effect)
                    if (board.clearingRows.includes(r)) {
                        const flash = Math.sin(board.clearAnimTimer / FLASH_DURATION * Math.PI * 3);
                        if (flash > 0) {
                            this.ctx.fillStyle = '#ffffff';
                            this.ctx.fillRect(
                                c * BLOCK_SIZE + 1,
                                r * BLOCK_SIZE + 1,
                                BLOCK_SIZE - 2,
                                BLOCK_SIZE - 2
                            );
                        } else {
                            this.drawBlock(this.ctx, c, r, board.grid[r][c], BLOCK_SIZE);
                        }
                    } else {
                        this.drawBlock(this.ctx, c, r, board.grid[r][c], BLOCK_SIZE);
                    }
                }
            }
        }
    }

    /**
     * Draw the active tetromino
     */
    drawActivePiece(tetromino) {
        if (!tetromino) return;
        const color = COLORS[tetromino.type];
        const blocks = tetromino.getBlocks();
        for (const block of blocks) {
            if (block.y >= 0) {
                this.drawBlock(this.ctx, block.x, block.y, color, BLOCK_SIZE);
            }
        }
    }

    /**
     * Draw the ghost piece (drop preview)
     */
    drawGhostPiece(tetromino, board) {
        if (!tetromino) return;
        const ghostY = tetromino.getGhostY(board);
        if (ghostY === tetromino.y) return; // Don't draw if at same position

        const ghost = tetromino.clone();
        ghost.y = ghostY;
        const blocks = ghost.getBlocks();
        for (const block of blocks) {
            if (block.y >= 0) {
                this.drawBlock(this.ctx, block.x, block.y, null, BLOCK_SIZE, true);
            }
        }
    }

    /**
     * Draw the next piece preview
     */
    drawNextPiece(type) {
        this.nextCtx.clearRect(0, 0, NEXT_CANVAS_SIZE, NEXT_CANVAS_SIZE);

        if (!type) return;

        const shape = SHAPES[type][0]; // Default rotation
        const color = COLORS[type];

        // Calculate offset to center the piece
        let minC = 4, maxC = 0, minR = 4, maxR = 0;
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (shape[r][c]) {
                    minC = Math.min(minC, c);
                    maxC = Math.max(maxC, c);
                    minR = Math.min(minR, r);
                    maxR = Math.max(maxR, r);
                }
            }
        }

        const pieceW = (maxC - minC + 1) * NEXT_BLOCK_SIZE;
        const pieceH = (maxR - minR + 1) * NEXT_BLOCK_SIZE;
        const offsetX = (NEXT_CANVAS_SIZE - pieceW) / 2 - minC * NEXT_BLOCK_SIZE;
        const offsetY = (NEXT_CANVAS_SIZE - pieceH) / 2 - minR * NEXT_BLOCK_SIZE;

        this.nextCtx.save();
        this.nextCtx.translate(offsetX, offsetY);

        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (shape[r][c]) {
                    this.drawBlock(this.nextCtx, c, r, color, NEXT_BLOCK_SIZE);
                }
            }
        }

        this.nextCtx.restore();
    }

    /**
     * Draw overlay text (start, pause, game over)
     */
    drawOverlay(lines) {
        // Darken background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        const centerX = BOARD_WIDTH / 2;
        const centerY = BOARD_HEIGHT / 2;

        lines.forEach((line, i) => {
            this.ctx.font = line.font || 'bold 24px "Segoe UI", Arial';
            this.ctx.fillStyle = line.color || '#ffffff';
            this.ctx.fillText(line.text, centerX, centerY + (i - (lines.length - 1) / 2) * 40);
        });
    }

    /**
     * Draw game over effect (gray out board)
     */
    drawGameOverBoard(board) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (board.grid[r][c] !== 0) {
                    const px = c * BLOCK_SIZE;
                    const py = r * BLOCK_SIZE;
                    this.ctx.fillStyle = '#4a4a5a';
                    this.ctx.fillRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
                    this.ctx.fillStyle = 'rgba(255,255,255,0.08)';
                    this.ctx.fillRect(px + 1, py + 1, BLOCK_SIZE - 2, 3);
                }
            }
        }
    }

    /**
     * Full render pass for playing state
     */
    renderPlaying(board, currentPiece, nextType) {
        this.clearBoard();
        this.drawGrid();
        this.drawLockedBlocks(board);
        this.drawGhostPiece(currentPiece, board);
        this.drawActivePiece(currentPiece);
        this.drawNextPiece(nextType);
    }

    /**
     * Render start screen
     */
    renderStartScreen() {
        this.clearBoard();
        this.drawGrid();
        this.drawOverlay([
            { text: 'TETRIS', font: 'bold 42px "Segoe UI", Arial', color: '#00d4ff' },
            { text: 'Press ENTER to Start', font: '18px "Segoe UI", Arial', color: '#7b8ab8' }
        ]);
        this.nextCtx.clearRect(0, 0, NEXT_CANVAS_SIZE, NEXT_CANVAS_SIZE);
    }

    /**
     * Render pause overlay
     */
    renderPauseOverlay() {
        this.drawOverlay([
            { text: 'PAUSED', font: 'bold 36px "Segoe UI", Arial', color: '#ffd700' },
            { text: 'Press P to Resume', font: '16px "Segoe UI", Arial', color: '#7b8ab8' }
        ]);
    }

    /**
     * Render game over overlay
     */
    renderGameOver(board, score) {
        this.clearBoard();
        this.drawGrid();
        this.drawGameOverBoard(board);
        this.drawOverlay([
            { text: 'GAME OVER', font: 'bold 36px "Segoe UI", Arial', color: '#ff1744' },
            { text: `Score: ${score}`, font: 'bold 24px "Segoe UI", Arial', color: '#ffffff' },
            { text: 'Press R to Restart', font: '16px "Segoe UI", Arial', color: '#7b8ab8' }
        ]);
        this.nextCtx.clearRect(0, 0, NEXT_CANVAS_SIZE, NEXT_CANVAS_SIZE);
    }

    /**
     * Update the UI elements
     */
    updateUI(score, level, lines) {
        document.getElementById('score').textContent = score;
        document.getElementById('level').textContent = level;
        document.getElementById('lines').textContent = lines;
    }
}
