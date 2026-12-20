// bilalgursen/liquid-glass @ eb79ea775ff7f099145a2731c4468dc756337fbf
// vendor/engine.js is engine.ts with types stripped via node:module (MIT).
import { getGlassEngine } from './vendor/engine.js';

const engine = getGlassEngine();
if (engine) document.querySelectorAll('.direction-button').forEach(mount);

function mount(button) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.setAttribute('aria-hidden', 'true');
  button.prepend(canvas);
  const view = {
    canvas, ctx, visible: true, dirty: true,
    step: () => false,
    drawn: () => button.classList.add('rendered'),
    lost: () => button.classList.remove('rendered'),
    lens() {
      const rect = button.getBoundingClientRect();
      const width = button.offsetWidth, height = button.offsetHeight;
      const active = button.classList.contains('active');
      return {
        left: -1, top: -1, width, height, unit: height / 120,
        cx: width / 2, cy: height / 2, hx: width / 2, hy: height / 2,
        radius: parseFloat(getComputedStyle(button).borderRadius), bodyX: 0,
        bevel: 14, shadow: 0, shadowSoftness: 20, shadowOffset: 0,
        strength: 1, color: active ? [0.72, 0.12, 0.08] : [0.94, 0.98, 1],
        surface: [0.86, 0.92, 0.98], edgeClear: 0.2, cursorLight: true,
        screenX: rect.left + rect.width / 2, screenY: rect.top + rect.height / 2
      };
    }
  };
  function refresh() {
    view.dirty = true;
    engine.wake();
  }
  new ResizeObserver(refresh).observe(button);
  new MutationObserver(refresh).observe(button, {attributeFilter: ['aria-pressed']});
  engine.add(view);
}
