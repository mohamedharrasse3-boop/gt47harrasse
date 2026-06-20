// =====================================================
// Input Manager — keyboard + mouse
// =====================================================

class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.mouseDelta = { x: 0, y: 0 };
    this.locked = false;

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!this.keys.has(k)) this.justPressed.add(k);
      this.keys.add(k);
      // prevent scroll on space/arrows during gameplay
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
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

    // prevent right-click context menu over canvas
    window.addEventListener('contextmenu', (e) => {
      if (e.target.id === 'game-canvas') e.preventDefault();
    });
  }

  isDown(key) { return this.keys.has(key.toLowerCase()); }

  wasPressed(key) { return this.justPressed.has(key.toLowerCase()); }

  consumeMouse() {
    const dx = this.mouseDelta.x;
    const dy = this.mouseDelta.y;
    this.mouseDelta.x = 0;
    this.mouseDelta.y = 0;
    return { x: dx, y: dy };
  }

  endFrame() { this.justPressed.clear(); }
}

export const Input = new InputManager();
