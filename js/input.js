// =====================================================
// Input Manager — keyboard + mouse + touch (unified)
// =====================================================

class InputManager {
  constructor() {
    this.keys = new Set();           // physical keyboard
    this.virtualKeys = new Set();    // touch buttons set this
    this.justPressed = new Set();
    this.justReleased = new Set();

    this.mouseDelta = { x: 0, y: 0 };
    this.touchLookDelta = { x: 0, y: 0 };
    this.touchAxis = { x: 0, y: 0 };  // joystick (-1..1)

    this.locked = false;
    this.paused = false;

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!this.keys.has(k)) this.justPressed.add(k);
      this.keys.add(k);
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      this.justReleased.add(k);
    });

    window.addEventListener('mousemove', (e) => {
      if (this.locked) {
        this.mouseDelta.x += e.movementX;
        this.mouseDelta.y += e.movementY;
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement !== null;
    });

    window.addEventListener('contextmenu', (e) => {
      if (e.target.id === 'game-canvas') e.preventDefault();
    });
  }

  isDown(key) {
    const k = key.toLowerCase();
    if (this.keys.has(k)) return true;
    if (this.virtualKeys.has(k)) return true;
    // Joystick maps to WASD
    if (k === 'w' && this.touchAxis.y < -0.25) return true;
    if (k === 's' && this.touchAxis.y > 0.25) return true;
    if (k === 'a' && this.touchAxis.x < -0.25) return true;
    if (k === 'd' && this.touchAxis.x > 0.25) return true;
    return false;
  }

  wasPressed(key) { return this.justPressed.has(key.toLowerCase()); }

  consumeMouse() {
    const dx = this.mouseDelta.x + this.touchLookDelta.x;
    const dy = this.mouseDelta.y + this.touchLookDelta.y;
    this.mouseDelta.x = this.mouseDelta.y = 0;
    this.touchLookDelta.x = this.touchLookDelta.y = 0;
    return { x: dx, y: dy };
  }

  setVirtualKey(key, on) {
    const k = key.toLowerCase();
    if (on) {
      if (!this.virtualKeys.has(k)) this.justPressed.add(k);
      this.virtualKeys.add(k);
    } else {
      this.virtualKeys.delete(k);
    }
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
  }
}

export const Input = new InputManager();

export const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
