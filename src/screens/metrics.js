// Metrics tab: the sport pack's performance tests (sprint times, exit velo, vertical…) with PRs and trends.
import { on, render } from '../ui/state.js';
import { CARD, BTN, INPUT, LABEL, sectionHead, prBadge, radios, openSheet, closeSheet, confirmSheet, toast, celebrate } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { chart, bestPerDay } from '../ui/chart.js';
import { esc, dkey, fmtDay, byDateDesc } from '../core/util.js';
import { pack, profile } from '../core/profile.js';
import { computePRs, metricKey } from '../core/prs.js';
import * as repo from '../data/repo.js';

const metricsFor = () => pack().metrics.filter(m => !m.positions || m.positions.includes(profile().position));
const getMetric = id => pack().metrics.find(m => m.id === id);
const logsOf = (id, variant) => repo.list('logs', l => l.kind === 'metric' && l.metricId === id && (variant === undefined || (l.variant || null) === (variant || null)));
export const fmtVal = (m, v) => v == null ? '—' : (m.decimals ? (+v).toFixed(m.decimals) : String(+v));

export function renderMetrics() {
  const ms = metricsFor(), pr = computePRs(pack().metrics), groups = {};
  ms.forEach(m => (groups[m.group || 'Other'] ||= []).push(m));
  const tile = m => {
    const logs = logsOf(m.id).sort(byDateDesc), last = logs[0];
    const bests = (m.variants || [null]).map(v => [v, pr.bestMetric[metricKey(m.id, v)]]).filter(([, b]) => b);
    const best = bests[0]?.[1];
    return `<button data-action="metric-open" data-v="${m.id}" class="${CARD} flex min-w-0 flex-col p-3.5 text-left transition active:scale-[.98]">
      <div class="truncate text-[11px] font-semibold uppercase tracking-wider text-zinc-500">${esc(m.name)}</div>
      <div class="mt-1 truncate text-2xl font-extrabold tabular-nums">${m.better === 'none' ? fmtVal(m, last?.value) : fmtVal(m, best?.v)}<span class="ml-1 text-xs font-semibold text-zinc-500">${esc(m.unit)}</span></div>
      <div class="mt-0.5 truncate text-[11px] text-zinc-500">${last ? `${m.better === 'none' ? 'Last' : 'Best'} · ${fmtDay(m.better === 'none' ? last.date : best?.date || last.date)}${bests.length > 1 ? ` · ${esc(bests[0][0])}` : ''}` : 'Not logged yet'}</div>
    </button>`;
  };
  return `<section class="glow ${CARD} flex items-center gap-3 p-4">
      <div class="min-w-0 flex-1"><div class="font-extrabold">Test it, log it, beat it</div><div class="text-xs text-zinc-400">${esc(pack().name)} metrics. A trophy marks every new best.</div></div>
      <button data-action="metric-log" class="shrink-0 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-on-accent">${icon('plus', 'inline h-4 w-4', 3)} Log</button></section>
    ${Object.entries(groups).map(([g, list]) => `<section>${sectionHead(esc(g))}<div class="grid grid-cols-2 gap-3">${list.map(tile).join('')}</div></section>`).join('')}`;
}

