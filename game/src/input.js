// input.js — DELTA LINE v16: keyboard input (written fresh).
const keys = new Set();
export function initInput() {
  addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
}
export function readInput() {
  return {
    left: keys.has('ArrowLeft') || keys.has('KeyA'),
    right: keys.has('ArrowRight') || keys.has('KeyD'),
    up: keys.has('ArrowUp') || keys.has('KeyW'),
    down: keys.has('ArrowDown') || keys.has('KeyS'),
    throttleUp: keys.has('KeyR') || keys.has('Equal'),
    throttleDown: keys.has('KeyF') || keys.has('Minus'),
    anyFlight: keys.has('ArrowLeft') || keys.has('ArrowRight') || keys.has('ArrowUp') || keys.has('ArrowDown') || keys.has('KeyA') || keys.has('KeyD') || keys.has('KeyW') || keys.has('KeyS'),
  };
}
