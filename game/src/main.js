// Boot, fixed 60 Hz stepping, screen actions, browser persistence and two-paint screenshot readiness.
import { BEST_KEY, STEP, TITLE, UPGRADES } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BUY, EVENT_CONTRACT, EVENT_FIND, EVENT_HIT, EVENT_JUMP, EVENT_OVER, EVENT_RELIC, EVENT_SCAN } from './world.js';
import * as I from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
let world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();
let screen = SCREEN_TITLE;
let overlay = null;
let best = 0;
let muted = false;
let workshopSelection = 0;
try { best = Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { /* Storage is optional offline. */ }

function announce(message) { status.textContent = message; }
function start() {
  world = createWorld(createRandom(seed));
  screen = SCREEN_PLAY;
  overlay = null;
  announce('Kestrel launched. Scan with Space. Survey or dock with F. Star map with M.');
}

function toggle(name) {
  if (screen !== SCREEN_PLAY) return;
  overlay = overlay === name ? null : name;
  world.state.logPage = 0;
  announce(overlay ? `${overlay} open. Mission clock paused.` : 'Flight resumed.');
}

function dispatch(id) {
  sound.wake();
  if (id === 'start' || id === 'restart') { start(); return; }
  if (id === 'mute') { muted = sound.toggle(); return; }
  if (id === 'resume') { screen = SCREEN_PLAY; overlay = null; announce('Flight resumed.'); return; }
  if (id === 'close') { overlay = null; return; }
  if (id === 'pause') {
    if (overlay) overlay = null;
    else if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    announce(screen === SCREEN_PAUSED ? 'Paused. The mission clock is held.' : 'Flight resumed.');
    return;
  }
  if (screen !== SCREEN_PLAY) return;
  if (id === 'map' || id === 'upgrades' || id === 'log') toggle(id);
  else if (id === 'scan') { overlay = null; world.scan(); }
  else if (id === 'interact') { overlay = null; world.interact(); }
  else if (id === 'jump') { if (world.jump()) overlay = null; }
  else if (id === 'rescue') world.rescue();
  else if (id === 'brake') world.state.brakeHold = !world.state.brakeHold;
  else if (id === 'refuel') world.service('fuel');
  else if (id === 'repair') world.service('hull');
  else if (id.startsWith('system:')) world.plotRoute(Number(id.split(':')[1]));
  else if (id.startsWith('buy:')) world.buy(id.slice(4));
  else if (id === 'logFilter') { world.state.logFilter = world.state.logFilter === 'all' ? 'finds' : 'all'; world.state.logPage = 0; }
  else if (id === 'logPrev') world.state.logPage = Math.max(0, (world.state.logPage || 0) - 1);
  else if (id === 'logNext') {
    const count = world.state.log.entries.filter(e => world.state.logFilter === 'all' || e.type === 'find').length;
    world.state.logPage = Math.min(Math.max(0, Math.ceil(count / 6) - 1), (world.state.logPage || 0) + 1);
  }
}

function handleEvents(events) {
  if (events & EVENT_RELIC) sound.play('relic');
  else if (events & EVENT_FIND) sound.play('find');
  else if (events & EVENT_CONTRACT) sound.play('find');
  else if (events & EVENT_HIT) sound.play('hit');
  else if (events & EVENT_JUMP) sound.play('jump');
  else if (events & EVENT_BUY) sound.play('buy');
  else if (events & EVENT_SCAN) sound.play('scan');
  if (events & (EVENT_FIND | EVENT_CONTRACT | EVENT_JUMP)) announce(world.state.notice?.text || 'Recorder updated.');
  if (events & EVENT_OVER) {
    overlay = null;
    screen = world.state.outcome === 'victory' ? SCREEN_VICTORY : SCREEN_OVER;
    best = Math.max(best, world.state.progress.earned);
    try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { /* Best remains in memory. */ }
    announce(screen === SCREEN_VICTORY ? 'SECTOR CHARTED. All five survey contracts complete.' : `Signal lost. ${world.state.reason}`);
    sound.play(screen === SCREEN_VICTORY ? 'victory' : 'hit');
  }
}

// Read-only inspection plus normal action dispatch help automated pilots verify real gameplay.
window.__starlight = { get world() { return world; }, get screen() { return screen; }, get overlay() { return overlay; }, dispatch };

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  overlay = scene.overlay;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, screen, 0, overlay);
    painted++;
    if (painted < 2) requestAnimationFrame(paint);
    else { window.__shotReady = true; announce(`${name} scene ready. ${world.state.log.finds} discoveries recorded.`); }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = I.createInput(canvas);
  let accumulator = 0;
  let previous = performance.now();

  function actions() {
    const flags = input.takeActions();
    if (flags) sound.wake();
    if (flags & I.ACTION_MUTE) dispatch('mute');
    if (flags & I.ACTION_RESTART) dispatch('start');
    else if (flags & I.ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_VICTORY)) dispatch('start');
    else if (flags & I.ACTION_CONFIRM && screen === SCREEN_PAUSED) dispatch('resume');
    else if (flags & I.ACTION_PAUSE) dispatch('pause');
    else if (screen === SCREEN_PLAY) {
      if (flags & I.ACTION_MAP) dispatch('map');
      if (flags & I.ACTION_UPGRADES) dispatch('upgrades');
      if (flags & I.ACTION_LOG) dispatch('log');
      if (overlay === 'map') {
        if (flags & I.ACTION_NEXT) world.plotRoute((world.state.selectedSystem + 1) % 9);
        if (flags & I.ACTION_PREVIOUS) world.plotRoute((world.state.selectedSystem + 8) % 9);
        for (const choice of input.takeChoices()) world.plotRoute(choice);
        if (flags & I.ACTION_CONFIRM) dispatch('jump');
      } else if (overlay === 'upgrades') {
        if (flags & I.ACTION_NEXT) workshopSelection = (workshopSelection + 1) % UPGRADES.length;
        if (flags & I.ACTION_PREVIOUS) workshopSelection = (workshopSelection + UPGRADES.length - 1) % UPGRADES.length;
        world.state.workshopSelection = workshopSelection;
        if (flags & I.ACTION_CONFIRM) dispatch(`buy:${UPGRADES[workshopSelection].id}`);
      } else if (!overlay && flags & I.ACTION_SCAN) dispatch('scan');
      if (flags & I.ACTION_INTERACT) dispatch('interact');
      if (flags & I.ACTION_JUMP) dispatch('jump');
      if (flags & I.ACTION_RESCUE) dispatch('rescue');
      if (flags & I.ACTION_REFUEL) dispatch('refuel');
      if (flags & I.ACTION_REPAIR) dispatch('repair');
    }
    for (const click of input.takeClicks()) {
      sound.wake();
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_VICTORY) { dispatch('start'); input.cancelPointer(); continue; }
      const action = renderer.hitTest(click.x, click.y);
      if (action) { dispatch(action); input.cancelPointer(); }
    }
    if (overlay !== 'map') input.takeChoices();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - previous) / 1000, .25);
    previous = now;
    actions();
    if (screen === SCREEN_PLAY && !overlay) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const controls = input.sample(world.state.ship);
        if (controls.x || controls.y) world.state.brakeHold = false;
        controls.brake ||= world.state.brakeHold;
        handleEvents(world.step(STEP, controls));
        accumulator -= STEP;
      }
    } else accumulator = 0;
    renderer.draw(world.state, screen, best, overlay, input.pointer, muted);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; input.cancelPointer(); announce('Paused while the tab is hidden.'); }
  });
  announce(`${TITLE}. Press Space or click to begin.`);
  requestAnimationFrame(frame);
}

if (params.has('shot')) runShot(params.get('shot'));
else runGame();
