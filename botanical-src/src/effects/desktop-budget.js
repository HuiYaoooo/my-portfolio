// Change the cost of secondary passes before touching the foreground buffer.
// The two top profiles use the same full-resolution colour and depth targets.
const levels = [
  {name:'light',    skyHz:8,  skyPixels:640000,  mirrorHz:8,  mirror:384,  taps:8,  pixels:2800000},
  {name:'efficient',skyHz:12, skyPixels:1100000, mirrorHz:12, mirror:512,  taps:12, pixels:4400000},
  {name:'balanced', skyHz:16, skyPixels:2000000, mirrorHz:20, mirror:768,  taps:24, pixels:6000000},
  {name:'full',     skyHz:24, skyPixels:2000000, mirrorHz:30, mirror:1024, taps:24, pixels:6000000},
];

export function desktopPixelRatio(profile, width, height, dpr, maxSize) {
  return Math.min(dpr, 1.8, Math.sqrt(profile.pixels / (width * height)),
    maxSize / Math.max(width, height));
}

// Keep the decision local and reversible. Ignore startup, hidden tabs and
// navigation via reset(). A single long frame must not flip quality levels.
export function createDesktopBudget({hardwareConcurrency, deviceMemory} = {}) {
  let level = hardwareConcurrency <= 4 || deviceMemory <= 4 ? 2 : 3;
  let start, frames, previousSlow, stable, lastUpgrade = -Infinity, retryAt = 0;
  function reset() {
    start = null;
    frames = 0;
    previousSlow = null;
    stable = 0;
  }
  reset();
  return {
    get profile() { return levels[level]; },
    reset,
    sample(now) {
      if (start === null) { start = now; return false; }
      frames++;
      if (now - start < 1500) return false;
      const fps = frames * 1000 / (now - start);
      start = now;
      frames = 0;
      const target = fps < 25 ? 0 : fps < 40 ? 1 : fps < 55 ? 2 : 3;
      stable = fps >= 57 ? stable + 1 : 0;
      if (target < level && previousSlow !== null) {
        // Both intervals must justify the drop. Back off if an upgrade
        // immediately made this device stutter again.
        level = Math.max(target, previousSlow);
        if (now - lastUpgrade < 8000) retryAt = now + 45000;
      } else if (level < 3 && stable >= 5 && now >= retryAt) {
        level++;
        lastUpgrade = now;
      } else {
        previousSlow = target < level ? target : null;
        return false;
      }
      reset();
      return true;
    },
  };
}
