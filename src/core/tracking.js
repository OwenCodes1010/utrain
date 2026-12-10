// Checklists, readiness, streaks and weekly adherence.
import * as repo from '../data/repo.js';
import { activePlan, session, sidsFor, isTrainingSession } from './plan.js';
import { dkey, addDays, parseKey, weekStart, clamp } from './util.js';

// ---- session checklists (one 'check' log per session per day) ----
export const checkLog = (sid, date = dkey()) => repo.list('logs', l => l.kind === 'check' && l.date === date && l.sessionId === sid)[0] || null;

export function sessProgress(sid, date = dkey()) {
  const s = session(sid), c = checkLog(sid, date);
  const n = s?.items.length || 0, done = s ? s.items.filter((_, i) => c?.items?.[i]).length : 0;
  const complete = !!c?.done || (n > 0 && done === n);
  return { n, done: complete ? Math.max(done, n) : done, complete, pct: n ? (complete ? 1 : done / n) : complete ? 1 : 0 };
}

export function setCheck(sid, i, val, date = dkey()) {
  const s = session(sid), c = checkLog(sid, date);
  const items = Array.from({ length: s.items.length }, (_, k) => !!c?.items?.[k]);
  items[i] = val;
  repo.put('logs', { ...(c || { kind: 'check', date, sessionId: sid }), items, done: val ? (c?.done || false) : false });
}
export function setSessionDone(sid, val, date = dkey()) {
  const s = session(sid), c = checkLog(sid, date);
  repo.put('logs', { ...(c || { kind: 'check', date, sessionId: sid }), items: s.items.map(() => val), done: val });
}

// ---- days trained ----
function trainedDates() {
  const set = new Set();
  repo.list('logs', l => l.kind === 'check').forEach(l => { if (l.done || (l.items?.length && l.items.every(Boolean))) set.add(l.date); });
  repo.list('workouts').forEach(w => set.add(w.date));
  return set;
}
export const trainedOn = (date, set = trainedDates()) => set.has(date);
const plannedTraining = dow => sidsFor(dow).map(session).some(isTrainingSession);

// Consecutive training days. Planned rest days neither count nor break it; today only counts once done.
export function streak() {
  const set = trainedDates();
  let n = 0, d = new Date();
  if (!set.has(dkey(d))) d = addDays(d, -1);
  for (let i = 0; i < 400; i++, d = addDays(d, -1)) {
    if (set.has(dkey(d))) n++;
    else if (!plannedTraining(d.getDay())) continue;
    else break;
  }
  return n;
}
export function weekCount() {
  const set = trainedDates(), ws = weekStart();
  let n = 0;
  for (let i = 0; i < 7; i++) if (set.has(dkey(addDays(ws, i)))) n++;
  return n;
}

// Planned training sessions this week up to today vs. completed ones.
export function weekAdherence() {
  const ws = weekStart(), today = dkey();
  let planned = 0, done = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), k = dkey(d);
    if (k > today) break;
    sidsFor(d.getDay()).filter(id => isTrainingSession(session(id))).forEach(id => { planned++; if (sessProgress(id, k).complete) done++; });
  }
  return { planned, done, pct: planned ? Math.round(done / planned * 100) : 0 };
}

// Days with any training in the last `weeks` weeks (for the heatmap).
export function activityMap() {
  const set = trainedDates(), m = {};
  set.forEach(k => { m[k] = 1; });
  repo.list('logs', l => l.kind === 'lift' || l.kind === 'metric').forEach(l => { m[l.date] = (m[l.date] || 0) + 1; });
  return m;
}

// ---- readiness check-in ----
export const readinessLog = (date = dkey()) => repo.list('logs', l => l.kind === 'readiness' && l.date === date)[0] || null;
export function readiness(c) {
  if (!c) return null;
  const parts = [clamp((c.sleep - 4) / 5, 0, 1), (c.energy - 1) / 4, (5 - c.soreness) / 4, (c.body - 1) / 4];
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
export const readinessTone = r => r == null ? null : r >= 70 ? { label: 'Ready', color: '#34d399' } : r >= 50 ? { label: 'OK', color: '#fbbf24' } : { label: 'Go light', color: '#f87171' };
export function saveReadiness(vals, date = dkey()) {
  const c = readinessLog(date);
  return repo.put('logs', { ...(c || { kind: 'readiness', date }), ...vals });
}
// High-intensity sessions get a "go light" flag when today's readiness is low.
export function goLight(sid) {
  const r = readiness(readinessLog());
  return r != null && r < 50 && session(sid)?.intensity === 'high';
}

export const isPast = k => parseKey(k) < parseKey(dkey());
export { activePlan };
