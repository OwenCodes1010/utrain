// Settings sheet: profile, training preferences, backup/restore, reset, and app info.
import { on, render, go } from '../ui/state.js';
import { BTN, BTN2, INPUT, LABEL, radios, openSheet, closeSheet, confirmSheet, toast } from '../ui/kit.js';
import { icon } from '../ui/icons.js';
import { esc, dkey } from '../core/util.js';
import { profile, settings, updateProfile, updateSettings, pack } from '../core/profile.js';
import { getPosition } from '../packs/index.js';
import { SEASONS } from '../core/types.js';
import * as repo from '../data/repo.js';
import { startOnboarding } from './onboarding.js';

const VERSION = '0.1.0';

function settingsSheet() {
  const p = profile(), s = settings(), pk = pack(), pos = getPosition(pk, p.position);
  openSheet('settings', 'Settings', `<form data-form="settings" class="space-y-5">
    <div><label class="${LABEL}">Name</label><input name="name" value="${esc(p.name)}" placeholder="Your first name" class="${INPUT}"></div>
    <button type="button" data-action="ob-redo-settings" class="flex w-full items-center gap-3 rounded-2xl bg-black/20 p-3 text-left ring-1 ring-white/[.06]">
      <span class="grid h-10 w-10 place-items-center rounded-xl" style="background:${pk.accent}26;color:${pk.accent}">${icon(pk.icon)}</span>
      <span class="min-w-0 flex-1"><span class="block font-semibold">${esc(pk.name)} · ${esc(pos?.name || '')}</span><span class="text-xs text-zinc-500">${SEASONS.find(x => x.id === p.season).name} · ${p.daysPerWeek} days · change sport, position or setup</span></span>${icon('right', 'h-4 w-4 text-zinc-600')}</button>
    <div><div class="${LABEL}">Weekly goal (days trained)</div>${radios('weeklyGoal', [2, 3, 4, 5, 6, 7].map(n => [n, n]), s.weeklyGoal, 'grid-cols-6')}</div>
    <div><div class="${LABEL}">Weight units</div>${radios('units', [['lbs', 'lbs'], ['kg', 'kg']], s.units, 'grid-cols-2')}</div>
    <div><div class="${LABEL}">Rest between sets</div>${radios('restDefault', [[0, 'Auto'], [60, '1m'], [90, '90s'], [120, '2m'], [180, '3m']], s.restDefault)}
      <p class="mt-1.5 text-xs text-zinc-500">Auto: 3 min for 1–5 reps, 2 min for 6–8, 90 s otherwise.</p></div>
    <label class="flex items-center justify-between gap-3 rounded-2xl bg-black/20 p-3 ring-1 ring-white/[.06]"><span><span class="block text-sm font-semibold">Start rest timer automatically</span><span class="text-xs text-zinc-500">After you check off a set</span></span>
      <input type="checkbox" name="autoRest" ${s.autoRest ? 'checked' : ''} class="h-5 w-5 accent-[rgb(var(--accent))]"></label>
    <button class="${BTN}">${icon('check', 'h-5 w-5', 2.5)} Save</button>
  </form>
  <div class="mt-6 space-y-2">
    <div class="${LABEL}">Your data</div>
    <p class="text-xs leading-relaxed text-zinc-500">Everything is stored on this device only. Export a backup now and then, especially before switching phones.</p>
    <div class="grid grid-cols-2 gap-2"><button data-action="export" class="${BTN2} !py-3 text-sm">${icon('download', 'h-4 w-4')} Export</button><button data-action="import" class="${BTN2} !py-3 text-sm">${icon('upload', 'h-4 w-4')} Import</button></div>
    <button data-action="reset-all" class="w-full py-2 text-sm font-semibold text-zinc-500 hover:text-red-400">Erase all data on this device</button>
  </div>
  <div class="mt-4 rounded-2xl bg-black/20 p-3 text-xs leading-relaxed text-zinc-500">
    You Train v${VERSION} · storage: ${esc(repo.adapterName())} · ${repo.outbox().length} changes ready for sync<br>
    Session videos open a YouTube search. Training content is general guidance, not medical advice; stop on sharp pain.</div>`);
}

on('settings', settingsSheet);
on('ob-redo-settings', () => { closeSheet(); startOnboarding({ redo: true }); });
on('form:settings', f => {
  const d = Object.fromEntries(new FormData(f));
  updateProfile({ name: (d.name || '').trim().slice(0, 40) });
  updateSettings({ weeklyGoal: +d.weeklyGoal, units: d.units, restDefault: +d.restDefault, autoRest: !!d.autoRest });
  closeSheet(); render(); toast('Settings saved');
});

on('export', async () => {
  await repo.flush();
  const blob = new Blob([JSON.stringify(repo.exportAll(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `you-train-backup-${dkey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Backup downloaded');
});
on('import', () => document.getElementById('import-file').click());
export async function importFile(file) {
  try {
    const dump = JSON.parse(await file.text());
    confirmSheet('Restore this backup?', `This replaces everything on this device with the backup from ${esc((dump.exportedAt || '').slice(0, 10) || 'the file')}.`, 'Restore', async () => {
      try { await repo.importAll(dump); closeSheet(); if (profile()) go('today'); else startOnboarding(); toast('Backup restored'); }
      catch (e) { toast('Could not restore', { tone: 'warn', sub: e.message }); }
    });
  } catch { toast('That file is not a You Train backup', { tone: 'warn' }); }
}
on('reset-all', () => confirmSheet('Erase all data?', 'Your plan, workouts, metrics and history on this device will be deleted. Export a backup first if you might want it back.', 'Erase everything', async () => {
  await repo.wipe(); startOnboarding();
}));
