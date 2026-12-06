import {
  CATALOG, POINT_LIMITS, ROSTER_LIMITS, createArmy, createUnit, createCommander, createSampleArmy,
  getUnitOptions, calculateArmy, calculateUnit, calculateCommander, validateArmyData
} from './amcs-rules.mjs';
import { loadRoster, saveRoster, parseRoster, serializeRoster, MAX_ROSTER_FILE_BYTES } from './roster-storage.mjs';

const byId = id => document.getElementById(id);
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const formatNumber = value => numberFormat.format(value);
const describe = (options, id) => options.find(option => option.id === id)?.label ?? String(id);
const compositionRules = [
  { key: 'foot', label: 'Foot', field: 'footMinimum', control: 'foot-minimum', target: 'minimum' },
  { key: 'mounted', label: 'Mounted', field: 'mountedMaximum', control: 'mounted-maximum', target: 'maximum' },
  { key: 'rare', label: 'Rare', field: 'rareMaximum', control: 'rare-maximum', target: 'maximum' }
];

const initial = loadRoster();
let army = initial.roster ?? createArmy();
let activeList = 'units';
let editing = null;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function button(text, className, onClick) {
  const element = node('button', className, text);
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
}

function setNotice(message, type = 'success') {
  const notice = byId('notice');
  notice.textContent = message;
  notice.hidden = !message;
  notice.dataset.type = type;
}

function persist() {
  const result = saveRoster(army);
  byId('storage-status').textContent = result.ok ? 'Saved in this browser' : result.error;
  byId('storage-status').dataset.type = result.ok ? 'success' : 'warning';
}

function syncSettings() {
  byId('army-name').value = army.name;
  byId('point-limit').value = army.pointLimit;
  for (const rule of compositionRules) byId(rule.control).value = army[rule.field];
}

function renderIssues(target, issues) {
  target.replaceChildren();
  target.hidden = !issues.length;
  for (const issue of issues) {
    const item = node('li', 'issue', issue.message);
    item.dataset.severity = issue.severity;
    target.append(item);
  }
}

function renderSummary(result) {
  const populated = army.units.length > 0 || army.commanders.length > 0;
  const remaining = result.remainingPoints;
  const summaryStatus = byId('budget-status');
  summaryStatus.textContent = remaining >= 0
    ? `${formatNumber(remaining)} AP remaining`
    : `${formatNumber(-remaining)} AP over limit`;
  summaryStatus.dataset.over = String(remaining < 0);
  byId('total-points').textContent = formatNumber(result.totalPoints);
  byId('total-limit').textContent = `/ ${formatNumber(army.pointLimit)} AP`;
  byId('total-bases').textContent = formatNumber(result.totalBases);
  byId('total-strength').textContent = formatNumber(result.totalStrength);
  byId('total-commanders').textContent = formatNumber(army.commanders.length);
  const budgetFill = byId('budgetFill');
  budgetFill.style.width = `${Math.min(100, result.totalPoints / army.pointLimit * 100)}%`;
  budgetFill.dataset.over = String(remaining < 0);

  const composition = byId('composition-grid');
  composition.replaceChildren();
  for (const rule of compositionRules) {
    const current = result.composition[rule.key];
    const row = node('div', 'composition-row');
    const heading = node('div', 'composition-reading');
    const value = populated ? `${formatNumber(current.percent)}%` : '—';
    heading.append(node('strong', '', rule.label), node('span', 'composition-percent', value));
    const track = node('div', 'composition-track');
    track.setAttribute('aria-hidden', 'true');
    const fill = node('div', 'composition-fill');
    fill.style.width = `${Math.min(100, current.percent)}%`;
    fill.dataset.valid = String(!populated || current.valid);
    track.append(fill);
    row.append(heading, track, node('small', 'composition-target',
      `${formatNumber(current.points)} AP · ${formatNumber(current.limit)}% ${rule.target}`));
    composition.append(row);
  }
  const checks = result.issues.length ? result.issues : [{ message: 'Meets roster limits.', severity: 'success' }];
  renderIssues(byId('army-issues'), populated ? checks : []);
  byId('print-roster').disabled = !populated;
}

