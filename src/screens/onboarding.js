// Onboarding: sport → position → season → days + equipment → generated week preview.
// Also used later from Settings to switch sport/position/season (the old plan is archived, logs stay).
import { ui, on, render, go } from '../ui/state.js';
import { BTN, CARD, INPUT, LABEL, toast, applyAccent } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { esc, DOW, WEEK_ORDER } from '../core/util.js';
import { PACKS, getPack, getPosition } from '../packs/index.js';
import { canUsePack } from '../data/entitlements.js';
import { SEASONS, EQUIPMENT, INTENSITY } from '../core/types.js';
import { generate } from '../core/generator.js';
import { applyGenerated, LIGHT } from '../core/plan.js';
import { profile, createProfile, updateProfile } from '../core/profile.js';
import * as repo from '../data/repo.js';

const STEPS = ['welcome', 'sport', 'position', 'season', 'setup', 'preview'];

export function startOnboarding({ redo = false } = {}) {
  const p = redo ? profile() : null;
  ui.ob = { step: redo ? 1 : 0, redo, name: p?.name || '', sport: p?.sport || null, position: p?.position || null,
    season: p?.season || null, days: p?.daysPerWeek || 5, equipment: p?.equipment || 'gym' };
  ui.screen = 'onboarding';
  render();
}

const progress = () => `<div class="flex gap-1.5">${STEPS.slice(1).map((_, i) => `<span class="h-1 flex-1 rounded-full ${i < ui.ob.step ? 'bg-accent' : 'bg-white/10'}"></span>`).join('')}</div>`;
const back = () => (ui.ob.step > (ui.ob.redo ? 1 : 0) || ui.ob.redo)
  ? `<button data-action="ob-back" class="inline-flex items-center gap-1 text-sm font-semibold text-zinc-400 hover:text-white">${icon('left', 'h-4 w-4')} ${ui.ob.step === 1 && ui.ob.redo ? 'Cancel' : 'Back'}</button>` : '<span></span>';
const head = (title, sub) => `<div class="flex items-center justify-between">${back()}<span class="text-xs font-semibold text-zinc-500">Step ${ui.ob.step} of ${STEPS.length - 1}</span></div>
  ${progress()}<div><h2 class="text-2xl font-extrabold tracking-tight">${title}</h2><p class="mt-1 text-sm text-zinc-400">${sub}</p></div>`;
const option = (actionName, v, on, title, sub, left = '') => `<button data-action="${actionName}" data-v="${esc(v)}" class="flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition active:scale-[.99] ${on ? 'bg-accent/10 ring-accent' : 'bg-white/[.035] ring-white/[.08] hover:bg-white/[.06]'}">
  ${left}<div class="min-w-0 flex-1"><div class="font-bold">${title}</div>${sub ? `<div class="mt-0.5 text-sm text-zinc-400">${sub}</div>` : ''}</div>
  <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full ring-2 ${on ? 'bg-accent text-on-accent ring-accent' : 'ring-white/15'}">${on ? icon('check', 'h-3.5 w-3.5', 3) : ''}</span></button>`;

