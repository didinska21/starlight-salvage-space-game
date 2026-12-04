// Skiff integration, inertial trails, docking geometry and damage; no rendering or browser state.
import { FIELD, TUNING } from './config.js';

export function createShip() {
  return { x: 302, y: 450, vx: 0, vy: 0, angle: -.42, thrusting: false, invulnerable: 0, trail: [], trailClock: 0 };
}

export function integrateShip(ship, dt, input, stats, hasFuel) {
  let x = input.x || 0;
  let y = input.y || 0;
  const length = Math.hypot(x, y);
  if (length > 1) { x /= length; y /= length; }
  ship.thrusting = hasFuel && length > .08;
  if (ship.thrusting) {
    ship.vx += x * stats.thrust * dt;
    ship.vy += y * stats.thrust * dt;
    const wanted = Math.atan2(y, x);
    const turn = Math.atan2(Math.sin(wanted - ship.angle), Math.cos(wanted - ship.angle));
    ship.angle += turn * Math.min(1, dt * 8);
  }
  const damping = Math.exp(-(input.brake ? TUNING.brake : TUNING.drag) * dt);
  ship.vx *= damping;
  ship.vy *= damping;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > stats.speed) { ship.vx *= stats.speed / speed; ship.vy *= stats.speed / speed; }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const box = FIELD.flight;
  if (ship.x < box.left || ship.x > box.right) { ship.x = Math.max(box.left, Math.min(box.right, ship.x)); ship.vx *= -.45; }
  if (ship.y < box.top || ship.y > box.bottom) { ship.y = Math.max(box.top, Math.min(box.bottom, ship.y)); ship.vy *= -.45; }
  ship.invulnerable = Math.max(0, ship.invulnerable - dt);
  ship.trailClock += dt;
  if (ship.trailClock >= .055) {
    ship.trailClock = 0;
    ship.trail.push({ x: ship.x, y: ship.y });
    if (ship.trail.length > TUNING.trailLength) ship.trail.shift();
  }
  return ship.thrusting ? TUNING.thrustFuel * stats.fuelUse * dt : 0;
}

export function canDock(ship, site, stats) {
  const range = site.kind === 'planet' ? site.radius + TUNING.surveyRange : TUNING.dockRange;
  return Math.hypot(ship.x - site.x, ship.y - site.y) < range + stats.reach;
}

export function damage(state, amount) {
  if (state.ship.invulnerable > 0) return false;
  state.hull = Math.max(0, state.hull - amount);
  state.ship.invulnerable = TUNING.collisionImmunity;
  state.shake = 5;
  return true;
}