function entryName(entry, index, isUnit) {
  return entry.name.trim() || `${isUnit ? 'Unit' : 'Commander'} ${index + 1}`;
}

function renderRoster(result) {
  const isUnit = activeList === 'units';
  const entries = army[activeList];
  byId('view-units').textContent = `Units (${army.units.length})`;
  byId('view-commanders').textContent = `Commanders (${army.commanders.length})`;
  byId('view-units').setAttribute('aria-pressed', String(isUnit));
  byId('view-commanders').setAttribute('aria-pressed', String(!isUnit));
  const addIcon = node('span', '', '+');
  addIcon.setAttribute('aria-hidden', 'true');
  byId('add-entry').replaceChildren(addIcon, document.createTextNode(isUnit ? ' Add unit' : ' Add commander'));

  const list = byId('roster-list');
  list.replaceChildren();
  if (!entries.length) {
    const empty = node('div', 'empty-state');
    empty.append(
      node('h3', '', isUnit ? 'Muster your first unit' : 'Appoint a commander'),
      node('p', '', isUnit
        ? 'Choose a troop type and see how bases, training, and equipment affect its cost.'
        : 'Every army needs a commander. Set their Voice and attach them to a unit if desired.')
    );
    list.append(empty);
    return;
  }

  entries.forEach((entry, index) => {
    const cost = result[activeList][index];
    const name = entryName(entry, index, isUnit);
    const card = node('article', 'roster-card');
    const edit = button('', 'roster-entry', () => openEditor(activeList, entry));
    edit.dataset.entryId = entry.id;
    edit.setAttribute('aria-label', `Edit ${name}`);
    const type = isUnit ? describe(CATALOG.troopTypes, entry.troopType) : 'Commander';
    const metadata = isUnit
      ? `${formatNumber(entry.bases)} bases · ${formatNumber(cost.strength)} Strength · ${describe(CATALOG.training, entry.training)}`
      : `Voice +${entry.voice}${entry.attachedUnitId ? ` · ${attachedUnitName(entry.attachedUnitId)}` : ''}`;
    const copy = node('span', 'entry-copy');
    copy.append(node('span', 'entry-type', type), node('strong', '', name), node('span', 'entry-meta', metadata));
    const points = node('span', 'entry-points');
    points.append(node('strong', '', formatNumber(cost.totalPoints)), node('span', '', 'AP'));
    edit.append(copy, points);

    const actions = node('div', 'entry-actions');
    const duplicate = button('Duplicate', 'button button-quiet', () => duplicateEntry(activeList, entry, name));
    duplicate.setAttribute('aria-label', `Duplicate ${name}`);
    const remove = button('×', 'icon-button', () => removeEntry(activeList, entry.id, name));
    remove.setAttribute('aria-label', `Remove ${name}`);
    actions.append(duplicate, remove);
    card.append(edit, actions);
    list.append(card);
  });
}

function attachedUnitName(id) {
  const index = army.units.findIndex(unit => unit.id === id);
  return index >= 0 ? entryName(army.units[index], index, true) : 'Unattached';
}

function showArmy() {
  const result = calculateArmy(army);
  renderRoster(result);
  renderSummary(result);
}

function commit(next) {
  const errors = validateArmyData(next);
  if (errors.length) {
    setNotice(errors[0], 'error');
    return false;
  }
  army = next;
  persist();
  return true;
}

function copyEntry(kind, entry, name) {
  const blank = kind === 'units' ? createUnit() : createCommander();
  const names = new Set(army[kind].map(item => item.name.trim().toLowerCase()));
  let suffix = ' copy';
  let copyName = name.slice(0, ROSTER_LIMITS.name - suffix.length) + suffix;
  for (let count = 2; names.has(copyName.toLowerCase()); count += 1) {
    suffix = ` copy ${count}`;
    copyName = name.slice(0, ROSTER_LIMITS.name - suffix.length) + suffix;
  }
  return { ...structuredClone(entry), id: blank.id, name: copyName };
}

function duplicateEntry(kind, entry, name) {
  const duplicate = copyEntry(kind, entry, name);
  if (!commit({ ...army, [kind]: [...army[kind], duplicate] })) return;
  showArmy();
  focusEntry(duplicate.id);
}

