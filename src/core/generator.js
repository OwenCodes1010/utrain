// Turns onboarding answers + a sport pack into a plan. Pure function: returns plain data, writes nothing.
// The result is a copy; after generation every session belongs to the athlete and can be edited.
import { LIFT_DAYS } from '../packs/_lifts.js';
import { getPosition } from '../packs/index.js';
import { fillSlot } from './recommend.js';
import { WEEK_ORDER } from './util.js';

const LIGHT = ['mobility', 'recovery'];

export function generate({ pack, position, season, daysPerWeek = 5, equipment = 'gym' }, newId) {
  const tpl = pack.seasons[season];
  if (!tpl) throw new Error(`${pack.id} has no ${season} template`);
  const ctx = { pack, position, season, equipment };
  const pos = getPosition(pack, position);
  const swap = id => (pos?.swaps && id in pos.swaps ? pos.swaps[id] : id);
  const typeOf = id => (id.startsWith('@') ? 'lift' : pack.sessions[id]?.type);
  const isTraining = ids => (ids || []).some(id => !LIGHT.includes(typeOf(id)));

  // Pick training days by the template's priority, keeping each on its own weekday.
  const trainingDays = tpl.priority.filter(d => isTraining(tpl.week[d]));
  const keep = new Set(trainingDays.slice(0, Math.max(1, daysPerWeek)));
  const rawWeek = {};
  for (const d of WEEK_ORDER) rawWeek[d] = keep.has(d) ? [...tpl.week[d]] : ['recovery'];
  // Asked for more days than the template trains: add light conditioning on rest days.
  let extra = daysPerWeek - keep.size;
  for (const d of WEEK_ORDER) if (extra > 0 && !keep.has(d)) { rawWeek[d] = [...(tpl.extra || ['conditioning-tempo'])]; extra--; }

  // Build one session record per template key (a key used on several days is one shared session).
  const sessions = new Map(), used = new Map();
  const build = key => {
    if (sessions.has(key)) return sessions.get(key).id;
    let s;
    if (key.startsWith('@')) {
      const day = LIFT_DAYS[season]?.[key.slice(1)];
      if (!day) throw new Error(`Unknown lift day ${key}`);
      const slots = [...day.slots, ...(pack.lift.extra?.[day.part] || [])];
      const dayUsed = new Set(), items = [];
      for (const { slot, target } of slots) {
        const ex = fillSlot(slot, ctx, used, dayUsed);
        if (!ex) continue;
        dayUsed.add(ex.id); used.set(ex.id, (used.get(ex.id) || 0) + 1);
        items.push({ name: ex.name, target, yt: `${ex.name} proper form`, exId: ex.id });
      }
      s = { type: 'lift', title: day.title, intensity: day.intensity, note: day.note, items };
    } else {
      const src = pack.sessions[key];
      if (!src) throw new Error(`${pack.id}: unknown session ${key}`);
      s = { type: src.type, title: src.title, intensity: src.intensity || 'med', note: src.note || '',
        items: src.items.map(([name, target = '', yt = '']) => ({ name, target, yt })) };
    }
    const rec = { id: newId(), key, ...s };
    sessions.set(key, rec);
    return rec.id;
  };

  const week = {};
  for (const d of WEEK_ORDER) {
    const keys = [...pack.daily, ...rawWeek[d].map(swap)].filter(Boolean);
    week[d] = [...new Set(keys)].map(build);
  }
  const posName = pos ? ` · ${pos.name}` : '';
  const seasonName = { off: 'Off-season', pre: 'Pre-season', in: 'In-season' }[season];
  return {
    plan: { name: `${pack.name}${posName} · ${seasonName}`, active: true, source: { kind: 'pack', ref: pack.id }, assignedBy: null,
      packId: pack.id, position, season, equipment, daysPerWeek, week },
    sessions: [...sessions.values()]
  };
}
