// Every canvas pixel: procedural space art, the Kestrel silhouette and the complete cockpit interface.
import { CONTRACTS, DISCOVERIES, FIELD, FONT, MONO, PALETTE as P, PLANETS, ROUTES, SYSTEMS, TITLE, UPGRADES } from './config.js';
import { createRandom } from './random.js';
import { flightTime, formatClock } from './log.js';
import { jumpCost } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_VICTORY = 'victory';

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let hits = [];
  let hover = { x: -1, y: -1 };
  const textures = new Map();
  const stars = createBackground();

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size = 12, color = P.text, weight = 400, align = 'left', mono = false) {
    c.font = `${weight} ${size}px ${mono ? MONO : FONT}`;
    c.textAlign = align;
    c.textBaseline = 'alphabetic';
    c.fillStyle = color;
    c.fillText(value, x, y);
  }

  function line(x, y, x2, y2, color = P.line, width = 1, dash = []) {
    c.beginPath(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash);
    c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
  }

  function box(x, y, width, height, fill = P.panel, stroke = P.line, radius = 7) {
    c.beginPath(); c.roundRect(x, y, width, height, radius);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
  }

  function circle(x, y, radius, color, fill = false, width = 1) {
    c.beginPath(); c.arc(x, y, Math.max(.1, radius), 0, Math.PI * 2);
    if (fill) { c.fillStyle = color; c.fill(); }
    else { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  }

  function glow(x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color); g.addColorStop(1, '#00000000');
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function button(id, label, x, y, width, height = 31, active = false, enabled = true) {
    const over = hover.x >= x && hover.x <= x + width && hover.y >= y && hover.y <= y + height;
    box(x, y, width, height, active || over ? '#1b3439' : '#101e28', active ? '#65bfb0' : '#34474b', 4);
    text(label, x + width / 2, y + height / 2 + 4, 11, enabled ? (active ? P.teal : P.text) : '#687b80', 600, 'center', true);
    hits.push({ id, x, y, width, height, enabled });
  }

  function wrap(value, x, y, maxWidth, size = 12, color = P.muted, spacing = 18, maxLines = 3) {
    c.font = `400 ${size}px ${FONT}`;
    const words = value.split(' ');
    let row = ''; let count = 0;
    for (const word of words) {
      if (c.measureText(`${row} ${word}`).width > maxWidth && row) {
        text(row, x, y + count * spacing, size, color); count++; row = word;
        if (count >= maxLines) return;
      } else row = row ? `${row} ${word}` : word;
    }
    if (count < maxLines) text(row, x, y + count * spacing, size, color);
  }

  function diamond(x, y, radius, color, fill = false) {
    c.beginPath(); c.moveTo(x, y - radius); c.lineTo(x + radius, y); c.lineTo(x, y + radius); c.lineTo(x - radius, y); c.closePath();
    c.strokeStyle = color; c.lineWidth = 1.2; c.stroke();
    if (fill) { c.fillStyle = color; c.fill(); }
  }

  function createBackground() {
    const layer = document.createElement('canvas');
    layer.width = 1280; layer.height = 720;
    const b = layer.getContext('2d');
    const rng = createRandom(93647);
    b.fillStyle = P.space; b.fillRect(0, 0, 1280, 720);
    // Overlapping soft gas clouds with a dark dust lane leave the space readable at cockpit scale.
    for (let i = 0; i < 95; i++) {
      const t = i / 95;
      const x = 90 + t * 1150 + (rng() - .5) * 350;
      const y = 260 + Math.sin(t * 5) * 150 + (rng() - .5) * 240;
      const radius = 80 + rng() * 180;
      const gradient = b.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, i % 3 ? '#245c6120' : '#99795316');
      gradient.addColorStop(1, '#08101a00');
      b.fillStyle = gradient; b.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 850; i++) {
      const x = rng() * 1280; const y = rng() * 720;
      const size = rng() > .96 ? 1.6 : .35 + rng() * .65;
      b.fillStyle = ['#b7d4d77a', '#d2d9ccba', '#dabfa785', '#74959b6a'][i % 4];
      b.beginPath(); b.arc(x, y, size, 0, Math.PI * 2); b.fill();
      if (size > 1.4) {
        b.strokeStyle = '#a9d9dc44'; b.lineWidth = .7; b.beginPath();
        b.moveTo(x - 4, y); b.lineTo(x + 4, y); b.moveTo(x, y - 4); b.lineTo(x, y + 4); b.stroke();
      }
    }
    return layer;
  }

  function planetTexture(site) {
    if (textures.has(site.name)) return textures.get(site.name);
    const layer = document.createElement('canvas');
    layer.width = 300; layer.height = 300;
    const b = layer.getContext('2d');
    const rng = createRandom(PLANETS.findIndex(p => p.name === site.name) * 713 + 41);
    b.save(); b.beginPath(); b.arc(150, 150, 146, 0, Math.PI * 2); b.clip();
    b.fillStyle = site.color; b.fillRect(0, 0, 300, 300);
    for (let i = 0; i < 155; i++) {
      const x = rng() * 300; const y = rng() * 300;
      b.fillStyle = i % 3 === 0 ? '#e8ecd522' : i % 3 === 1 ? '#142a373b' : '#091c2c31';
      b.beginPath(); b.ellipse(x, y, 9 + rng() * 58, 2 + rng() * 20, -.3, 0, Math.PI * 2); b.fill();
    }
    if (/OCEAN|GARDEN/.test(site.type)) {
      for (let i = 0; i < 25; i++) {
        const x = rng() * 260; const y = rng() * 300;
        b.fillStyle = '#91b09539'; b.beginPath(); b.moveTo(x, y);
        for (let j = 0; j < 10; j++) b.lineTo(x + Math.cos(j * .63) * (20 + rng() * 27), y + Math.sin(j * .63) * (10 + rng() * 23));
        b.closePath(); b.fill();
      }
    }
    if (/MOON|DESERT|IRON/.test(site.type)) {
      for (let i = 0; i < 28; i++) {
        const x = rng() * 300; const y = rng() * 300; const radius = 3 + rng() * 19;
        b.strokeStyle = '#e8e3d226'; b.lineWidth = 1.5; b.beginPath(); b.arc(x, y, radius, 0, Math.PI * 2); b.stroke();
        b.fillStyle = '#1423322c'; b.beginPath(); b.arc(x + 2, y + 2, radius * .85, 0, Math.PI * 2); b.fill();
      }
    }
    for (let i = 0; i < 14; i++) {
      b.strokeStyle = '#e7eee318'; b.lineWidth = 2 + rng() * 5; b.beginPath();
      b.ellipse(114, 30 + i * 20, 185, 12 + rng() * 14, -.18, 0, Math.PI); b.stroke();
    }
    const lighting = b.createRadialGradient(81, 74, 10, 162, 158, 164);
    lighting.addColorStop(0, '#d7f3e928'); lighting.addColorStop(.46, '#0b1a2525');
    lighting.addColorStop(.77, '#030913a6'); lighting.addColorStop(1, '#010711ef');
    b.fillStyle = lighting; b.fillRect(0, 0, 300, 300); b.restore();
    textures.set(site.name, layer);
    return layer;
  }

  function rings(site, front) {
    c.save(); c.translate(site.x, site.y); c.rotate(-.28);
    for (let i = 0; i < 30; i++) {
      const a = site.radius * (1.37 + i * .016);
      const b = site.radius * (.27 + i * .0042);
      c.beginPath(); c.ellipse(0, 0, a, b, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      c.strokeStyle = i % 5 === 0 ? '#b7c5a66e' : i % 3 ? '#9eb2a038' : '#dfd5ae50';
      c.lineWidth = i % 6 === 0 ? 2 : 1; c.stroke();
    }
    c.restore();
  }

  function drawPlanet(site, state) {
    const r = site.radius;
    glow(site.x, site.y, r + 15, `${site.color}26`);
    if (site.rings) rings(site, false);
    c.drawImage(planetTexture(site), site.x - r, site.y - r, r * 2, r * 2);
    circle(site.x, site.y, r * .977, `${site.color}a0`, false, 1.2);
    c.beginPath(); c.arc(site.x, site.y, r, 3.35, 5.4); c.strokeStyle = '#b7e9dd75'; c.lineWidth = 1.5; c.stroke();
    if (site.rings) rings(site, true);
    const labelY = site.y + r + (site.rings ? 44 : 24);
    const main = r > 75;
    text(site.name.toUpperCase(), site.x, labelY, main ? 17 : 12, P.text, 600, 'center');
    text(`${site.type}  ${site.completed ? '✓ SURVEYED' : '◦ UNCHARTED'}`, site.x, labelY + 16, 9, site.completed ? P.teal : P.muted, 400, 'center', true);
    if (state.target === site.id) {
      c.setLineDash([3, 6]); circle(site.x, site.y, r + 18, '#88d6c954'); c.setLineDash([]);
    }
  }

  function drawStation(site, state) {
    const active = state.harvest?.siteId === site.id;
    c.save(); c.translate(site.x, site.y); c.rotate(-.18);
    glow(0, 0, 111, '#5faaa51b');
    // A broken octagonal pressure ring, central spine and paired segmented collector wings.
    c.strokeStyle = '#4f676b'; c.lineWidth = 8;
    c.beginPath(); c.arc(0, 0, 41, .14, Math.PI * 1.83); c.stroke();
    c.strokeStyle = '#b2c0b2'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 45, .14, Math.PI * 1.83); c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a) * 39, Math.sin(a) * 39, '#80918e', 3);
      box(Math.cos(a) * 42 - 5, Math.sin(a) * 42 - 4, 10, 8, '#718382', '#bdbaa0', 1);
    }
    for (const side of [-1, 1]) {
      line(side * 20, 0, side * 86, 0, '#83958f', 4);
      for (let i = 0; i < 3; i++) {
        const px = side * (54 + i * 15) - 6;
        box(px, -27, 12, 54, '#1c3d4c', '#647f85', 1);
        for (let n = 0; n < 5; n++) line(px + 1, -21 + n * 10, px + 11, -21 + n * 10, '#53828b', .8);
      }
    }
    box(-11, -52, 22, 105, '#889691', '#bdc4ad', 2);
    box(-17, -12, 34, 26, '#455a5c', '#aebcb2', 2);
    box(-5, -33, 10, 14, '#b98353', null, 1);
    circle(0, 1, 6, active ? P.orange : P.teal, true);
    for (let i = 0; i < 3; i++) circle(0, 29 + i * 6, 1.3, P.orange, true);
    line(0, -53, 12, -67, '#a3b3aa', 1);
    c.restore();
    text(site.name.toUpperCase(), site.x, site.y + 77, 11, P.text, 600, 'center');
    text(site.completed ? 'RELAY ONLINE · T / H / U' : 'DERELICT STATION · F TO DOCK', site.x, site.y + 93, 8.5, site.completed ? P.teal : P.orange, 400, 'center', true);
  }

  function drawSignal(site, state) {
    const relic = DISCOVERIES[site.discovery].kind === 'relic';
    const color = relic ? P.gold : P.teal;
    const pulse = Math.sin(state.elapsed * 2.5) * 3;
    glow(site.x, site.y, 41, relic ? '#e6bd6c23' : '#61cabb1c');
    circle(site.x, site.y, 23 + pulse, `${color}48`);
    diamond(site.x, site.y, 11, color);
    diamond(site.x, site.y, 4, color, true);
    line(site.x - 32, site.y, site.x - 20, site.y, `${color}80`);
    line(site.x + 20, site.y, site.x + 32, site.y, `${color}80`);
    text(site.completed ? 'RECOVERED' : relic ? 'RELIC SIGNATURE' : 'SALVAGE SIGNAL', site.x, site.y + 42, 9, site.completed ? P.muted : color, 500, 'center', true);
    if (!site.completed) text('F  RECOVER', site.x, site.y + 57, 8, P.muted, 400, 'center', true);
  }

  function drawShip(ship, elapsed, scale = 1) {
    c.save(); c.translate(ship.x, ship.y); c.rotate(ship.angle); c.scale(scale, scale);
    if (ship.thrusting) {
      const length = 42 + Math.sin(elapsed * 39) * 9;
      const flame = c.createLinearGradient(-15, 0, -length - 20, 0);
      flame.addColorStop(0, '#fff3b8'); flame.addColorStop(.24, '#ffb568e8'); flame.addColorStop(1, '#e7753200');
      c.fillStyle = flame; c.beginPath(); c.moveTo(-16, -6); c.lineTo(-length - 20, 0); c.lineTo(-16, 6); c.fill();
      line(-20, 0, -length * .8, 0, '#fff5cc', 2);
    }
    c.shadowColor = '#02070c'; c.shadowBlur = 9; c.shadowOffsetY = 4;
    c.beginPath(); c.moveTo(31, 0); c.lineTo(4, -10); c.lineTo(-18, -29); c.lineTo(-25, -28);
    c.lineTo(-17, -5); c.lineTo(-23, 0); c.lineTo(-17, 5); c.lineTo(-25, 28); c.lineTo(-18, 29); c.lineTo(4, 10); c.closePath();
    const hull = c.createLinearGradient(0, -29, 0, 29);
    hull.addColorStop(0, '#dae7dd'); hull.addColorStop(.5, '#a0b8b7'); hull.addColorStop(1, '#526f79');
    c.fillStyle = hull; c.fill(); c.strokeStyle = '#e0ede2'; c.lineWidth = 1; c.stroke(); c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.beginPath(); c.moveTo(29, 0); c.lineTo(-11, -3); c.lineTo(-17, 0); c.lineTo(-11, 3); c.closePath(); c.fillStyle = '#f7a05c'; c.fill();
    c.beginPath(); c.moveTo(11, -1); c.lineTo(1, -6); c.lineTo(-8, -5); c.lineTo(-3, -1); c.closePath(); c.fillStyle = '#142c3d'; c.fill();
    line(-15, -21, -6, -12, '#304c59', 2); line(-15, 21, -6, 12, '#304c59', 2);
    circle(-20, -27, 1.4, P.orange, true); circle(-20, 27, 1.4, P.teal, true);
    if (ship.invulnerable > 0) { circle(0, 0, 36, '#f19b7688', false, 1.5); }
    c.restore();
  }

  function drawSpace(state) {
    c.save(); c.beginPath(); c.rect(0, 96, 967, 548); c.clip();
    c.drawImage(stars, 0, 0);
    const system = SYSTEMS[state.system];
    glow(820, 560, 330, `${system.color}12`);
    // Faint chart lines and elliptical orbit tracks support the fiction of a mapped, navigable sector.
    for (let x = 38; x < 965; x += 94) line(x, 143, x, 632, '#609ba608', 1);
    for (let y = 157; y < 640; y += 94) line(24, y, 949, y, '#609ba608', 1);
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(570, 348, 238 + i * 106, 142 + i * 60, -.22, 0, Math.PI * 2);
      c.strokeStyle = '#7dadae13'; c.lineWidth = 1; c.stroke();
    }
    text(`${String(state.system + 1).padStart(2, '0')} / ${system.name.toUpperCase()}`, 28, 123, 11, P.text, 600, 'left', true);
    text(system.tag, 947, 123, 9, P.muted, 400, 'right', true);
    text('RA 04h 21m  /  DEC +38°', 28, 620, 8, '#69818b', 400, 'left', true);
    const sites = state.sites.filter(s => s.system === state.system && s.revealed);
    sites.filter(s => s.kind === 'planet').forEach(s => drawPlanet(s, state));
    for (const rock of state.asteroids) {
      if (rock.system !== state.system) continue;
      c.save(); c.translate(rock.x, rock.y); c.rotate(rock.angle);
      c.beginPath();
      rock.vertices.forEach((v, i) => {
        const angle = i * Math.PI / 4;
        const x = Math.cos(angle) * rock.radius * v; const y = Math.sin(angle) * rock.radius * v;
        if (!i) c.moveTo(x, y); else c.lineTo(x, y);
      });
      c.closePath(); c.fillStyle = '#26363d'; c.fill(); c.strokeStyle = '#6a77716e'; c.lineWidth = 1; c.stroke();
      line(-rock.radius * .5, -rock.radius * .45, rock.radius * .2, -rock.radius * .60, '#a4b5a44a');
      c.restore();
    }
    sites.filter(s => s.kind === 'station').forEach(s => drawStation(s, state));
    sites.filter(s => s.kind === 'anomaly' || s.kind === 'cache').forEach(s => drawSignal(s, state));
    for (const pulse of state.pulses) {
      c.save(); c.globalAlpha = pulse.alpha;
      const g = c.createRadialGradient(pulse.x, pulse.y, Math.max(0, pulse.radius - 22), pulse.x, pulse.y, pulse.radius + 1);
      g.addColorStop(0, '#7ce3ce00'); g.addColorStop(.9, '#7ce3ce13'); g.addColorStop(1, '#7ce3ce05');
      circle(pulse.x, pulse.y, pulse.radius, g, true);
      circle(pulse.x, pulse.y, pulse.radius, '#8cf3dba6', false, 1.3);
      circle(pulse.x, pulse.y, Math.max(0, pulse.radius - 7), '#7ce3ce20');
      c.restore();
    }
    const trail = state.ship.trail;
    for (let i = 1; i < trail.length; i++) line(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, `rgba(126,205,201,${i / trail.length * .28})`, i / trail.length * 2);
    if (state.harvest) {
      const site = sites.find(s => s.id === state.harvest.siteId);
      if (site) {
        line(state.ship.x, state.ship.y, site.x, site.y, '#f6c78c8c', 1, [5, 6]);
        const progress = state.harvest.progress / state.harvest.duration;
        box(state.ship.x - 82, state.ship.y + 47, 164, 34, '#101d27e8', '#a08d61', 3);
        text(site.kind === 'planet' ? 'SURVEY IN PROGRESS' : 'SALVAGE IN PROGRESS', state.ship.x, state.ship.y + 61, 9, P.gold, 500, 'center', true);
        box(state.ship.x - 69, state.ship.y + 68, 138, 3, '#34433d', null, 1);
        box(state.ship.x - 69, state.ship.y + 68, Math.max(1, progress * 138), 3, P.orange, null, 1);
      }
    }
    drawShip(state.ship, state.elapsed);
    text('KESTREL', state.ship.x - 29, state.ship.y - 41, 8, P.text, 500, 'left', true);
    const speed = Math.round(Math.hypot(state.ship.vx, state.ship.vy));
    text(`${String(speed).padStart(3, '0')} m/s ${state.ship.thrusting ? '↗ THRUST' : '· DRIFT'}`, state.ship.x + 35, state.ship.y + 18, 8, P.teal, 400, 'left', true);
    if (state.flare.warning || state.flare.active) {
      box(27, 145, 277, 32, '#3a2722e8', '#b47e56', 3);
      text(`${state.flare.active ? 'SOLAR FLARE' : 'FLARE IN ' + state.flare.remaining + 's'} · ${state.flare.sheltered ? 'SHELTERED' : 'SEEK PLANET COVER'}`, 42, 165, 10, P.orange, 600, 'left', true);
      if (state.flare.active) { c.fillStyle = '#ffaf5b09'; c.fillRect(0, 132, 967, 510); }
    }
    if (state.jumpFlash > 0) { c.fillStyle = `rgba(155,228,222,${state.jumpFlash * .16})`; c.fillRect(0, 132, 967, 510); }
    c.restore();
  }

  function gauge(x, y, width, fraction, color) {
    box(x, y, width, 4, '#26373c', null, 1);
    box(x, y, Math.max(1, width * Math.min(1, fraction)), 4, color, null, 1);
    for (let n = 1; n < 10; n++) line(x + width * n / 10, y, x + width * n / 10, y + 4, '#0b1722', 2);
  }

  function drawHud(state) {
    c.fillStyle = '#09131df5'; c.fillRect(0, 0, 1280, 96);
    line(0, 95, 1280, 95, '#3a5353');
    diamond(43, 43, 19, P.teal);
    line(31, 48, 46, 30, P.teal, 2); line(39, 54, 55, 35, P.orange, 2);
    text('STARLIGHT', 77, 39, 22, P.text, 750);
    text('SALVAGE', 77, 62, 22, P.text, 750);
    text('DEEP SPACE SURVEY / SKIFF 07', 27, 81, 8, P.muted, 400, 'left', true);
    line(266, 22, 266, 75);
    text('CURRENT SYSTEM', 288, 27, 9, P.muted, 500, 'left', true);
    text(SYSTEMS[state.system].name, 288, 52, 19, P.text, 600);
    text(`${state.visited.size} / 9 CHARTED  ·  THREAT ${'▰'.repeat(SYSTEMS[state.system].risk)}${'▱'.repeat(5 - SYSTEMS[state.system].risk)}`, 288, 74, 9, P.teal, 400, 'left', true);
    line(513, 22, 513, 75);
    text('SALVAGE', 538, 27, 9, P.muted, 500, 'left', true);
    text(Math.floor(state.credits).toLocaleString('en-US'), 538, 58, 30, P.gold, 550, 'left', true);
    text('CR', 659, 57, 11, P.gold, 400, 'left', true);
    text('RECOVER · REFIT · GO FURTHER', 538, 77, 8, P.muted, 400, 'left', true);
    line(706, 22, 706, 75);
    const fuelColor = state.fuel < 25 ? P.orange : P.teal;
    text('FUEL', 730, 27, 9, P.muted, 500, 'left', true);
    text(`${Math.ceil(state.fuel)}`, 730, 56, 25, fuelColor, 500, 'left', true);
    text(`/ ${state.stats.maxFuel}`, 793, 55, 11, P.muted, 400, 'left', true);
    gauge(730, 69, 132, state.fuel / state.stats.maxFuel, fuelColor);
    line(887, 22, 887, 75);
    text('HULL', 911, 27, 9, P.muted, 500, 'left', true);
    text(`${Math.ceil(state.hull / state.stats.maxHull * 100)}%`, 911, 56, 25, state.hull < 30 ? P.red : P.text, 500, 'left', true);
    gauge(911, 69, 122, state.hull / state.stats.maxHull, P.blue);
    line(1058, 22, 1058, 75);
    text('MISSION WINDOW', 1082, 27, 9, P.muted, 500, 'left', true);
    text(formatClock(state.clock), 1082, 57, 28, state.clock < 120 ? P.orange : P.text, 500, 'left', true);
    text('LOCAL / COUNTING DOWN', 1082, 77, 8, P.muted, 400, 'left', true);
  }

  function drawRecorder(state) {
    c.fillStyle = '#0a141ff2'; c.fillRect(968, 96, 312, 548);
    line(968, 96, 968, 644, '#30484c');
    text('FLIGHT RECORDER', 992, 128, 11, P.text, 650, 'left', true);
    circle(1246, 123, 3, P.teal, true);
    text(`${String(state.log.finds).padStart(2, '0')} FINDS  /  ${state.log.relics} RELICS`, 992, 150, 9, P.teal, 400, 'left', true);
    text('L  EXPAND', 1254, 150, 8, P.muted, 400, 'right', true);
    line(991, 162, 1255, 162);
    const entries = state.log.entries.slice(0, 4);
    entries.forEach((entry, i) => {
      const y = 180 + i * 62;
      const isRelic = entry.kind === 'relic';
      const color = isRelic ? P.gold : entry.type === 'find' ? P.teal : entry.type === 'contract' ? P.orange : P.muted;
      diamond(998, y + 9, 4, color, isRelic);
      text(flightTime(entry.time), 1011, y, 8, P.muted, 400, 'left', true);
      const value = entry.value ? `${entry.value >= 0 ? '+' : ''}${entry.value} CR` : entry.type.toUpperCase();
      text(value, 1253, y, 8.5, color, 500, 'right', true);
      text(entry.name.length > 29 ? entry.name.slice(0, 27) + '…' : entry.name, 1011, y + 20, 12, isRelic ? P.gold : P.text, 550);
      text(entry.system.toUpperCase(), 1011, y + 37, 8, P.muted, 400, 'left', true);
      if (i < 3) line(1010, y + 48, 1254, y + 48, '#22353b80');
    });
    if (!state.log.finds) text('A quiet sector is never an empty one.', 992, 430, 11, P.muted);
    const complete = state.contracts.filter(Boolean).length;
    const contractIndex = state.contracts.findIndex(value => !value);
    const contract = CONTRACTS[contractIndex < 0 ? 4 : contractIndex];
    line(991, 432, 1255, 432);
    text('SURVEY CONTRACT', 992, 456, 9, P.muted, 500, 'left', true);
    text(`${complete} / 5`, 1254, 456, 10, P.teal, 500, 'right', true);
    text(contract.name, 992, 482, 17, P.text, 550);
    contract.objectives.forEach((objective, i) => {
      const y = 508 + i * 23;
      const current = Math.min(objective.target, state.progress[objective.stat]);
      const done = current >= objective.target;
      box(993, y - 9, 10, 10, done ? '#294941' : '#101e28', done ? P.teal : P.muted, 1);
      if (done) text('✓', 998, y, 9, P.teal, 600, 'center');
      text(objective.text.replace('three', '3').replace('two', '2').replace('six', '6').replace('fifteen', '15'), 1013, y, 10, done ? P.teal : P.muted);
      text(`${current}/${objective.target}`, 1253, y, 9, P.text, 400, 'right', true);
    });
    text(`PAYOUT +${contract.reward} CR`, 992, 560, 9, P.gold, 500, 'left', true);
    for (let i = 0; i < 5; i++) box(992 + i * 54, 579, 44, 3, state.contracts[i] ? P.teal : '#2a3a41', null, 1);
    text('LICENSE', 992, 614, 8, P.muted, 500, 'left', true);
    text(state.rank.toUpperCase(), 1253, 614, 11, P.teal, 500, 'right', true);
    text(`TOTAL RECOVERED  ${state.log.value.toLocaleString('en-US')} CR`, 992, 635, 8, P.muted, 400, 'left', true);
  }

  function drawBottom(state, overlay, muted) {
    c.fillStyle = '#0b1620'; c.fillRect(0, 644, 1280, 76);
    line(0, 644, 1280, 644, '#3a5353');
    circle(29, 660, 2.5, state.stranded ? P.orange : P.teal, true);
    let message = 'WASD / ARROWS thrust · SHIFT brake · Hold mouse in space to steer';
    if (state.stranded) message = 'FUEL DEPLETED · Q rescue: up to 100 CR + 65s. Unpaid rescue also costs 18 hull.';
    else if (state.harvest) message = 'Recovery tether stabilised. Hold position; the recorder will catalogue the find.';
    else if (state.notice?.timer > 0) message = state.notice.text;
    else if (state.target) message = 'F  INTERACT WITH NEARBY SITE · Release thrust or hold SHIFT to stabilise.';
    text(message, 42, 664, 11, state.stranded ? P.orange : P.muted);
    text('KESTREL / SS-07', 1253, 664, 9, P.muted, 400, 'right', true);
    button('map', 'M  STAR MAP', 24, 681, 145, 28, overlay === 'map');
    button('scan', state.scanCooldown > 0 ? `SCAN  ${state.scanCooldown.toFixed(1)}s` : 'SPACE  SCAN', 179, 681, 145, 28);
    button('interact', state.harvest ? 'RECOVERING…' : 'F  DOCK / SURVEY', 334, 681, 176, 28);
    button('upgrades', 'U  WORKSHOP', 520, 681, 150, 28, overlay === 'upgrades');
    button('log', 'L  DISCOVERIES', 680, 681, 160, 28, overlay === 'log');
    button('pause', 'P  PAUSE', 850, 681, 124, 28);
    button('mute', muted ? 'V  SOUND OFF' : 'V  SOUND ON', 984, 681, 151, 28);
    button(state.stranded ? 'rescue' : 'brake', state.stranded ? 'Q  RESCUE' : 'SHIFT BRAKE', 1145, 681, 111, 28, state.stranded || state.brakeHold);
  }

  function drawBanner(state) {
    if (!state.banner?.timer) return;
    const banner = state.banner;
    const x = 146; const y = 144;
    glow(493, 172, 260, '#dfb46b1b');
    box(x, y, 694, 85, '#1c2524f5', '#bca16b', 4);
    line(x, y, x + 694, y, P.gold, 2);
    diamond(x + 31, y + 33, 13, P.gold);
    diamond(x + 31, y + 33, 5, P.gold, true);
    text('RARE ARTEFACT / CATALOGUED', x + 58, y + 22, 8, P.gold, 500, 'left', true);
    text(banner.title, x + 58, y + 45, 15, P.gold, 650);
    text(`+${banner.value} SALVAGE`, x + 58, y + 67, 11, P.text, 500, 'left', true);
    text('THE SECTOR REMEMBERS.', x + 674, y + 67, 8, P.muted, 400, 'right', true);
  }

  function drawMap(state) {
    box(51, 143, 867, 477, '#0b1923f5', '#476369', 6);
    text('THE LANTERN SECTOR', 78, 176, 23, P.text, 600);
    text('09 SYSTEMS / 24 WORLDS / 06 DERELICTS', 78, 197, 9, P.muted, 400, 'left', true);
    button('close', '×', 871, 157, 27, 26);
    const px = s => 95 + s.x * 730;
    const py = s => 224 + s.y * 295;
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.ellipse(522, 359, 100 + i * 91, 39 + i * 41, -.4, 0, Math.PI * 2);
      c.strokeStyle = '#8aa6a312'; c.lineWidth = 1; c.stroke();
    }
    for (const [a, b] of ROUTES) line(px(SYSTEMS[a]), py(SYSTEMS[a]), px(SYSTEMS[b]), py(SYSTEMS[b]), '#59747c55', 1, [3, 5]);
    for (let i = 1; i < state.route.length; i++) {
      const a = SYSTEMS[state.route[i - 1]]; const b = SYSTEMS[state.route[i]];
      line(px(a), py(a), px(b), py(b), '#ffbd7f30', 7);
      line(px(a), py(a), px(b), py(b), P.orange, 1.6);
      const mx = (px(a) + px(b)) / 2; const my = (py(a) + py(b)) / 2;
      diamond(mx, my, 3, P.orange, true);
    }
    SYSTEMS.forEach(system => {
      const x = px(system); const y = py(system);
      const current = system.id === state.system;
      const selected = system.id === state.selectedSystem;
      if (selected || current) { glow(x, y, 40, `${system.color}2b`); circle(x, y, selected ? 19 : 16, selected ? P.orange : P.teal); }
      if (current) circle(x, y, 22, '#7bdacb42');
      circle(x, y, 5, system.color, true);
      circle(x, y, 9, `${system.color}60`);
      text(system.name.toUpperCase(), x, y + 27, 10, current ? P.teal : P.text, 550, 'center', true);
      const planets = PLANETS.filter(p => p.system === system.id).length;
      text(`${planets} WORLDS${state.visited.has(system.id) ? ' · CHARTED' : ' · UNKNOWN'}`, x, y + 41, 7, P.muted, 400, 'center', true);
      const station = state.sites.some(s => s.system === system.id && s.kind === 'station');
      if (station) { box(x + 16, y - 7, 5, 5, '#77928c', null, 1); }
      hits.push({ id: `system:${system.id}`, x: x - 50, y: y - 22, width: 100, height: 68, enabled: true });
      if (current) drawShip({ x: x - 25, y: y - 25, angle: -.55, thrusting: true }, state.elapsed, .56);
    });
    line(76, 548, 894, 548, '#3c5355');
    const target = SYSTEMS[state.selectedSystem];
    text(target.name, 78, 574, 17, P.text, 550);
    text(target.description, 78, 596, 10, P.muted);
    let fuel = 0; let seconds = 0;
    for (let i = 1; i < state.route.length; i++) {
      const cost = jumpCost(state.route[i - 1], state.route[i], state.stats); fuel += cost.fuel; seconds += cost.time;
    }
    text(`${state.route.length - 1} FOLDS  /  ${fuel} FUEL  /  ${seconds}s`, 671, 574, 10, P.orange, 500, 'right', true);
    text('CLICK A STAR · ← → SELECT · 1–9 DIRECT', 671, 596, 8, P.muted, 400, 'right', true);
    button('jump', 'J / ENTER  JUMP', 693, 564, 200, 37, true, state.route.length > 1);
    text('PLANNING PAUSED · ONE FOLD AT A TIME', 894, 215, 8, P.teal, 400, 'right', true);
  }

  function drawUpgrades(state) {
    box(51, 143, 867, 477, '#0b1923fa', '#476369', 6);
    text('KESTREL / FIELD WORKSHOP', 78, 177, 22, P.text, 600);
    const nearby = state.sites.some(s => s.system === state.system && s.kind === 'station' && s.revealed && Math.hypot(s.x - state.ship.x, s.y - state.ship.y) < 94 + state.stats.reach);
    text(nearby ? 'RELAY LINK ESTABLISHED · EQUIPMENT READY TO INSTALL' : 'APPROACH A SCANNED STATION TO INSTALL · BROWSE ALL 12 UPGRADES', 78, 199, 9, nearby ? P.teal : P.orange, 400, 'left', true);
    button('close', '×', 871, 157, 27, 26);
    UPGRADES.forEach((upgrade, index) => {
      const x = 77 + index % 3 * 273; const y = 215 + Math.floor(index / 3) * 80;
      const bought = state.upgrades.includes(upgrade.id);
      const selected = index === (state.workshopSelection || 0);
      const over = hover.x >= x && hover.x <= x + 256 && hover.y >= y && hover.y <= y + 70;
      box(x, y, 256, 70, bought ? '#17312f' : over || selected ? '#203239' : '#12222d', bought ? '#4b897b' : selected ? P.teal : '#30474d', 4);
      text(upgrade.category, x + 12, y + 16, 7, P.muted, 400, 'left', true);
      text(upgrade.name, x + 12, y + 37, 13, P.text, 550);
      text(upgrade.text, x + 12, y + 56, 9, P.muted);
      text(bought ? '✓ FITTED' : `${upgrade.cost} CR`, x + 244, y + 16, 8, bought ? P.teal : P.gold, 500, 'right', true);
      hits.push({ id: `buy:${upgrade.id}`, x, y, width: 256, height: 70, enabled: !bought });
    });
    button('refuel', 'T  REFUEL · 24 CR', 78, 552, 239, 39, false, nearby);
    button('repair', 'H  REPAIR +35 · 32 CR', 330, 552, 265, 39, false, nearby);
    text('← → SELECT / ENTER BUY', 891, 567, 8, P.muted, 400, 'right', true);
    text(`${state.upgrades.length} / 12 INSTALLED`, 891, 588, 10, P.teal, 400, 'right', true);
  }

  function drawLog(state) {
    box(51, 143, 867, 477, '#0b1923fa', '#476369', 6);
    text('THE THINGS WE BROUGHT BACK', 78, 177, 23, P.text, 600);
    text(`${state.log.finds} UNIQUE FINDS · ${state.log.relics} RELICS · ${state.log.value} SALVAGE RECOVERED`, 78, 200, 10, P.teal, 400, 'left', true);
    button('close', '×', 871, 157, 27, 26);
    const finds = state.log.entries.filter(entry => state.logFilter === 'all' || entry.type === 'find');
    const page = state.logPage || 0;
    const entries = finds.slice(page * 6, page * 6 + 6);
    entries.forEach((entry, i) => {
      const y = 230 + i * 54;
      diamond(87, y + 7, 5, entry.kind === 'relic' ? P.gold : P.teal, entry.kind === 'relic');
      text(entry.name, 108, y + 3, 13, entry.kind === 'relic' ? P.gold : P.text, 550);
      text(`${entry.system} · ${flightTime(entry.time)}`, 892, y + 3, 9, P.muted, 400, 'right', true);
      text(entry.detail, 108, y + 24, 10, P.muted);
      text(entry.value ? `${entry.value > 0 ? '+' : ''}${entry.value} CR` : entry.type.toUpperCase(), 892, y + 24, 10, P.teal, 400, 'right', true);
      line(108, y + 37, 894, y + 37, '#2c424647');
    });
    button('logFilter', state.logFilter === 'all' ? 'SHOW FINDS ONLY' : 'SHOW ALL ENTRIES', 78, 569, 190, 29);
    button('logPrev', '← NEWER', 679, 569, 101, 29, false, page > 0);
    button('logNext', 'OLDER →', 791, 569, 101, 29, false, (page + 1) * 6 < finds.length);
    text(`PAGE ${page + 1} / ${Math.max(1, Math.ceil(finds.length / 6))}`, 455, 588, 9, P.muted, 400, 'center', true);
  }

  function drawTitle(state, best) {
    c.fillStyle = '#06101ac9'; c.fillRect(0, 96, 968, 548);
    text('AN EXPLORATION / RECOVERY EXPEDITION', 66, 175, 10, P.teal, 500, 'left', true);
    text('STARLIGHT', 61, 271, 76, P.text, 800);
    text('SALVAGE', 61, 345, 76, P.text, 800);
    line(67, 376, 579, 376, '#7ba29a', 1);
    // These two lines are the full, exact count subtitle of TITLE, laid out for the fixed field.
    const counts = TITLE.split(' — ')[1];
    text('— ' + counts.slice(0, counts.indexOf('12 upgrades')), 66, 406, 14, P.teal, 500);
    text(counts.slice(counts.indexOf('12 upgrades')), 66, 431, 14, P.teal, 500);
    wrap('The lights went quiet. The stories did not. Take the Kestrel beyond the beacons, recover what remains, and find your way home.', 67, 472, 510, 15, P.muted, 24, 3);
    button('start', 'PRESS SPACE  /  BEGIN EXPEDITION  →', 67, 554, 429, 43, true);
    text(`BEST RECOVERY  ${best.toLocaleString('en-US')} CR`, 67, 624, 9, P.muted, 400, 'left', true);
    drawShip({ x: 769, y: 420, angle: -.5, thrusting: true }, 3, 2.6);
    text('KESTREL', 769, 534, 15, P.text, 600, 'center', true);
    text('SALVAGE SURVEY SKIFF / 07', 769, 555, 8, P.muted, 400, 'center', true);
  }

  function drawEnd(state, screen, best) {
    c.fillStyle = '#06101abf'; c.fillRect(0, 132, 968, 512);
    box(120, 195, 727, 375, '#0b1927f5', '#647f77', 7);
    const victory = screen === SCREEN_VICTORY;
    text(victory ? 'ALL FIVE CONTRACTS COMPLETE' : screen === SCREEN_PAUSED ? 'MISSION CLOCK HELD' : 'EXPEDITION ENDED', 484, 239, 10, P.teal, 500, 'center', true);
    text(victory ? 'SECTOR CHARTED' : screen === SCREEN_PAUSED ? 'A MOMENT OF QUIET' : 'SIGNAL LOST', 484, 299, 39, P.text, 700, 'center');
    text(victory ? 'Nine lights. A thousand stories. You brought them home.' : screen === SCREEN_PAUSED ? 'The sector will wait. Your next discovery is still out there.' : state.reason, 484, 337, 14, P.muted, 400, 'center');
    text(`${state.log.finds} FINDS  ·  ${state.visited.size} SYSTEMS  ·  ${Math.floor(state.progress.earned)} SALVAGE RECOVERED`, 484, 387, 12, P.gold, 500, 'center', true);
    text(`${state.rank.toUpperCase()}  /  BEST ${Math.max(best, state.progress.earned)} CR`, 484, 419, 10, P.teal, 400, 'center', true);
    button(screen === SCREEN_PAUSED ? 'resume' : 'start', screen === SCREEN_PAUSED ? 'P / SPACE  RESUME FLIGHT' : 'R / SPACE  ANOTHER EXPEDITION', 279, 468, 410, 44, true);
    if (screen === SCREEN_PAUSED) button('restart', 'R  RESTART', 392, 526, 185, 28);
  }

  function draw(state, screen = SCREEN_PLAY, best = 0, overlay = null, pointer = null, muted = false) {
    hits = [];
    hover = pointer || { x: -1, y: -1 };
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = P.space; c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    c.save();
    if (state.shake > .05) c.translate(Math.sin(state.elapsed * 58) * state.shake, Math.cos(state.elapsed * 71) * state.shake * .5);
    drawSpace(state); c.restore();
    drawHud(state); drawRecorder(state); drawBottom(state, overlay, muted);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen !== SCREEN_PLAY) drawEnd(state, screen, best);
    else if (overlay === 'map') drawMap(state);
    else if (overlay === 'upgrades') drawUpgrades(state);
    else if (overlay === 'log') drawLog(state);
    else drawBanner(state);
    if (state.stranded && screen === SCREEN_PLAY && !overlay) {
      box(258, 543, 455, 57, '#33251ff5', '#bd8b5c');
      text('DRIFTING / NO PROPELLANT', 485, 566, 13, P.orange, 600, 'center', true);
      button('rescue', 'Q  CALL RESCUE TENDER', 340, 575, 290, 23, true);
    }
    canvas.style.cursor = hits.some(hit => hit.enabled && hover.x >= hit.x && hover.x <= hit.x + hit.width && hover.y >= hit.y && hover.y <= hit.y + hit.height) ? 'pointer' : 'crosshair';
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    draw,
    hitTest(x, y) { return [...hits].reverse().find(h => h.enabled && x >= h.x && x <= h.x + h.width && y >= h.y && y <= h.y + h.height)?.id || null; },
  };
}
