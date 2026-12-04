// The sector simulation: persistent sites, travel, hazards, recovery, contracts and equipment; no drawing.
import { CONTRACTS, DISCOVERIES, PLANETS, ROUTES, STATIONS, SYSTEMS, TUNING, UPGRADES } from './config.js';
import { canDock, createShip, damage, integrateShip } from './ship.js';
import { advanceScan, beginScan } from './scan.js';
import { addEntry, createLog } from './log.js';

export const EVENT_SCAN = 1;
export const EVENT_FIND = 2;
export const EVENT_RELIC = 4;
export const EVENT_HIT = 8;
export const EVENT_CONTRACT = 16;
export const EVENT_OVER = 32;
export const EVENT_JUMP = 64;
export const EVENT_BUY = 128;

export function jumpCost(from, to, stats) {
  const distance = Math.hypot((SYSTEMS[from].x - SYSTEMS[to].x) * 800, (SYSTEMS[from].y - SYSTEMS[to].y) * 400);
  return { fuel: Math.ceil((TUNING.jumpFuel + distance * TUNING.jumpDistanceFuel) * stats.jumpUse), time: Math.ceil(TUNING.jumpTime + distance * TUNING.jumpDistanceTime) };
}

// Dijkstra chooses the least-fuel plotted route, including any installed navigator upgrade.
export function findRoute(from, to, stats) {
  const distance = SYSTEMS.map(() => Infinity);
  const previous = SYSTEMS.map(() => -1);
  const todo = new Set(SYSTEMS.map(s => s.id));
  distance[from] = 0;
  while (todo.size) {
    const current = [...todo].sort((a, b) => distance[a] - distance[b])[0];
    todo.delete(current);
    if (current === to) break;
    for (const [a, b] of ROUTES) {
      const next = a === current ? b : b === current ? a : -1;
      if (next < 0 || !todo.has(next)) continue;
      const cost = distance[current] + jumpCost(current, next, stats).fuel;
      if (cost < distance[next]) { distance[next] = cost; previous[next] = current; }
    }
  }
  const path = [to];
  while (path[0] !== from && previous[path[0]] !== -1) path.unshift(previous[path[0]]);
  return path[0] === from ? path : [from];
}

