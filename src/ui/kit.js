// Shared UI building blocks: class strings, small components, sheets, toasts. Ported from the baseball app,
// re-themed to the pack accent (CSS var --accent) and with native dialogs replaced by sheets (iOS-safe).
import { icon } from './icons.js';
import { ui } from './state.js';
import { esc, clamp } from '../core/util.js';

export const $ = s => document.querySelector(s);
export const CARD = 'rounded-3xl bg-white/[.035] ring-1 ring-white/[.08]';
export const INPUT = 'w-full rounded-xl bg-black/40 px-3.5 py-3 text-base text-white ring-1 ring-white/10 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-accent/70 transition';
export const LABEL = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-zinc-400';
export const BTN = 'inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3.5 font-semibold text-on-accent shadow-lg shadow-accent/20 transition hover:brightness-110 active:scale-[.98] disabled:opacity-40';
export const BTN2 = 'inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white/[.06] px-4 py-3.5 font-semibold text-zinc-100 ring-1 ring-white/10 transition hover:bg-white/10 active:scale-[.98] disabled:opacity-40';
export const ROW = 'flex w-full items-center gap-3 rounded-2xl bg-black/20 p-3 text-left ring-1 ring-white/[.06] transition hover:bg-black/30 active:scale-[.99]';

export function seg(items, cur, act) {
  return `<div class="flex rounded-2xl bg-white/[.04] p-1 ring-1 ring-white/[.08]">${items.map(([v, l]) =>
    `<button data-action="${act}" data-v="${v}" class="flex-1 rounded-xl py-2 text-sm font-semibold transition ${v === cur ? 'bg-white text-zinc-900 shadow' : 'text-zinc-400 hover:text-zinc-200'}">${l}</button>`).join('')}</div>`;
}
export function chip(label, active, attrs) {
  return `<button ${attrs} class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${active ? 'bg-accent text-on-accent ring-accent' : 'bg-white/[.04] text-zinc-300 ring-white/10 hover:bg-white/10'}">${label}</button>`;
}
export function statTile(label, value, sub = '', color = 'text-white') {
  return `<div class="${CARD} min-w-0 p-3.5">
    <div class="truncate text-[10px] font-semibold uppercase tracking-wider text-zinc-500">${label}</div>
    <div class="mt-1 truncate text-xl font-extrabold tabular-nums tracking-tight ${color}">${value}</div>
    ${sub ? `<div class="mt-0.5 truncate text-[11px] text-zinc-500">${sub}</div>` : ''}
  </div>`;
}
export const miniStat = (label, value) => `<div class="rounded-xl bg-black/25 p-2.5 text-center"><div class="text-base font-extrabold tabular-nums">${value}</div><div class="text-[10px] font-semibold uppercase text-zinc-500">${label}</div></div>`;
export function ring(pct, size, stroke, color, inner) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<div class="relative grid shrink-0 place-items-center" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" class="-rotate-90">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(pct, 0, 1))}" style="transition:stroke-dashoffset .6s ease"/>
    </svg>
    <div class="absolute inset-0 grid place-items-center text-center">${inner}</div>
  </div>`;
}
export function empty(title, sub, btn = '') {
  return `<div class="${CARD} px-6 py-10 text-center">
    <div class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-zinc-500">${icon('list', 'h-6 w-6')}</div>
    <div class="font-semibold">${title}</div><div class="mt-1 text-sm text-zinc-500">${sub}</div>${btn ? `<div class="mt-5">${btn}</div>` : ''}
  </div>`;
}
export const prBadge = `<span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">${icon('trophy', 'h-3 w-3', 2.5)}PR</span>`;
export const sectionHead = (title, right = '') => `<div class="mb-3 flex items-center justify-between gap-2"><div class="font-bold">${title}</div>${right}</div>`;
// Type badge colored by the type's hex (inline style, so pack colors don't need Tailwind classes).
export const typeIcon = (t, size = 'h-10 w-10', ic = 'h-5 w-5') =>
  `<div class="grid ${size} shrink-0 place-items-center rounded-xl" style="background:${t.color}26;color:${t.color}">${icon(t.icon, ic)}</div>`;
export const pill = (text, color) => `<span class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide" style="background:${color}26;color:${color}">${text}</span>`;

