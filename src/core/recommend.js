// Recommended lifts: scores every library exercise for one athlete (sport, position, season,
// equipment). The generator uses it to fill lift-day slots; the Lift tab shows the top picks.
import { EXERCISES, SLOT_LABEL } from '../packs/_exercises.js';
import { LIFT_DAYS } from '../packs/_lifts.js';
import { EQ_RANK } from './types.js';
import { getPosition } from '../packs/index.js';

// How much each season favors each kind of exercise.
const SEASON_FIT = {
  off: { strength: 1, hypertrophy: 0.5, prehab: 0.3, power: 0.3, core: 0.2 },
  pre: { power: 1.2, strength: 0.5, prehab: 0.3, core: 0.2, hypertrophy: 0 },
  in:  { prehab: 0.8, strength: 0.5, power: 0.5, core: 0.3, hypertrophy: 0 }
};

export const allowed = (ex, equipment) => EQ_RANK[ex.eq] <= EQ_RANK[equipment ?? 'gym'];

export function scoreExercise(ex, { pack, position, season }) {
  const pos = getPosition(pack, position);
  const [pb, pWhy] = pack?.lift?.prefer?.[ex.id] || [0];
  const [qb, qWhy] = pos?.lift?.prefer?.[ex.id] || [0];
  const score = ex.p + pb + qb + (SEASON_FIT[season]?.[ex.kind] || 0);
  return { score, why: qb > 0 ? qWhy : pb > 0 ? pWhy : null };
}

// Best exercise for a slot. `used` counts picks so far this week to spread variety across days;
// `dayUsed` blocks repeats inside one session.
export function fillSlot(slot, ctx, used = new Map(), dayUsed = new Set()) {
  let best = null, bestScore = -Infinity;
  for (const ex of EXERCISES) {
    if (ex.slot !== slot || dayUsed.has(ex.id) || !allowed(ex, ctx.equipment)) continue;
    const sc = scoreExercise(ex, ctx).score - 1.5 * (used.get(ex.id) || 0);
    if (sc > bestScore) { best = ex; bestScore = sc; }
  }
  return best;
}

// Top picks for the Lift tab, each with a reason.
export function recommended(ctx, limit = 8) {
  const out = new Map();
  EXERCISES.filter(ex => allowed(ex, ctx.equipment))
    .map(ex => ({ ex, ...scoreExercise(ex, ctx) }))
    .filter(r => r.why).sort((a, b) => b.score - a.score)
    .forEach(r => out.set(r.ex.id, r));
  const days = Object.values(LIFT_DAYS[ctx.season] || {});
  const seasonName = { off: 'off-season', pre: 'pre-season', in: 'in-season' }[ctx.season];
  for (const slot of new Set(days.flatMap(d => d.slots.map(s => s.slot)))) {
    const ex = fillSlot(slot, ctx);
    if (ex && !out.has(ex.id)) out.set(ex.id, { ex, ...scoreExercise(ex, ctx), why: `Top ${SLOT_LABEL[slot].toLowerCase()} pick for your ${seasonName} with your equipment` });
  }
  return [...out.values()].slice(0, limit);
}
