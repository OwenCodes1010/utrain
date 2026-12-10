import { describe, it, expect } from 'vitest';
import { PACKS, getPack } from '../src/packs/index.js';
import { generate } from '../src/core/generator.js';
import { recommended, fillSlot } from '../src/core/recommend.js';
import { EX_BY_ID } from '../src/packs/_exercises.js';
import { SEASONS, EQ_RANK } from '../src/core/types.js';

let n = 0;
const newId = () => `id${++n}`;
const LIGHT = ['mobility', 'recovery'];

const combos = [];
for (const pack of PACKS) for (const pos of pack.positions) for (const { id: season } of SEASONS) for (const equipment of ['gym', 'db', 'bw']) combos.push([pack.id, pos.id, season, equipment]);

describe('generator', () => {
  it.each(combos)('%s / %s / %s / %s builds a valid week for 1–7 days', (packId, position, season, equipment) => {
    const pack = getPack(packId);
    for (let days = 1; days <= 7; days++) {
      const { plan, sessions } = generate({ pack, position, season, daysPerWeek: days, equipment }, newId);
      const byId = Object.fromEntries(sessions.map(s => [s.id, s]));
      expect(Object.keys(plan.week)).toHaveLength(7);
      let trainingDays = 0;
      for (const ids of Object.values(plan.week)) {
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(byId[id]).toBeTruthy();
        if (ids.some(id => !LIGHT.includes(byId[id].type))) trainingDays++;
      }
      expect(trainingDays).toBe(days);
      for (const s of sessions) {
        expect(s.items.length, `${s.title} empty`).toBeGreaterThan(0);
        if (s.type !== 'lift') continue;
        expect(new Set(s.items.map(i => i.exId)).size).toBe(s.items.length);
        for (const it of s.items) expect(EQ_RANK[EX_BY_ID[it.exId].eq]).toBeLessThanOrEqual(EQ_RANK[equipment]);
      }
    }
  });

  it('applies position swaps (pitchers get bullpens, not hitting)', () => {
    const pack = getPack('baseball');
    const { sessions } = generate({ pack, position: 'pitcher', season: 'off', daysPerWeek: 6 }, newId);
    expect(sessions.some(s => s.type === 'hitting')).toBe(false);
    expect(sessions.some(s => s.key === 'pitch-bullpen')).toBe(true);
  });

  it('off-season has 4 lift days, in-season 2 (when training enough days)', () => {
    const pack = getPack('baseball');
    const lifts = season => generate({ pack, position: 'infield', season, daysPerWeek: 6 }, newId).sessions.filter(s => s.type === 'lift').length;
    expect(lifts('off')).toBe(4);
    expect(lifts('pre')).toBe(3);
    expect(lifts('in')).toBe(2);
  });

  it('daily sessions appear every day', () => {
    const pack = getPack('baseball');
    const { plan, sessions } = generate({ pack, position: 'general', season: 'off', daysPerWeek: 3 }, newId);
    const mob = sessions.find(s => s.key === 'mobility-am');
    for (const ids of Object.values(plan.week)) expect(ids).toContain(mob.id);
  });
});

describe('recommend', () => {
  it('ranks sport-specific lifts with a reason', () => {
    const recs = recommended({ pack: getPack('baseball'), position: 'pitcher', season: 'off', equipment: 'gym' });
    expect(recs.length).toBeGreaterThan(3);
    expect(recs.every(r => r.why)).toBe(true);
    expect(recs.map(r => r.ex.id)).toContain('mb-rot-throw');
  });

  it('respects equipment', () => {
    const ctx = { pack: getPack('baseball'), position: 'general', season: 'off' };
    expect(fillSlot('squat', { ...ctx, equipment: 'gym' }).id).toBe('back-squat');
    expect(fillSlot('squat', { ...ctx, equipment: 'db' }).id).toBe('goblet-squat');
    expect(fillSlot('squat', { ...ctx, equipment: 'bw' }).eq).toBe('bw');
  });

  it('pitchers avoid barbell overhead pressing', () => {
    const ex = fillSlot('push-v', { pack: getPack('baseball'), position: 'pitcher', season: 'off', equipment: 'gym' });
    expect(ex.id).not.toBe('overhead-press');
  });
});