export function radios(name, opts, cur, cols = 'grid-cols-5') {
  return `<div class="grid ${cols} gap-1.5">${opts.map(([v, l]) => `<label class="cursor-pointer"><input type="radio" name="${name}" value="${esc(v)}" class="peer sr-only" ${String(v) === String(cur) ? 'checked' : ''}>
    <span class="block truncate rounded-xl bg-white/5 px-1 py-2.5 text-center text-sm font-semibold text-zinc-400 ring-1 ring-white/10 transition peer-checked:bg-accent peer-checked:text-on-accent peer-checked:ring-accent">${l}</span></label>`).join('')}</div>`;
}

// ---- bottom sheets ----
let onClose = null;
export function openSheet(name, title, html, { onClose: oc } = {}) {
  ui.sheet = name; onClose = oc || null;
  $('#sheet-title').textContent = title;
  $('#sheet-body').innerHTML = html;
  $('#sheet').scrollTop = 0;
  $('#sheet-root').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('#sheet').classList.remove('translate-y-full');
    $('#sheet-bd').classList.remove('opacity-0');
  }));
}
export function updateSheet(html) { $('#sheet-body').innerHTML = html; }
export function closeSheet() {
  if (!ui.sheet) return;
  const fn = onClose; onClose = null;
  ui.sheet = null;
  $('#sheet').classList.add('translate-y-full');
  $('#sheet-bd').classList.add('opacity-0');
  document.body.style.overflow = '';
  setTimeout(() => { if (!ui.sheet) $('#sheet-root').classList.add('hidden'); }, 300);
  fn?.();
}

// In-app confirm (window.confirm is blocked or ugly in iOS web views).
let confirmFn = null;
export function confirmSheet(title, msg, okLabel, fn, { danger = true } = {}) {
  confirmFn = fn;
  openSheet('confirm', title, `<p class="text-sm leading-relaxed text-zinc-400">${msg}</p>
    <div class="mt-5 grid grid-cols-2 gap-2"><button data-action="close-sheet" class="${BTN2}">Cancel</button>
    <button data-action="confirm-ok" class="${BTN} ${danger ? '!bg-red-500 !text-white !shadow-red-500/25' : ''}">${esc(okLabel)}</button></div>`);
}
export function runConfirm() { const fn = confirmFn; confirmFn = null; closeSheet(); fn?.(); }

// ---- toasts ----
export function toast(msg, { tone = 'ok', sub = '', action = null, fn = null, ms = 2600 } = {}) {
  const tones = {
    ok: 'bg-zinc-800/90 text-white ring-white/10',
    pr: 'bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 ring-amber-200/50',
    warn: 'bg-red-600/95 text-white ring-red-300/30'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl ring-1 backdrop-blur-xl transition duration-300 opacity-0 -translate-y-3 ${tones[tone]}`;
  el.innerHTML = `${tone === 'pr' ? icon('trophy', 'h-5 w-5 shrink-0') : ''}<div class="min-w-0 flex-1"><div class="text-sm font-bold">${esc(msg)}</div>${sub ? `<div class="text-xs opacity-80">${esc(sub)}</div>` : ''}</div>${action ? `<button class="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold">${esc(action)}</button>` : ''}`;
  const dismiss = () => { el.classList.add('opacity-0', '-translate-y-3'); setTimeout(() => el.remove(), 300); };
  if (action) el.querySelector('button').onclick = () => { fn(); dismiss(); };
  $('#toasts').appendChild(el);
  requestAnimationFrame(() => el.classList.remove('opacity-0', '-translate-y-3'));
  setTimeout(dismiss, action ? 5000 : ms);
}
export function celebrate(msg, sub) {
  toast(msg, { tone: 'pr', sub, ms: 3800 });
  navigator.vibrate?.([60, 40, 120]);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#22d3ee', '#f59e0b', '#38bdf8', '#34d399', '#a78bfa', '#ffffff'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div'), s = 6 + Math.random() * 6;
    p.style.cssText = `position:fixed;z-index:80;top:-12px;left:${Math.random() * 100}vw;width:${s}px;height:${s * .45}px;background:${colors[i % colors.length]};border-radius:2px;pointer-events:none`;
    document.body.appendChild(p);
    p.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${(Math.random() - .5) * 200}px, ${60 + Math.random() * 40}vh) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove();
  }
}

// Video demos open a YouTube search (no API key, works in the iOS shell via the system browser).
export const videoUrl = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

// Theme the app with a sport's accent; text on accent turns white or near-black for contrast.
export function applyAccent(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, root = document.documentElement.style;
  root.setProperty('--accent', `${r} ${g} ${b}`);
  root.setProperty('--on-accent', lum > 0.55 ? '9 9 11' : '255 255 255');
}
