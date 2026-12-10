// Today: what to train now, readiness check-in, progress for the day and week.
import { ui, on, render } from '../ui/state.js';
import { CARD, BTN, BTN2, LABEL, ROW, ring, statTile, sectionHead, typeIcon, pill, openSheet, closeSheet, toast, prBadge } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { esc, addDays, DOW_LONG, fmtDay } from '../core/util.js';
import { todaySids, sidsFor, session, typeOf, isTrainingSession } from '../core/plan.js';
import { sessProgress, streak, weekAdherence, weekCount, readinessLog, readiness, readinessTone, saveReadiness, goLight } from '../core/tracking.js';
import { profile, settings, pack } from '../core/profile.js';
import { INTENSITY } from '../core/types.js';
import { findMetric } from '../packs/index.js';
import { computePRs } from '../core/prs.js';
import * as repo from '../data/repo.js';

export function greeting() {
  const h = new Date().getHours(), name = profile()?.name;
  const g = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${g}, ${name}` : g;
}

export function sessionCard(sid, { showProgress = true } = {}) {
  const s = session(sid), t = typeOf(s), p = sessProgress(sid);
  const lvl = INTENSITY[s.intensity] || INTENSITY.med;
  const tag = showProgress && goLight(sid) ? pill('Go light', '#fbbf24') : pill(lvl.label, lvl.color);
  return `<button data-action="open-session" data-v="${esc(sid)}" class="${ROW}">
    ${typeIcon(t)}
    <div class="min-w-0 flex-1">
      <div class="truncate font-semibold ${p.complete && showProgress ? 'text-zinc-400 line-through decoration-zinc-600' : ''}">${esc(s.title)}</div>
      <div class="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">${tag}<span class="truncate"><span class="font-semibold" style="color:${t.color}">${esc(t.label)}</span> · ${s.items.length} ${s.type === 'lift' ? 'exercises' : 'drills'}${showProgress && p.done && !p.complete ? ` · ${p.done}/${p.n}` : ''}</span></div>
      ${showProgress && p.done && !p.complete ? `<div class="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10"><div class="h-full rounded-full" style="width:${p.pct * 100}%;background:${t.color}"></div></div>` : ''}
    </div>
    ${showProgress && p.complete ? `<span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">${icon('check', 'h-4 w-4', 3)}</span>` : icon('right', 'h-4 w-4 shrink-0 text-zinc-600')}
  </button>`;
}

export function renderToday() {
  const ids = todaySids(), train = ids.filter(id => isTrainingSession(session(id))), light = ids.filter(id => !train.includes(id));
  const doneN = train.filter(id => sessProgress(id).complete).length;
  const st = streak(), wa = weekAdherence(), wc = weekCount(), goal = settings().weeklyGoal;
  const c = readinessLog(), r = readiness(c), tone = readinessTone(r);
  const tmr = sidsFor(addDays(new Date(), 1).getDay()).filter(id => isTrainingSession(session(id)));
  const pk = pack(), prs = computePRs(pk.metrics);
  const recent = repo.list('logs', l => prs.ids.has(l.id)).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
  const allDone = train.length && doneN === train.length;

  const hero = `<section class="glow ${CARD} flex items-center gap-4 p-5">
    ${ring(train.length ? doneN / train.length : 1, 92, 9, 'rgb(var(--accent))', `<div><div class="text-2xl font-black tabular-nums">${doneN}<span class="text-base text-zinc-500">/${train.length}</span></div><div class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">today</div></div>`)}
    <div class="min-w-0 flex-1">
      <div class="text-lg font-extrabold leading-tight">${!train.length ? 'Rest day. Recover well.' : allDone ? 'Done for today. Nice work.' : `${train.length - doneN} session${train.length - doneN === 1 ? '' : 's'} to go`}</div>
      <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
        <span class="inline-flex items-center gap-1">${icon('flame', 'h-3.5 w-3.5 text-orange-400')}<b class="text-white">${st}</b> day streak</span>
        <span><b class="text-white">${wc}</b>/${goal} days this week</span>
        ${wa.planned ? `<span><b class="text-white">${wa.pct}%</b> of plan done</span>` : ''}
      </div>
    </div>
  </section>`;

  const check = c ? `<button data-action="checkin" class="${CARD} flex w-full items-center gap-3 p-4 text-left">
      <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-black tabular-nums" style="background:${tone.color}26;color:${tone.color}">${r}</div>
      <div class="min-w-0 flex-1"><div class="font-semibold">Readiness: ${tone.label}</div><div class="text-xs text-zinc-500">${r < 50 ? 'High-intensity sessions are marked go light today.' : 'Train as planned.'} Tap to update.</div></div></button>`
    : `<button data-action="checkin" class="${CARD} flex w-full items-center gap-3 p-4 text-left">
      <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">${icon('pulse')}</div>
      <div class="min-w-0 flex-1"><div class="font-semibold">How do you feel today?</div><div class="text-xs text-zinc-500">30-second check-in: sleep, energy, soreness, ${esc(pk.readiness.label.toLowerCase())}.</div></div>${icon('right', 'h-4 w-4 text-zinc-600')}</button>`;

  return `${hero}${check}
  <section class="${CARD} p-4">
    ${sectionHead(DOW_LONG[new Date().getDay()], `<button data-action="nav" data-v="plan" class="text-xs font-semibold text-accent">Edit week</button>`)}
    <div class="space-y-2">${[...light.filter(id => session(id).type === 'mobility'), ...train, ...light.filter(id => session(id).type !== 'mobility')].map(id => sessionCard(id)).join('') || '<div class="text-sm text-zinc-500">Nothing scheduled. Add a session from the Plan tab.</div>'}</div>
  </section>
  <div class="grid grid-cols-2 gap-3">
    <button data-action="workout-new" class="${BTN2} !py-3">${icon('dumbbell', 'h-4 w-4')} Quick workout</button>
    <button data-action="metric-log" class="${BTN2} !py-3">${icon('target', 'h-4 w-4')} Log a metric</button>
  </div>
  ${tmr.length ? `<section class="${CARD} p-4">${sectionHead('Tomorrow')}<div class="space-y-2">${tmr.map(id => sessionCard(id, { showProgress: false })).join('')}</div></section>` : ''}
  ${recent.length ? `<section class="${CARD} p-4">${sectionHead('Recent PRs', `<button data-action="nav" data-v="stats" class="text-xs font-semibold text-accent">All stats</button>`)}<div class="space-y-1.5">${recent.map(l => {
    const m = findMetric(l.metricId, pk);
    const label = l.kind === 'lift' ? esc(l.exercise) : esc(m?.name || l.metricId) + (l.variant ? ` · ${esc(l.variant)}` : '');
    const val = l.kind === 'lift' ? `${Math.max(...l.sets.map(s => +s.w || 0))} × ${l.sets[0]?.r}` : `${l.value} ${esc(m?.unit || '')}`;
    return `<div class="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-sm">${prBadge}<span class="min-w-0 flex-1 truncate font-semibold">${label}</span><span class="shrink-0 tabular-nums text-zinc-300">${val}</span><span class="shrink-0 text-xs text-zinc-500">${fmtDay(l.date)}</span></div>`;
  }).join('')}</div></section>` : ''}`;
}

// ---- readiness check-in ----
function checkinSheet() {
  const c = readinessLog() || { sleep: 8, energy: 3, soreness: 2, body: 4 }, pk = pack();
  const picker = (name, label, lo, hi, cur, sub) => `<div><div class="${LABEL}">${label}${sub ? ` <span class="normal-case tracking-normal text-zinc-600">· ${sub}</span>` : ''}</div>
    <div class="grid gap-1.5" style="grid-template-columns:repeat(${hi - lo + 1},minmax(0,1fr))">${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(v => `<label class="cursor-pointer"><input type="radio" name="${name}" value="${v}" class="peer sr-only" ${v === +cur ? 'checked' : ''}><span class="block rounded-xl bg-white/5 py-2.5 text-center text-sm font-bold text-zinc-400 ring-1 ring-white/10 transition peer-checked:bg-accent peer-checked:text-on-accent peer-checked:ring-accent">${v}${name === 'sleep' && v === hi ? '+' : ''}</span></label>`).join('')}</div></div>`;
  openSheet('checkin', 'Daily check-in', `<form data-form="checkin" class="space-y-4">
    ${picker('sleep', 'Sleep (hours)', 4, 10, c.sleep)}
    ${picker('energy', 'Energy', 1, 5, c.energy, '1 = drained, 5 = great')}
    ${picker('soreness', 'Soreness', 1, 5, c.soreness, '1 = none, 5 = very sore')}
    ${picker('body', esc(pk.readiness.label), 1, 5, c.body, esc(pk.readiness.hint))}
    <button class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} Save check-in</button></form>`);
}
on('checkin', checkinSheet);
on('form:checkin', f => {
  const d = Object.fromEntries(new FormData(f));
  saveReadiness({ sleep: +d.sleep, energy: +d.energy, soreness: +d.soreness, body: +d.body });
  closeSheet(); render();
  const r = readiness(readinessLog());
  toast(`Readiness ${r}: ${readinessTone(r).label}`, { sub: r < 50 ? 'Keep high-intensity work light today.' : 'Train as planned.' });
});
on('open-session', el => { if (ui.screen !== 'session') ui.from = ui.screen; ui.sid = el.dataset.v; ui.screen = 'session'; closeSheet(); render(); });
