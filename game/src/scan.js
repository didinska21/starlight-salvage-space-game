// Expanding active-sensor pulses reveal actual hidden sites when their wavefront reaches them.
import { TUNING } from './config.js';

export function beginScan(state) {
  if (state.scanCooldown > 0 || state.fuel < TUNING.scanFuel || state.outcome) return false;
  state.fuel -= TUNING.scanFuel;
  state.scanCooldown = state.stats.scanCooldown;
  state.scanReport = { found: 0 };
  state.pulses.push({ x: state.ship.x, y: state.ship.y, radius: 0, max: state.stats.scanRadius, alpha: 1 });
  return true;
}

export function advanceScan(state, dt) {
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  const revealed = [];
  for (const pulse of state.pulses) {
    pulse.radius += TUNING.scanSpeed * dt;
    pulse.alpha = Math.max(0, 1 - pulse.radius / (pulse.max + 90));
    for (const site of state.sites) {
      if (site.revealed || site.system !== state.system) continue;
      if (Math.hypot(site.x - pulse.x, site.y - pulse.y) <= Math.min(pulse.radius, pulse.max)) {
        site.revealed = true;
        revealed.push(site);
      }
    }
  }
  state.pulses = state.pulses.filter(pulse => pulse.radius < pulse.max + 90);
  return revealed;
}
