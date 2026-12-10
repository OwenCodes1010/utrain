// Plan tab (week + session library + season switch), the session screen, and the editors.
import { ui, on, render, go } from '../ui/state.js';
import { CARD, BTN, BTN2, INPUT, LABEL, ROW, sectionHead, typeIcon, pill, radios, openSheet, closeSheet, confirmSheet, toast, videoUrl } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { esc, DOW, WEEK_ORDER } from '../core/util.js';
import { activePlan, planSessions, session, typeOf, types, sidsFor, todaySids, daysFor, setDay, saveSession, createSession, deleteSession, dayLevel, applyGenerated } from '../core/plan.js';
import { sessProgress, checkLog, setCheck, setSessionDone, goLight } from '../core/tracking.js';
import { profile, pack, ctx, updateProfile, unit } from '../core/profile.js';
import { lastLift } from '../core/progression.js';
import { INTENSITY, SEASONS } from '../core/types.js';
import { getPosition } from '../packs/index.js';
import { generate } from '../core/generator.js';
import * as repo from '../data/repo.js';
import { startOnboarding } from './onboarding.js';

// ---- Plan tab ----
export function renderPlan() {
  const p = profile(), pk = pack(), pos = getPosition(pk, p.position), today = new Date().getDay();
  const week = WEEK_ORDER.map(d => {
    const ids = sidsFor(d).filter(id => session(id).type !== 'mobility'), lv = dayLevel(d);
    return `<button data-action="day-edit" data-v="${d}" class="${ROW} !items-start ${d === today ? '!ring-accent/50' : ''}">
      <div class="w-10 shrink-0 pt-0.5"><div class="text-sm font-extrabold ${d === today ? 'text-accent' : ''}">${DOW[d]}</div>
        ${lv !== 'rest' ? `<div class="mt-1 text-[9px] font-bold uppercase" style="color:${INTENSITY[lv].color}">${INTENSITY[lv].label}</div>` : '<div class="mt-1 text-[9px] font-bold uppercase text-zinc-600">Rest</div>'}</div>
      <div class="flex min-w-0 flex-1 flex-wrap gap-1.5">${ids.map(id => { const s = session(id), t = typeOf(s); return `<span class="max-w-full truncate rounded-lg px-2 py-1 text-xs font-semibold" style="background:${t.color}1f;color:${t.color}">${esc(s.title)}</span>`; }).join('') || '<span class="py-1 text-xs text-zinc-600">Nothing scheduled</span>'}</div>
      ${icon('edit', 'mt-1 h-4 w-4 shrink-0 text-zinc-600')}
    </button>`;
  }).join('');

  const byType = {};
  planSessions().forEach(s => (byType[s.type] ||= []).push(s));
  const T = types(), order = Object.keys(byType).sort((a, b) => (T[a]?.order ?? 50) - (T[b]?.order ?? 50));
  const library = order.map(t => `<div><div class="${LABEL} mt-3 flex items-center gap-1.5" style="color:${typeOf({ type: t }).color}">${esc(typeOf({ type: t }).label)}</div>
    <div class="space-y-2">${byType[t].sort((a, b) => a.title.localeCompare(b.title)).map(s => {
      const days = daysFor(s.id);
      return `<button data-action="open-session" data-v="${s.id}" class="${ROW}">${typeIcon(typeOf(s), 'h-9 w-9', 'h-4 w-4')}
        <div class="min-w-0 flex-1"><div class="truncate text-sm font-semibold">${esc(s.title)}</div><div class="text-xs text-zinc-500">${days.length ? days.map(d => DOW[d]).join(' · ') : 'Not scheduled'} · ${s.items.length} items</div></div>${icon('right', 'h-4 w-4 text-zinc-600')}</button>`;
    }).join('')}</div></div>`).join('');

  return `
  <section class="glow ${CARD} p-4">
    <div class="flex items-center gap-3">
      <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style="background:${pk.accent}26;color:${pk.accent}">${icon(pk.icon, 'h-7 w-7')}</span>
      <div class="min-w-0 flex-1"><div class="text-lg font-extrabold leading-tight">${esc(pk.name)} · ${esc(pos?.name || '')}</div>
        <div class="text-xs text-zinc-400">${p.daysPerWeek} days/week · ${{ gym: 'Full gym', db: 'Dumbbells', bw: 'Bodyweight' }[p.equipment]}</div></div>
      <button data-action="ob-redo" class="shrink-0 rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 ring-1 ring-white/10">Change</button>
    </div>
    <div class="mt-4 ${LABEL}">Season phase</div>
    <div class="grid grid-cols-3 gap-1.5">${SEASONS.map(s => `<button data-action="season-switch" data-v="${s.id}" class="rounded-xl py-2.5 text-sm font-bold ring-1 transition ${p.season === s.id ? 'bg-accent text-on-accent ring-accent' : 'bg-white/5 text-zinc-400 ring-white/10'}">${s.name.replace('-season', '')}</button>`).join('')}</div>
    <p class="mt-2 text-xs text-zinc-500">${esc(SEASONS.find(s => s.id === p.season).blurb)}</p>
  </section>
  <section class="${CARD} p-4">${sectionHead('This week', '<span class="text-xs text-zinc-500">Tap a day to edit</span>')}<div class="space-y-2">${week}</div></section>
  <section class="${CARD} p-4">${sectionHead('Sessions', `<button data-action="session-new" class="inline-flex items-center gap-1 text-xs font-bold text-accent">${icon('plus', 'h-3.5 w-3.5', 3)} New</button>`)}
    <p class="-mt-1 text-xs text-zinc-500">Every session and drill is editable. Open one to change it.</p>${library}</section>`;
}