function removeEntry(kind, id, name) {
  if (!window.confirm(`Remove ${name} from this army?`)) return;
  const next = { ...army, [kind]: army[kind].filter(entry => entry.id !== id) };
  if (kind === 'units') {
    next.commanders = army.commanders.map(commander => commander.attachedUnitId === id
      ? { ...commander, attachedUnitId: '' }
      : commander);
  }
  if (!commit(next)) return;
  showArmy();
  byId('add-entry').focus();
}

function focusEntry(id) {
  byId('roster-list').querySelector(`[data-entry-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
}

function bindSettings() {
  const bind = (id, prop, convert = field => field.value) => {
    const field = byId(id);
    field.addEventListener('input', () => {
      if (!field.validity.valid || (field.type === 'number' && !field.value)) return;
      if (commit({ ...army, [prop]: convert(field) })) renderSummary(calculateArmy(army));
    });
    field.addEventListener('blur', () => {
      field.value = army[prop];
    });
  };
  bind('army-name', 'name');
  bind('point-limit', 'pointLimit', field => field.valueAsNumber);
  for (const rule of compositionRules) bind(rule.control, rule.field, field => field.valueAsNumber);
  for (const points of POINT_LIMITS) {
    const option = node('option');
    option.value = points;
    byId('point-limits').append(option);
  }
}

function labeled(label, control) {
  const field = node('label', 'field', label);
  field.append(control);
  return field;
}

function textField(label, key, maxLength, multiline = false) {
  const control = node(multiline ? 'textarea' : 'input');
  control.name = key;
  control.maxLength = maxLength;
  control.value = editing.draft[key];
  if (multiline) control.rows = 3;
  if (key === 'name') {
    control.required = true;
    control.setCustomValidity(control.value && !control.value.trim() ? 'Enter a name.' : '');
  }
  return labeled(label, control);
}

function numberField(label, key, min, max) {
  const control = node('input');
  control.type = 'number';
  control.name = key;
  control.inputMode = 'numeric';
  control.required = true;
  control.step = 1;
  control.min = min;
  if (max !== undefined) control.max = max;
  control.value = editing.draft[key];
  return labeled(label, control);
}

function withUnavailable(options, allOptions, selections) {
  const extra = allOptions
    .filter(option => selections.includes(option.id) && !options.some(allowed => allowed.id === option.id))
    .map(option => ({ ...option, label: `${option.label} (unavailable)` }));
  return [...options, ...extra];
}

function selectField(label, key, options, allOptions = options) {
  const control = node('select');
  control.name = key;
  control.required = key !== 'attachedUnitId';
  for (const entry of withUnavailable(options, allOptions, [editing.draft[key]])) {
    const option = node('option', '', entry.label);
    option.value = entry.id;
    control.append(option);
  }
  control.value = editing.draft[key];
  return labeled(label, control);
}

function checkField(label, key, value) {
  const field = node('label', 'check-field');
  const control = node('input');
  control.type = 'checkbox';
  control.name = key;
  if (value === undefined) {
    control.checked = editing.draft[key];
  } else {
    control.dataset.collection = 'true';
    control.value = value;
    control.checked = editing.draft[key].includes(value);
  }
  field.append(control, node('span', '', label));
  return field;
}

function checkGroup(title, key, options, allOptions = options) {
  const choices = withUnavailable(options, allOptions, editing.draft[key]);
  const group = node('fieldset', 'check-group');
  group.append(node('legend', '', title));
  if (!choices.length) {
    group.append(node('p', 'field-hint', 'No options for this troop type.'));
    return group;
  }
  for (const option of choices) group.append(checkField(option.label, key, option.id));
  return group;
}

function formGrid(...fields) {
  const grid = node('div', 'form-grid');
  grid.append(...fields);
  return grid;
}

function editorSection(title, slug, expanded, ...fields) {
  const section = node('details', 'editor-section');
  section.dataset.section = slug;
  section.open = expanded;
  const contents = node('div', 'editor-section-content');
  contents.append(...fields);
  section.append(node('summary', '', title), contents);
  return section;
}

function unitEditor(sections) {
  const options = getUnitOptions(editing.draft);
  return [
    formGrid(
      textField('Unit name', 'name', ROSTER_LIMITS.name),
      selectField('Troop type', 'troopType', CATALOG.troopTypes),
      numberField('Bases', 'bases', options.minBases, options.maxBases),
      selectField('Training', 'training', CATALOG.training)
    ),
    editorSection('Equipment', 'equipment', sections.has('equipment'),
      formGrid(
        selectField('Armor', 'armor', CATALOG.armor),
        selectField('Shield', 'shield', CATALOG.shields),
        selectField('Melee weapon', 'meleeWeapon', CATALOG.meleeWeapons),
        selectField('Missile weapon', 'missileWeapon', options.missileWeapons, CATALOG.missileWeapons)
      )
    ),
    editorSection('Upgrades and traits', 'upgrades', sections.has('upgrades'),
      formGrid(
        numberField('Skill upgrades', 'skillUpgrades', 0),
        numberField('Tactical upgrades', 'tacticalUpgrades', 0),
        numberField('Morale upgrades', 'moraleUpgrades', 0),
        selectField('Fitness upgrade', 'fitnessUpgrade', options.fitnessUpgrades, CATALOG.fitnessUpgrades)
      ),
      formGrid(checkField('Fanatical', 'fanatical'), checkField('Flying formation', 'flight')),
      checkGroup('Advanced formations', 'formations', options.formations, CATALOG.formations),
      checkGroup('Unit traits', 'traits', options.unitTraits, CATALOG.unitTraits)
    ),
    editorSection('Notes', 'notes', sections.has('notes'), textField('Unit notes', 'notes', ROSTER_LIMITS.notes, true))
  ];
}

function commanderEditor(sections) {
  const unitOptions = [
    { id: '', label: 'Independent' },
    ...army.units.map((unit, index) => ({ id: unit.id, label: entryName(unit, index, true) }))
  ];
  return [
    formGrid(
      textField('Commander name', 'name', ROSTER_LIMITS.name),
      selectField('Voice', 'voice', CATALOG.commanderVoices),
      selectField('Attached unit', 'attachedUnitId', unitOptions)
    ),
    checkGroup('Leadership traits', 'traits', CATALOG.leadershipTraits),
    editorSection('Notes', 'notes', sections.has('notes'), textField('Commander notes', 'notes', ROSTER_LIMITS.notes, true))
  ];
}

const editingUnit = () => editing.kind === 'units';

function renderEditorFields(focusedField) {
  const target = byId('editor-fields');
  const scroller = byId('editor-body');
  const previousScroll = scroller.scrollTop;
  const sections = new Set([...target.querySelectorAll('details[open]')].map(section => section.dataset.section));
  const fields = editingUnit() ? unitEditor(sections) : commanderEditor(sections);
  target.replaceChildren(...fields);
  if (focusedField) {
    target.querySelector(`[name="${CSS.escape(focusedField)}"]`)?.focus({ preventScroll: true });
    scroller.scrollTop = previousScroll;
  }
}

function updateEditorSummary() {
  const result = editingUnit() ? calculateUnit(editing.draft) : calculateCommander(editing.draft);
  byId('editor-points').textContent = `${formatNumber(result.totalPoints)} AP`;
  byId('editor-stats').textContent = editingUnit()
    ? `${formatNumber(editing.draft.bases)} bases · ${formatNumber(result.strength)} Strength`
    : `${editing.draft.voice} new orders per round`;

  const breakdown = byId('editor-breakdown');
  breakdown.replaceChildren();
  for (const line of result.breakdown) {
    breakdown.append(node('dt', '', line.label), node('dd', '', `${formatNumber(line.points)} AP`));
  }
  const checks = result.issues.filter(issue => issue.field !== 'name');
  renderIssues(byId('editor-issues'), checks);
  byId('save-entry').disabled = checks.some(issue => issue.severity === 'error');
  return result;
}

function openEditor(kind, entry) {
  const isUnit = kind === 'units';
  editing = {
    kind,
    originalId: entry?.id,
    draft: entry ? structuredClone(entry) : isUnit ? createUnit() : createCommander()
  };
  const label = isUnit ? 'unit' : 'commander';
  byId('editor-title').textContent = `${entry ? 'Edit' : 'Add'} ${label}`;
  byId('save-entry').textContent = `${entry ? 'Save' : 'Add'} ${label}`;
  byId('editor-fields').replaceChildren();
  renderEditorFields();
  byId('editor-breakdown').closest('details').open = false;
  updateEditorSummary();
  byId('entry-dialog').showModal();
  byId('editor-body').scrollTop = 0;
  byId('editor-fields').querySelector('[name="name"]').focus();
}

function updateEditorDraft(event) {
  const field = event.target;
  const key = field.name;
  if (!editing || !key || !Object.hasOwn(editing.draft, key)) return;
  if (key === 'name') field.setCustomValidity(field.value && !field.value.trim() ? 'Enter a name.' : '');
  if (field.type === 'number' && (!field.validity.valid || !field.value)) return;
  const draft = editing.draft;
  if (field.dataset.collection) {
    draft[key] = field.checked ? [...new Set([...draft[key], field.value])] : draft[key].filter(id => id !== field.value);
  } else if (field.type === 'checkbox') {
    draft[key] = field.checked;
  } else if (field.type === 'number' || key === 'voice') {
    draft[key] = Number(field.value);
  } else {
    draft[key] = field.value;
  }
  updateEditorSummary();
}

function saveEditor(event) {
  event.preventDefault();
  if (!editing) return;
  const result = updateEditorSummary();
  if (result.issues.some(issue => issue.severity === 'error')) return;
  const { kind, originalId, draft } = editing;
  const entries = originalId
    ? army[kind].map(entry => entry.id === originalId ? draft : entry)
    : [...army[kind], draft];
  if (!commit({ ...army, [kind]: entries })) {
    const errors = validateArmyData({ ...army, [kind]: entries });
    renderIssues(byId('editor-issues'), errors.map(message => ({ message, severity: 'error' })));
    return;
  }
  byId('entry-dialog').close();
  setNotice('');
  showArmy();
  focusEntry(draft.id);
}

function bindEditor() {
  const form = byId('entry-form');
  form.addEventListener('input', updateEditorDraft);
  form.addEventListener('change', event => {
    if (editing && editingUnit() && ['troopType', 'training'].includes(event.target.name)) {
      renderEditorFields(event.target.name);
      updateEditorSummary();
    }
  });
  form.addEventListener('invalid', event => {
    const section = event.target.closest('details');
    if (section) section.open = true;
  }, true);
  form.addEventListener('submit', saveEditor);
  for (const id of ['close-editor', 'cancel-editor']) {
    byId(id).addEventListener('click', () => byId('entry-dialog').close());
  }
  byId('entry-dialog').addEventListener('close', () => { editing = null; });
}

function hasDraft() {
  const blank = createArmy();
  return Boolean(army.name.trim() || army.units.length || army.commanders.length ||
    army.pointLimit !== blank.pointLimit || compositionRules.some(rule => army[rule.field] !== blank[rule.field]));
}

function replaceArmy(replacement, message) {
  if (hasDraft() && !window.confirm('Replace the current roster? Export it first if you want to keep a copy.')) return;
  if (!commit(replacement)) return;
  activeList = 'units';
  syncSettings();
  showArmy();
  setNotice(message);
  byId('workbench').focus({ preventScroll: true });
  byId('workbench').scrollIntoView({ block: 'start' });
}

async function importRoster(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > MAX_ROSTER_FILE_BYTES) throw new Error('The roster file exceeds the 3 MiB limit.');
    replaceArmy(parseRoster(await file.text()), 'Roster imported.');
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function exportRoster() {
  try {
    const json = serializeRoster(army);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = node('a');
    const name = army.name.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${name || 'ascended-army'}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Roster JSON downloaded.');
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function printTable(title, headers, rows) {
  const section = node('section');
  const table = node('table');
  const header = node('tr');
  for (const label of headers) {
    const cell = node('th', '', label);
    cell.scope = 'col';
    header.append(cell);
  }
  const head = node('thead');
  head.append(header);
  const body = node('tbody');
  for (const row of rows) {
    const line = node('tr');
    for (const value of row) line.append(node('td', '', value));
    body.append(line);
  }
  table.append(head, body);
  section.append(node('h2', '', title), table);
  return section;
}

function unitEquipment(unit) {
  const equipment = [
    [CATALOG.armor, unit.armor], [CATALOG.shields, unit.shield],
    [CATALOG.meleeWeapons, unit.meleeWeapon], [CATALOG.missileWeapons, unit.missileWeapon],
    [CATALOG.fitnessUpgrades, unit.fitnessUpgrade],
    ...unit.formations.map(id => [CATALOG.formations, id]),
    ...unit.traits.map(id => [CATALOG.unitTraits, id])
  ].filter(([, id]) => id !== 'none').map(([options, id]) => describe(options, id));
  if (unit.fanatical) equipment.push('Fanatical');
  if (unit.flight) equipment.push('Flying formation');
  return equipment.join(', ') || '—';
}

function preparePrint() {
  const result = calculateArmy(army);
  const sheet = byId('print-sheet');
  sheet.replaceChildren(
    node('h1', '', army.name.trim() || 'Army roster'),
    node('p', '', `Ascended Mass Combat · ${formatNumber(result.totalPoints)} / ${formatNumber(army.pointLimit)} AP · ${formatNumber(result.totalBases)} bases · ${formatNumber(result.totalStrength)} Strength`)
  );
  if (army.units.length) {
    sheet.append(printTable('Units', ['Unit', 'Troop type', 'Bases', 'Strength', 'AP', 'Training and equipment', 'Notes'],
      army.units.map((unit, index) => [
        entryName(unit, index, true), describe(CATALOG.troopTypes, unit.troopType),
        formatNumber(unit.bases), formatNumber(result.units[index].strength), formatNumber(result.units[index].totalPoints),
        `${describe(CATALOG.training, unit.training)} · ${unitEquipment(unit)}\nSkill ${result.units[index].skill} · Tactical ${result.units[index].tactical} · Morale ${result.units[index].morale}`, unit.notes
      ])));
  }
  if (army.commanders.length) {
    sheet.append(printTable('Commanders', ['Commander', 'Voice', 'Attached to', 'AP', 'Traits', 'Notes'],
      army.commanders.map((commander, index) => [
        entryName(commander, index, false), `+${commander.voice}`,
        commander.attachedUnitId ? attachedUnitName(commander.attachedUnitId) : 'Independent',
        formatNumber(result.commanders[index].totalPoints),
        commander.traits.map(id => describe(CATALOG.leadershipTraits, id)).join(', '), commander.notes
      ])));
  }
  sheet.append(printTable('Composition', ['Category', 'Army Points', 'Share', 'Limit'],
    compositionRules.map(rule => {
      const current = result.composition[rule.key];
      return [rule.label, formatNumber(current.points), `${formatNumber(current.percent)}%`, `${formatNumber(current.limit)}% ${rule.target}`];
    })));
  if (result.issues.length) {
    const issues = node('ul');
    issues.append(...result.issues.map(issue => node('li', '', issue.message)));
    sheet.append(node('h2', '', 'Roster checks'), issues);
  }
}

function bindRosterActions() {
  byId('load-sample').addEventListener('click', () => replaceArmy(createSampleArmy(), 'Sample army loaded.'));
  for (const kind of ['units', 'commanders']) {
    byId(`view-${kind}`).addEventListener('click', () => {
      activeList = kind;
      renderRoster(calculateArmy(army));
    });
  }
  byId('add-entry').addEventListener('click', () => openEditor(activeList));
  byId('import-roster').addEventListener('click', () => byId('import-file').click());
  byId('import-file').addEventListener('change', importRoster);
  byId('export-roster').addEventListener('click', exportRoster);
  byId('print-roster').addEventListener('click', () => {
    preparePrint();
    window.print();
  });
  window.addEventListener('beforeprint', preparePrint);
}

if (window.self !== window.top && new URLSearchParams(window.location.search).get('layout') === 'full-width') {
  byId('workbench').classList.add('workbench-full-width');
}

syncSettings();
bindSettings();
bindEditor();
bindRosterActions();
showArmy();
if (initial.roster) byId('storage-status').textContent = 'Saved roster loaded';
if (!initial.ok) setNotice(initial.error, 'warning');
