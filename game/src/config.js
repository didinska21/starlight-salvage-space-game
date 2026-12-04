// The complete authored sector, discovery catalogue, equipment, contracts and simulation tuning.
export const TITLE = 'STARLIGHT SALVAGE — 9 star systems, 24 planets, 6 derelict stations, 12 upgrades, 5 survey contracts, 40+ discoveries';
export const FIELD = { width: 1280, height: 720, flight: { left: 30, right: 948, top: 133, bottom: 625 } };
export const STEP = 1 / 60;
export const BEST_KEY = 'starlight-salvage.best.v1';
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
export const PALETTE = {
  space: '#080f19', panel: '#0c1822', line: '#24383f', text: '#e4ece9', muted: '#8ba5ac',
  teal: '#79e2d0', orange: '#ffb169', gold: '#f6d48a', red: '#ef837e', blue: '#8db9df',
};
export const TUNING = {
  clock: 1080, fuel: 120, hull: 100, thrust: 118, speed: 194, drag: 0.045, brake: 3.8,
  thrustFuel: 0.54, scanFuel: 1.5, scanRadius: 330, scanSpeed: 265, scanCooldown: 3.2,
  jumpFuel: 14, jumpDistanceFuel: 0.038, jumpTime: 19, jumpDistanceTime: 0.048,
  dockRange: 94, dockSpeed: 94, surveyRange: 65, harvestSeconds: 2.8, surveySeconds: 1.6,
  tetherDamping: .22,
  asteroidCount: 23, asteroidDamage: 8, collisionImmunity: 1.15,
  flarePeriod: 53, flareWarning: 7, flareDuration: 4, flareDamage: 6, flareShelter: 115,
  rescueCost: 100, rescueTime: 65, rescueHull: 18, refuelCost: 24, repairCost: 32, repairHull: 35,
  trailLength: 34, relicBanner: 6.5, noticeSeconds: 4.5,
  findFuel: 28, findHull: 18, findTime: 40, threatYield: .18, threatFlare: .12,
  rescueFuelFraction: .45,
};

