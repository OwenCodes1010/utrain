// App shell: routing, header/nav, and one delegated event listener for every data-action.
import { ui, hooks, action, on } from './ui/state.js';
import { $, closeSheet, runConfirm, applyAccent } from './ui/kit.js';
import { icon } from './ui/icons.js';
import { updateFab } from './ui/timer.js';
import { esc, fmtDur } from './core/util.js';
import { profile, pack } from './core/profile.js';
import { activePlan, session, typeOf, todaySids } from './core/plan.js';
import { sessProgress } from './core/tracking.js';
import { renderOnboarding, startOnboarding } from './screens/onboarding.js';
import { renderToday, greeting } from './screens/today.js';
import { renderPlan, renderSession } from './screens/plan.js';
import { renderLift, renderWorkout, activeWorkout, onSetInput, onExSearch } from './screens/lift.js';
import { renderMetrics, onMetricSelect } from './screens/metrics.js';
import { renderStats } from './screens/stats.js';
import { importFile } from './screens/settings.js';
import './ui/guide.js';

const NAV = [['today', 'Today', 'home'], ['plan', 'Plan', 'plan'], ['lift', 'Lift', 'dumbbell'], ['metrics', 'Metrics', 'target'], ['stats', 'Stats', 'chart']];
const SCREENS = { onboarding: renderOnboarding, today: renderToday, plan: renderPlan, session: renderSession, lift: renderLift, workout: renderWorkout, metrics: renderMetrics, stats: renderStats };
let lastKey = null;

function homeSub() {
  const left = todaySids().filter(id => typeOf(session(id)).order > 0 && session(id).type !== 'recovery' && !sessProgress(id).complete).length;
  if (new Date().getHours() >= 17 && left) return `${left} session${left === 1 ? '' : 's'} left today`;
  return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

function render() {
  if (ui.screen !== 'onboarding' && (!profile() || !activePlan())) return startOnboarding();
  if (ui.screen === 'session' && !session(ui.sid)) ui.screen = 'plan';
  if (ui.screen === 'workout' && !activeWorkout()) ui.screen = 'lift';
  const ob = ui.screen === 'onboarding';
  const pk = ob ? null : pack();
  if (pk) applyAccent(pk.accent);
  document.getElementById('hdr').classList.toggle('hidden', ob);
  document.getElementById('navbar').classList.toggle('hidden', ob);
  document.getElementById('sidebar').style.display = ob ? 'none' : '';
  document.documentElement.classList.toggle('onboarding', ob);

  const a = !ob && activeWorkout();
  const banner = a && !['workout', 'lift'].includes(ui.screen) ? `<button data-action="workout-open" class="span-all flex w-full items-center gap-3 rounded-2xl bg-emerald-500/10 px-4 py-3 text-left ring-1 ring-emerald-500/25">
      <span class="relative flex h-2.5 w-2.5"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span></span>
      <span class="min-w-0 flex-1 truncate text-sm font-semibold text-emerald-300">${esc(a.title)} · <span data-elapsed class="tabular-nums">${fmtDur(Date.now() - a.start)}</span></span>
      <span class="shrink-0 text-xs font-bold text-emerald-300">Resume →</span></button>` : '';
  const key = ui.screen + (ui.screen === 'session' ? ui.sid : '') + (ob ? ui.ob?.step : '');
  // Web layout: dashboards flow into two columns, detail screens stay one readable column.
  const webCls = ['today', 'plan', 'lift', 'metrics'].includes(ui.screen) ? 'web-cols web:space-y-0' : 'web-narrow';
  $('#view').innerHTML = `<div class="space-y-4 ${webCls} ${key !== lastKey ? 'enter' : ''}" ${ob ? 'style="padding-top:env(safe-area-inset-top)"' : ''}>${banner}${SCREENS[ui.screen]()}</div>`;
  if (key !== lastKey) window.scrollTo({ top: 0 });
  lastKey = key;
  if (ob) { updateFab(); return; }

  let hdr;
  if (ui.screen === 'session') { const s = session(ui.sid); hdr = [typeOf(s).label + (todaySids().includes(ui.sid) ? ' · Today' : ''), s.title]; }
  else if (ui.screen === 'workout') hdr = ['Workout in progress', a.title];
  else hdr = {
    today: [homeSub(), greeting()],
    plan: ['Your week & sessions', 'Plan'],
    lift: ['Routines · workouts · progress', 'Lift'],
    metrics: [`${pk.name} tests & PRs`, 'Metrics'],
    stats: ui.statsTab === 'history' ? ['Everything you logged', 'History'] : ['Trends & records', 'Stats']
  }[ui.screen];
  $('#hdr-sub').textContent = hdr[0];
  $('#hdr-title').textContent = hdr[1];
  const back = $('#hdr-back'), hasBack = ui.screen === 'session' || ui.screen === 'workout';
  back.classList.toggle('hidden', !hasBack); back.classList.toggle('grid', hasBack);

  const activeTab = ui.screen === 'session' ? ui.from : ui.screen === 'workout' ? 'lift' : ui.screen;
  $('#nav').innerHTML = NAV.map(([s, l, ic]) => {
    const on = s === activeTab;
    return `<button data-action="nav" data-v="${s}" class="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition ${on ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}" ${on ? 'aria-current="page"' : ''}>
      <span class="grid h-8 w-14 place-items-center rounded-full transition ${on ? 'bg-accent/15 text-accent' : ''}">${icon(ic, 'h-[21px] w-[21px]')}</span>${l}</button>`;
  }).join('');
  $('#side-nav').innerHTML = NAV.map(([s, l, ic]) => {
    const on = s === activeTab;
    return `<button data-action="nav" data-v="${s}" class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${on ? 'bg-accent/15 text-accent' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}" ${on ? 'aria-current="page"' : ''}>${icon(ic, 'h-5 w-5')}${l}</button>`;
  }).join('');
  updateFab();
}

function go(screen) { closeSheet(); ui.screen = screen; render(); }
hooks.render = render;
hooks.go = go;

on('nav', el => go(el.dataset.v));
on('back', () => go(ui.from || 'today'));
on('close-sheet', closeSheet);
on('confirm-ok', runConfirm);
on('pt', el => { const cap = el.closest('section')?.querySelector('[data-cap]'); if (cap) cap.textContent = el.dataset.label; });

export function bindEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = action(el.dataset.action);
    if (!fn) return;
    if (el.tagName === 'A') return; // real links (videos) open normally
    e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    action(`form:${f.dataset.form}`)?.(f, e);
  });
  document.addEventListener('input', e => {
    if (e.target.matches('[data-set]')) onSetInput(e.target);
    else if (e.target.matches('[data-ex-search]')) onExSearch(e.target);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.sheet) closeSheet(); });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-metric-select]')) onMetricSelect(e.target);
    else if (e.target.id === 'import-file' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = ''; }
  });
  // Live clocks for the active workout.
  setInterval(() => {
    const a = activeWorkout();
    if (a) document.querySelectorAll('[data-elapsed]').forEach(el => { el.textContent = fmtDur(Date.now() - a.start); });
  }, 1000);
  // Re-render when the date rolls over or the app comes back to the foreground.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ui.sheet && ui.screen !== 'onboarding') render(); });
}

export { render, go };
