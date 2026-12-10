// Lift tab (routines, recommended lifts, weekly muscle volume, history) and the live workout logger.
// The in-progress workout lives in device-local kv ('activeWorkout') until it's finished.
import { ui, on, render, go } from '../ui/state.js';
import { $, CARD, BTN, BTN2, INPUT, LABEL, ROW, sectionHead, typeIcon, empty, miniStat, openSheet, closeSheet, confirmSheet, toast, celebrate, videoUrl, prBadge } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { chart, bestPerDay } from '../ui/chart.js';
import { esc, dkey, fmtDay, fmtLong, fmtDur, fmtVol, byDateDesc, weekStart, DOW } from '../core/util.js';
import { planSessions, session, typeOf, todaySids, daysFor, createSession } from '../core/plan.js';
import { setSessionDone, sessProgress } from '../core/tracking.js';
import { parseTarget, suggest, restFor, epley, e1rm, volumeOf, lastLift, plates, isBarbell } from '../core/progression.js';
import { computePRs } from '../core/prs.js';
import { recommended } from '../core/recommend.js';
import { ctx, settings, unit, pack } from '../core/profile.js';
import { EXERCISES, GROUPS, groupOf, SLOT_LABEL } from '../packs/_exercises.js';
import { startTimer, stopTimer, unlockAudio } from '../ui/timer.js';
import * as repo from '../data/repo.js';

export const activeWorkout = () => repo.kvGet('activeWorkout') || null;
const saveActive = a => repo.kvSet('activeWorkout', a);
const liftLogs = () => repo.list('logs', l => l.kind === 'lift');
const SETIN = 'w-full rounded-lg bg-black/40 py-2 text-center text-base font-semibold tabular-nums text-white ring-1 ring-white/10 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-accent/70';
const SETGRID = 'grid grid-cols-[2.25rem_1fr_4.75rem_4.25rem_2.5rem] items-center gap-2';

function muscleCard() {
  const from = dkey(weekStart()), c = {};
  liftLogs().filter(l => l.date >= from).forEach(l => { const g = groupOf(l.exercise); c[g] = (c[g] || 0) + l.sets.length; });
  const max = Math.max(10, ...Object.values(c));
  const rows = GROUPS.filter(g => c[g]).map(g => `<div class="flex items-center gap-3 text-sm"><span class="w-36 shrink-0 truncate text-zinc-400">${g}</span>
    <div class="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><div class="h-full rounded-full bg-accent" style="width:${c[g] / max * 100}%"></div></div><span class="w-6 text-right font-bold tabular-nums">${c[g]}</span></div>`).join('');
  return `<section class="${CARD} p-4">${sectionHead('Sets this week', '<span class="text-xs text-zinc-500">10–20 per muscle builds strength</span>')}
    <div class="space-y-2">${rows || '<div class="text-sm text-zinc-500">Finish a workout to see your weekly sets per muscle.</div>'}</div></section>`;
}