// Map coordinates are fractions of the chart; threat also increases the value of local finds.
export const SYSTEMS = [
  { id: 0, name: 'Lumen Reach', x: .10, y: .57, color: '#80d8cb', risk: 1, tag: 'THE DEPARTURE', description: 'Quiet orbits. A forgotten relay still answers.' },
  { id: 1, name: 'Cinder Veil', x: .29, y: .28, color: '#e5aa78', risk: 2, tag: 'ASH & AMBER', description: 'Solar squalls roll through a broken mining belt.' },
  { id: 2, name: 'Pale Meridian', x: .32, y: .79, color: '#a5c8df', risk: 2, tag: 'THE ICE LINE', description: 'Frozen oceans preserve the voices of old ships.' },
  { id: 3, name: 'Viridian Drift', x: .48, y: .51, color: '#84d4ab', risk: 3, tag: 'THE GREEN SEA', description: 'Living spores grow on abandoned hulls.' },
  { id: 4, name: 'Glasswake', x: .55, y: .12, color: '#baa9dd', risk: 3, tag: 'SHATTERED LIGHT', description: 'Crystal storms conceal a valuable signal.' },
  { id: 5, name: 'Ember Crown', x: .70, y: .71, color: '#f2a273', risk: 4, tag: 'THE FURNACE', description: 'Heavy salvage, close to an unstable star.' },
  { id: 6, name: 'Hollow Choir', x: .73, y: .34, color: '#c6a7d9', risk: 4, tag: 'LOST FREQUENCIES', description: 'A silent shipyard circles a singing moon.' },
  { id: 7, name: 'Blue Expanse', x: .89, y: .89, color: '#77b5e5', risk: 5, tag: 'BEYOND THE LANTERNS', description: 'Uncharted deep water beneath alien skies.' },
  { id: 8, name: 'Last Lantern', x: .96, y: .48, color: '#efd28d', risk: 5, tag: 'THE EDGE OF THE KNOWN', description: 'The oldest beacon guards the richest relics.' },
];
export const ROUTES = [[0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[2,5],[3,4],[3,5],[3,6],[4,6],[5,6],[5,7],[6,8],[7,8]];

// Every planet has its own name, surface, colour and persistent survey record.
export const PLANETS = [
  { name: 'Aurelia', system: 0, type: 'RINGED OCEAN', color: '#4f9b91', x: 568, y: 348, radius: 104, rings: true },
  { name: 'Morrow', system: 0, type: 'DUST MOON', color: '#9685ad', x: 185, y: 251, radius: 43 },
  { name: 'Saffron', system: 0, type: 'DESERT WORLD', color: '#b27d55', x: 796, y: 549, radius: 37 },
  { name: 'Kindle', system: 1, type: 'LAVA WORLD', color: '#b26349', x: 570, y: 348, radius: 96 },
  { name: 'Vesper', system: 1, type: 'ASH MOON', color: '#8b8485', x: 183, y: 258, radius: 43 },
  { name: 'Ochre', system: 1, type: 'BANDED GIANT', color: '#b89a64', x: 797, y: 550, radius: 47, rings: true },
  { name: 'Nacre', system: 2, type: 'ICE OCEAN', color: '#8baec1', x: 569, y: 350, radius: 106, rings: true },
  { name: 'Stillwater', system: 2, type: 'FROZEN MOON', color: '#a8b8c1', x: 185, y: 255, radius: 49 },
  { name: 'Thistle', system: 3, type: 'GARDEN WORLD', color: '#6b9a77', x: 568, y: 348, radius: 101 },
  { name: 'Fernfall', system: 3, type: 'SPORE MOON', color: '#9da474', x: 185, y: 253, radius: 39 },
  { name: 'Undertow', system: 3, type: 'OCEAN WORLD', color: '#5e8f9c', x: 798, y: 547, radius: 45 },
  { name: 'Prism', system: 4, type: 'CRYSTAL WORLD', color: '#a48fb4', x: 568, y: 349, radius: 103, rings: true },
  { name: 'Frostglass', system: 4, type: 'SILICATE MOON', color: '#9cbfc4', x: 184, y: 252, radius: 44 },
  { name: 'Crucible', system: 5, type: 'MOLTEN WORLD', color: '#ba754e', x: 570, y: 348, radius: 107 },
  { name: 'Coalheart', system: 5, type: 'IRON MOON', color: '#837b7b', x: 186, y: 254, radius: 45 },
  { name: 'Solace', system: 5, type: 'RINGED GIANT', color: '#c29f79', x: 797, y: 548, radius: 46, rings: true },
  { name: 'Canticle', system: 6, type: 'VIOLET OCEAN', color: '#8476a7', x: 569, y: 347, radius: 102, rings: true },
  { name: 'Mute', system: 6, type: 'HOLLOW MOON', color: '#9099a3', x: 185, y: 251, radius: 45 },
  { name: 'Bellwether', system: 6, type: 'STORM WORLD', color: '#9a8ca4', x: 795, y: 548, radius: 47 },
  { name: 'Cerulean', system: 7, type: 'DEEP OCEAN', color: '#548cb7', x: 568, y: 349, radius: 108 },
  { name: 'Skein', system: 7, type: 'CLOUD GIANT', color: '#89b1c9', x: 186, y: 255, radius: 48, rings: true },
  { name: 'Tidelock', system: 7, type: 'TIDAL MOON', color: '#77919f', x: 797, y: 548, radius: 39 },
  { name: 'Hearth', system: 8, type: 'GOLDEN WORLD', color: '#b6a372', x: 570, y: 348, radius: 107, rings: true },
  { name: 'Wick', system: 8, type: 'BEACON MOON', color: '#c9b597', x: 185, y: 254, radius: 42 },
];
export const STATIONS = [
  { name: 'Peregrine Relay', system: 0, x: 787, y: 218, color: '#88a6a3' },
  { name: 'Kiln Nine', system: 1, x: 785, y: 217, color: '#b4957c' },
  { name: 'Verdant Anchorage', system: 3, x: 786, y: 217, color: '#8aa68f' },
  { name: 'The Looking Glass', system: 4, x: 786, y: 218, color: '#a59aba' },
  { name: 'Choir Drydock', system: 6, x: 787, y: 218, color: '#aaa0b4' },
  { name: 'Lantern Keep', system: 8, x: 786, y: 217, color: '#b7aa88' },
];

export const UPGRADES = [
  { id: 'engine', name: 'Vector Thrusters', cost: 160, text: '+30% acceleration', stat: 'thrust', amount: 1.30, mode: 'multiply', category: 'PROPULSION' },
  { id: 'speed', name: 'Slipstream Drive', cost: 220, text: '+25% maximum speed', stat: 'speed', amount: 1.25, mode: 'multiply', category: 'PROPULSION' },
  { id: 'tank', name: 'Auxiliary Bladder', cost: 140, text: '+55 fuel capacity; filled', stat: 'maxFuel', amount: 55, mode: 'add', category: 'FUEL SYSTEM' },
  { id: 'injector', name: 'Ion Recycler', cost: 180, text: 'Thrust uses 35% less fuel', stat: 'fuelUse', amount: .65, mode: 'multiply', category: 'FUEL SYSTEM' },
  { id: 'scanner', name: 'Longwave Array', cost: 180, text: '+45% scan radius', stat: 'scanRadius', amount: 1.45, mode: 'multiply', category: 'SURVEY' },
  { id: 'pulse', name: 'Rapid Pulse Core', cost: 130, text: 'Scan cooldown reduced 45%', stat: 'scanCooldown', amount: .55, mode: 'multiply', category: 'SURVEY' },
  { id: 'hull', name: 'Ceramic Bulkheads', cost: 170, text: '+45 maximum hull; repaired', stat: 'maxHull', amount: 45, mode: 'add', category: 'DEFENCE' },
  { id: 'shield', name: 'Flare Shroud', cost: 190, text: 'Solar flare damage −70%', stat: 'flareResist', amount: .30, mode: 'multiply', category: 'DEFENCE' },
  { id: 'yield', name: 'Matter Reclaimer', cost: 240, text: '+30% salvage from every find', stat: 'yield', amount: 1.30, mode: 'multiply', category: 'RECOVERY' },
  { id: 'tractor', name: 'Tractor Lattice', cost: 150, text: '+65 docking / survey range', stat: 'reach', amount: 65, mode: 'add', category: 'RECOVERY' },
  { id: 'jump', name: 'Fold Navigator', cost: 210, text: 'Jumps use 30% less fuel', stat: 'jumpUse', amount: .70, mode: 'multiply', category: 'NAVIGATION' },
  { id: 'clock', name: 'Chronometer Link', cost: 200, text: '+180 seconds mission time', stat: 'clock', amount: 180, mode: 'add', category: 'NAVIGATION' },
];
export const CONTRACTS = [
  { id: 'pathfinder', name: 'First Light', reward: 140, objectives: [{ stat: 'systems', target: 3, text: 'Chart three star systems' }, { stat: 'surveys', target: 2, text: 'Survey two planets' }] },
  { id: 'scrapper', name: 'Ghosts of Industry', reward: 200, objectives: [{ stat: 'stations', target: 2, text: 'Salvage two derelict stations' }, { stat: 'earned', target: 500, text: 'Recover 500 salvage' }] },
  { id: 'archivist', name: 'An Echo, Answered', reward: 260, objectives: [{ stat: 'relics', target: 2, text: 'Recover two rare relics' }, { stat: 'revealed', target: 6, text: 'Reveal six hidden signals' }] },
  { id: 'surveyor', name: 'Beyond the Beacons', reward: 320, objectives: [{ stat: 'systems', target: 6, text: 'Chart six star systems' }, { stat: 'surveys', target: 6, text: 'Survey six planets' }] },
  { id: 'master', name: 'The Last Lantern', reward: 450, objectives: [{ stat: 'outer', target: 1, text: 'Reach Last Lantern' }, { stat: 'finds', target: 15, text: 'Catalogue fifteen discoveries' }] },
];

// Forty-eight unique finds: 24 planetary surveys, six derelict hauls and two hidden sites per system.
export const DISCOVERIES = [
  { name: 'The Singing Reef', kind: 'biosignature', value: 85, note: 'Coral remembers the tides of a vanished moon.', effect: 'intel' },
  { name: 'Pilgrim Footprints', kind: 'archive', value: 60, note: 'Bootprints in dust older than the relay.' },
  { name: 'Saffron Seed Vault', kind: 'cache', value: 75, note: 'Sealed seeds, still viable after centuries.', effect: 'fuel' },
  { name: 'Ember Silica', kind: 'mineral', value: 95, note: 'Heat-grown glass that bends starlight.' },
  { name: 'A Miner’s Last Map', kind: 'archive', value: 65, note: 'A hand-drawn path through the ash.', effect: 'intel' },
  { name: 'Amber Rain', kind: 'anomaly', value: 110, note: 'Gemstones condense beneath copper clouds.' },
  { name: 'The Frozen Broadcast', kind: 'archive', value: 115, note: 'A farewell encoded in the ocean ice.', effect: 'time' },
  { name: 'Bluefire Algae', kind: 'biosignature', value: 80, note: 'Light without heat. A tiny, patient sun.', effect: 'fuel' },
  { name: 'Verdant Astrolabe', kind: 'relic', value: 240, note: 'An instrument that charts living things.', effect: 'intel' },
  { name: 'Sporeglass Pearls', kind: 'mineral', value: 100, note: 'A forest condensed into translucent beads.' },
  { name: 'Undertow Nursery', kind: 'biosignature', value: 125, note: 'New life thrives around an ancient engine.', effect: 'repair' },
  { name: 'The Split Horizon', kind: 'anomaly', value: 140, note: 'One sunrise reflected in seven directions.', effect: 'intel' },
  { name: 'Glass Orchard', kind: 'mineral', value: 105, note: 'Crystals arranged with deliberate care.' },
  { name: 'Crucible Heartstone', kind: 'mineral', value: 155, note: 'A cool core inside a burning world.' },
  { name: 'Iron Petals', kind: 'biosignature', value: 130, note: 'Metal blooms unfolding toward the sun.', effect: 'repair' },
  { name: 'The Solace Engine', kind: 'relic', value: 300, note: 'An engine built to carry a whole city.', effect: 'fuel' },
  { name: 'Violet Harmonics', kind: 'anomaly', value: 155, note: 'The ocean sings in mathematical intervals.', effect: 'time' },
  { name: 'A Room of Silence', kind: 'archive', value: 120, note: 'An empty chamber that absorbs radio waves.' },
  { name: 'Storm Shepherds', kind: 'biosignature', value: 145, note: 'Living ribbons guide the lightning.' },
  { name: 'The Deep Lanterns', kind: 'biosignature', value: 175, note: 'A city of lights below the blue abyss.', effect: 'intel' },
  { name: 'Cloudweaver Silk', kind: 'mineral', value: 150, note: 'A strand longer than the planet is wide.' },
  { name: 'The Tidal Compass', kind: 'relic', value: 340, note: 'Its needle points to a forgotten home.', effect: 'time' },
  { name: 'Hearthlight Archive', kind: 'archive', value: 200, note: 'The first surveyors left their stories here.', effect: 'intel' },
  { name: 'The Keeper’s Promise', kind: 'relic', value: 400, note: 'A beacon kept burning for someone who never came.' },
  { name: 'Peregrine Flight Recorder', kind: 'archive', value: 165, note: 'Final course: outward. Crew: unaccounted for.', effect: 'fuel' },
  { name: 'Kiln Reactor Coils', kind: 'cache', value: 195, note: 'The emergency reactor is still warm.', effect: 'fuel' },
  { name: 'Anchorage Medbay', kind: 'cache', value: 205, note: 'Sterile nanofibres repair the skiff.', effect: 'repair' },
  { name: 'Mirror-Drive Blueprint', kind: 'archive', value: 235, note: 'A clever shortcut through folded space.', effect: 'time' },
  { name: 'The Choir’s Black Box', kind: 'relic', value: 320, note: 'Seven voices. One final note.', effect: 'intel' },
  { name: 'Keeper’s Reserve', kind: 'cache', value: 290, note: 'Fuel left for the next traveller.', effect: 'fuel' },
  { name: 'Heliograph of the Lost', kind: 'relic', value: 280, note: 'A tiny brass sun, transmitting a name.', effect: 'intel' },
  { name: 'Drifter’s Supply Pod', kind: 'cache', value: 90, note: 'A sealed capsule of ion fuel.', effect: 'fuel' },
  { name: 'Cinder Memory Prism', kind: 'relic', value: 285, note: 'A life stored in a sliver of volcanic glass.', effect: 'time' },
  { name: 'Ashwalker Cache', kind: 'cache', value: 110, note: 'A prospector left more than footprints.', effect: 'repair' },
  { name: 'Meridian Star Dial', kind: 'relic', value: 290, note: 'It measures the distance between winters.', effect: 'intel' },
  { name: 'Icebound Courier', kind: 'cache', value: 115, note: 'Undelivered mail and a full fuel cell.', effect: 'fuel' },
  { name: 'The Green Equation', kind: 'anomaly', value: 175, note: 'A self-solving pattern in a cloud of spores.', effect: 'time' },
  { name: 'Gardener’s Reliquary', kind: 'relic', value: 310, note: 'A whole ecosystem in a palm-sized sphere.' },
  { name: 'A Second Reflection', kind: 'anomaly', value: 190, note: 'The skiff’s reflection arrives before the skiff.', effect: 'time' },
  { name: 'Prismatic Fuel Cell', kind: 'cache', value: 130, note: 'Starlight bottled in a flawless lattice.', effect: 'fuel' },
  { name: 'Ember Crown Signet', kind: 'relic', value: 350, note: 'The crest of an unknown wandering fleet.' },
  { name: 'Solar Sail Fragments', kind: 'cache', value: 150, note: 'Golden foil still drinks the sunlight.', effect: 'fuel' },
  { name: 'The Unstruck Bell', kind: 'relic', value: 360, note: 'It rings only in the absence of sound.', effect: 'intel' },
  { name: 'Choir Maintenance Swarm', kind: 'cache', value: 160, note: 'Small machines, eager to mend a hull.', effect: 'repair' },
  { name: 'Expanse Echo', kind: 'anomaly', value: 240, note: 'A reply to a message you have not sent.', effect: 'time' },
  { name: 'The Blue Manuscript', kind: 'relic', value: 390, note: 'Words written in the language of tides.' },
  { name: 'The First Lantern', kind: 'relic', value: 450, note: 'It has burned since before these routes existed.', effect: 'intel' },
  { name: 'End-of-Chart Cache', kind: 'cache', value: 210, note: 'Someone expected you to make it this far.', effect: 'fuel' },
];