function preview() {
  const o = ui.ob, pack = getPack(o.sport);
  const gen = generate({ pack, position: o.position, season: o.season, daysPerWeek: o.days, equipment: o.equipment }, repo.newId);
  o.gen = gen;
  const by = Object.fromEntries(gen.sessions.map(s => [s.id, s]));
  return WEEK_ORDER.map(d => {
    const ss = gen.plan.week[d].map(id => by[id]).filter(s => s.type !== 'mobility');
    const train = ss.filter(s => !LIGHT.includes(s.type));
    const lv = train.some(s => s.intensity === 'high') ? 'high' : train.some(s => s.intensity === 'med') ? 'med' : train.length ? 'low' : null;
    return `<div class="${CARD} p-3">
      <div class="mb-2 flex items-center gap-2"><span class="w-9 text-sm font-extrabold">${DOW[d]}</span>
        ${lv ? `<span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase" style="background:${INTENSITY[lv].color}26;color:${INTENSITY[lv].color}">${INTENSITY[lv].label}</span>` : '<span class="text-[10px] font-bold uppercase text-zinc-500">Rest / recovery</span>'}</div>
      <div class="flex flex-wrap gap-1.5">${ss.map(s => { const t = pack.types[s.type]; return `<span class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold" style="background:${t.color}1f;color:${t.color}">${esc(s.title)}</span>`; }).join('')}</div>
    </div>`;
  }).join('');
}

export function renderOnboarding() {
  const o = ui.ob, pack = getPack(o.sport);
  const step = STEPS[o.step];
  if (step === 'welcome') return `
    <section class="glow ${CARD} overflow-hidden px-6 pb-7 pt-10 text-center">
      <div class="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-accent/15 text-accent">${icon('zap', 'h-10 w-10', 2.2)}</div>
      <h2 class="mt-5 text-3xl font-black tracking-tight">Your sport.<br>Your week.</h2>
      <p class="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">Pick your sport, position and season. You'll get a full training week: lifts, skills, speed, conditioning and recovery. Then make it yours: every day and every drill is editable.</p>
    </section>
    <div><label class="${LABEL}" for="ob-name">Your first name (optional)</label><input id="ob-name" data-ob-name value="${esc(o.name)}" placeholder="e.g. Sam" autocomplete="given-name" class="${INPUT}"></div>
    <button data-action="ob-next" class="${BTN}">Get started ${icon('right', 'h-5 w-5')}</button>
    <p class="text-center text-xs text-zinc-600">Your data stays on this device. Back it up any time in Settings.</p>`;

  if (step === 'sport') return `${head('Pick your sport', 'This sets your drills, metrics and recommended lifts.')}
    <div class="grid grid-cols-2 gap-3">${PACKS.filter(canUsePack).map(p => `<button data-action="ob-sport" data-v="${p.id}" class="flex flex-col items-start gap-3 rounded-3xl p-4 text-left ring-1 transition active:scale-[.98] ${o.sport === p.id ? 'ring-2' : 'bg-white/[.035] ring-white/[.08] hover:bg-white/[.06]'}" style="${o.sport === p.id ? `background:${p.accent}1f;--tw-ring-color:${p.accent}` : ''}">
      <span class="grid h-12 w-12 place-items-center rounded-2xl" style="background:${p.accent}26;color:${p.accent}">${icon(p.icon, 'h-7 w-7')}</span>
      <span><span class="block text-lg font-extrabold">${esc(p.name)}</span><span class="mt-0.5 block text-xs leading-snug text-zinc-400">${esc(p.tagline || '')}</span></span></button>`).join('')}</div>`;

  if (step === 'position') return `${head('Your position', `${esc(pack.name)} training changes by position.`)}
    <div class="space-y-2">${pack.positions.map(p => option('ob-position', p.id, o.position === p.id, esc(p.name), esc(p.blurb || ''))).join('')}</div>`;

  if (step === 'season') return `${head('Where are you in the season?', 'Volume and intensity follow the season. You can switch any time.')}
    <div class="space-y-2">${SEASONS.map(s => option('ob-season', s.id, o.season === s.id, s.name, s.blurb)).join('')}</div>`;

  if (step === 'setup') return `${head('Your setup', 'How much time and what equipment you have.')}
    <section class="${CARD} p-4"><div class="${LABEL}">Training days per week</div>
      <div class="grid grid-cols-6 gap-1.5">${[2, 3, 4, 5, 6, 7].map(n => `<button data-action="ob-days" data-v="${n}" class="rounded-xl py-3 text-base font-extrabold ring-1 transition ${o.days === n ? 'bg-accent text-on-accent ring-accent' : 'bg-white/5 text-zinc-300 ring-white/10'}">${n}</button>`).join('')}</div>
      <p class="mt-2 text-xs text-zinc-500">Other days get optional recovery. You can move anything later.</p></section>
    <div class="space-y-2"><div class="${LABEL} !mb-0 px-1">Equipment</div>${EQUIPMENT.map(e => option('ob-eq', e.id, o.equipment === e.id, e.name, e.blurb)).join('')}</div>
    <button data-action="ob-next" class="${BTN}">Build my week ${icon('sparkle', 'h-5 w-5')}</button>`;

  if (step === 'preview') {
    const pos = getPosition(pack, o.position), season = SEASONS.find(s => s.id === o.season);
    return `${head('Your week', `${esc(pack.name)} · ${esc(pos?.name || '')} · ${season.name}. Everything here can be edited.`)}
      <div class="space-y-2">${preview()}</div>
      <button data-action="ob-finish" class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} ${o.redo ? 'Use this plan' : 'Looks good, start training'}</button>
      ${o.redo ? '<p class="text-center text-xs text-zinc-500">Your current plan is archived and your history stays. Sessions you created yourself carry over.</p>' : ''}`;
  }
  return '';
}

const nextStep = () => { ui.ob.step++; render(); window.scrollTo({ top: 0 }); };
on('ob-next', () => {
  const name = document.querySelector('[data-ob-name]');
  if (name) ui.ob.name = name.value.trim().slice(0, 40);
  nextStep();
});
on('ob-back', () => {
  if (ui.ob.redo && ui.ob.step === 1) { ui.ob = null; go('plan'); return; }
  ui.ob.step--; render();
});
on('ob-sport', el => {
  if (ui.ob.sport !== el.dataset.v) ui.ob.position = null;
  ui.ob.sport = el.dataset.v;
  applyAccent(getPack(el.dataset.v).accent);
  nextStep();
});
on('ob-position', el => { ui.ob.position = el.dataset.v; nextStep(); });
on('ob-season', el => { ui.ob.season = el.dataset.v; nextStep(); });
on('ob-days', el => { ui.ob.days = +el.dataset.v; render(); });
on('ob-eq', el => { ui.ob.equipment = el.dataset.v; render(); });
on('ob-finish', () => {
  const o = ui.ob, answers = { name: o.name, sport: o.sport, position: o.position, season: o.season, daysPerWeek: o.days, equipment: o.equipment };
  if (o.redo) updateProfile({ ...answers, seasonSince: profile().season !== o.season ? Date.now() : profile().seasonSince });
  else createProfile(answers);
  applyGenerated(o.gen);
  ui.ob = null;
  go(o.redo ? 'plan' : 'today');
  toast(o.redo ? 'New plan ready' : "You're set. Let's train.", { sub: 'Tap any session to see the drills.' });
});
