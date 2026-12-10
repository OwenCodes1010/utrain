// Guided follow-along: one drill at a time; timed holds run themselves with side switches (ported).
import { ui, on, render } from './state.js';
import { $, BTN, BTN2, openSheet, updateSheet, closeSheet, videoUrl } from './kit.js';
import { icon } from './icons.js';
import { esc, mmss } from '../core/util.js';
import { session, typeOf } from '../core/plan.js';
import { checkLog, setCheck } from '../core/tracking.js';
import { timer, unlockAudio, wakeLock, chime } from './timer.js';

const guide = { sid: null, i: 0, segs: null, seg: 0, end: 0, switchUntil: 0, left: 0, running: false, iv: null };

// "30s/side" → two 30 s holds, "2 × 30s" → two rounds, "1 min" → 60 s. Rep-based drills return null.
export function parseDur(target) {
  const t = String(target || '');
  const s = t.match(/(\d+)\s*s\b/i), m = t.match(/(\d+(?:\.\d+)?)\s*min\b/i);
  const sec = s ? +s[1] : m ? Math.round(+m[1] * 60) : 0;
  if (!sec || /[–-]\s*\d+\s*min|~/.test(t)) return null;
  const rounds = +(t.match(/^\s*(\d+)\s*[×x]/) || [])[1] || 1, sides = /\/\s*side|each side/i.test(t) ? 2 : 1;
  const segs = [];
  for (let r = 0; r < rounds; r++) for (let d = 0; d < sides; d++)
    segs.push({ sec, label: sides > 1 ? `Side ${d + 1}${rounds > 1 ? ` · round ${r + 1}` : ''}` : rounds > 1 ? `Round ${r + 1} of ${rounds}` : '' });
  return segs;
}

const checked = i => !!checkLog(guide.sid)?.items?.[i];

export function guideStart(sid) {
  const s = session(sid);
  if (!s?.items.length) return;
  guide.sid = sid;
  guide.i = Math.max(0, s.items.findIndex((_, i) => !checked(i)));
  unlockAudio(); wakeLock(true); load(); sheet();
}
function load() {
  halt();
  guide.segs = parseDur(session(guide.sid).items[guide.i].target);
  guide.seg = 0; guide.switchUntil = 0;
  guide.left = guide.segs ? guide.segs[0].sec * 1000 : 0;
}
function halt() { clearInterval(guide.iv); guide.iv = null; guide.running = false; }
export function guideStop() { halt(); if (!timer.end) wakeLock(false); }
function toggle() {
  if (!guide.segs) return;
  if (guide.running) { guide.left = Math.max(0, guide.end - Date.now()); halt(); }
  else { unlockAudio(); wakeLock(true); guide.end = Date.now() + guide.left; guide.running = true; guide.iv = setInterval(tick, 200); }
  sheet();
}
function tick() {
  const now = Date.now();
  if (now < guide.end) return update();
  if (guide.seg < guide.segs.length - 1) {
    guide.seg++; chime(1); navigator.vibrate?.(150);
    guide.switchUntil = now + 4000; guide.end = guide.switchUntil + guide.segs[guide.seg].sec * 1000;
    return sheet();
  }
  halt(); chime(3); navigator.vibrate?.([200, 100, 300]);
  setTimeout(() => { if (ui.sheet === 'guide') next(false); }, 900);
}
function update() {
  const el = $('#g-left'); if (!el || !guide.segs) return;
  const now = Date.now(), seg = guide.segs[guide.seg], segMs = seg.sec * 1000;
  const sw = guide.running && now < guide.switchUntil;
  const left = !guide.running ? guide.left : sw ? segMs : guide.end - now;
  el.textContent = sw ? Math.ceil((guide.switchUntil - now) / 1000) : mmss(left);
  $('#g-label').textContent = sw ? 'Switch' : seg.label || (guide.running ? 'Hold' : 'Ready');
  $('#g-ring').setAttribute('stroke-dashoffset', 2 * Math.PI * 80 * (1 - left / segMs));
}
function next(skip) {
  const s = session(guide.sid);
  if (!skip) setCheck(guide.sid, guide.i, true);
  const open = s.items.map((_, i) => i).filter(i => i !== guide.i && !checked(i));
  const nxt = open.find(i => i > guide.i) ?? open[0];
  render();
  if (nxt === undefined) { guideStop(); closeSheet(); return; }
  guide.i = nxt; load(); sheet();
}

