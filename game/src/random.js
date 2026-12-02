// A small seeded random source (a 32-bit xorshift mix), so a season's weather and the screenshot
// scenes come out the same for the same seed.

export function makeRandom(seed) {
  let s = (seed >>> 0) ^ 0x9e3779b9;
  if (s === 0) s = 0x1234567;
  return function next() {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
