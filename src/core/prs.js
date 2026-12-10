// Personal records for lifts (best estimated 1RM) and pack metrics (best value, respecting lower/higher).
import * as repo from '../data/repo.js';
import { e1rm } from './progression.js';
import { byDate } from './util.js';
import { findMetric } from '../packs/index.js';

export const metricKey = (id, variant) => variant ? `${id}|${variant}` : id;
const better = (dir, a, b) => dir === 'lower' ? a < b : a > b;

// Walk logs in date order; an entry is a PR if it beats everything before it (first entry isn't a PR).
export function computePRs(metrics = []) {
  const ids = new Set(), bestLift = {}, bestMetric = {};
  const dirs = Object.fromEntries(metrics.map(m => [m.id, m.better]));
  repo.list('logs', l => l.kind === 'lift' || l.kind === 'metric').sort(byDate).forEach(l => {
    if (l.kind === 'lift') {
      const v = e1rm(l.sets); if (!v) return;
      const b = bestLift[l.exercise];
      if (b && v > b.v) ids.add(l.id);
      if (!b || v > b.v) bestLift[l.exercise] = { v, id: l.id, date: l.date };
    } else {
      const dir = dirs[l.metricId] ?? findMetric(l.metricId)?.better;
      if (!dir || dir === 'none' || !(+l.value > 0)) return;
      const k = metricKey(l.metricId, l.variant), b = bestMetric[k];
      if (b && better(dir, +l.value, b.v)) ids.add(l.id);
      if (!b || better(dir, +l.value, b.v)) bestMetric[k] = { v: +l.value, id: l.id, date: l.date };
    }
  });
  return { ids, bestLift, bestMetric };
}