function metricSheet(id, variant) {
  const m = getMetric(id), v = variant ?? m.variants?.[0] ?? null;
  const logs = logsOf(id, m.variants ? v : undefined).sort(byDateDesc), prIds = computePRs(pack().metrics).ids;
  const agg = m.better === 'lower' ? Math.min : Math.max;
  const series = bestPerDay(logs, l => +l.value, m.better === 'none' ? (a, b) => a + b : agg);
  openSheet('metric', m.name, `
    ${m.variants ? `<div class="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1">${m.variants.map(x => `<button data-action="metric-variant" data-v="${esc(x)}" data-m="${id}" class="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${x === v ? 'bg-accent text-on-accent ring-accent' : 'bg-white/5 text-zinc-400 ring-white/10'}">${esc(x)}</button>`).join('')}</div>` : ''}
    ${m.hint ? `<p class="mb-3 text-xs text-zinc-500">${esc(m.hint)}</p>` : ''}
    <section class="rounded-2xl bg-black/20 p-3"><div class="mb-1 text-[11px] font-semibold text-zinc-500">${esc(m.name)} (${esc(m.unit)})${m.better === 'lower' ? ' · lower is better' : ''}</div>
      ${chart(series, { lowerBetter: m.better === 'lower', color: 'rgb(var(--accent))', fmt: x => fmtVal(m, x) })}</section>
    <button data-action="metric-log" data-v="${id}" data-variant="${esc(v || '')}" class="${BTN} mt-3">${icon('plus')} Log ${esc(m.name.toLowerCase())}</button>
    <div class="mt-4 space-y-1.5">${logs.slice(0, 30).map(l => `<div class="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-sm">
      <span class="w-14 shrink-0 text-zinc-400">${fmtDay(l.date)}</span><span class="flex-1 font-bold tabular-nums">${fmtVal(m, l.value)} <span class="text-xs font-semibold text-zinc-500">${esc(m.unit)}</span></span>
      ${prIds.has(l.id) ? prBadge : ''}${l.notes ? `<span class="max-w-[30%] truncate text-xs text-zinc-500">${esc(l.notes)}</span>` : ''}
      <button data-action="metric-del" data-v="${l.id}" class="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-zinc-600 hover:bg-red-500/10 hover:text-red-400" aria-label="Delete entry">${icon('trash', 'h-3.5 w-3.5')}</button></div>`).join('') || '<div class="text-center text-sm text-zinc-500">No entries yet.</div>'}</div>`);
}
on('metric-open', el => metricSheet(el.dataset.v));
on('metric-variant', el => metricSheet(el.dataset.m, el.dataset.v));
on('metric-del', el => {
  confirmSheet('Delete this entry?', 'It is removed from your history and PRs.', 'Delete', () => { repo.remove('logs', el.dataset.v); render(); toast('Entry deleted'); });
});

function logSheet(id, variant) {
  const ms = metricsFor(), m = getMetric(id) || ms[0];
  openSheet('metric-log', 'Log a metric', `<form data-form="metric" class="space-y-4">
    <div><label class="${LABEL}">Metric</label><select name="metricId" data-metric-select class="${INPUT}">${ms.map(x => `<option value="${x.id}" ${x.id === m.id ? 'selected' : ''}>${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select></div>
    ${m.variants ? `<div><div class="${LABEL}">Type</div>${radios('variant', m.variants.map(x => [x, x]), variant || m.variants[0], m.variants.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}</div>` : ''}
    <div><label class="${LABEL}">Value (${esc(m.unit)})</label><input name="value" required type="number" step="any" inputmode="decimal" autofocus class="${INPUT} !py-4 text-center !text-3xl font-black tabular-nums" placeholder="0"></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="${LABEL}">Date</label><input name="date" type="date" value="${dkey()}" max="${dkey()}" class="${INPUT}"></div>
      <div><label class="${LABEL}">Notes</label><input name="notes" placeholder="Optional" class="${INPUT}"></div></div>
    <button class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} Save</button></form>`);
}
on('metric-log', el => logSheet(el.dataset.v, el.dataset.variant || undefined));
export function onMetricSelect(el) { logSheet(el.value); }
on('form:metric', f => {
  const d = Object.fromEntries(new FormData(f)), m = getMetric(d.metricId);
  if (!(+d.value > 0)) return toast('Enter a value above 0', { tone: 'warn' });
  const before = computePRs(pack().metrics).bestMetric[metricKey(m.id, d.variant || null)];
  const l = repo.put('logs', { kind: 'metric', date: d.date || dkey(), metricId: m.id, variant: d.variant || null, value: +d.value, notes: d.notes?.trim() || '' });
  closeSheet(); render();
  const isPr = computePRs(pack().metrics).ids.has(l.id);
  if (isPr) celebrate(`PR · ${m.name}`, `${fmtVal(m, l.value)} ${m.unit}${before ? ` (was ${fmtVal(m, before.v)})` : ''}`);
  else toast(`${m.name} logged`, { sub: `${fmtVal(m, l.value)} ${m.unit}` });
});
