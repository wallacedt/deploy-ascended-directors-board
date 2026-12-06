import { validateArmyData } from './amcs-rules.mjs';

const ROSTER_FORMAT = 'ascended-amcs-roster';
const ROSTER_VERSION = 1;
const STORAGE_KEY = ROSTER_FORMAT;
const MAX_ROSTER_FILE_MIB = 3;

export const MAX_ROSTER_FILE_BYTES = MAX_ROSTER_FILE_MIB * 1024 * 1024;

function checkFileSize(text) {
  if (text.length > MAX_ROSTER_FILE_BYTES || new TextEncoder().encode(text).length > MAX_ROSTER_FILE_BYTES) {
    throw new Error(`Roster JSON exceeds the ${MAX_ROSTER_FILE_MIB} MiB limit.`);
  }
}

function checkRoster(roster) {
  const errors = validateArmyData(roster);
  if (errors.length) throw new Error(errors[0]);
}

export function serializeRoster(roster) {
  checkRoster(roster);
  const text = JSON.stringify({ format: ROSTER_FORMAT, version: ROSTER_VERSION, roster }, null, 2);
  checkFileSize(text);
  return text;
}

export function parseRoster(text) {
  if (typeof text !== 'string') throw new Error('Roster JSON must be text.');
  checkFileSize(text);

  let data;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('The roster file contains invalid JSON.');
  }

  if (!data || typeof data !== 'object' || !Object.hasOwn(data, 'format') || data.format !== ROSTER_FORMAT) {
    throw new Error('Use an Ascended AMCS roster JSON file.');
  }
  if (!Object.hasOwn(data, 'version') || data.version !== ROSTER_VERSION) {
    throw new Error('This roster file version is unsupported.');
  }
  if (!Object.hasOwn(data, 'roster') || Object.keys(data).length !== 3) {
    throw new Error('Roster JSON must contain only the format, version, and roster fields.');
  }

  checkRoster(data.roster);
  return data.roster;
}

export function loadRoster(storage) {
  let text;
  try {
    text = (storage ?? globalThis.localStorage).getItem(STORAGE_KEY);
  } catch {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }

  if (text === null) return { ok: true, roster: null };

  try {
    return { ok: true, roster: parseRoster(text) };
  } catch (error) {
    return { ok: false, error: `The browser save could not be loaded. ${error.message}` };
  }
}

export function saveRoster(roster, storage) {
  let text;
  try {
    text = serializeRoster(roster);
  } catch (error) {
    return { ok: false, error: error.message };
  }

  try {
    (storage ?? globalThis.localStorage).setItem(STORAGE_KEY, text);
    return { ok: true };
  } catch (error) {
    const message = error?.name === 'QuotaExceededError'
      ? 'This browser has no space for another save. Download a roster JSON file to keep this draft.'
      : 'Browser storage is unavailable. Download a roster JSON file to keep this draft.';
    return { ok: false, error: message };
  }
}
