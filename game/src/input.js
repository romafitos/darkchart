// input.js — keyboard + mouse, remap-safe. The game reads a single
// `keys` set each fixed step; this file only tracks what is held and what
// was just pressed (edge-triggered actions like ping and jump commit).
export function newInput() {
  return {
    keys: new Set(), pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false, down: false },
  };
}
export function attachInput(input, canvas) {
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key))
      e.preventDefault();
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
  };
  const up = (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    input.keys.delete(k);
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouse.down = true; input.mouse.clicked = true;
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}
// Held keys, for movement: arrows or WASD.
export function moveInput(input) {
  return {
    thrust: input.keys.has('ArrowUp') || input.keys.has('w'),
    left: input.keys.has('ArrowLeft') || input.keys.has('a'),
    right: input.keys.has('ArrowRight') || input.keys.has('d'),
    down: input.keys.has('ArrowDown') || input.keys.has('s'),
    sample: input.keys.has(' '),
  };
}
// Edge-triggered: true only on the frame the key went down.
export function wasPressed(input, key) {
  return input.pressed.has(key);
}
// Clear the pressed set at the end of each frame.
export function endFrameInput(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
// Drive-mode keys 1-6.
export function driveKeyPressed(input) {
  for (let i = 1; i <= 6; i++)
    if (input.pressed.has(String(i))) return i;
  return 0;
}
