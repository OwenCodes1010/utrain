// Integrity checks for every sport pack: a broken reference fails here, not in the app.
import { describe, it, expect } from 'vitest';
import { PACKS } from '../src/packs/index.js';
import { LIFT_DAYS } from '../src/packs/_lifts.js';
import { EXERCISES, EX_BY_ID } from '../src/packs/_exercises.js';
import { SEASONS } from '../src/core/types.js';

describe.each(PACKS.map(p => [p.id, p]))('pack %s', (_, pack) => {
  it('has basics', () => {
    expect(pack.name).toBeTruthy();
    expect(pack.accent).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pack.positions.length).toBeGreaterThan(0);
    expect(new Set(pack.positions.map(p => p.id)).size).toBe(pack.positions.length);
  });

  it('every session has a known type and items', () => {
    for (const [id, s] of Object.entries(pack.sessions)) {
      expect(pack.types[s.type], `${id} type ${s.type}`).toBeTruthy();
      expect(pack.types[s.type].label, `${s.type} label`).toBeTruthy();
      expect(s.items.length, `${id} items`).toBeGreaterThan(0);
      for (const it of s.items) expect(Array.isArray(it) && typeof it[0] === 'string', `${id} item`).toBe(true);
    }
  });

  it('templates reference real sessions and lift days for every season', () => {
    for (const { id: season } of SEASONS) {
      const tpl = pack.seasons[season];
      expect(tpl, season).toBeTruthy();
      expect(Object.keys(tpl.week).sort()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
      for (const ids of Object.values(tpl.week)) for (const id of ids) {
        if (id.startsWith('@')) expect(LIFT_DAYS[season][id.slice(1)], `${season} ${id}`).toBeTruthy();
        else expect(pack.sessions[id], `${season} ${id}`).toBeTruthy();
      }
      for (const d of tpl.priority) expect(tpl.week[d], `${season} priority ${d}`).toBeTruthy();
      for (const id of pack.daily) expect(pack.sessions[id]).toBeTruthy();
    }
  });

  it('position swaps and lift preferences point at real things', () => {
    for (const p of pack.positions) {
      for (const [from, to] of Object.entries(p.swaps || {})) {
        expect(pack.sessions[from], `${p.id} swap from ${from}`).toBeTruthy();
        if (to) expect(pack.sessions[to], `${p.id} swap to ${to}`).toBeTruthy();
      }
      for (const id of Object.keys(p.lift?.prefer || {})) expect(EX_BY_ID[id], `${p.id} prefers ${id}`).toBeTruthy();
    }
    for (const id of Object.keys(pack.lift.prefer)) expect(EX_BY_ID[id], `prefers ${id}`).toBeTruthy();
  });

  it('metrics are well formed', () => {
    const ids = new Set();
    for (const m of pack.metrics) {
      expect(ids.has(m.id), `dupe metric ${m.id}`).toBe(false); ids.add(m.id);
      expect(['higher', 'lower', 'none']).toContain(m.better);
      expect(m.unit).toBeTruthy();
      for (const pid of m.positions || []) expect(pack.positions.some(p => p.id === pid)).toBe(true);
    }
  });
});

it('exercise library has unique ids and names', () => {
  expect(new Set(EXERCISES.map(e => e.id)).size).toBe(EXERCISES.length);
  expect(new Set(EXERCISES.map(e => e.name)).size).toBe(EXERCISES.length);
});