export function renderLift() {
  const a = activeWorkout(), todayLifts = todaySids().filter(id => session(id).type === 'lift');
  const routines = planSessions().filter(s => s.type === 'lift').sort((x, y) => (daysFor(x.id)[0] ?? 9) - (daysFor(y.id)[0] ?? 9));
  const recs = recommended(ctx(), 8), pr = computePRs();
  const top = Object.entries(pr.bestLift).sort((x, y) => y[1].v - x[1].v).slice(0, 6);
  const workouts = repo.list('workouts').sort((x, y) => y.start - x.start).slice(0, 5);
  const hero = a ? `<button data-action="workout-open" class="glow ${CARD} flex w-full items-center gap-4 p-5 text-left">
      <div class="min-w-0 flex-1"><div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">In progress</div><div class="mt-0.5 truncate text-lg font-extrabold">${esc(a.title)}</div>
      <div class="text-xs text-zinc-400"><span data-elapsed class="tabular-nums">${fmtDur(Date.now() - a.start)}</span> · ${a.exercises.reduce((t, e) => t + e.sets.filter(s => s.done).length, 0)} sets done</div></div>
      <span class="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950">Resume</span></button>`
    : `<section class="glow ${CARD} p-5">
      ${todayLifts.length ? `<div class="text-[11px] font-bold uppercase tracking-wider text-accent">Today's lift</div>
        ${todayLifts.map(id => `<div class="mt-2 flex items-center gap-3"><div class="min-w-0 flex-1"><div class="truncate text-lg font-extrabold">${esc(session(id).title)}</div><div class="text-xs text-zinc-400">${session(id).items.length} exercises${sessProgress(id).complete ? ' · done' : ''}</div></div>
          <button data-action="workout-start" data-v="${id}" class="shrink-0 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-on-accent">Start</button></div>`).join('')}`
      : `<div class="font-extrabold">No lift scheduled today</div><div class="text-sm text-zinc-400">Recovery counts too. Or start a quick workout.</div>`}
      <button data-action="workout-new" class="${BTN2} mt-4 !py-3">${icon('plus', 'h-4 w-4')} Empty workout</button></section>`;

  return `${hero}
  <section class="${CARD} p-4">${sectionHead('Your routines', '<span class="text-xs text-zinc-500">From your plan</span>')}
    <div class="space-y-2">${routines.map(s => `<div class="flex items-center gap-2"><button data-action="open-session" data-v="${s.id}" class="${ROW} min-w-0 flex-1">${typeIcon(typeOf(s), 'h-9 w-9', 'h-4 w-4')}
      <div class="min-w-0 flex-1"><div class="truncate text-sm font-semibold">${esc(s.title)}</div><div class="truncate text-xs text-zinc-500">${daysFor(s.id).map(d => DOW[d]).join(' · ') || 'Not scheduled'} · ${s.items.slice(0, 3).map(x => esc(x.name)).join(', ')}${s.items.length > 3 ? '…' : ''}</div></div></button>
      <button data-action="workout-start" data-v="${s.id}" class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/5 text-accent ring-1 ring-white/10" aria-label="Start ${esc(s.title)}">${icon('play', 'h-4 w-4')}</button></div>`).join('') || '<div class="text-sm text-zinc-500">No lift sessions in your plan yet.</div>'}</div></section>
  <section class="${CARD} p-4">${sectionHead('Recommended for you', `<span class="text-xs text-zinc-500">${esc(pack().name)} · ${{ off: 'off', pre: 'pre', in: 'in' }[ctx().season]}-season</span>`)}
    <div class="space-y-2">${recs.map(r => `<button data-action="ex-info" data-v="${esc(r.ex.name)}" class="${ROW} !items-start">
      <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">${icon('sparkle', 'h-4 w-4')}</span>
      <div class="min-w-0 flex-1"><div class="text-sm font-semibold">${esc(r.ex.name)}</div><div class="text-xs leading-snug text-zinc-500">${esc(r.why)}</div></div>
      <span class="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">${esc(SLOT_LABEL[r.ex.slot])}</span></button>`).join('')}</div></section>
  ${muscleCard()}
  ${top.length ? `<section class="${CARD} p-4">${sectionHead('Top lifts', '<span class="text-xs text-zinc-500">Estimated 1RM</span>')}<div class="grid grid-cols-2 gap-2">${top.map(([n, b]) =>
    `<button data-action="ex-info" data-v="${esc(n)}" class="rounded-xl bg-black/25 p-3 text-left"><div class="truncate text-xs text-zinc-400">${esc(n)}</div><div class="text-lg font-extrabold tabular-nums">${b.v} <span class="text-xs text-zinc-500">${unit()}</span></div></button>`).join('')}</div></section>` : ''}
  <section class="${CARD} p-4">${sectionHead('Recent workouts')}<div class="space-y-2">${workouts.map(w => `<button data-action="workout-detail" data-v="${w.id}" class="${ROW}">
    <div class="min-w-0 flex-1"><div class="truncate text-sm font-semibold">${esc(w.title)}</div><div class="text-xs text-zinc-500">${fmtDay(w.date)} · ${fmtDur(w.end - w.start)} · ${w.sets} sets · ${fmtVol(w.volume)} ${unit()}</div></div>
    ${w.prs ? prBadge : ''}${icon('right', 'h-4 w-4 text-zinc-600')}</button>`).join('') || '<div class="text-sm text-zinc-500">No workouts yet.</div>'}</div></section>`;
}

// ---- live workout ----
const lastSets = name => lastLift(name)?.sets || null;
function exerciseCard(ex, x) {
  const lp = lastSets(ex.name), u = unit(), sug = suggest(ex.name, ex.target, lp, u), t = parseTarget(ex.target);
  const unitLbl = t.unit === 's' || t.unit === 'sec' ? 'Secs' : t.unit === 'min' ? 'Mins' : t.unit === 'yd' || t.unit === 'm' ? 'Dist' : 'Reps';
  let n = 0;
  const rows = ex.sets.map((s, si) => {
    const label = s.warm ? 'W' : ++n, prev = !s.warm && lp ? lp[n - 1] : null;
    const repPh = prev ? prev.r : t.lo ? (t.lo === t.hi ? t.lo : `${t.lo}-${t.hi}`) : '';
    return `<div class="${SETGRID} rounded-xl px-1 py-1 ${s.done ? 'bg-emerald-500/10' : ''}">
      <button data-action="set-warm" data-x="${x}" data-s="${si}" class="h-8 rounded-lg text-sm font-bold ${s.warm ? 'bg-amber-500/15 text-amber-300' : 'text-zinc-400 hover:bg-white/5'}" aria-label="Toggle warm-up set">${label}</button>
      <span class="truncate text-center text-xs tabular-nums text-zinc-500">${prev ? `${prev.w}×${prev.r}` : '—'}</span>
      <input data-set="w" data-x="${x}" data-s="${si}" type="number" inputmode="decimal" step="any" value="${esc(s.w)}" placeholder="${esc(prev ? prev.w : '')}" class="${SETIN}" aria-label="Weight">
      <input data-set="r" data-x="${x}" data-s="${si}" type="number" inputmode="numeric" step="any" value="${esc(s.r)}" placeholder="${esc(repPh)}" class="${SETIN}" aria-label="${unitLbl}">
      <button data-action="set-done" data-x="${x}" data-s="${si}" class="grid h-9 w-full place-items-center rounded-lg transition active:scale-90 ${s.done ? 'bg-emerald-500 text-white' : 'bg-white/5 text-zinc-500 ring-1 ring-white/10'}" aria-label="Complete set">${icon('check', 'h-4 w-4', 3)}</button>
    </div>`;
  }).join('');
  const open = ex.sets.find(s => !s.done);
  const pl = open && isBarbell(ex.name) ? plates(open.w, u) : '';
  return `<section class="${CARD} p-4">
    <div class="mb-2 flex items-start gap-2">
      <button data-action="ex-info" data-v="${esc(ex.name)}" class="min-w-0 flex-1 text-left">
        <div class="font-bold leading-snug">${esc(ex.name)}</div>
        <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500"><span class="rounded-md bg-white/5 px-1.5 py-0.5 font-semibold text-zinc-400">${groupOf(ex.name)}</span>${ex.target ? `<span>Target ${esc(ex.target)}</span>` : ''}</div>
      </button>
      <button data-action="ex-remove" data-x="${x}" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-600 hover:bg-red-500/10 hover:text-red-400" aria-label="Remove exercise">${icon('x', 'h-4 w-4')}</button>
    </div>
    ${sug ? `<div class="mb-2 flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${sug.up ? 'bg-lime-500/10 text-lime-300' : 'bg-white/[.03] text-zinc-400'}">${icon(sug.up ? 'trend' : 'info', 'mt-px h-3.5 w-3.5 shrink-0')}<span>${esc(sug.msg)}</span></div>` : ''}
    <div class="${SETGRID} px-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-600"><span class="text-center">Set</span><span class="text-center">Last</span><span class="text-center">${u}</span><span class="text-center">${unitLbl}</span><span></span></div>
    <div class="space-y-1">${rows}</div>
    <div class="mt-2 flex items-center gap-2">
      <button data-action="set-add" data-x="${x}" class="flex-1 rounded-lg bg-white/5 py-2 text-xs font-bold text-zinc-300 ring-1 ring-white/10 hover:bg-white/10">+ Add set</button>
      ${ex.sets.length > 1 ? `<button data-action="set-remove" data-x="${x}" class="rounded-lg bg-white/5 px-3 py-2 text-xs font-bold text-zinc-500 ring-1 ring-white/10 hover:text-red-400">− Set</button>` : ''}
    </div>
    ${pl ? `<div class="mt-2 text-[11px] text-zinc-500">${pl}</div>` : ''}
  </section>`;
}

export function renderWorkout() {
  const a = activeWorkout();
  const done = a.exercises.flatMap(ex => ex.sets.filter(s => s.done && !s.warm));
  return `
  <section class="${CARD} flex items-center gap-4 p-4">
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400"><span class="relative flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span></span>In progress</div>
      <div data-elapsed class="mt-0.5 text-3xl font-black tabular-nums">${fmtDur(Date.now() - a.start)}</div>
    </div>
    <div class="text-right text-xs text-zinc-400"><div><span class="text-lg font-black tabular-nums text-white">${done.length}</span> sets</div><div><span class="font-bold tabular-nums text-white">${fmtVol(volumeOf(done))}</span> ${unit()} volume</div></div>
  </section>
  <p class="px-1 text-xs text-zinc-500">Tap ✓ to finish a set and the rest timer starts on its own. Tap the set number to mark a warm-up (not counted toward PRs or volume).</p>
  ${a.exercises.map(exerciseCard).join('') || empty('No exercises yet', 'Add your first exercise to start logging sets.')}
  <button data-action="ex-add-open" class="${BTN2}">${icon('plus')} Add exercise</button>
  <button data-action="workout-finish" class="${BTN} !bg-emerald-500 !shadow-emerald-500/25">${icon('check', 'h-5 w-5', 2.5)} Finish workout</button>
  <button data-action="workout-discard" class="w-full py-2 text-sm font-semibold text-zinc-500 hover:text-red-400">Discard workout</button>`;
}

function buildExercise(name, target = '') {
  const t = parseTarget(target), lp = lastSets(name), sug = suggest(name, target, lp, unit());
  const n = t.sets || lp?.length || 3;
  return { name, target, sets: Array.from({ length: n }, () => ({ w: sug ? String(sug.w) : '', r: '', done: false, warm: false })) };
}
function openWorkout() { if (ui.screen !== 'workout') ui.from = ui.screen === 'session' ? 'lift' : ui.screen; ui.screen = 'workout'; closeSheet(); render(); }
function startWorkout(sid) {
  if (activeWorkout()) { openWorkout(); return toast('You already have a workout going', { sub: 'Finish or discard it to start another.' }); }
  const s = sid ? session(sid) : null;
  saveActive({ id: repo.newId(), title: s ? s.title : 'Workout', sid: sid || null, start: Date.now(), exercises: s ? s.items.map(x => buildExercise(x.name, x.target)) : [], best: {} });
  unlockAudio(); closeSheet(); openWorkout();
  if (!s) exAddSheet();
}
on('workout-start', el => startWorkout(el.dataset.v));
on('workout-new', () => startWorkout(null));
on('workout-open', openWorkout);

function mutate(fn) { const a = activeWorkout(); fn(a); saveActive(a); }
on('set-done', el => {
  const x = +el.dataset.x, si = +el.dataset.s, a = activeWorkout(), ex = a.exercises[x], s = ex.sets[si];
  if (s.done) { s.done = false; saveActive(a); return render(); }
  const lp = lastSets(ex.name), t = parseTarget(ex.target);
  let n = 0; ex.sets.slice(0, si + 1).forEach(z => { if (!z.warm) n++; });
  const prev = !s.warm && lp ? lp[n - 1] || lp.at(-1) : null;
  if (s.w === '' && prev) s.w = String(prev.w);
  if (s.r === '') s.r = String(prev?.r || t.lo || '');
  if (s.r === '') return toast('Enter reps first', { tone: 'warn' });
  s.done = true; navigator.vibrate?.(20);
  if (!s.warm) {
    const v = epley(+s.w, +s.r), stored = computePRs().bestLift[ex.name]?.v;
    if (v && stored && v > Math.max(stored, a.best[ex.name] || 0)) celebrate(`PR · ${ex.name}`, `${s.w} × ${s.r} ≈ ${v} ${unit()} est. 1RM`);
    a.best[ex.name] = Math.max(a.best[ex.name] || 0, v);
    if (settings().autoRest) startTimer(restFor(+s.r, settings().restDefault));
  }
  saveActive(a); render();
});
on('set-warm', el => { mutate(a => { const s = a.exercises[+el.dataset.x].sets[+el.dataset.s]; s.warm = !s.warm; }); render(); });
on('set-add', el => { mutate(a => { const ex = a.exercises[+el.dataset.x], last = ex.sets.at(-1); ex.sets.push({ w: last?.w || '', r: '', done: false, warm: false }); }); render(); });
on('set-remove', el => { mutate(a => { a.exercises[+el.dataset.x].sets.pop(); }); render(); });
on('ex-remove', el => { mutate(a => { a.exercises.splice(+el.dataset.x, 1); }); render(); });
// Typing in set inputs updates the workout without re-rendering (keeps focus).
export function onSetInput(el) { mutate(a => { a.exercises[+el.dataset.x].sets[+el.dataset.s][el.dataset.set] = el.value; }); }

function finishWorkout() {
  const a = activeWorkout(); if (!a) return;
  const date = dkey(new Date(a.start)), stored = computePRs().bestLift, names = [];
  let nSets = 0, vol = 0, prs = 0;
  a.exercises.forEach(ex => {
    const sets = ex.sets.filter(s => s.done && !s.warm && +s.r > 0).map(s => ({ w: +s.w || 0, r: +s.r }));
    if (!sets.length) return;
    const v = e1rm(sets);
    if (v && stored[ex.name] && v > stored[ex.name].v) prs++;
    repo.put('logs', { kind: 'lift', date, exercise: ex.name, sets, workoutId: a.id, sessionId: a.sid });
    names.push(ex.name); nSets += sets.length; vol += volumeOf(sets);
  });
  if (!nSets) {
    return confirmSheet('No completed sets', 'Nothing was logged in this workout. Discard it?', 'Discard', () => { saveActive(null); stopTimer(); go('lift'); toast('Workout discarded'); });
  }
  const w = repo.put('workouts', { id: a.id, date, title: a.title, sessionId: a.sid, start: a.start, end: Date.now(), sets: nSets, volume: Math.round(vol), prs, exercises: names });
  if (a.sid && session(a.sid) && date === dkey()) setSessionDone(a.sid, true);
  const blank = !a.sid ? a.exercises.filter(ex => names.includes(ex.name)) : null;
  saveActive(null); stopTimer();
  ui.screen = 'lift'; render();
  summarySheet(w, blank);
  if (prs) celebrate(`${prs} new PR${prs > 1 ? 's' : ''}!`, 'Great session.');
}
on('workout-finish', finishWorkout);
on('workout-discard', () => confirmSheet('Discard this workout?', 'Sets you logged in it will not be saved.', 'Discard', () => { saveActive(null); stopTimer(); go('lift'); toast('Workout discarded'); }));

let pendingRoutine = null;
function summarySheet(w, blank) {
  pendingRoutine = blank;
  const entries = repo.list('logs', l => l.workoutId === w.id);
  openSheet('summary', 'Workout complete', `
  <div class="text-center"><div class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">${icon('check', 'h-8 w-8', 3)}</div>
    <div class="mt-2 text-xl font-black">${esc(w.title)}</div><div class="text-sm text-zinc-500">${fmtLong(w.date)}</div></div>
  <div class="mt-4 grid grid-cols-4 gap-2">${miniStat('Time', fmtDur(w.end - w.start))}${miniStat('Sets', w.sets)}${miniStat('Volume', fmtVol(w.volume))}${miniStat('PRs', w.prs)}</div>
  <div class="mt-4 space-y-1.5">${entries.map(l => `<div class="flex justify-between gap-3 rounded-xl bg-black/20 px-3 py-2 text-sm"><span class="truncate font-semibold">${esc(l.exercise)}</span><span class="shrink-0 text-xs tabular-nums text-zinc-400">${l.sets.map(s => `${s.w}×${s.r}`).join(' · ')}</span></div>`).join('')}</div>
  ${blank ? `<button data-action="save-routine" class="${BTN2} mt-4">${icon('plan')} Save as a routine</button>` : ''}
  <button data-action="close-sheet" class="${BTN} mt-3 !bg-emerald-500">Done</button>`);
}
on('save-routine', () => {
  if (!pendingRoutine) return;
  const s = createSession({ type: 'lift', title: `My workout ${fmtDay(dkey())}`, intensity: 'med', note: '', items: pendingRoutine.map(ex => ({ name: ex.name, target: `${ex.sets.filter(z => z.done && !z.warm).length} × ${ex.sets.find(z => z.done && !z.warm)?.r || 8}`, yt: `${ex.name} proper form` })) });
  pendingRoutine = null; closeSheet(); toast('Saved as a routine', { sub: 'Find it in Plan → Sessions. Rename or schedule it there.' });
  ui.from = 'lift'; ui.sid = s.id; ui.screen = 'session'; render();
});

// ---- exercise picker + info ----
function exOptions(q) {
  const ql = q.trim().toLowerCase();
  const all = [...new Set([...EXERCISES.map(e => e.name), ...planSessions().filter(s => s.type === 'lift').flatMap(s => s.items.map(x => x.name)), ...liftLogs().map(l => l.exercise)])];
  const groups = {};
  all.filter(n => !ql || n.toLowerCase().includes(ql)).forEach(n => (groups[groupOf(n)] ||= []).push(n));
  return { groups, exact: all.some(n => n.toLowerCase() === ql) };
}
function exListHtml(q) {
  const { groups, exact } = exOptions(q), order = [...GROUPS, 'Other'].filter(g => groups[g]);
  const rec = !q.trim() ? recommended(ctx(), 6) : [];
  const btn = n => `<button data-action="ex-add" data-v="${esc(n)}" class="flex w-full items-center justify-between gap-3 rounded-xl bg-black/20 px-3 py-2.5 text-left ring-1 ring-white/[.06] hover:bg-black/30"><span class="truncate text-sm font-semibold">${esc(n)}</span><span class="shrink-0 text-[11px] text-zinc-500">${lastLift(n) ? fmtDay(lastLift(n).date) : ''}</span></button>`;
  const add = q.trim() && !exact ? `<button data-action="ex-add" data-v="${esc(q.trim())}" class="mb-3 flex w-full items-center gap-2 rounded-xl bg-accent/15 p-3 text-left text-sm font-semibold text-accent ring-1 ring-accent/20">${icon('plus', 'h-4 w-4', 2.5)} Add “${esc(q.trim())}” as a new exercise</button>` : '';
  return add + (rec.length ? `<div class="mb-4"><div class="${LABEL} !text-accent">Recommended for you</div><div class="space-y-1">${rec.map(r => btn(r.ex.name)).join('')}</div></div>` : '')
    + (order.map(g => `<div class="mb-4"><div class="${LABEL}">${g}</div><div class="space-y-1">${groups[g].sort().map(btn).join('')}</div></div>`).join('') || (add ? '' : '<div class="text-sm text-zinc-500">No matches.</div>'));
}
function exAddSheet() {
  openSheet('ex-add', 'Add exercise', `
  <div class="relative mb-4">${icon('search', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500')}
    <input data-ex-search placeholder="Search, or type a new exercise…" autocomplete="off" class="${INPUT} !pl-9"></div>
  <div data-ex-list>${exListHtml('')}</div>`);
}
export function onExSearch(el) { $('[data-ex-list]').innerHTML = exListHtml(el.value); }
on('ex-add-open', exAddSheet);
on('ex-add', el => {
  const name = el.dataset.v, a = activeWorkout();
  if (!a) return;
  if (!a.exercises.some(e => e.name === name)) mutate(w => { w.exercises.push(buildExercise(name)); });
  closeSheet(); render();
  requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
});

function exInfoSheet(name) {
  const logs = liftLogs().filter(l => l.exercise === name).sort(byDateDesc);
  const series = bestPerDay(logs, l => e1rm(l.sets));
  const sets = logs.flatMap(l => l.sets), best = sets.reduce((b, s) => (!b || epley(+s.w, +s.r) > epley(+b.w, +b.r) ? s : b), null);
  const a = activeWorkout(), canAdd = a && !a.exercises.some(e => e.name === name);
  const rec = recommended(ctx(), 20).find(r => r.ex.name === name);
  openSheet('ex-info', name, `
  <div class="mb-3 flex items-center gap-2 text-xs"><span class="rounded-md bg-white/5 px-2 py-0.5 font-semibold text-zinc-400">${groupOf(name)}</span>
    <a href="${videoUrl(name + ' proper form')}" target="_blank" rel="noopener" class="ml-auto inline-flex items-center gap-1 font-semibold text-zinc-400 hover:text-white">${icon('play', 'h-3 w-3')} Form video</a></div>
  ${rec ? `<div class="mb-3 flex items-start gap-2 rounded-xl bg-accent/10 px-3 py-2 text-xs text-accent">${icon('sparkle', 'mt-px h-3.5 w-3.5 shrink-0')}<span>${esc(rec.why)}</span></div>` : ''}
  ${logs.length ? `
  <div class="grid grid-cols-3 gap-2">${miniStat('Best e1RM', Math.max(...logs.map(l => e1rm(l.sets))) || '—')}${miniStat('Best set', best && best.w ? `${best.w}×${best.r}` : '—')}${miniStat('Sessions', logs.length)}</div>
  <section class="mt-3 rounded-2xl bg-black/20 p-3"><div class="mb-1 text-[11px] font-semibold text-zinc-500">Estimated 1RM</div>${chart(series, { color: 'rgb(var(--accent))', fmt: v => Math.round(v) + '' })}</section>
  <div class="mt-3 space-y-1.5">${logs.slice(0, 8).map(l => `<div class="flex justify-between gap-3 rounded-xl bg-black/20 px-3 py-2 text-sm"><span class="shrink-0 text-zinc-400">${fmtDay(l.date)}</span><span class="truncate text-right text-xs tabular-nums text-zinc-300">${l.sets.map(s => `${s.w || 'BW'}×${s.r}`).join(' · ')}</span></div>`).join('')}</div>`
  : '<div class="rounded-2xl bg-black/20 p-4 text-center text-sm text-zinc-500">No history yet for this exercise.</div>'}
  ${canAdd ? `<button data-action="ex-add" data-v="${esc(name)}" class="${BTN} mt-4">${icon('plus')} Add to workout</button>` : ''}`);
}
on('ex-info', el => exInfoSheet(el.dataset.v));

function workoutDetailSheet(id) {
  const w = repo.get('workouts', id); if (!w) return;
  const entries = repo.list('logs', l => l.workoutId === id), prIds = computePRs().ids;
  openSheet('workout-detail', w.title, `<div class="text-sm text-zinc-500">${fmtLong(w.date)}</div>
  <div class="mt-3 grid grid-cols-3 gap-2">${miniStat('Time', fmtDur(w.end - w.start))}${miniStat('Sets', w.sets)}${miniStat('Volume', fmtVol(w.volume) + ' ' + unit())}</div>
  <div class="mt-4 space-y-1.5">${entries.map(l => `<div class="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-3 py-2 text-sm"><span class="flex min-w-0 items-center gap-2"><span class="truncate font-semibold">${esc(l.exercise)}</span>${prIds.has(l.id) ? prBadge : ''}</span><span class="shrink-0 text-xs tabular-nums text-zinc-400">${l.sets.map(s => `${s.w}×${s.r}`).join(' · ')}</span></div>`).join('') || '<div class="text-sm text-zinc-500">These sets were deleted.</div>'}</div>
  <button data-action="workout-delete" data-v="${id}" class="mt-4 w-full py-2 text-sm font-semibold text-zinc-500 hover:text-red-400">Delete this workout</button>`);
}
on('workout-detail', el => workoutDetailSheet(el.dataset.v));
on('workout-delete', el => {
  const id = el.dataset.v;
  confirmSheet('Delete this workout?', 'Its sets are removed from your history and PRs.', 'Delete', () => {
    repo.list('logs', l => l.workoutId === id).forEach(l => repo.remove('logs', l.id));
    repo.remove('workouts', id); render(); toast('Workout deleted');
  });
});
