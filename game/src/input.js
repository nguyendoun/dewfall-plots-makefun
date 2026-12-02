// Mouse and keyboard: maps the pointer from the window to the 1280 x 720 logical screen, keeps
// track of where it is and whether it is held, and turns clicks and keys into controller commands.
// Holding the button and dragging waters (or sows) every plot the can passes over.
import { KEYS } from './config.js';
import { unlockAudio, toggleMute } from './audio.js';
import { plotAt } from './garden.js';

export function bindInput(canvas, game, view) {
  const pointer = { x: 640, y: 360, down: false, inside: false, lastPlot: null };

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * view.width, y: ((e.clientY - r.top) / r.height) * view.height };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    if (pointer.down && game.state.phase === 'day') {
      const plot = plotAt(game.state.plots, p.x, p.y);
      if (plot && plot !== pointer.lastPlot) {
        pointer.lastPlot = plot;
        game.clickAt(p.x, p.y);
      }
    }
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.down = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    pointer.lastPlot = plotAt(game.state.plots, p.x, p.y);
    game.clickAt(p.x, p.y);
  });
  window.addEventListener('pointerup', () => {
    pointer.down = false;
    pointer.lastPlot = null;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    const k = e.key;
    if (k === 'Backspace' && game.state.phase === 'title') {
      game.startFresh();
      e.preventDefault();
      return;
    }
    if (KEYS.sleep.includes(k) || (k === ' ' && game.state.phase !== 'day')) {
      game.proceed();
      e.preventDefault();
      return;
    }
    if (game.state.phase !== 'day') return;
    if (k >= '1' && k <= '5') game.seedByIndex(Number(k) - 1);
    const tool = KEYS.tools[k.toLowerCase()];
    if (tool) game.selectTool(tool);
    if (KEYS.refill.includes(k)) game.refill();
    if (KEYS.sell.includes(k)) game.sell();
    if (KEYS.mute.includes(k)) game.state.message = toggleMute() ? 'Sound off.' : 'Sound on.';
    if (k === ' ' && pointer.inside) {
      game.clickAt(pointer.x, pointer.y);
      e.preventDefault();
    }
  });

  return pointer;
}
