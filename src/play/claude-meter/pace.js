// The sums behind Claude Meter, from its public code: github.com/cdomotor-g/claude, meter/public/pace.js (shortened).
export const ON_PACE_BAND = 5; // percentage points either side of "on pace"
export function computePace(used, windowMs, elapsedMs) {
  const elapsedPct = (elapsedMs / windowMs) * 100;
  const delta = used - elapsedPct; // +ve = ahead of pace (using faster than time)
  let status;
  if (used >= 100) status = "out";
  else if (delta > ON_PACE_BAND) status = "over";
  else if (delta < -ON_PACE_BAND) status = "under";
  else status = "on";
  // Straight-line projection at the average rate so far.
  let runOutMs = null, spareAtReset = null;
  if (used > 0 && elapsedMs > 0) {
    const hitFullAt = (elapsedMs / used) * 100;
    if (hitFullAt < windowMs) runOutMs = Math.max(hitFullAt, elapsedMs);
    else spareAtReset = Math.max(0, 100 - (used * windowMs) / elapsedMs);
  } else if (used === 0) spareAtReset = 100;
  return { elapsedPct, delta, status, runOutMs, spareAtReset };
}