on('ob-redo', () => startOnboarding({ redo: true }));
on('season-switch', el => {
  const s = el.dataset.v, p = profile();
  if (s === p.season) return;
  const name = SEASONS.find(x => x.id === s).name;
  confirmSheet(`Switch to ${name}?`, `This builds a new ${name.toLowerCase()} week for ${esc(pack().name)}. Your current plan is archived, your history stays, and sessions you created yourself carry over.`, `Build ${name} plan`, () => {
    updateProfile({ season: s, seasonSince: Date.now() });
    applyGenerated(generate({ ...ctx(), daysPerWeek: p.daysPerWeek }, repo.newId));
    render(); toast(`${name} plan ready`);
  }, { danger: false });
});

// ---- edit one day ----
function daySheet(d) {
  const cur = new Set(activePlan().week[d] || []);
  const all = planSessions().sort((a, b) => typeOf(a).order - typeOf(b).order || a.title.localeCompare(b.title));
  openSheet('day', `${DOW[d]}: sessions`, `<form data-form="day" data-v="${d}" class="space-y-3">
    <p class="text-sm text-zinc-400">Pick what to train on ${DOW[d]}. Sessions run in a sensible order on their own (speed before lifting).</p>
    <div class="space-y-1.5">${all.map(s => { const t = typeOf(s); return `<label class="flex cursor-pointer items-center gap-3 rounded-xl bg-black/20 p-2.5 ring-1 ring-white/[.06]">
      <input type="checkbox" name="sid" value="${s.id}" ${cur.has(s.id) ? 'checked' : ''} class="h-5 w-5 shrink-0 accent-[rgb(var(--accent))]">
      ${typeIcon(t, 'h-8 w-8', 'h-4 w-4')}<span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(s.title)}</span><span class="text-xs" style="color:${t.color}">${esc(t.label)}</span></span></label>`; }).join('')}</div>
    <div class="sticky bottom-0 bg-zinc-900 pb-1 pt-2"><button class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} Save ${DOW[d]}</button></div></form>`);
}
on('day-edit', el => daySheet(+el.dataset.v));
on('form:day', f => {
  setDay(+f.dataset.v, [...new FormData(f).getAll('sid')]);
  closeSheet(); render(); toast(`${DOW[+f.dataset.v]} updated`);
});

