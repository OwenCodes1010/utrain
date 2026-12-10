// Stats tab: trends (adherence, streaks, heatmap, record board) and a full history log.
import { ui, on, render } from '../ui/state.js';
import { CARD, seg, chip, statTile, sectionHead, prBadge, confirmSheet, toast } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { esc, dkey, addDays, weekStart, fmtLong, byDateDesc } from '../core/util.js';
import { streak, weekAdherence, weekCount, activityMap, readiness, readinessTone } from '../core/tracking.js';
import { computePRs, metricKey } from '../core/prs.js';
import { pack, settings, unit } from '../core/profile.js';
import { session } from '../core/plan.js';
import { fmtVal } from './metrics.js';
import { findMetric } from '../packs/index.js';
import * as repo from '../data/repo.js';

function heatmap() {
  const weeks = 17, start = addDays(weekStart(), -7 * (weeks - 1)), today = dkey(), m = activityMap();
  let cells = '', active = 0;
  for (let w = 0; w < weeks; w++) {
    cells += '<div class="flex flex-col gap-1">';
    for (let d = 0; d < 7; d++) {
      const k = dkey(addDays(start, w * 7 + d)), n = m[k] || 0, future = k > today;
      if (n) active++;
      const op = n >= 4 ? 1 : n >= 2 ? .7 : n ? .45 : 0;
      cells += `<div class="h-3 w-3 rounded-[3px] ${future ? 'opacity-0' : n ? '' : 'bg-white/[.06]'} ${k === today ? 'ring-1 ring-white/60' : ''}" ${n ? `style="background:rgb(var(--accent) / ${op})"` : ''} title="${k}"></div>`;
    }
    cells += '</div>';
  }
  return `<section class="${CARD} p-4">${sectionHead('Activity', `<span class="text-xs text-zinc-500">${active} active days</span>`)}
    <div class="no-scrollbar flex justify-between gap-1 overflow-x-auto">${cells}</div></section>`;
}

function trends() {
  const wa = weekAdherence(), st = streak(), pk = pack(), pr = computePRs(pk.metrics);
  const workouts = repo.list('workouts').length, goal = settings().weeklyGoal, wc = weekCount();
  const board = pk.metrics.filter(m => m.better !== 'none').flatMap(m => (m.variants || [null]).map(v => ({ m, v, b: pr.bestMetric[metricKey(m.id, v)] }))).filter(x => x.b);
  const lifts = Object.entries(pr.bestLift).sort((a, b) => b[1].v - a[1].v).slice(0, 6);
  const pc = wa.pct >= 80 ? '#34d399' : wa.pct >= 50 ? '#fbbf24' : '#f87171';
  return `
  <section class="${CARD} p-4">${sectionHead('This week')}
    <div class="flex items-end gap-2"><span class="text-4xl font-black tabular-nums" style="color:${wa.planned ? pc : '#a1a1aa'}">${wa.planned ? wa.pct + '%' : '—'}</span><span class="pb-1 text-sm text-zinc-400">${wa.done} of ${wa.planned} planned sessions so far</span></div>
    <div class="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div class="h-full rounded-full" style="width:${wa.pct}%;background:${pc}"></div></div></section>
  <div class="grid grid-cols-3 gap-3">${statTile('Streak', `${st}d`, 'training days', 'text-orange-300')}${statTile('This week', `${wc}/${goal}`, 'days trained')}${statTile('Workouts', workouts, 'logged')}</div>
  ${heatmap()}
  <section class="${CARD} p-4">${sectionHead('Record board', icon('trophy', 'h-4 w-4 text-amber-300'))}
    ${board.length || lifts.length ? `<div class="space-y-1.5">${board.map(({ m, v, b }) => `<div class="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-3 py-2 text-sm"><span class="truncate font-semibold">${esc(m.name)}${v ? ` <span class="text-xs text-zinc-500">· ${esc(v)}</span>` : ''}</span><span class="shrink-0 font-bold tabular-nums">${fmtVal(m, b.v)} <span class="text-xs text-zinc-500">${esc(m.unit)}</span></span></div>`).join('')}
      ${lifts.map(([n, b]) => `<div class="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-3 py-2 text-sm"><span class="truncate font-semibold">${esc(n)} <span class="text-xs text-zinc-500">· e1RM</span></span><span class="shrink-0 font-bold tabular-nums">${b.v} <span class="text-xs text-zinc-500">${unit()}</span></span></div>`).join('')}</div>`
    : '<div class="text-sm text-zinc-500">Log metrics and finish workouts to fill your record board.</div>'}</section>`;
}

