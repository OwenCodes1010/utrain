// The athlete's active plan: weekly schedule + sessions. Everything here is editable;
// regenerating archives the old plan (never deletes it), so history keeps its session titles.
import * as repo from '../data/repo.js';
import { CORE_TYPES } from './types.js';
import { WEEK_ORDER } from './util.js';
import { pack } from './profile.js';

export const LIGHT = ['mobility', 'recovery'];

export const activePlan = () => repo.list('plans', p => p.active)[0] || null;
export const session = id => repo.get('sessions', id);
export const planSessions = (plan = activePlan()) => repo.list('sessions', s => s.planId === plan?.id);
export const types = () => pack()?.types || CORE_TYPES;
export const typeOf = s => types()[s?.type] || { ...CORE_TYPES.skill, label: s?.type || 'Session' };
export const isTrainingSession = s => s && !LIGHT.includes(s.type);

export const sortSids = ids => ids.filter(id => session(id)).sort((a, b) => typeOf(session(a)).order - typeOf(session(b)).order);
export const sidsFor = dow => sortSids([...(activePlan()?.week[dow] || [])]);
export const todaySids = () => sidsFor(new Date().getDay());
export const daysFor = sid => WEEK_ORDER.filter(d => (activePlan()?.week[d] || []).includes(sid));

// Write a generated plan; the previous active plan is archived. Optionally carry over the
// athlete's own (custom) sessions onto the same weekdays.
export function applyGenerated(gen, { keepCustom = true } = {}) {
  const old = activePlan();
  const plan = repo.put('plans', { ...gen.plan, id: repo.newId() });
  gen.sessions.forEach(({ key, ...s }) => repo.put('sessions', { ...s, templateKey: key, planId: plan.id }));
  if (old) {
    if (keepCustom) {
      const week = structuredClone(plan.week);
      planSessions(old).filter(s => s.custom).forEach(s => {
        const copy = repo.put('sessions', { ...s, id: repo.newId(), createdAt: undefined, planId: plan.id });
        WEEK_ORDER.forEach(d => { if ((old.week[d] || []).includes(s.id)) week[d].push(copy.id); });
      });
      repo.put('plans', { ...plan, week });
    }
    repo.put('plans', { ...old, active: false, archivedAt: Date.now() });
  }
  return activePlan();
}

export function setDay(dow, ids) {
  const p = activePlan();
  repo.put('plans', { ...p, week: { ...p.week, [dow]: ids } });
}
export function saveSession(rec) {
  const p = activePlan();
  return repo.put('sessions', { planId: p.id, intensity: 'med', note: '', items: [], ...rec });
}
export function createSession(fields, days = []) {
  const s = saveSession({ ...fields, custom: true });
  const p = activePlan(), week = structuredClone(p.week);
  days.forEach(d => week[d].push(s.id));
  repo.put('plans', { ...p, week });
  return s;
}
export function deleteSession(id) {
  const p = activePlan(), week = {};
  WEEK_ORDER.forEach(d => { week[d] = (p.week[d] || []).filter(x => x !== id); });
  repo.put('plans', { ...p, week });
  repo.remove('sessions', id);
}

// Highest intensity of the day's training sessions (for the week view).
export function dayLevel(dow) {
  const lv = sidsFor(dow).map(session).filter(isTrainingSession).map(s => s.intensity);
  return lv.includes('high') ? 'high' : lv.includes('med') ? 'med' : lv.length ? 'low' : 'rest';
}