export function createWorld(random) {
  const state = {};
  let queuedEvents = 0;

  function record(entry, system = state.system) {
    return addEntry(state.log, entry, system, state.elapsed);
  }

  function notify(text, tone = 'teal') {
    state.notice = { text, tone, timer: TUNING.noticeSeconds };
  }

  function reset() {
    const sites = PLANETS.map((p, index) => ({ ...p, id: `planet-${index}`, kind: 'planet', discovery: index, revealed: true, completed: false }));
    STATIONS.forEach((s, index) => sites.push({ ...s, id: `station-${index}`, kind: 'station', discovery: 24 + index, revealed: false, completed: false, radius: 56 }));
    SYSTEMS.forEach(system => {
      for (let n = 0; n < 2; n++) {
        const discovery = 30 + system.id * 2 + n;
        sites.push({ id: `signal-${system.id}-${n}`, name: 'Unresolved signal', system: system.id, kind: DISCOVERIES[discovery].kind === 'cache' ? 'cache' : 'anomaly', discovery,
          x: n ? 322 : 419, y: n ? 557 : 190, radius: 19, revealed: false, completed: false });
      }
    });
    const asteroids = [];
    SYSTEMS.forEach(system => {
      for (let i = 0; i < TUNING.asteroidCount; i++) {
        const x = 250 + random() * 638;
        const y = 308 + random() * 295;
        const radius = 5 + random() * 12;
        const vertices = Array.from({ length: 8 }, () => .72 + random() * .35);
        asteroids.push({ x, y, radius, vertices, angle: random() * Math.PI * 2, spin: (random() - .5) * .1, system: system.id });
      }
    });
    Object.assign(state, {
      ship: createShip(), system: 0, selectedSystem: 8, route: [0], visited: new Set([0]),
      fuel: TUNING.fuel, hull: TUNING.hull, credits: 0, clock: TUNING.clock, elapsed: 0,
      stats: { thrust: TUNING.thrust, speed: TUNING.speed, maxFuel: TUNING.fuel, maxHull: TUNING.hull,
        fuelUse: 1, scanRadius: TUNING.scanRadius, scanCooldown: TUNING.scanCooldown, flareResist: 1, yield: 1, reach: 0, jumpUse: 1 },
      progress: { systems: 1, surveys: 0, stations: 0, earned: 0, relics: 0, revealed: 0, outer: 0, finds: 0 },
      contracts: CONTRACTS.map(() => false), upgrades: [], sites, asteroids, log: createLog(), pulses: [],
      scanCooldown: 0, scanReport: null, harvest: null, docked: null, target: null, notice: null, banner: null,
      flare: { warning: false, active: false, remaining: 0, sheltered: false }, shake: 0,
      outcome: null, reason: '', stranded: false, jumpFlash: 0, rank: 'Rookie', logFilter: 'all',
    });
    queuedEvents = 0;
    state.route = findRoute(0, 8, state.stats);
    record({ type: 'nav', name: 'Kestrel, you are cleared.', detail: 'Scan the quiet. Bring something back.', value: 0 });
    notify('WASD to thrust · SPACE to scan · F to survey nearby worlds');
  }

  function reveal(site, source = 'Active scan') {
    state.progress.revealed += 1;
    record({ type: 'signal', name: site.kind === 'station' ? site.name : 'Unknown signal resolved', detail: `${source} · ${site.kind === 'station' ? 'DERELICT' : site.kind.toUpperCase()} · coordinates locked`, value: 0 }, site.system);
  }

  function scan() {
    if (!beginScan(state)) {
      notify(state.fuel < TUNING.scanFuel ? 'Insufficient fuel for active scan.' : 'Sensor array recharging.', 'orange');
      return false;
    }
    queuedEvents |= EVENT_SCAN;
    notify('Longwave pulse emitted. Hidden signals will resolve inside the wave.');
    return true;
  }

  function nearestTarget() {
    const candidates = state.sites.filter(site => site.system === state.system && site.revealed && !site.completed && canDock(state.ship, site, state.stats));
    return candidates.sort((a, b) => Math.hypot(a.x - state.ship.x, a.y - state.ship.y) - (a.radius || 0) - Math.hypot(b.x - state.ship.x, b.y - state.ship.y) + (b.radius || 0))[0] || null;
  }

  function interact() {
    if (state.outcome || state.harvest) return false;
    const target = nearestTarget();
    if (!target) {
      const station = nearbyStation();
      if (station) { state.docked = station.id; notify(`${station.name} · T refuel 24 · H repair 32 · U workshop`); return true; }
      notify('Fly closer to a planet or a scanned signal. SPACE reveals hidden salvage.', 'orange');
      return false;
    }
    if (Math.hypot(state.ship.vx, state.ship.vy) > TUNING.dockSpeed) {
      notify('Approach too fast. Hold SHIFT to brake, then press F.', 'orange');
      return false;
    }
    state.ship.vx *= TUNING.tetherDamping;
    state.ship.vy *= TUNING.tetherDamping;
    state.harvest = { siteId: target.id, progress: 0, duration: target.kind === 'planet' ? TUNING.surveySeconds : TUNING.harvestSeconds };
    notify(target.kind === 'planet' ? `Surveying ${target.name}…` : `Recovery tether attached · ${target.kind === 'station' ? target.name : 'unknown artefact'}`);
    return true;
  }

  function collect(site) {
    if (site.completed) return;
    site.completed = true;
    const discovery = DISCOVERIES[site.discovery];
    const value = Math.round(discovery.value * (1 + (SYSTEMS[site.system].risk - 1) * TUNING.threatYield) * state.stats.yield);
    state.credits += value;
    state.progress.earned += value;
    state.progress.finds += 1;
    if (site.kind === 'planet') state.progress.surveys += 1;
    if (site.kind === 'station') { state.progress.stations += 1; state.docked = site.id; }
    if (discovery.kind === 'relic') state.progress.relics += 1;
    record({ type: 'find', name: discovery.name, kind: discovery.kind, detail: discovery.note, value });
    queuedEvents |= EVENT_FIND;
    if (discovery.kind === 'relic') {
      state.banner = { title: `RELIC RECOVERED: ${discovery.name}`, value, timer: TUNING.relicBanner, subtitle: discovery.note };
      queuedEvents |= EVENT_RELIC;
    }
    if (discovery.effect === 'fuel') state.fuel = Math.min(state.stats.maxFuel, state.fuel + TUNING.findFuel);
    if (discovery.effect === 'repair') state.hull = Math.min(state.stats.maxHull, state.hull + TUNING.findHull);
    if (discovery.effect === 'time') state.clock += TUNING.findTime;
    if (discovery.effect === 'intel') {
      const next = state.sites.find(s => !s.revealed && s.system === state.system) || state.sites.find(s => !s.revealed && !state.visited.has(s.system));
      if (next) { next.revealed = true; reveal(next, 'Recovered navigation intel'); }
    }
    // The find remains the newest recorder entry even when it also supplied navigation intel.
    const index = state.log.entries.findIndex(e => e.type === 'find' && e.name === discovery.name);
    if (index > 0) state.log.entries.unshift(...state.log.entries.splice(index, 1));
    notify(`${discovery.name} · +${value} salvage${discovery.effect ? ` · ${discovery.effect === 'fuel' ? '+28 fuel' : discovery.effect === 'repair' ? '+18 hull' : discovery.effect === 'time' ? '+40 seconds' : 'new signal coordinates'}` : ''}`);
    checkContracts();
  }

  function checkContracts() {
    if (state.outcome) return;
    CONTRACTS.forEach((contract, index) => {
      if (state.contracts[index] || !contract.objectives.every(o => state.progress[o.stat] >= o.target)) return;
      state.contracts[index] = true;
      state.credits += contract.reward;
      record({ type: 'contract', name: contract.name, detail: 'Survey contract complete · bonus paid', value: contract.reward });
      queuedEvents |= EVENT_CONTRACT;
      notify(`CONTRACT COMPLETE · ${contract.name} · +${contract.reward} salvage`, 'gold');
    });
    const complete = state.contracts.filter(Boolean).length;
    state.rank = complete >= 4 ? 'Master Salvager' : complete >= 1 ? 'Surveyor' : 'Rookie';
    if (complete === CONTRACTS.length) { state.outcome = 'victory'; queuedEvents |= EVENT_OVER; }
  }

  function plotRoute(system) {
    state.selectedSystem = system;
    state.route = findRoute(state.system, system, state.stats);
    return state.route;
  }

  function jump(destination = state.route[1]) {
    if (state.outcome || destination === undefined || destination === state.system) return false;
    if (!ROUTES.some(([a, b]) => (a === state.system && b === destination) || (b === state.system && a === destination))) {
      notify('Plot a connected route on the star map.', 'orange'); return false;
    }
    const cost = jumpCost(state.system, destination, state.stats);
    if (state.fuel < cost.fuel) { notify(`Jump needs ${cost.fuel} fuel. Refuel at a relay or recover a cache.`, 'orange'); return false; }
    state.fuel -= cost.fuel;
    state.clock = Math.max(0, state.clock - cost.time);
    state.elapsed += cost.time;
    state.system = destination;
    state.visited.add(destination);
    state.progress.systems = state.visited.size;
    if (destination === 8) state.progress.outer = 1;
    state.ship = createShip();
    state.pulses = [];
    state.harvest = null;
    state.docked = null;
    state.jumpFlash = 1;
    plotRoute(state.selectedSystem);
    record({ type: 'nav', name: `${SYSTEMS[destination].name} charted`, detail: `Fold transit · −${cost.fuel} fuel · −${cost.time}s`, value: 0 });
    notify(`Welcome to ${SYSTEMS[destination].name}. Survey value +${Math.round((SYSTEMS[destination].risk - 1) * TUNING.threatYield * 100)}%.`);
    queuedEvents |= EVENT_JUMP;
    checkOutcome();
    checkContracts();
    return true;
  }

  function nearbyStation() {
    return state.sites.find(site => site.system === state.system && site.kind === 'station' && site.revealed && canDock(state.ship, site, state.stats)) || null;
  }

  function buy(id) {
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade || state.upgrades.includes(id) || state.outcome) return false;
    if (!nearbyStation()) { notify('Workshop offline. Approach a scanned derelict station to install upgrades.', 'orange'); return false; }
    if (state.credits < upgrade.cost) { notify(`Need ${upgrade.cost - Math.floor(state.credits)} more salvage for ${upgrade.name}.`, 'orange'); return false; }
    state.credits -= upgrade.cost;
    state.upgrades.push(id);
    if (upgrade.stat === 'clock') state.clock += upgrade.amount;
    else if (upgrade.mode === 'multiply') state.stats[upgrade.stat] *= upgrade.amount;
    else state.stats[upgrade.stat] += upgrade.amount;
    if (upgrade.stat === 'maxHull') state.hull = state.stats.maxHull;
    if (upgrade.stat === 'maxFuel') state.fuel = state.stats.maxFuel;
    if (upgrade.stat === 'jumpUse') plotRoute(state.selectedSystem);
    record({ type: 'upgrade', name: upgrade.name, detail: upgrade.text, value: -upgrade.cost });
    notify(`${upgrade.name} installed · ${upgrade.text}`);
    queuedEvents |= EVENT_BUY;
    return true;
  }

  function service(kind) {
    if (!nearbyStation()) { notify('Service requires a scanned derelict station nearby.', 'orange'); return false; }
    const fuel = kind === 'fuel';
    const cost = fuel ? TUNING.refuelCost : TUNING.repairCost;
    if (state.credits < cost) { notify(`Station service needs ${cost} salvage.`, 'orange'); return false; }
    if ((fuel && state.fuel >= state.stats.maxFuel) || (!fuel && state.hull >= state.stats.maxHull)) { notify(fuel ? 'Fuel tanks already full.' : 'Hull already intact.'); return false; }
    state.credits -= cost;
    if (fuel) state.fuel = state.stats.maxFuel;
    else state.hull = Math.min(state.stats.maxHull, state.hull + TUNING.repairHull);
    notify(fuel ? 'Tanks replenished. Ready for the next fold.' : 'Hull patched. +35 integrity.');
    queuedEvents |= EVENT_BUY;
    return true;
  }

  function rescue() {
    if (!state.stranded || state.outcome) return false;
    const paid = Math.min(state.credits, TUNING.rescueCost);
    state.credits -= paid;
    state.clock = Math.max(0, state.clock - TUNING.rescueTime);
    state.hull = Math.max(0, state.hull - (paid < TUNING.rescueCost ? TUNING.rescueHull : 0));
    state.fuel = state.stats.maxFuel * TUNING.rescueFuelFraction;
    state.stranded = false;
    record({ type: 'nav', name: 'Emergency fuel tender', detail: `−${paid} salvage · −65s${paid < TUNING.rescueCost ? ' · −18 hull' : ''}`, value: 0 });
    notify('Rescue tender departed. Plan your next refuelling stop.', 'orange');
    checkOutcome();
    return true;
  }

  function checkOutcome() {
    if (state.outcome) return;
    if (state.hull <= 0 || state.clock <= 0) {
      state.outcome = 'over';
      state.reason = state.hull <= 0 ? 'Kestrel’s hull could not hold.' : 'The survey window has closed.';
      queuedEvents |= EVENT_OVER;
    }
  }

  function step(dt, input = {}) {
    if (state.outcome) { const events = queuedEvents; queuedEvents = 0; return events; }
    state.elapsed += dt;
    state.clock = Math.max(0, state.clock - dt);
    checkOutcome();
    if (state.outcome) { const events = queuedEvents; queuedEvents = 0; return events; }
    state.shake *= Math.exp(-9 * dt);
    state.jumpFlash = Math.max(0, state.jumpFlash - dt);
    if (state.notice) state.notice.timer = Math.max(0, state.notice.timer - dt);
    if (state.banner) state.banner.timer = Math.max(0, state.banner.timer - dt);
    const steering = state.harvest ? { brake: true } : input;
    state.fuel = Math.max(0, state.fuel - integrateShip(state.ship, dt, steering, state.stats, state.fuel > 0));
    state.stranded = state.fuel <= 0;
    if (state.docked && !nearbyStation()) state.docked = null;
    for (const site of advanceScan(state, dt)) {
      reveal(site);
      if (state.scanReport) state.scanReport.found++;
    }
    if (state.scanReport && state.pulses.length === 0) {
      notify(`SCAN COMPLETE · ${state.scanReport.found} hidden signal${state.scanReport.found === 1 ? '' : 's'} resolved. ${state.scanReport.found ? 'Coordinates recorded.' : 'Try another vantage point.'}`);
      state.scanReport = null;
    }
    state.target = nearestTarget()?.id || null;
    if (state.harvest) {
      const site = state.sites.find(s => s.id === state.harvest.siteId);
      if (!canDock(state.ship, site, state.stats)) { state.harvest = null; notify('Recovery tether lost. Move closer and press F.', 'orange'); }
      else {
        state.harvest.progress += dt;
        if (state.harvest.progress >= state.harvest.duration) { state.harvest = null; collect(site); }
      }
    }
    for (const rock of state.asteroids) {
      if (rock.system !== state.system) continue;
      rock.angle += rock.spin * dt;
      const dx = state.ship.x - rock.x;
      const dy = state.ship.y - rock.y;
      const length = Math.hypot(dx, dy);
      if (length < rock.radius + 12 && damage(state, TUNING.asteroidDamage)) {
        const nx = length > 0 ? dx / length : 1;
        const ny = length > 0 ? dy / length : 0;
        const projection = state.ship.vx * nx + state.ship.vy * ny;
        state.ship.vx -= 1.8 * Math.min(0, projection) * nx;
        state.ship.vy -= 1.8 * Math.min(0, projection) * ny;
        state.ship.x = rock.x + nx * (rock.radius + 17);
        state.ship.y = rock.y + ny * (rock.radius + 17);
        queuedEvents |= EVENT_HIT;
      }
    }
    const phase = (state.elapsed + state.system * 8) % TUNING.flarePeriod;
    const activeAt = TUNING.flarePeriod - TUNING.flareDuration;
    state.flare.warning = phase >= activeAt - TUNING.flareWarning && phase < activeAt;
    state.flare.active = phase >= activeAt;
    state.flare.remaining = Math.ceil((state.flare.active ? TUNING.flarePeriod : activeAt) - phase);
    state.flare.sheltered = state.sites.some(site => site.system === state.system && (site.kind === 'planet' || (site.kind === 'station' && site.revealed)) && Math.hypot(state.ship.x - site.x, state.ship.y - site.y) < (site.kind === 'planet' ? site.radius + 64 : TUNING.flareShelter));
    if (state.flare.active && !state.flare.sheltered && damage(state, TUNING.flareDamage * (1 + SYSTEMS[state.system].risk * TUNING.threatFlare) * state.stats.flareResist)) queuedEvents |= EVENT_HIT;
    checkOutcome();
    const events = queuedEvents;
    queuedEvents = 0;
    return events;
  }

  reset();
  return { state, reset, step, scan, interact, plotRoute, jump, buy, service, rescue, nearbyStation, nearestTarget, notify };
}
