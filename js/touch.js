// =====================================================
// Touch controls — virtual joystick, camera drag, action buttons
// =====================================================
import { Input } from './input.js';

// ---------- Virtual Joystick ----------
class TouchJoystick {
  constructor(areaEl, baseEl, knobEl) {
    this.area = areaEl;
    this.base = baseEl;
    this.knob = knobEl;
    this.activeId = null;
    this.startX = 0;
    this.startY = 0;
    this.maxDist = 55;

    this.area.addEventListener('touchstart', this.onStart.bind(this), { passive: false });
    window.addEventListener('touchmove', this.onMove.bind(this), { passive: false });
    window.addEventListener('touchend', this.onEnd.bind(this));
    window.addEventListener('touchcancel', this.onEnd.bind(this));
  }

  onStart(e) {
    if (this.activeId !== null) return;
    e.preventDefault();
    e.stopPropagation();
    const t = e.changedTouches[0];
    this.activeId = t.identifier;
    // Center the joystick base on the touch point
    const rect = this.area.getBoundingClientRect();
    const localX = t.clientX - rect.left;
    const localY = t.clientY - rect.top;
    this.base.style.left = `${localX}px`;
    this.base.style.top = `${localY}px`;
    this.base.style.opacity = '1';
    this.startX = t.clientX;
    this.startY = t.clientY;
    this.knob.style.transform = 'translate(-50%, -50%)';
  }

  onMove(e) {
    if (this.activeId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.activeId) {
        e.preventDefault();
        const dx = t.clientX - this.startX;
        const dy = t.clientY - this.startY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, this.maxDist);
        const angle = Math.atan2(dy, dx);
        const cx = Math.cos(angle) * clamped;
        const cy = Math.sin(angle) * clamped;
        Input.touchAxis.x = cx / this.maxDist;
        Input.touchAxis.y = cy / this.maxDist;
        this.knob.style.transform = `translate(calc(-50% + ${cx}px), calc(-50% + ${cy}px))`;
      }
    }
  }

  onEnd(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === this.activeId) {
        this.activeId = null;
        Input.touchAxis.x = 0;
        Input.touchAxis.y = 0;
        this.knob.style.transform = 'translate(-50%, -50%)';
        this.base.style.opacity = '0.6';
      }
    }
  }
}

// ---------- Camera drag (anywhere not on UI) ----------
class TouchLook {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.activeId = null;
    this.lastX = 0;
    this.lastY = 0;

    canvasEl.addEventListener('touchstart', this.onStart.bind(this), { passive: false });
    window.addEventListener('touchmove', this.onMove.bind(this), { passive: false });
    window.addEventListener('touchend', this.onEnd.bind(this));
    window.addEventListener('touchcancel', this.onEnd.bind(this));
  }

  onStart(e) {
    if (this.activeId !== null) return;
    // Only accept touches that landed directly on the canvas
    if (e.target.id !== 'game-canvas') return;
    const t = e.changedTouches[0];
    this.activeId = t.identifier;
    this.lastX = t.clientX;
    this.lastY = t.clientY;
  }

  onMove(e) {
    if (this.activeId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.activeId) {
        Input.touchLookDelta.x += (t.clientX - this.lastX) * 1.6;
        Input.touchLookDelta.y += (t.clientY - this.lastY) * 1.6;
        this.lastX = t.clientX;
        this.lastY = t.clientY;
      }
    }
  }

  onEnd(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === this.activeId) {
        this.activeId = null;
      }
    }
  }
}

// ---------- Action buttons (set virtual keys while held) ----------
function bindHoldButton(el, virtualKey) {
  const onDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    Input.setVirtualKey(virtualKey, true);
    el.classList.add('pressed');
  };
  const onUp = (e) => {
    e.preventDefault();
    Input.setVirtualKey(virtualKey, false);
    el.classList.remove('pressed');
  };
  el.addEventListener('touchstart', onDown, { passive: false });
  el.addEventListener('touchend', onUp, { passive: false });
  el.addEventListener('touchcancel', onUp, { passive: false });
  // Also support mouse for desktop touch testing
  el.addEventListener('mousedown', onDown);
  el.addEventListener('mouseup', onUp);
  el.addEventListener('mouseleave', onUp);
}

// ---------- Setup ----------
export function setupTouchControls(canvasEl) {
  const joystickArea = document.getElementById('joystick-area');
  const joystickBase = document.getElementById('joystick-base');
  const joystickKnob = document.getElementById('joystick-knob');
  const btnAction = document.getElementById('btn-action');
  const btnJump = document.getElementById('btn-jump');
  const btnRun = document.getElementById('btn-run');

  if (!joystickArea) return;

  new TouchJoystick(joystickArea, joystickBase, joystickKnob);
  new TouchLook(canvasEl);

  // SPACE = jump / parachute / handbrake
  bindHoldButton(btnJump, ' ');
  // E = enter / exit vehicle
  bindHoldButton(btnAction, 'e');
  // SHIFT = run
  bindHoldButton(btnRun, 'shift');
}

export function showTouchUI(show) {
  const el = document.getElementById('touch-controls');
  if (!el) return;
  el.classList.toggle('hidden', !show);
}
