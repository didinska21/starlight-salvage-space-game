// Held keyboard/pointer steering and single-use action queues in logical canvas coordinates.
import { FIELD } from './config.js';
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MAP = 4;
export const ACTION_UPGRADES = 8;
export const ACTION_LOG = 16;
export const ACTION_SCAN = 32;
export const ACTION_INTERACT = 64;
export const ACTION_JUMP = 128;
export const ACTION_RESTART = 256;
export const ACTION_RESCUE = 512;
export const ACTION_REFUEL = 1024;
export const ACTION_REPAIR = 2048;
export const ACTION_MUTE = 4096;
export const ACTION_NEXT = 8192;
export const ACTION_PREVIOUS = 16384;

const BINDINGS = {
  Space: ACTION_CONFIRM | ACTION_SCAN, Enter: ACTION_CONFIRM, KeyE: ACTION_SCAN,
  KeyP: ACTION_PAUSE, Escape: ACTION_PAUSE, KeyM: ACTION_MAP, KeyU: ACTION_UPGRADES,
  KeyL: ACTION_LOG, KeyF: ACTION_INTERACT, KeyJ: ACTION_JUMP, KeyR: ACTION_RESTART,
  KeyQ: ACTION_RESCUE, KeyT: ACTION_REFUEL, KeyH: ACTION_REPAIR, KeyV: ACTION_MUTE,
  ArrowRight: ACTION_NEXT, ArrowLeft: ACTION_PREVIOUS, BracketRight: ACTION_NEXT, BracketLeft: ACTION_PREVIOUS,
};

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let clicks = [];
  let choices = [];
  const pointer = { x: -1, y: -1, active: false };

  function locate(event) {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(box.width / FIELD.width, box.height / FIELD.height);
    pointer.x = (event.clientX - box.left - (box.width - FIELD.width * scale) / 2) / scale;
    pointer.y = (event.clientY - box.top - (box.height - FIELD.height * scale) / 2) / scale;
  }

  window.addEventListener('keydown', event => {
    if (BINDINGS[event.code] || /^(Key[WASD]|Arrow\w+|ShiftLeft|ShiftRight|Digit[1-9])$/.test(event.code)) {
      held.add(event.code);
      if (!event.repeat) {
        actions |= BINDINGS[event.code] || 0;
        if (/^Digit[1-9]$/.test(event.code)) choices.push(Number(event.code.slice(-1)) - 1);
      }
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => { held.clear(); pointer.active = false; });
  canvas.addEventListener('pointermove', locate);
  canvas.addEventListener('pointerdown', event => {
    locate(event);
    canvas.focus();
    pointer.active = true;
    clicks.push({ x: pointer.x, y: pointer.y });
    canvas.setPointerCapture?.(event.pointerId);
  });
  window.addEventListener('pointerup', () => { pointer.active = false; });
  canvas.addEventListener('contextmenu', event => event.preventDefault());

  return {
    pointer,
    sample(ship) {
      let x = Number(held.has('KeyD') || held.has('ArrowRight')) - Number(held.has('KeyA') || held.has('ArrowLeft'));
      let y = Number(held.has('KeyS') || held.has('ArrowDown')) - Number(held.has('KeyW') || held.has('ArrowUp'));
      if (!x && !y && pointer.active && pointer.x < 963 && pointer.y > 140 && pointer.y < 629) {
        const dx = pointer.x - ship.x;
        const dy = pointer.y - ship.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 20) { x = dx / distance; y = dy / distance; }
      }
      return { x, y, brake: held.has('ShiftLeft') || held.has('ShiftRight') };
    },
    cancelPointer() { pointer.active = false; },
    takeActions() { const value = actions; actions = 0; return value; },
    takeClicks() { const value = clicks; clicks = []; return value; },
    takeChoices() { const value = choices; choices = []; return value; },
  };
}
