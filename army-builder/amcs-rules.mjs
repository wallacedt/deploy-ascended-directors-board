export const RULESET_VERSION = 'AMCS 1.0';
export const POINT_LIMITS = [200, 400, 600, 900, 1200];
export const DEFAULT_COMPOSITION = { footMinimum: 50, mountedMaximum: 35, rareMaximum: 25 };
export const ROSTER_LIMITS = { units: 150, commanders: 50, name: 100, notes: 2000 };

function pricedOptions(entries) {
  return entries.map(([id, label, points]) => ({ id, label, points }));
}

export const CATALOG = {
  troopTypes: [
    { id: 'heavy-foot', label: 'Heavy Foot', strengthPerBase: 4, pointsPerBase: 8, group: 'foot' },
    { id: 'medium-foot', label: 'Medium Foot', strengthPerBase: 3, pointsPerBase: 6, group: 'foot' },
    { id: 'light-foot', label: 'Light Foot', strengthPerBase: 2, pointsPerBase: 4, group: 'foot' },
    { id: 'mounted', label: 'Mounted', strengthPerBase: 3, pointsPerBase: 9, group: 'mounted' },
    { id: 'light-mounted', label: 'Light Mounted', strengthPerBase: 2, pointsPerBase: 7, group: 'mounted' },
    { id: 'chariots', label: 'Chariots', strengthPerBase: 4, pointsPerBase: 12, group: 'mounted' },
    { id: 'elephants', label: 'Elephants', strengthPerBase: 5, pointsPerBase: 16, group: 'mounted' },
    { id: 'artillery-crew', label: 'Artillery Crew', strengthPerBase: 2, pointsPerBase: 5, group: 'artillery' },
  ],
  training: [
    { id: 'rabble', label: 'Rabble', points: 0, skill: 0, tactical: 0, morale: 0, fitness: 'Poor' },
    { id: 'levy', label: 'Levy', points: 4, skill: 0, tactical: 0, morale: 1, fitness: 'Normal' },
    { id: 'trained', label: 'Trained', points: 10, skill: 1, tactical: 1, morale: 1, fitness: 'Normal' },
    { id: 'drilled', label: 'Drilled', points: 16, skill: 1, tactical: 2, morale: 1, fitness: 'Hardy' },
    { id: 'veteran', label: 'Veteran', points: 24, skill: 2, tactical: 2, morale: 2, fitness: 'Hardy' },
    { id: 'elite', label: 'Elite', points: 36, skill: 3, tactical: 3, morale: 2, fitness: 'Elite' },
  ],
  armor: pricedOptions([
    ['none', 'None', 0],
    ['leather', 'Leather', 4],
    ['reinforced', 'Reinforced', 8],
    ['chain', 'Chain', 12],
    ['plate', 'Plate', 18],
  ]),
  shields: pricedOptions([
    ['none', 'None', 0],
    ['round', 'Round', 3],
    ['hoplon-scutum', 'Hoplon / Scutum', 6],
    ['wall-shield', 'Wall Shield', 5],
  ]),
  meleeWeapons: pricedOptions([
    ['none', 'None', 0],
    ['dagger-knife', 'Dagger / Knife', 0],
    ['sword', 'Sword', 3],
    ['spear', 'Spear', 4],
    ['axe-mace', 'Axe / Mace', 5],
    ['polearm', 'Polearm', 6],
    ['pike', 'Pike', 8],
    ['lance', 'Lance', 6],
  ]),
  missileWeapons: pricedOptions([
    ['none', 'None', 0],
    ['sling', 'Sling', 2],
    ['javelin', 'Javelin', 3],
    ['bow', 'Bow', 5],
    ['mounted-bow', 'Mounted Bow', 5],
    ['longbow', 'Longbow', 7],
    ['crossbow', 'Crossbow', 7],
    ['heavy-crossbow', 'Heavy Crossbow', 9],
    ['artillery', 'Artillery', 16],
  ]),
  fitnessUpgrades: pricedOptions([
    ['none', 'None', 0],
    ['hardy', 'Hardy', 3],
    ['elite', 'Elite', 6],
  ]),
  formations: pricedOptions([
    ['shield-wall', 'Shield Wall', 6],
    ['phalanx', 'Phalanx', 8],
    ['wedge', 'Wedge', 5],
    ['square', 'Square', 5],
  ]),
  unitTraits: [
    { id: 'skirmishing-capability', label: 'Skirmishing Capability', points: 4, mountedPoints: 6 },
    ...pricedOptions([
      ['disciplined', 'Disciplined', 4],
      ['shock-troops', 'Shock Troops', 5],
      ['stubborn', 'Stubborn', 5],
      ['fierce', 'Fierce', 3],
      ['missile-trained', 'Missile Trained', 3],
      ['scout', 'Scout', 3],
      ['unruly', 'Unruly', -3],
    ]),
    { id: 'elephant-terror', label: 'Elephant Terror', points: 8, rarePoints: 8, troopType: 'elephants' },
    { id: 'armored-elephant', label: 'Armored Elephant', points: 8, rarePoints: 8, troopType: 'elephants' },
    { id: 'scythed-chariot', label: 'Scythed Chariot', points: 6, rarePoints: 6, troopType: 'chariots' },
  ],
  commanderVoices: [
    { id: 1, label: 'Voice +1 · Junior Officer', points: 15, radius15: 10, radius25: 15 },
    { id: 2, label: 'Voice +2 · Captain', points: 25, radius15: 15, radius25: 22.5 },
    { id: 3, label: 'Voice +3 · General', points: 40, radius15: 25, radius25: 37.5 },
    { id: 4, label: 'Voice +4 · Legendary Commander', points: 60, radius15: 35, radius25: 52.5 },
  ],
  leadershipTraits: pricedOptions([
    ['inspirational-leader', 'Inspirational Leader', 6],
    ['tactical-expert', 'Tactical Expert', 8],
    ['aggressive-commander', 'Aggressive Commander', 6],
    ['rallying-presence', 'Rallying Presence', 6],
  ]),
};

