// The phone composites the sky, optical focus and colour transform in one
// draw. Sample the depth attachment produced by the colour render so the
// botanical meshes don't have to be drawn a second time for depth.
export const mobileOptics = `
  #include <tonemapping_pars_fragment>
  uniform float uFocus, uGain;
  uniform vec2 uTexel;
  vec3 phoneColour(vec3 colour, float depth) {
    float z = -perspectiveDepthToViewZ(depth, .1, 90.);
    float outOfFocus = smoothstep(1.6, 5., abs(uFocus - z));
    if (outOfFocus > .01) {
      vec2 shift = uTexel * outOfFocus * 1.6;
      vec3 sum = colour * 2.;
      float weight = 2.;
      for (int i = 0; i < 4; i++) {
        vec2 uv = vUv + shift * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.);
        float sampleZ = -perspectiveDepthToViewZ(texture2D(tDepth, uv).r, .1, 90.);
        // Keep focused petal edges out of the blurred background.
        float accepted = step(z - 2., sampleZ);
        sum += texture2D(tDiffuse, uv).rgb * accepted;
        weight += accepted;
      }
      colour = sum / weight;
    }
    // The spatial mist still moves on its separate world-space planes.
    // Replace the additional per-fragment volume march with distance falloff.
    float mist = .26 * smoothstep(uFocus + 1., uFocus + 22., z);
    colour = mix(colour, vec3(.006, .016, .039), mist);
    colour *= 1. - .32 * smoothstep(.18, .84, length((vUv - .5) * vec2(1.1, .85)));
    return sRGBTransferOETF(vec4(ACESFilmicToneMapping(colour), 1.)).rgb;
  }
`;

// Keep UI text at CSS resolution. Only the live canvas, slow sky render
// and dim reflection scale down when the phone can't sustain its frame budget.
const levels = [
  { ratio: 1, skyPixels: 135000, skyHz: 5, mirror: 192, mirrorHz: 6, pollen: 24, ribbons: 2, breathHz: 10 },
  { ratio: 1.35, skyPixels: 230000, skyHz: 8, mirror: 256, mirrorHz: 10, pollen: 36, ribbons: 3, breathHz: 14 },
  { ratio: 1.65, skyPixels: 365000, skyHz: 12, mirror: 384, mirrorHz: 15, pollen: 48, ribbons: 4, breathHz: 20 },
];

export function createPhoneBudget() {
  let level = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4 ? 1 : 2;
  let start = 0, frames = 0, goodWindows = 0;
  function reset() { start = 0; frames = goodWindows = 0; }
  return {
    get profile() { return levels[level]; },
    reset,
    sample(now) {
      if (!start) { start = now; return false; }
      frames++;
      if (now - start < 1500) return false;
      const mean = (now - start) / frames;
      start = now;
      frames = 0;
      // Hysteresis avoids reallocating textures whenever a frame is missed.
      goodWindows = mean < 18 ? goodWindows + 1 : 0;
      if (level > 0 && mean > (level === 2 ? 22 : 28)) level--;
      else if (level < 2 && goodWindows >= 5) level++;
      else return false;
      goodWindows = 0;
      return true;
    },
  };
}
