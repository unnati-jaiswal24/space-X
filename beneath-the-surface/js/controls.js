// controls.js
const Keys = {
    W: false, A: false, S: false, D: false,
    Up: false, Left: false, Down: false, Right: false,
    Num8: false, Num4: false, Num5: false, Num6: false, Num0: false,
    Q: false, E: false, Shift: false, Space: false, Esc: false
};

const Mouse = { x: 0, y: 0, leftDown: false, rightDown: false };

window.addEventListener('keydown', (e) => updateKey(e.code, true));
window.addEventListener('keyup', (e) => updateKey(e.code, false));
window.addEventListener('mousemove', (e) => {
    Mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    Mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
window.addEventListener('mousedown', (e) => {
    if (e.button === 0) Mouse.leftDown = true;
});
window.addEventListener('mouseup', (e) => {
    if (e.button === 0) Mouse.leftDown = false;
});

function updateKey(code, state) {
    if (code === 'KeyW') Keys.W = state;
    if (code === 'KeyA') Keys.A = state;
    if (code === 'KeyS') Keys.S = state;
    if (code === 'KeyD') Keys.D = state;
    if (code === 'ArrowUp') Keys.Up = state;
    if (code === 'ArrowLeft') Keys.Left = state;
    if (code === 'ArrowDown') Keys.Down = state;
    if (code === 'ArrowRight') Keys.Right = state;
    if (code === 'Numpad8') Keys.Num8 = state;
    if (code === 'Numpad4') Keys.Num4 = state;
    if (code === 'Numpad5') Keys.Num5 = state;
    if (code === 'Numpad6') Keys.Num6 = state;
    if (code === 'Numpad0') Keys.Num0 = state;
    if (code === 'KeyQ') Keys.Q = state;
    if (code === 'KeyE') Keys.E = state;
    if (code === 'ShiftLeft' || code === 'ShiftRight') Keys.Shift = state;
    if (code === 'Space') Keys.Space = state;
    if (code === 'Escape' && state) { Keys.Esc = true; window.dispatchEvent(new Event('togglePause')); }
}
