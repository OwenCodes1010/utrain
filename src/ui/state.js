// UI state and the action registry. Kept import-free so screens and app can share it without cycles.
export const ui = {
  screen: 'today', from: 'today', sid: null, sheet: null,
  statsTab: 'trends', histFilter: 'all', metricId: null, liftShow: null,
  ob: null // onboarding answers while it runs
};

// data-action="name" in markup → handler(el, event). Screens register their own.
const ACTIONS = {};
export function on(name, fn) { ACTIONS[name] = fn; }
export const action = name => ACTIONS[name];

// The app sets these at boot; screens call them.
export const hooks = { render: () => {}, go: () => {} };
export const render = () => hooks.render();
export const go = screen => hooks.go(screen);
