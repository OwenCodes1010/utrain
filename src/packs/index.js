// Pack registry. Resolves inheritance (softball extends baseball) and merges in the shared sessions,
// core session types and core metrics, so the rest of the app sees one flat pack object.
import { CORE_TYPES } from '../core/types.js';
import { SHARED_SESSIONS } from './_shared.js';
import baseball from './baseball/index.js';
import softball from './softball/index.js';
import basketball from './basketball/index.js';
import soccer from './soccer/index.js';
import football from './football/index.js';

const RAW = [baseball, softball, basketball, soccer, football];
const RAW_BY_ID = Object.fromEntries(RAW.map(p => [p.id, p]));

const CORE_METRICS = [{ id: 'bodyweight', name: 'Bodyweight', unit: 'lbs', better: 'none', group: 'Body', decimals: 1 }];

function flatten(raw) {
  const parent = raw.extends ? flatten(RAW_BY_ID[raw.extends]) : null;
  const pick = k => raw[k] ?? parent?.[k];
  return {
    ...parent, ...raw,
    positions: pick('positions') || [],
    readiness: pick('readiness') || { label: 'Body feel', hint: '1 = beat up, 5 = fresh' },
    types: { ...parent?.types, ...raw.types },
    sessions: { ...parent?.sessions, ...raw.sessions },
    lift: { extra: raw.lift?.extra ?? parent?.lift?.extra ?? {}, prefer: { ...parent?.lift?.prefer, ...raw.lift?.prefer } },
    daily: pick('daily') || [],
    seasons: pick('seasons'),
    metrics: pick('metrics') || []
  };
}

export function resolvePack(raw) {
  const p = flatten(raw);
  const types = {};
  for (const k of new Set([...Object.keys(CORE_TYPES), ...Object.keys(p.types)])) types[k] = { ...CORE_TYPES[k], ...p.types[k] };
  return { ...p, types, sessions: { ...SHARED_SESSIONS, ...p.sessions }, metrics: [...p.metrics, ...CORE_METRICS] };
}

export const PACKS = RAW.map(resolvePack);
const BY_ID = Object.fromEntries(PACKS.map(p => [p.id, p]));
export const getPack = id => BY_ID[id] || null;
export const getPosition = (pack, id) => pack?.positions.find(p => p.id === id) || null;

// A metric by id, preferring the given pack; falls back to any pack so history from a previous
// sport still shows names and units after switching.
export function findMetric(id, pack) {
  return pack?.metrics.find(m => m.id === id) || PACKS.flatMap(p => p.metrics).find(m => m.id === id) || null;
}
