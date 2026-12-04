// The newest-first flight recorder keeps discoveries, signals, system names and audited running totals.
import { SYSTEMS } from './config.js';

export function createLog() {
  return { entries: [], finds: 0, value: 0, relics: 0, sequence: 0 };
}

export function addEntry(log, entry, system, elapsed) {
  const item = { ...entry, system: SYSTEMS[system].name, systemId: system, time: elapsed, id: ++log.sequence };
  log.entries.unshift(item);
  if (item.type === 'find') {
    log.finds += 1;
    log.value += item.value;
    if (item.kind === 'relic') log.relics += 1;
  }
  return item;
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function flightTime(seconds) {
  return `T+${formatClock(seconds)}`;
}
