import './styles/input.css';
import * as repo from './data/repo.js';
import { idbAdapter } from './data/adapters/local-idb.js';
import { memoryAdapter } from './data/adapters/memory.js';
import { migrate } from './data/migrate.js';
import { bindEvents, render } from './app.js';
import { toast } from './ui/kit.js';
import { applyLayout, watchLayout, wantsFrame, renderFrame, mountDevSwitch } from './ui/viewmode.js';

async function boot() {
  // Dev "iOS" view on a wide screen: show the app inside a phone frame instead of booting it here.
  if (wantsFrame()) { renderFrame(); mountDevSwitch(); return; }
  applyLayout();
  let adapter;
  try { adapter = await idbAdapter(); }
  catch { adapter = memoryAdapter(); setTimeout(() => toast('Storage unavailable', { tone: 'warn', sub: 'Private browsing? Data will not be saved.' }), 500); }
  await repo.openRepo(adapter);
  migrate();
  bindEvents();
  render();
  watchLayout(render);
  mountDevSwitch();
  // Flush pending writes when the app is backgrounded (iOS can kill it without warning).
  document.addEventListener('visibilitychange', () => { if (document.hidden) repo.flush(); });
  window.addEventListener('pagehide', () => repo.flush());

  // Offline cache for the web build only (the Capacitor iOS shell bundles its files).
  const native = !!window.Capacitor?.isNativePlatform?.();
  if ('serviceWorker' in navigator && import.meta.env.PROD && !native) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot();
