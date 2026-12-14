// A new stroke costs less travel than continuing one. Once the finger lifts,
// decaying deltas cannot queue a delayed advance into the next project.
export function createProjectWheel() {
  let direction, last, switched, distance, peak, prior;
  function reset() {
    direction = distance = peak = prior = 0;
    last = switched = -Infinity;
  }
  reset();
  function step(pixels, now) {
    if (!Number.isFinite(pixels) || Math.abs(pixels) < 1) return 0;
    const sign = Math.sign(pixels);
    const amount = Math.min(140, Math.abs(pixels));
    const gap = now - last;
    const newStroke = gap > 155 || direction !== sign ||
      (now - switched > 100 && amount >= 14 && amount > prior * 2 && prior < peak * .4);
    if (newStroke) reset();
    direction = sign;
    last = now;
    const first = switched === -Infinity;
    const fading = !first && amount < peak * .45 && amount <= prior + 1;
    const notch = !first && gap > 55 && amount >= 32 && Math.abs(prior - amount) < 1;
    peak = Math.max(peak, amount);
    prior = amount;
    if (fading) {
      distance = 0;
      return 0;
    }
    distance += amount;
    // Bound the speed of a sustained sweep, without slowing the first response.
    const threshold = first || notch ? 32 : 180;
    const delay = notch ? 70 : amount >= 45 ? 110 : 205;
    if (distance < threshold || now - switched < delay) return 0;
    distance = 0;
    switched = now;
    return sign;
  }
  return { step, reset };
}
