// Deterministic expeditions use the real flight, scanning and recovery rules; no invented screenshot rewards.
import { STEP } from './config.js';
import { canDock } from './ship.js';
import { SCREEN_PLAY } from './render.js';

export function autopilot(state, target) {
  if (!target) {
    target = state.sites.filter(s => s.system === state.system && !s.completed)
      .sort((a, b) => Math.hypot(a.x - state.ship.x, a.y - state.ship.y) - Math.hypot(b.x - state.ship.x, b.y - state.ship.y))[0];
  }
  if (!target) return { brake: true };
  // Settle on the near side rather than flying through a world's visual surface.
  const range = target.kind === 'planet' ? target.radius + 30 : target.kind === 'station' ? 68 : 40;
  let x = target.x - range;
  let y = target.y + (target.kind === 'planet' ? 27 : 15);
  const blocked = (px, py) => state.asteroids.some(rock => rock.system === state.system && Math.hypot(px - rock.x, py - rock.y) < rock.radius + 25);
  if (blocked(x, y)) {
    for (const offset of [.6, -.4, 1.05, -.9, 1.6, -1.6]) {
      const px = target.x - Math.cos(offset) * range;
      const py = target.y + Math.sin(offset) * range;
      if (py > 144 && py < 606 && !blocked(px, py)) { x = px; y = py; break; }
    }
  }
  const dx = x - state.ship.x; const dy = y - state.ship.y;
  const distance = Math.hypot(dx, dy);
  let vx = dx * 1.0; let vy = dy * 1.0;
  const desiredSpeed = Math.hypot(vx, vy);
  if (desiredSpeed > 105) { vx *= 105 / desiredSpeed; vy *= 105 / desiredSpeed; }
  // A small separation force keeps the automatic pilot from settling inside a collision rock.
  for (const rock of state.asteroids) {
    if (rock.system !== state.system) continue;
    const rx = state.ship.x - rock.x; const ry = state.ship.y - rock.y;
    const length = Math.hypot(rx, ry);
    const buffer = rock.radius + 31;
    if (length < buffer && distance > 16) {
      vx += rx / Math.max(1, length) * (buffer - length) * 2.5;
      vy += ry / Math.max(1, length) * (buffer - length) * 2.5;
    }
  }
  return { x: (vx - state.ship.vx) / 26, y: (vy - state.ship.vy) / 26, brake: distance < 9 };
}

function advance(world, seconds, controls = {}) {
  for (let tick = 0; tick < Math.ceil(seconds / STEP); tick++) {
    world.step(STEP, typeof controls === 'function' ? controls() : controls);
    if (world.state.outcome) throw new Error(`Screenshot flight ended: ${world.state.reason}`);
  }
}

function approach(world, site) {
  for (let tick = 0; tick < 2400; tick++) {
    if (!site.revealed && world.state.scanCooldown <= 0) world.scan();
    world.step(STEP, autopilot(world.state, site));
    if (world.state.outcome) throw new Error(`Autopilot lost: ${world.state.reason}`);
    if (site.revealed && canDock(world.state.ship, site, world.state.stats) && Math.hypot(world.state.ship.vx, world.state.ship.vy) < 54) return;
  }
  throw new Error(`Autopilot could not approach ${site.id}`);
}

function recover(world, site) {
  approach(world, site);
  if (!world.interact()) throw new Error(`Recovery refused: ${site.id}`);
  for (let tick = 0; tick < 360 && !site.completed; tick++) world.step(STEP, {});
  if (!site.completed) throw new Error(`Recovery incomplete: ${site.id}`);
}

export function stageShot(name, world) {
  world.reset();
  world.scan();
  advance(world, 1.6);
  const local = id => world.state.sites.find(site => site.id === id);
  recover(world, local('planet-1'));
  recover(world, local('planet-2'));
  recover(world, local('planet-0'));

  if (name === 'station') {
    recover(world, local('signal-0-1'));
    const station = local('station-0');
    approach(world, station);
    world.interact();
    advance(world, 1.85);
    return { screen: SCREEN_PLAY, overlay: null, best: 0 };
  }
  if (name === 'relic') {
    recover(world, local('signal-0-0'));
    advance(world, 1.36, { x: .6, y: .8 });
    return { screen: SCREEN_PLAY, overlay: null, best: 0 };
  }
  if (name === 'map') {
    world.plotRoute(8);
    return { screen: SCREEN_PLAY, overlay: 'map', best: 0 };
  }
  // A controlled tangential burn across Aurelia's approach captures real thrust, drift and a live scan.
  const waypoint = { x: 385, y: 445, radius: 0, kind: 'anomaly' };
  for (let tick = 0; tick < 600; tick++) {
    world.step(STEP, autopilot(world.state, waypoint));
    if (Math.hypot(world.state.ship.x - 345, world.state.ship.y - 460) < 19) break;
  }
  advance(world, .45, { brake: true });
  while (world.state.scanCooldown > 0) world.step(STEP, { brake: true });
  world.scan();
  advance(world, 1.04, { x: .87, y: -.5 });
  return { screen: SCREEN_PLAY, overlay: null, best: 0 };
}
