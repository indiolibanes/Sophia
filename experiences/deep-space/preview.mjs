import { ActiveSceneClock } from '../../packages/core/active-scene-clock.mjs';
import { createInterlude, SHOT_SECONDS } from './scene.mjs';

const canvas = document.querySelector('canvas');
const play = document.querySelector('[data-play]');
const seek = document.querySelector('[data-seek]');
const state = document.querySelector('[data-state]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const ctx = canvas.getContext('2d', { alpha: false });

if (ctx) {
  let renderer;
  let compact;
  let width = 0;
  let height = 0;
  let current = reducedMotion.matches ? 7 : 0;
  const clock = new ActiveSceneClock();
  let offset = 0;
  let request = null;
  let playing = false;
  let visible = true;
  let previousDraw = null;

  function draw() {
    renderer?.(width, height, current);
    seek.value = String(current);
  }

  function stop() {
    playing = false;
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    previousDraw = null;
    play.textContent = current >= SHOT_SECONDS ? 'Replay' : 'Play';
  }

  function tick(now) {
    request = null;
    if (!playing || document.hidden || !visible || reducedMotion.matches) {
      stop();
      return;
    }
    current = Math.min(SHOT_SECONDS, offset + clock.read(now));
    if (previousDraw === null || now - previousDraw >= 31 || current >= SHOT_SECONDS) {
      draw();
      previousDraw = now;
    }
    if (current >= SHOT_SECONDS) stop();
    else request = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    width = Math.max(1, Math.round(canvas.clientWidth));
    height = Math.max(1, Math.round(canvas.clientHeight));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const nextCompact = width < 640 || !!navigator.connection?.saveData;
    if (nextCompact !== compact) {
      compact = nextCompact;
      renderer = createInterlude(ctx, compact);
    }
    draw();
  }

  function setMotionPreference() {
    stop();
    play.disabled = reducedMotion.matches;
    state.textContent = reducedMotion.matches ? 'Reduced motion is on. Scrub to review stills.' : '';
  }

  play.disabled = false;
  seek.disabled = false;
  play.addEventListener('click', () => {
    if (playing) {
      stop();
      return;
    }
    if (current >= SHOT_SECONDS) current = 0;
    offset = current;
    clock.start(performance.now());
    playing = true;
    play.textContent = 'Pause';
    request = requestAnimationFrame(tick);
  });
  seek.addEventListener('input', () => {
    stop();
    current = Number(seek.value);
    draw();
    if (current === SHOT_SECONDS) play.textContent = 'Replay';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  reducedMotion.addEventListener('change', setMotionPreference);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) stop();
    }).observe(canvas);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();
  setMotionPreference();
  canvas.dataset.ready = 'true';
} else {
  state.textContent = 'The visual preview requires a browser with Canvas support.';
}