// ---- session screen ----
export function renderSession() {
  const sid = ui.sid, s = session(sid), t = typeOf(s), p = sessProgress(sid), c = checkLog(sid), days = daysFor(sid);
  const isToday = todaySids().includes(sid), lvl = INTENSITY[s.intensity] || INTENSITY.med, u = unit();
  const rows = s.items.map((x, i) => {
    const on = !!c?.items?.[i] || p.complete;
    const last = s.type === 'lift' ? lastLift(x.name) : null;
    const lastTxt = last ? `Last: ${last.sets.map(z => `${z.w || 'BW'}×${z.r}`).slice(0, 4).join(', ')}` : '';
    return `<div class="flex items-center gap-3 rounded-2xl bg-black/20 p-3 ring-1 ring-white/[.06]">
      <button data-action="check" data-i="${i}" class="grid h-8 w-8 shrink-0 place-items-center rounded-full ring-2 transition active:scale-90 ${on ? 'text-zinc-950' : 'ring-white/15 text-transparent'}" style="${on ? `background:${t.color};--tw-ring-color:${t.color}` : ''}" aria-label="${on ? 'Uncheck' : 'Check'} ${esc(x.name)}">${icon('check', 'h-4 w-4', 3)}</button>
      <div class="min-w-0 flex-1"><div class="text-sm font-semibold leading-snug ${on ? 'text-zinc-500 line-through decoration-zinc-600' : ''}">${esc(x.name)}</div>
        <div class="mt-0.5 text-xs text-zinc-500">${esc(x.target || '')}${lastTxt ? ` · <span class="text-zinc-400">${esc(lastTxt)}</span>` : ''}</div></div>
      ${x.yt ? `<a href="${videoUrl(x.yt)}" target="_blank" rel="noopener" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-white" aria-label="Video demo">${icon('play', 'h-3.5 w-3.5')}</a>` : ''}
    </div>`;
  }).join('');
  const primary = s.type === 'lift'
    ? `<button data-action="workout-start" data-v="${sid}" class="${BTN}">${icon('play', 'h-4 w-4')} Start workout</button>`
    : `<button data-action="guide-start" data-v="${sid}" class="${BTN}" style="background:${t.color};box-shadow:none;color:#09090b">${icon('play', 'h-4 w-4')} Guided mode</button>`;
  return `
  <section class="${CARD} p-4">
    <div class="flex items-center gap-3">${typeIcon(t, 'h-12 w-12', 'h-6 w-6')}
      <div class="min-w-0 flex-1"><div class="flex items-center gap-1.5">${pill(lvl.label, lvl.color)}${goLight(sid) ? pill('Go light today', '#fbbf24') : ''}</div>
        <div class="mt-1 text-xs text-zinc-500">${days.length ? days.map(d => DOW[d]).join(' · ') : 'Not scheduled'} · ${s.items.length} items</div></div>
      <div class="text-right"><div class="text-2xl font-black tabular-nums">${Math.round(p.pct * 100)}%</div><div class="text-[10px] font-semibold uppercase text-zinc-500">done</div></div></div>
    ${s.note ? `<p class="mt-3 text-sm leading-relaxed text-zinc-400">${esc(s.note)}</p>` : ''}
    ${!isToday ? '<p class="mt-3 rounded-xl bg-white/[.04] px-3 py-2 text-xs text-zinc-400">Not on today\'s schedule. Anything you check still counts for today.</p>' : ''}
  </section>
  ${primary}
  <div class="space-y-2">${rows || '<div class="text-sm text-zinc-500">No items yet. Edit the session to add some.</div>'}</div>
  <div class="grid grid-cols-2 gap-3">
    <button data-action="session-done" class="${BTN2} !py-3">${p.complete ? 'Undo complete' : `${icon('check', 'h-4 w-4', 2.5)} Mark all done`}</button>
    <button data-action="session-edit" data-v="${sid}" class="${BTN2} !py-3">${icon('edit', 'h-4 w-4')} Edit</button>
  </div>`;
}
on('check', el => {
  const sid = ui.sid, i = +el.dataset.i, p = sessProgress(sid), c = checkLog(sid);
  const cur = p.complete || !!c?.items?.[i];
  if (p.complete && c?.done) repo.put('logs', { ...c, items: session(sid).items.map(() => true), done: false });
  setCheck(sid, i, !cur);
  navigator.vibrate?.(15);
  if (!p.complete && sessProgress(sid).complete) toast(`${session(sid).title} done`, { sub: 'Logged for today.' });
  render();
});
on('session-done', () => {
  const sid = ui.sid, done = sessProgress(sid).complete;
  setSessionDone(sid, !done); render();
  if (!done) toast(`${session(sid).title} done`, { sub: 'Logged for today.' });
});

// ---- session editor ----
const itemRow = (x = { name: '', target: '' }) => `<div data-item-row class="grid grid-cols-[1fr_6.5rem_2.25rem] items-center gap-2">
  <input name="iname" value="${esc(x.name)}" placeholder="Drill or exercise" class="${INPUT} !py-2.5 !text-sm">
  <input name="itarget" value="${esc(x.target)}" placeholder="3 × 8" class="${INPUT} !py-2.5 !text-sm">
  <button type="button" data-action="row-del" class="grid h-9 place-items-center rounded-lg text-zinc-500 hover:bg-red-500/10 hover:text-red-400" aria-label="Remove item">${icon('x', 'h-4 w-4')}</button></div>`;

function sessionEditSheet(sid) {
  const s = sid ? session(sid) : { type: 'skill', title: '', intensity: 'med', note: '', items: [{ name: '', target: '' }] };
  const days = sid ? daysFor(sid) : [];
  const T = types(), typeOpts = Object.entries(T).sort((a, b) => a[1].order - b[1].order);
  openSheet('session-edit', sid ? 'Edit session' : 'New session', `<form data-form="session" data-v="${sid || ''}" class="space-y-4">
    <div><label class="${LABEL}">Title</label><input name="title" required value="${esc(s.title)}" placeholder="e.g. Shooting: game-speed reps" class="${INPUT}"></div>
    <div class="grid grid-cols-2 gap-3">
      <div><label class="${LABEL}">Type</label><select name="type" class="${INPUT}">${typeOpts.map(([k, t]) => `<option value="${k}" ${k === s.type ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></div>
      <div><label class="${LABEL}">Intensity</label>${radios('intensity', [['low', 'Low'], ['med', 'Med'], ['high', 'High']], s.intensity || 'med', 'grid-cols-3')}</div>
    </div>
    <div><label class="${LABEL}">Notes</label><textarea name="note" rows="2" placeholder="Cues, goals, rest times…" class="${INPUT}">${esc(s.note)}</textarea></div>
    <div><div class="${LABEL}">Drills / exercises</div><div data-rows class="space-y-2">${s.items.map(itemRow).join('')}</div>
      <button type="button" data-action="row-add" class="${BTN2} mt-2 !py-2.5 text-sm">${icon('plus', 'h-4 w-4')} Add item</button></div>
    <div><div class="${LABEL}">Scheduled on</div><div class="grid grid-cols-7 gap-1">${WEEK_ORDER.map(d => `<label class="cursor-pointer"><input type="checkbox" name="day" value="${d}" class="peer sr-only" ${days.includes(d) ? 'checked' : ''}>
      <span class="block rounded-lg bg-white/5 py-2 text-center text-xs font-bold text-zinc-400 ring-1 ring-white/10 peer-checked:bg-accent peer-checked:text-on-accent peer-checked:ring-accent">${DOW[d][0]}${DOW[d][1]}</span></label>`).join('')}</div></div>
    <button class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} Save session</button>
    ${sid ? `<button type="button" data-action="session-delete" data-v="${sid}" class="w-full py-2 text-sm font-semibold text-zinc-500 hover:text-red-400">Delete session</button>` : ''}
  </form>`);
}
on('session-edit', el => sessionEditSheet(el.dataset.v));
on('session-new', () => sessionEditSheet(null));
on('row-add', el => { el.closest('form').querySelector('[data-rows]').insertAdjacentHTML('beforeend', itemRow()); el.closest('form').querySelector('[data-rows] [data-item-row]:last-child input')?.focus(); });
on('row-del', el => el.closest('[data-item-row]').remove());
on('form:session', f => {
  const fd = new FormData(f), sid = f.dataset.v || null, old = sid ? session(sid) : null;
  const ytBy = Object.fromEntries((old?.items || []).map(x => [x.name, x]));
  const names = fd.getAll('iname'), targets = fd.getAll('itarget');
  const items = names.map((n, i) => ({ name: n.trim(), target: targets[i].trim() })).filter(x => x.name)
    .map(x => ({ ...ytBy[x.name], ...x, yt: ytBy[x.name]?.yt || x.name }));
  const fields = { title: fd.get('title').trim() || 'Untitled session', type: fd.get('type'), intensity: fd.get('intensity'), note: fd.get('note').trim(), items };
  const days = fd.getAll('day').map(Number);
  let s;
  if (old) {
    s = saveSession({ ...old, ...fields });
    const week = structuredClone(activePlan().week);
    WEEK_ORDER.forEach(d => { const has = week[d].includes(s.id); if (days.includes(d) && !has) week[d].push(s.id); if (!days.includes(d) && has) week[d] = week[d].filter(x => x !== s.id); });
    repo.put('plans', { ...activePlan(), week });
  } else s = createSession(fields, days);
  closeSheet();
  if (!old) { ui.from = 'plan'; ui.sid = s.id; ui.screen = 'session'; }
  render(); toast(old ? 'Session saved' : 'Session created');
});
on('session-delete', el => {
  const s = session(el.dataset.v);
  confirmSheet(`Delete “${esc(s.title)}”?`, 'It is removed from your week and library. Past logs stay in your history.', 'Delete', () => {
    deleteSession(s.id); go('plan'); toast('Session deleted');
  });
});

