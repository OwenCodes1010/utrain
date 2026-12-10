// Rest timer with beeps, vibration and screen wake lock (ported from the baseball app).
import { ui, on } from './state.js';
import { $, BTN, BTN2, openSheet, updateSheet, toast } from './kit.js';
import { icon } from './icons.js';
import { mmss } from '../core/util.js';

export const timer = { end: 0, dur: 90, iv: null, lock: null };
let audioCtx;
export function unlockAudio() { try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { /* no audio */ } }

function tone(freqs, gap = .22, len = .18, vol = .35) {
  if (!audioCtx) return;
  freqs.forEach((f, i) => {
    const t = audioCtx.currentTime + i * gap, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + len + .02);
  });
}
export const beep = () => tone([880, 880, 1320]);
export const chime = (times = 1) => tone(Array.from({ length: times }, (_, i) => times > 1 && i === times - 1 ? 1320 : 990), .2, .16, .3);

export async function wakeLock(on) {
  try {
    if (on && !timer.lock && 'wakeLock' in navigator) { timer.lock = await navigator.wakeLock.request('screen'); timer.lock.addEventListener?.('release', () => { timer.lock = null; }); }
    if (!on && timer.lock) { await timer.lock.release(); timer.lock = null; }
  } catch { /* not supported */ }
}

export function startTimer(sec) {
  unlockAudio(); wakeLock(true);
  timer.dur = sec; timer.end = Date.now() + sec * 1000;
  clearInterval(timer.iv); timer.iv = setInterval(tick, 250); tick();
}
export function stopTimer() { timer.end = 0; clearInterval(timer.iv); wakeLock(false); updateFab(); if (ui.sheet === 'timer') timerSheet(); }

function tick() {
  if (!timer.end) return;
  const left = timer.end - Date.now();
  if (left <= 0) {
    timer.end = 0; clearInterval(timer.iv); wakeLock(false);
    beep(); navigator.vibrate?.([200, 100, 200, 100, 400]);
    toast('Rest over: next set', { tone: 'pr', sub: 'Get after it.' });
    updateFab(); if (ui.sheet === 'timer') timerSheet();
    return;
  }
  updateFab();
  if (ui.sheet === 'timer') {
    const c = 2 * Math.PI * 92, el = $('#t-left'), rg = $('#t-ring');
    if (el) el.textContent = mmss(left);
    if (rg) rg.setAttribute('stroke-dashoffset', c * (1 - left / (timer.dur * 1000)));
  }
}

export function updateFab() {
  const fab = $('#fab'), show = timer.end || ['session', 'workout', 'lift'].includes(ui.screen);
  fab.classList.toggle('hidden', !show); fab.classList.toggle('flex', !!show);
  if (!show) return;
  fab.innerHTML = timer.end
    ? `<span class="relative flex h-2.5 w-2.5"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span><span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent"></span></span><span class="tabular-nums">${mmss(timer.end - Date.now())}</span>`
    : `${icon('timer', 'h-[18px] w-[18px] text-accent')}<span>Rest</span>`;
}

export function timerSheet() {
  const running = !!timer.end, left = running ? timer.end - Date.now() : timer.dur * 1000, c = 2 * Math.PI * 92;
  const html = `
  <div class="flex flex-col items-center pb-2">
    <div class="relative my-2 grid h-[212px] w-[212px] place-items-center">
      <svg width="212" height="212" class="absolute -rotate-90">
        <circle cx="106" cy="106" r="92" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="12"/>
        <circle id="t-ring" cx="106" cy="106" r="92" fill="none" stroke="rgb(var(--accent))" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${running ? c * (1 - left / (timer.dur * 1000)) : 0}" style="transition:stroke-dashoffset .25s linear"/>
      </svg>
      <div class="text-center"><div id="t-left" class="text-6xl font-black tabular-nums tracking-tight">${mmss(left)}</div><div class="text-xs font-semibold uppercase tracking-wider text-zinc-500">${running ? 'resting' : 'ready'}</div></div>
    </div>
    <div class="mt-4 grid w-full grid-cols-5 gap-2">${[30, 60, 90, 120, 180].map(s => `<button data-action="timer-start" data-v="${s}" class="rounded-xl py-3 text-sm font-bold ring-1 transition active:scale-95 ${s === timer.dur ? 'bg-accent text-on-accent ring-accent' : 'bg-white/5 text-zinc-300 ring-white/10'}">${s < 60 ? s + 's' : s / 60 + 'm'}</button>`).join('')}</div>
    <div class="mt-3 grid w-full grid-cols-3 gap-2">
      <button data-action="timer-add" data-v="-15" class="${BTN2}" ${running ? '' : 'disabled'}>−15s</button>
      ${running ? `<button data-action="timer-stop" class="${BTN2} !text-red-400">Stop</button>` : `<button data-action="timer-start" data-v="${timer.dur}" class="${BTN}">Start</button>`}
      <button data-action="timer-add" data-v="15" class="${BTN2}" ${running ? '' : 'disabled'}>+15s</button>
    </div>
    <p class="mt-4 text-center text-xs text-zinc-600">The screen stays awake while you rest.</p>
  </div>`;
  if (ui.sheet === 'timer') updateSheet(html); else openSheet('timer', 'Rest timer', html);
}

on('timer', () => timerSheet());
on('timer-start', el => { startTimer(+el.dataset.v); timerSheet(); });
on('timer-stop', () => stopTimer());
on('timer-add', el => { if (timer.end) { timer.end += +el.dataset.v * 1000; timer.dur = Math.max(1, timer.dur + +el.dataset.v); } });
