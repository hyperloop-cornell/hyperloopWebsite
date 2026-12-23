// Runs step() at a fixed 60 steps per second, whatever the display's refresh rate, while it returns true
// and `el` is on screen. Returns a function that starts it again.
const STEP = 1000 / 60;

export function animate(el, step, draw) {
  let frame = 0, last = 0, visible = false, active = true;

  function tick(now) {
    const steps = last ? Math.min(6, Math.round((now - last) / STEP)) : 1;
    if (steps) {
      last = last && steps < 6 ? last + steps * STEP : now;
      for (let i = 0; i < steps && active; i++) active = step();
      draw();
    }
    frame = active && visible ? requestAnimationFrame(tick) : 0;
  }
  const start = () => {
    active = true;
    if (!frame && visible) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  }, { rootMargin: "160px" }).observe(el);
  return start;
}
