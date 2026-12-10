// Lift math (ported from the baseball app): targets, double progression, auto rest, e1RM, plates.
import * as repo from '../data/repo.js';
import { groupOf } from '../packs/_exercises.js';
import { byDateDesc } from './util.js';

// "4 × 5-6" → 4 sets of 5–6 reps; "3 × 20-30s" is timed; "3 × 8/side" → 8 reps.
export function parseTarget(t) {
  const m = String(t || '').match(/^\s*(\d+)(?:\s*[-–]\s*\d+)?\s*[×x]\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*(s\b|sec|min|yd|m\b)?/i);
  if (!m) return { sets: null, lo: null, hi: null, unit: null };
  return { sets: +m[1], lo: +m[2], hi: +(m[3] || m[2]), unit: m[4] ? m[4].toLowerCase() : null };
}

export const epley = (w, r) => (!(w > 0) || !(r > 0)) ? 0 : r <= 1 ? Math.round(w) : Math.round(w * (1 + Math.min(r, 12) / 30));
export const e1rm = sets => Math.max(0, ...(sets || []).map(s => epley(+s.w, +s.r)));
export const volumeOf = sets => (sets || []).reduce((t, s) => t + (+s.w || 0) * (+s.r || 0), 0);

const liftLogs = () => repo.list('logs', l => l.kind === 'lift');
export const lastLift = name => liftLogs().filter(l => l.exercise === name).sort(byDateDesc)[0] || null;

// Double progression: once every set reaches the top of the rep range, add weight next time.
export function suggest(name, target, lastSets, units = 'lbs') {
  const t = parseTarget(target);
  if (!lastSets?.length) return null;
  const top = Math.max(0, ...lastSets.map(s => +s.w || 0));
  if (!top) return null;
  const kg = units === 'kg';
  if (t.hi && !t.unit && lastSets.every(s => +s.r >= t.hi)) {
    const small = /dumbbell|\bdb\b|goblet|kettlebell|single-arm/i.test(name), lower = ['Legs', 'Hamstrings & Glutes'].includes(groupOf(name));
    const inc = kg ? (small ? 2 : lower ? 5 : 2.5) : (small ? 5 : lower ? 10 : 5);
    return { w: top + inc, up: true, msg: `You hit ${t.hi}+ reps on every set last time. Go up to ${top + inc} ${units}.` };
  }
  return { w: top, up: false, msg: t.hi && !t.unit ? `Stay at ${top} ${units} until you get ${t.hi} reps on every set, then add weight.` : `Last time: ${lastSets.map(s => `${s.w}×${s.r}`).join(', ')}` };
}

// Longer rests between heavy sets build more strength (Schoenfeld 2016).
export const restFor = (reps, restDefault = 0) => restDefault > 0 ? restDefault : reps && reps <= 5 ? 180 : reps && reps <= 8 ? 120 : 90;

export const isBarbell = n => /barbell|back squat|front squat|deadlift|bench press|overhead press|clean|hip thrust/i.test(n) && !/dumbbell|\bdb\b|goblet|kettlebell|cable|machine|landmine|trap bar|split|single/i.test(n);
export function plates(w, units = 'lbs') {
  const bar = units === 'kg' ? 20 : 45, sizes = units === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5];
  if (!(+w > bar)) return '';
  let side = (+w - bar) / 2; const out = [];
  for (const p of sizes) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return out.length ? `Per side: ${out.join(' + ')}${side > 0.01 ? ` (+${+side.toFixed(2)})` : ''}` : '';
}
