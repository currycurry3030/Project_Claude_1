// ============================================
// input.js - Keyboard Input Handler with DAS
// ============================================

class InputHandler {
    constructor() {
        // Action callbacks
        this.onAction = null; // function(action)

        // Key states
        this.keys = {};
        this.dasTimers = {};
        this.dasActive = {};

        // Key -> Action mapping
        this.keyMap = {
            'ArrowLeft':  'left',
            'ArrowRight': 'right',
            'ArrowDown':  'softDrop',
            'ArrowUp':    'rotate',
            ' ':          'hardDrop',
            'p':          'pause',
            'P':          'pause',
            'r':          'restart',
            'R':          'restart',
            'Enter':      'start'
        };

        // Keys that support DAS (auto-repeat)
        this.dasKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowDown']);

        // Bind events
        this._onKeyDown = this._onKeyDown.bind(this);
        this._onKeyUp = this._onKeyUp.bind(this);

        document.addEventListener('keydown', this._onKeyDown);
        document.addEventListener('keyup', this._onKeyUp);
    }

    /**
     * Handle keydown
     */
    _onKeyDown(e) {
        const action = this.keyMap[e.key];
        if (!action) return;

        e.preventDefault();

        // Prevent key repeat for non-DAS keys
        if (this.keys[e.key]) {
            return;
        }

        this.keys[e.key] = true;

        // Fire action immediately
        if (this.onAction) {
            this.onAction(action);
        }

        // Start DAS timer for supported keys
        if (this.dasKeys.has(e.key)) {
            this.dasTimers[e.key] = DAS_DELAY;
            this.dasActive[e.key] = false;
        }
    }

    /**
     * Handle keyup
     */
    _onKeyUp(e) {
        this.keys[e.key] = false;
        delete this.dasTimers[e.key];
        delete this.dasActive[e.key];
    }

    /**
     * Update DAS timers — call each frame with delta time
     */
    update(dt) {
        for (const key of this.dasKeys) {
            if (!this.keys[key]) continue;

            const action = this.keyMap[key];
            if (!action) continue;

            this.dasTimers[key] -= dt;

            if (this.dasTimers[key] <= 0) {
                if (this.onAction) {
                    this.onAction(action);
                }
                // After initial delay, use repeat rate
                this.dasTimers[key] = DAS_REPEAT;
                this.dasActive[key] = true;
            }
        }
    }

    /**
     * Reset all key states
     */
    reset() {
        this.keys = {};
        this.dasTimers = {};
        this.dasActive = {};
    }

    /**
     * Cleanup event listeners
     */
    destroy() {
        document.removeEventListener('keydown', this._onKeyDown);
        document.removeEventListener('keyup', this._onKeyUp);
    }
}