function sheet() {
  const s = session(guide.sid), t = typeOf(s), x = s.items[guide.i], n = s.items.length, C = 2 * Math.PI * 80;
  const nextName = s.items.find((_, i) => i > guide.i && !checked(i))?.name;
  const fresh = guide.segs && guide.left === guide.segs[guide.seg].sec * 1000 && guide.seg === 0;
  const onBtn = `style="background:${t.color};box-shadow:none;color:#09090b"`;
  const body = guide.segs ? `
    <div class="relative mx-auto my-4 grid h-[184px] w-[184px] place-items-center">
      <svg width="184" height="184" class="absolute -rotate-90"><circle cx="92" cy="92" r="80" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="10"/>
        <circle id="g-ring" cx="92" cy="92" r="80" fill="none" stroke="${t.color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0" style="transition:stroke-dashoffset .2s linear"/></svg>
      <div class="text-center"><div id="g-left" class="text-5xl font-black tabular-nums">${mmss(guide.left)}</div><div id="g-label" class="mt-1 text-xs font-bold uppercase tracking-wider text-zinc-500">Ready</div></div>
    </div>
    ${guide.segs.length > 1 ? `<div class="mb-4 flex justify-center gap-1.5">${guide.segs.map((_, i) => `<span class="h-1.5 w-7 rounded-full ${i > guide.seg ? 'bg-white/10' : ''}" ${i <= guide.seg ? `style="background:${t.color}${i === guide.seg ? '99' : ''}"` : ''}></span>`).join('')}</div>` : ''}`
    : `<div class="my-5 rounded-2xl bg-black/25 px-4 py-6 text-center"><div class="text-4xl font-black">${esc(x.target || '—')}</div><div class="mt-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">at your own pace, tap done when finished</div></div>`;
  const html = `
  <div class="pb-2">
    <div class="flex gap-1">${s.items.map((_, i) => `<span class="h-1 flex-1 rounded-full ${checked(i) || i === guide.i ? '' : 'bg-white/10'}" ${checked(i) || i === guide.i ? `style="background:${t.color}${i === guide.i && !checked(i) ? '80' : ''}"` : ''}></span>`).join('')}</div>
    <div class="mt-4 text-[11px] font-bold uppercase tracking-wider" style="color:${t.color}">Drill ${guide.i + 1} of ${n}</div>
    <div class="mt-1 text-2xl font-extrabold leading-tight">${esc(x.name)}</div>
    ${guide.segs ? `<div class="mt-1 text-sm font-semibold text-zinc-400">${esc(x.target)}</div>` : ''}
    ${body}
    <div class="grid grid-cols-[3.5rem_1fr_3.5rem] gap-2">
      <button data-action="guide-prev" class="${BTN2} !px-0" ${guide.i ? '' : 'disabled'} aria-label="Previous drill">${icon('left')}</button>
      ${guide.segs
        ? `<button data-action="guide-toggle" class="${BTN}" ${onBtn}>${icon(guide.running ? 'pause' : 'play')} ${guide.running ? 'Pause' : fresh ? 'Start' : 'Resume'}</button>`
        : `<button data-action="guide-next" class="${BTN}" ${onBtn}>${icon('check', 'h-5 w-5', 2.5)} Done, next</button>`}
      <button data-action="guide-skip" class="${BTN2} !px-0" aria-label="Skip drill">${icon('skip', 'h-4 w-4')}</button>
    </div>
    ${guide.segs ? `<button data-action="guide-next" class="mt-2 w-full py-2 text-sm font-semibold text-zinc-400 hover:text-white">Mark done &amp; next</button>` : ''}
    <div class="mt-3 flex items-center justify-between gap-3 text-xs text-zinc-500">
      <span class="truncate">${nextName ? `Up next: <span class="font-semibold text-zinc-300">${esc(nextName)}</span>` : 'Last drill'}</span>
      ${x.yt ? `<a href="${videoUrl(x.yt)}" target="_blank" rel="noopener" class="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-400 hover:text-white">${icon('play', 'h-3 w-3')} Demo</a>` : ''}
    </div>
  </div>`;
  if (ui.sheet === 'guide') updateSheet(html); else openSheet('guide', s.title, html, { onClose: guideStop });
  update();
}

on('guide-start', el => guideStart(el.dataset.v));
on('guide-toggle', toggle);
on('guide-next', () => next(false));
on('guide-skip', () => next(true));
on('guide-prev', () => { if (guide.i > 0) { guide.i--; load(); sheet(); } });