function newId(prefix) {
  return globalThis.crypto?.randomUUID?.() ?? `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function createArmy() {
  return { name: '', pointLimit: 600, ...DEFAULT_COMPOSITION, units: [], commanders: [] };
}

export function createUnit(id = newId('unit')) {
  return {
    id, name: '', troopType: 'medium-foot', bases: 4, training: 'trained',
    armor: 'none', shield: 'none', meleeWeapon: 'none', missileWeapon: 'none',
    skillUpgrades: 0, tacticalUpgrades: 0, moraleUpgrades: 0, fitnessUpgrade: 'none',
    fanatical: false, formations: [], traits: [], flight: false, notes: '',
  };
}

export function createCommander(id = newId('commander')) {
  return { id, name: '', voice: 2, traits: [], attachedUnitId: '', notes: '' };
}

export function createSampleArmy() {
  return {
    ...createArmy(), name: 'Sample Army', pointLimit: 200,
    units: [
      { ...createUnit('sample-shield-wall'), name: 'Heavy Foot Shield Wall', troopType: 'heavy-foot', training: 'veteran', armor: 'reinforced', shield: 'hoplon-scutum', meleeWeapon: 'spear', formations: ['shield-wall'] },
      { ...createUnit('sample-warband'), name: 'Medium Foot Warband', armor: 'leather', meleeWeapon: 'axe-mace', traits: ['fierce'] },
      { ...createUnit('sample-skirmishers'), name: 'Light Mounted Skirmishers', troopType: 'light-mounted', bases: 3, missileWeapon: 'bow', traits: ['skirmishing-capability'] },
    ],
    commanders: [{ ...createCommander('sample-captain'), name: 'Captain', attachedUnitId: 'sample-shield-wall' }],
  };
}

function findOption(options, id) {
  return options.find(option => option.id === id);
}

function selectedOptions(options, selected) {
  if (!Array.isArray(selected)) return [];
  const ids = new Set(selected);
  return options.filter(option => ids.has(option.id));
}

function getFormationOptions(unit) {
  return Array.isArray(unit.traits) && unit.traits.includes('skirmishing-capability') ? [] : CATALOG.formations;
}

function getWeaponOptions(troopType) {
  return CATALOG.missileWeapons.filter(({ id }) => {
    if (id === 'none' || id === 'javelin' || id === 'bow') return true;
    if (troopType?.group === 'mounted') return id === 'mounted-bow';
    if (troopType?.group === 'artillery') return id === 'artillery';
    return id !== 'mounted-bow';
  });
}

export function getUnitOptions(unit = {}) {
  unit ??= {};
  const troopType = findOption(CATALOG.troopTypes, unit.troopType);
  const training = findOption(CATALOG.training, unit.training);
  const unitTraits = CATALOG.unitTraits
    .filter(trait => !trait.troopType || trait.troopType === unit.troopType)
    .map(trait => troopType?.group === 'mounted' && trait.mountedPoints !== undefined
      ? { ...trait, points: trait.mountedPoints }
      : trait);
  return {
    missileWeapons: getWeaponOptions(troopType),
    formations: getFormationOptions(unit),
    unitTraits,
    fitnessUpgrades: CATALOG.fitnessUpgrades.filter(upgrade => {
      if (training?.fitness === 'Elite') return upgrade.id === 'none';
      if (training?.fitness === 'Hardy') return upgrade.id !== 'hardy';
      return true;
    }),
    minBases: 1,
  };
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = limit => value => typeof value === 'string' && value.length <= limit;
const isId = value => isText(100)(value) && value.trim().length > 0;
const isCount = value => Number.isSafeInteger(value) && value >= 0;
const isPositiveCount = value => isCount(value) && value >= 1;
const isPercent = value => Number.isFinite(value) && value >= 0 && value <= 100;
const isBoolean = value => typeof value === 'boolean';
const isOption = options => value => options.some(option => option.id === value);
const isList = limit => value => Array.isArray(value) && value.length <= limit;
const isOptionList = options => value => isList(options.length)(value) && value.every(isOption(options));

const sharedFields = {
  id: [isId, 'must be a nonempty ID of at most 100 characters'],
  name: [isText(ROSTER_LIMITS.name), `must be text of at most ${ROSTER_LIMITS.name} characters`],
  notes: [isText(ROSTER_LIMITS.notes), `must be text of at most ${ROSTER_LIMITS.notes} characters`],
};
const unitFields = {
  ...sharedFields,
  troopType: [isOption(CATALOG.troopTypes), 'must be a listed troop type'],
  bases: [isPositiveCount, 'must be a whole number of at least 1'],
  training: [isOption(CATALOG.training), 'must be a listed training package'],
  armor: [isOption(CATALOG.armor), 'must be listed armor'],
  shield: [isOption(CATALOG.shields), 'must be a listed shield'],
  meleeWeapon: [isOption(CATALOG.meleeWeapons), 'must be a listed melee weapon'],
  missileWeapon: [isOption(CATALOG.missileWeapons), 'must be a listed missile weapon'],
  skillUpgrades: [isCount, 'must be a nonnegative whole number'],
  tacticalUpgrades: [isCount, 'must be a nonnegative whole number'],
  moraleUpgrades: [isCount, 'must be a nonnegative whole number'],
  fitnessUpgrade: [isOption(CATALOG.fitnessUpgrades), 'must be a listed Fitness upgrade'],
  fanatical: [isBoolean, 'must be true or false'],
  formations: [isOptionList(CATALOG.formations), 'must be an array of listed formations'],
  traits: [isOptionList(CATALOG.unitTraits), 'must be an array of listed traits'],
  flight: [isBoolean, 'must be true or false'],
};
const commanderFields = {
  ...sharedFields,
  voice: [isOption(CATALOG.commanderVoices), 'must be one of 1, 2, 3, or 4'],
  traits: [isOptionList(CATALOG.leadershipTraits), 'must be an array of listed leadership traits'],
  attachedUnitId: [isText(100), 'must be a unit ID or empty text'],
};
const armyFields = {
  name: sharedFields.name,
  pointLimit: [isPositiveCount, 'must be a positive whole number'],
  footMinimum: [isPercent, 'must be a percentage from 0 to 100'],
  mountedMaximum: [isPercent, 'must be a percentage from 0 to 100'],
  rareMaximum: [isPercent, 'must be a percentage from 0 to 100'],
  units: [isList(ROSTER_LIMITS.units), `must be an array of at most ${ROSTER_LIMITS.units} units`],
  commanders: [isList(ROSTER_LIMITS.commanders), `must be an array of at most ${ROSTER_LIMITS.commanders} commanders`],
};

function issue(field, message, severity = 'error') {
  return { field, severity, message };
}

function validateRecord(record, fields, label) {
  if (!isRecord(record)) return [issue('', `${label} must be an object.`)];
  const issues = [];
  if (Object.keys(record).some(key => !Object.hasOwn(fields, key))) {
    issues.push(issue('', `${label} contains unsupported fields.`));
  }
  for (const [field, [test, requirement]] of Object.entries(fields)) {
    if (!Object.hasOwn(record, field) || !test(record[field])) {
      const fieldLabel = field.replace(/[A-Z]/g, letter => ` ${letter.toLowerCase()}`);
      issues.push(issue(field, `${label} ${fieldLabel} ${requirement}.`));
    }
  }
  return issues;
}

function duplicateIds(units, commanders) {
  const seen = new Set();
  for (const entry of [...units, ...commanders]) {
    if (!isId(entry?.id)) continue;
    if (seen.has(entry.id)) return [issue('id', 'Use a unique ID for each unit and commander.')];
    seen.add(entry.id);
  }
  return [];
}

export function validateArmyData(army) {
  const issues = validateRecord(army, armyFields, 'Army');
  if (isList(ROSTER_LIMITS.units)(army?.units) && isList(ROSTER_LIMITS.commanders)(army?.commanders)) {
    army.units.forEach((unit, index) => issues.push(...validateRecord(unit, unitFields, `Unit ${index + 1}`)));
    army.commanders.forEach((commander, index) => issues.push(...validateRecord(commander, commanderFields, `Commander ${index + 1}`)));
    issues.push(...duplicateIds(army.units, army.commanders));
  }
  return issues.map(({ message }) => message);
}

function costLine(label, points) {
  return { label, points };
}

function selectedEquipment(unit) {
  return [
    findOption(CATALOG.armor, unit.armor),
    findOption(CATALOG.shields, unit.shield),
    findOption(CATALOG.meleeWeapons, unit.meleeWeapon),
    findOption(CATALOG.missileWeapons, unit.missileWeapon),
  ].filter(option => option && option.id !== 'none');
}

function collectUnitIssues(unit, unitOptions, formations, traits) {
  const issues = validateRecord(unit, unitFields, 'Unit');
  if (typeof unit.name === 'string' && !unit.name.trim()) issues.push(issue('name', 'Give the unit a name.'));
  if (unit.missileWeapon !== 'none' && !findOption(unitOptions.missileWeapons, unit.missileWeapon)) {
    issues.push(issue('missileWeapon', 'This troop type cannot use the selected missile weapon.'));
  }
  if (formations.length && unitOptions.formations.length === 0) {
    issues.push(issue('formations', 'Skirmishing Capability cannot be combined with advanced formation permissions.'));
  }
  if (traits.some(trait => !findOption(unitOptions.unitTraits, trait.id))) {
    issues.push(issue('traits', 'A selected trait requires a different troop type.'));
  }
  if (traits.length > (unit.training === 'elite' ? 3 : 2)) {
    issues.push(issue('traits', 'Confirm permission for these additional traits.', 'warning'));
  }
  if (Array.isArray(unit.traits) && new Set(unit.traits).size < unit.traits.length) {
    issues.push(issue('traits', 'Select each trait only once.'));
  }
  if (Array.isArray(unit.formations) && new Set(unit.formations).size < unit.formations.length) {
    issues.push(issue('formations', 'Select each formation permission only once.'));
  }
  if (!findOption(unitOptions.fitnessUpgrades, unit.fitnessUpgrade)) {
    issues.push(issue('fitnessUpgrade', 'Use a Fitness upgrade above the Fitness supplied by training.'));
  }
  if (unit.fanatical && unit.moraleUpgrades > 0) {
    issues.push(issue('moraleUpgrades', 'Remove additional Morale upgrades for a Fanatical unit.'));
  }
  if (unit.flight && typeof unit.notes === 'string' && !unit.notes.trim()) {
    issues.push(issue('notes', 'Record a flying formation’s profile in its notes.', 'warning'));
  }
  return issues;
}

export function calculateUnit(rawUnit) {
  const unit = isRecord(rawUnit) ? rawUnit : {};
  const troopType = findOption(CATALOG.troopTypes, unit.troopType);
  const training = findOption(CATALOG.training, unit.training);
  const unitOptions = getUnitOptions(unit);
  const formations = selectedOptions(CATALOG.formations, unit.formations);
  const traits = selectedOptions(CATALOG.unitTraits, unit.traits);
  const fitnessUpgrade = findOption(unitOptions.fitnessUpgrades, unit.fitnessUpgrade);
  const bases = isPositiveCount(unit.bases) ? unit.bases : 0;
  const baseCost = bases * (troopType?.pointsPerBase ?? 0);
  const strength = bases * (troopType?.strengthPerBase ?? 0);
  const issues = collectUnitIssues(unit, unitOptions, formations, traits);
  const breakdown = [costLine(`${bases} ${troopType?.label ?? 'unit'} bases`, baseCost)];
  if (training) breakdown.push(costLine(`${training.label} training`, training.points));
  for (const equipment of selectedEquipment(unit)) breakdown.push(costLine(equipment.label, equipment.points));

  const skillUpgrades = isCount(unit.skillUpgrades) ? unit.skillUpgrades : 0;
  const tacticalUpgrades = isCount(unit.tacticalUpgrades) ? unit.tacticalUpgrades : 0;
  const moraleUpgrades = isCount(unit.moraleUpgrades) ? unit.moraleUpgrades : 0;
  if (skillUpgrades) breakdown.push(costLine(`Skill upgrades × ${skillUpgrades}`, 4 * skillUpgrades));
  if (tacticalUpgrades) breakdown.push(costLine(`Tactical upgrades × ${tacticalUpgrades}`, 4 * tacticalUpgrades));
  if (moraleUpgrades) breakdown.push(costLine(`Morale upgrades × ${moraleUpgrades}`, 4 * moraleUpgrades));
  if (fitnessUpgrade?.points) breakdown.push(costLine(`${fitnessUpgrade.label} Fitness`, fitnessUpgrade.points));
  if (unit.fanatical) breakdown.push(costLine('Fanatical', 10));
  for (const formation of formations) breakdown.push(costLine(formation.label, formation.points));
  for (const trait of traits) {
    const points = troopType?.group === 'mounted' ? trait.mountedPoints ?? trait.points : trait.points;
    breakdown.push(costLine(trait.label, points));
  }
  if (unit.flight) breakdown.push(costLine(`Flight × ${bases} bases`, bases * 4));

  const totalPoints = breakdown.reduce((sum, line) => sum + line.points, 0);
  const traitRarePoints = traits.reduce((sum, trait) => sum + (trait.rarePoints ?? 0), 0);
  const rarePoints = Math.max(0, unit.flight ? totalPoints : Math.min(totalPoints, traitRarePoints));
  if (!Number.isSafeInteger(totalPoints) || !Number.isSafeInteger(strength)) {
    issues.push(issue('bases', 'These values are too large to calculate exactly.'));
  }
  return {
    id: unit.id, bases, strength, baseCost, totalPoints, breakdown, issues,
    strengthPerBase: troopType?.strengthPerBase ?? 0,
    skill: (training?.skill ?? 0) + skillUpgrades,
    tactical: (training?.tactical ?? 0) + tacticalUpgrades,
    morale: unit.fanatical ? 3 : (training?.morale ?? 0) + moraleUpgrades,
    fitness: fitnessUpgrade?.points ? fitnessUpgrade.label : training?.fitness ?? '',
    footPoints: troopType?.group === 'foot' ? totalPoints : 0,
    mountedPoints: troopType?.group === 'mounted' ? totalPoints : 0,
    rarePoints,
  };
}

export function calculateCommander(rawCommander) {
  const commander = isRecord(rawCommander) ? rawCommander : {};
  const voice = findOption(CATALOG.commanderVoices, commander.voice);
  const traits = selectedOptions(CATALOG.leadershipTraits, commander.traits);
  const issues = validateRecord(commander, commanderFields, 'Commander');
  if (typeof commander.name === 'string' && !commander.name.trim()) issues.push(issue('name', 'Give the commander a name.'));
  if (Array.isArray(commander.traits) && new Set(commander.traits).size < commander.traits.length) {
    issues.push(issue('traits', 'Select each leadership trait only once.'));
  }
  if (traits.length > 3) issues.push(issue('traits', 'Select up to three leadership traits.'));
  const breakdown = voice ? [costLine(voice.label, voice.points)] : [];
  for (const trait of traits) breakdown.push(costLine(trait.label, trait.points));
  const totalPoints = breakdown.reduce((sum, line) => sum + line.points, 0);
  return { id: commander.id, totalPoints, breakdown, issues, orders: voice?.id ?? 0, radius15: voice?.radius15 ?? 0, radius25: voice?.radius25 ?? 0 };
}

function getComposition(points, totalPoints, limit, direction) {
  const classifiedPoints = points * 100;
  const threshold = limit * totalPoints;
  const percent = totalPoints > 0 ? classifiedPoints / totalPoints : 0;
  const valid = totalPoints === 0 || (direction === 'minimum' ? classifiedPoints >= threshold : classifiedPoints <= threshold);
  return { points, percent, limit, direction, valid };
}

function addRosterNameIssues(entries, field, label, issues) {
  const names = new Set();
  entries.forEach((entry, index) => {
    const name = typeof entry?.name === 'string' ? entry.name.trim().toLowerCase() : '';
    if (!name) return;
    if (names.has(name)) issues.push(issue(`${field}.${index}.name`, `Use a unique name for each ${label}.`));
    names.add(name);
  });
}

function entryIssues(entries, field) {
  return entries.flatMap((entry, index) => entry.issues.map(problem => ({
    ...problem, field: problem.field ? `${field}.${index}.${problem.field}` : `${field}.${index}`,
  })));
}

export function calculateArmy(rawArmy) {
  const army = isRecord(rawArmy) ? rawArmy : {};
  const armyUnits = Array.isArray(army.units) ? army.units : [];
  const armyCommanders = Array.isArray(army.commanders) ? army.commanders : [];
  const units = armyUnits.map(calculateUnit);
  const commanders = armyCommanders.map(calculateCommander);
  const totalPoints = [...units, ...commanders].reduce((sum, entry) => sum + entry.totalPoints, 0);
  const totalBases = units.reduce((sum, unit) => sum + unit.bases, 0);
  const totalStrength = units.reduce((sum, unit) => sum + unit.strength, 0);
  const pointLimit = isPositiveCount(army.pointLimit) ? army.pointLimit : 0;
  const remainingPoints = pointLimit - totalPoints;
  const footPoints = units.reduce((sum, unit) => sum + unit.footPoints, 0);
  const mountedPoints = units.reduce((sum, unit) => sum + unit.mountedPoints, 0);
  const rarePoints = units.reduce((sum, unit) => sum + unit.rarePoints, 0);
  const footMinimum = isPercent(army.footMinimum) ? army.footMinimum : DEFAULT_COMPOSITION.footMinimum;
  const mountedMaximum = isPercent(army.mountedMaximum) ? army.mountedMaximum : DEFAULT_COMPOSITION.mountedMaximum;
  const rareMaximum = isPercent(army.rareMaximum) ? army.rareMaximum : DEFAULT_COMPOSITION.rareMaximum;
  const composition = {
    foot: getComposition(footPoints, totalPoints, footMinimum, 'minimum'),
    mounted: getComposition(mountedPoints, totalPoints, mountedMaximum, 'maximum'),
    rare: getComposition(rarePoints, totalPoints, rareMaximum, 'maximum'),
  };

  const issues = validateRecord(army, armyFields, 'Army');
  issues.push(...entryIssues(units, 'units'), ...entryIssues(commanders, 'commanders'));
  issues.push(...duplicateIds(armyUnits, armyCommanders));
  addRosterNameIssues(armyUnits, 'units', 'unit', issues);
  addRosterNameIssues(armyCommanders, 'commanders', 'commander', issues);
  const unitIds = new Set(units.map(unit => unit.id));
  armyCommanders.forEach((commander, index) => {
    if (commander?.attachedUnitId && !unitIds.has(commander.attachedUnitId)) {
      issues.push(issue(`commanders.${index}.attachedUnitId`, 'Choose a unit on this roster for the attachment.'));
    }
  });

  const commanderCount = commanders.filter(commander => commander.orders > 0).length;
  if (!commanderCount) issues.push(issue('commanders', 'Add at least one commander.'));
  if (totalPoints > 600 && commanderCount < 2) {
    issues.push(issue('commanders', 'A second commander is advised above 600 Army Points.', 'warning'));
  }
  if (pointLimit && remainingPoints < 0) issues.push(issue('pointLimit', 'The roster exceeds the Army Point limit.'));
  if (!composition.foot.valid) issues.push(issue('footMinimum', `Foot units must be at least ${footMinimum}% of points spent.`));
  if (!composition.mounted.valid) issues.push(issue('mountedMaximum', `Mounted units may be at most ${mountedMaximum}% of points spent.`));
  if (!composition.rare.valid) issues.push(issue('rareMaximum', `Rare selections may be at most ${rareMaximum}% of points spent.`));
  if (![totalPoints, totalBases, totalStrength].every(Number.isSafeInteger)) {
    issues.push(issue('', 'The roster totals are too large to calculate exactly.'));
  }

  return { units, commanders, totalPoints, totalBases, totalStrength, remainingPoints, composition, issues };
}
