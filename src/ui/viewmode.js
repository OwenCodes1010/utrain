// Web vs iOS layout. Auto: native shell or narrow screen → iOS layout, wide screen → web layout.
// In dev (or with ?dev in the URL) a floating switch forces either one; forcing iOS on a wide screen
// shows the app inside a phone frame (an iframe of the same app, so it shares the same data).
const KEY = 'utrain:view';
const WIDE = 1024;
const params = new URLSearchParams(location.search);
export const embedded = params.has('embed');
const native = () => !!window.Capacitor?.isNativePlatform?.();
export const devTools = (import.meta.env.DEV || params.has('dev')) && !embedded && !native();

export function preference() {
  if (!devTools) return 'auto';
  try { return localStorage.getItem(KEY) || 'auto'; } catch { return 'auto'; }
}
function setPreference(v) { try { localStorage.setItem(KEY, v); } catch { /* storage blocked: session only */ } }

// The layout the app itself should use ('ios' | 'web').
export function layout() {
  if (native() || embedded) return 'ios';
  const p = preference();
  if (p === 'ios' || p === 'web') return p;
  return innerWidth >= WIDE ? 'web' : 'ios';
}
// Show a phone frame instead of booting the app here.
export const wantsFrame = () => preference() === 'ios' && innerWidth >= 600;

export function applyLayout() { document.documentElement.dataset.view = layout(); }

// Re-apply on resize in auto mode; calls onChange when the layout flips.
export function watchLayout(onChange) {
  let cur = layout();
  addEventListener('resize', () => { const v = layout(); if (v !== cur) { cur = v; applyLayout(); onChange(); } });
}

export function mountDevSwitch() {
  if (!devTools) return;
  const cur = preference();
  const el = document.createElement('div');
  el.id = 'dev-switch';
  el.className = 'fixed left-1/2 top-2 z-[90] -translate-x-1/2 flex items-center gap-1 rounded-full bg-zinc-900/95 p-1 text-xs font-bold shadow-2xl ring-1 ring-white/15 backdrop-blur';
  el.innerHTML = `<span class="px-2 text-[10px] uppercase tracking-wider text-zinc-500">Dev view</span>` +
    [['auto', 'Auto'], ['ios', 'iOS'], ['web', 'Web']].map(([v, l]) =>
      `<button data-view-set="${v}" class="rounded-full px-3 py-1.5 transition ${v === cur ? 'bg-white text-zinc-900' : 'text-zinc-400 hover:text-white'}">${l}</button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-view-set]');
    if (!b || b.dataset.viewSet === cur) return;
    setPreference(b.dataset.viewSet);
    location.reload();
  });
  document.body.appendChild(el);
}

// iPhone-sized frame (390 × 844) with a fake status bar and home indicator around the embedded app.
export function renderFrame() {
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
  document.body.className = 'min-h-screen bg-zinc-800 font-sans antialiased';
  document.body.innerHTML = `
  <div class="grid min-h-screen place-items-center pb-6 pt-16">
    <div class="device">
      <div class="device-status"><span>${time}</span><span class="device-island"></span><span class="device-icons">●●● ▮</span></div>
      <iframe src="./?embed=ios" title="You Train (iPhone preview)" class="device-screen"></iframe>
      <div class="device-home"><span></span></div>
    </div>
  </div>`;
  // Shrink the phone to fit short windows (frame is 868 px tall plus room for the dev switch).
  const fit = () => { document.querySelector('.device').style.zoom = Math.min(1, (innerHeight - 90) / 868); };
  fit(); addEventListener('resize', fit);
}