function history() {
  const pk = pack(), prIds = computePRs(pk.metrics).ids, f = ui.histFilter;
  const kinds = { all: ['lift', 'metric', 'readiness', 'check'], lift: ['lift'], metric: ['metric'], readiness: ['readiness'], check: ['check'] }[f];
  const logs = repo.list('logs', l => kinds.includes(l.kind) && (l.kind !== 'check' || l.done || l.items?.some(Boolean))).sort(byDateDesc).slice(0, 200);
  const byDate = {};
  logs.forEach(l => (byDate[l.date] ||= []).push(l));
  const row = l => {
    let title, val = '', tint = 'rgb(var(--accent))';
    if (l.kind === 'lift') { title = esc(l.exercise); val = l.sets.map(s => `${s.w || 'BW'}×${s.r}`).join(' · '); }
    else if (l.kind === 'metric') { const m = findMetric(l.metricId, pk); title = esc(m?.name || l.metricId) + (l.variant ? ` <span class="text-xs text-zinc-500">· ${esc(l.variant)}</span>` : ''); val = `${m ? fmtVal(m, l.value) : l.value} ${esc(m?.unit || '')}`; tint = '#38bdf8'; }
    else if (l.kind === 'readiness') { const r = readiness(l); title = 'Readiness check-in'; val = `${r} · ${readinessTone(r).label}`; tint = readinessTone(r).color; }
    else { const s = session(l.sessionId); title = esc(s?.title || 'Session'); val = l.done || l.items.every(Boolean) ? 'Complete' : `${l.items.filter(Boolean).length}/${l.items.length}`; tint = '#34d399'; }
    return `<div class="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2.5 text-sm">
      <span class="h-2 w-2 shrink-0 rounded-full" style="background:${tint}"></span>
      <span class="flex min-w-0 flex-1 items-center gap-2"><span class="truncate font-semibold">${title}</span>${prIds.has(l.id) ? prBadge : ''}</span>
      <span class="max-w-[45%] shrink-0 truncate text-right text-xs tabular-nums text-zinc-400">${val}</span>
      <button data-action="log-del" data-v="${l.id}" class="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-zinc-600 hover:bg-red-500/10 hover:text-red-400" aria-label="Delete">${icon('trash', 'h-3.5 w-3.5')}</button></div>`;
  };
  return `<div class="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">${[['all', 'All'], ['lift', 'Lifts'], ['metric', 'Metrics'], ['check', 'Sessions'], ['readiness', 'Check-ins']].map(([v, l]) => chip(l, f === v, `data-action="hist-filter" data-v="${v}"`)).join('')}</div>
    ${Object.keys(byDate).length ? Object.entries(byDate).map(([d, ls]) => `<section><div class="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-zinc-500">${fmtLong(d)}</div><div class="space-y-1.5">${ls.map(row).join('')}</div></section>`).join('')
    : `<div class="${CARD} p-8 text-center text-sm text-zinc-500">Nothing logged yet. Check off a session, finish a workout or log a metric.</div>`}`;
}

export function renderStats() {
  return seg([['trends', 'Trends'], ['history', 'History']], ui.statsTab, 'stats-tab') + (ui.statsTab === 'history' ? history() : trends());
}
on('stats-tab', el => { ui.statsTab = el.dataset.v; render(); });
on('hist-filter', el => { ui.histFilter = el.dataset.v; render(); });
on('log-del', el => confirmSheet('Delete this entry?', 'It is removed from your history.', 'Delete', () => { repo.remove('logs', el.dataset.v); render(); toast('Deleted'); }));
