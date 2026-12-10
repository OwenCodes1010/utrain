// End-to-end run-through of the MVP against the production build, in a local headless Edge/Chrome.
// Usage: npm run e2e   (builds first). Screenshots of failures go to test-results/.
import { build, preview } from 'vite';
import { mkdirSync, readFileSync } from 'node:fs';
import { launch } from './browser.mjs';

const PORT = 4179, URL = `http://localhost:${PORT}/`;
mkdirSync('test-results', { recursive: true });
await build({ logLevel: 'warn' });
const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'silent' });
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

let passed = 0, failed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log('  ✓', name); }
  catch (e) { failed++; console.log('  ✗', name, '\n     ', e.message.split('\n')[0]); await page.screenshot({ path: `test-results/fail-${passed + failed}.png` }).catch(() => {}); }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const text = () => page.locator('#view').textContent();
const sheetText = () => page.locator('#sheet-body').textContent();
const click = async sel => { await page.locator(sel).first().click(); await page.waitForTimeout(120); };
const nav = tab => click(`#nav [data-action="nav"][data-v="${tab}"]`);
const waitSheetClosed = () => page.waitForFunction(() => document.getElementById('sheet-root').classList.contains('hidden'), null, { timeout: 3000 });
// Visually hidden radio/checkbox inputs: click them through the DOM.
const tick = sel => page.locator(sel).first().evaluate(el => el.click());
const reload = async () => { await page.waitForTimeout(150); await page.reload(); await page.waitForSelector('#view > div', { timeout: 5000 }); };

await page.goto(URL);

console.log('Onboarding');
await check('welcome screen shows', async () => assert((await text()).includes('Your sport.'), 'no welcome'));
await check('all 5 sports offered', async () => {
  await page.fill('[data-ob-name]', 'Sam'); await click('[data-action="ob-next"]');
  for (const s of ['baseball', 'softball', 'basketball', 'soccer', 'football']) assert(await page.locator(`[data-action="ob-sport"][data-v="${s}"]`).count() === 1, `missing ${s}`);
});
await check('football → QB → pre-season → 4 days, dumbbells → preview', async () => {
  await click('[data-action="ob-sport"][data-v="football"]');
  await click('[data-action="ob-position"][data-v="qb"]');
  await click('[data-action="ob-season"][data-v="pre"]');
  await click('[data-action="ob-days"][data-v="4"]');
  await click('[data-action="ob-eq"][data-v="db"]');
  await click('[data-action="ob-next"]');
  const t = await text();
  assert(t.includes('QB: Footwork + Throwing'), 'QB session not in preview');
  assert(!t.includes('Routes + Hands'), 'non-QB skill session leaked in');
});
await check('finish lands on Today with greeting', async () => {
  await click('[data-action="ob-finish"]');
  assert((await page.locator('#hdr-title').textContent()).includes('Sam'), 'no greeting');
  assert(await page.locator('#navbar').isVisible(), 'nav hidden');
});
await check('accent is football blue', async () => {
  const v = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
  assert(v === '59 130 246', `accent ${v}`);
});

console.log('Today');
await check('readiness check-in saves and shows a score', async () => {
  await click('[data-action="checkin"]');
  await tick('input[name="sleep"][value="5"]');
  await tick('input[name="energy"][value="1"]');
  await tick('input[name="soreness"][value="5"]');
  await tick('input[name="body"][value="1"]');
  await click('form[data-form="checkin"] button'); await waitSheetClosed();
  assert((await text()).includes('Go light'), 'low readiness not flagged');
});

console.log('Plan + sessions');
await check('plan shows 7 days and the sessions library', async () => {
  await nav('plan');
  assert(await page.locator('[data-action="day-edit"]').count() === 7, 'not 7 days');
  assert((await text()).includes('QB: Footwork + Throwing'), 'library missing QB session');
});
await check('checking a drill updates progress and survives reload', async () => {
  await page.locator('[data-action="open-session"]', { hasText: 'QB: Footwork' }).first().click();
  await click('[data-action="check"][data-i="0"]');
  assert((await text()).includes('17%'), `progress not 17%: ${(await text()).slice(0, 200)}`);
  await reload();
  await nav('plan');
  await page.locator('[data-action="open-session"]', { hasText: 'QB: Footwork' }).first().click();
  assert((await text()).includes('17%'), 'check lost after reload');
});
await check('mark all done, then undo', async () => {
  await click('[data-action="session-done"]');
  assert((await text()).includes('100%'), 'not 100%');
  await click('[data-action="session-done"]');
  assert((await text()).includes('0%'), 'undo failed');
});
await check('edit session: rename + add an item', async () => {
  await click('[data-action="session-edit"]');
  await page.fill('input[name="title"]', 'QB Work (edited)');
  await click('[data-action="row-add"]');
  await page.locator('[data-item-row]:last-child input[name="iname"]').fill('Film study');
  await page.locator('[data-item-row]:last-child input[name="itarget"]').fill('20 min');
  await click('form[data-form="session"] button.inline-flex:has-text("Save session")'); await waitSheetClosed();
  const t = await text();
  assert(t.includes('Film study'), 'new item missing');
  assert((await page.locator('#hdr-title').textContent()) === 'QB Work (edited)', 'title not renamed');
});
await check('create a custom session scheduled on Sunday', async () => {
  await nav('plan');
  await click('[data-action="session-new"]');
  await page.fill('input[name="title"]', 'Pool recovery');
  await page.selectOption('select[name="type"]', 'recovery');
  await page.locator('[data-item-row] input[name="iname"]').first().fill('Easy laps');
  await tick('input[name="day"][value="0"]');
  await click('form[data-form="session"] button.inline-flex:has-text("Save session")'); await waitSheetClosed();
  assert((await page.locator('#hdr-title').textContent()) === 'Pool recovery', 'not opened');
  await nav('plan');
  assert((await page.locator('[data-action="day-edit"][data-v="0"]').innerText()).includes('Pool recovery'), 'not on Sunday');
});
await check('edit a day: remove a session from Monday', async () => {
  const before = await page.locator('[data-action="day-edit"][data-v="1"]').innerText();
  await click('[data-action="day-edit"][data-v="1"]');
  const boxes = page.locator('#sheet-body input[name="sid"]:checked');
  const n = await boxes.count();
  await boxes.last().uncheck();
  await click('form[data-form="day"] button'); await waitSheetClosed();
  const after = await page.locator('[data-action="day-edit"][data-v="1"]').innerText();
  assert(n > 1 && after !== before, 'day unchanged');
});
await check('guided mode walks through a drill', async () => {
  await page.locator('[data-action="open-session"]', { hasText: 'Morning Mobility' }).first().click();
  await click('[data-action="guide-start"]');
  assert(/drill 1 of/i.test(await sheetText()), 'guide not open');
  await click('[data-action="guide-next"]');
  assert(/drill 2 of/i.test(await sheetText()), 'did not advance');
  await click('#sheet [data-action="close-sheet"]'); await waitSheetClosed();
  assert(/\d+%/.test(await text()) && !(await text()).startsWith('0%'), 'nothing checked');
});

console.log('Lift');
await check('Lift tab shows routines and recommendations with reasons', async () => {
  await nav('lift');
  const t = await text();
  assert(t.includes('Your routines') && t.includes('Recommended for you'), 'sections missing');
  assert(t.includes('Rotational power for throwing'), 'QB-specific reason missing');
});
await check('run a routine workout: log a set, rest timer starts, finish', async () => {
  await page.locator('[data-action="workout-start"]').first().click();
  await page.waitForTimeout(150);
  assert((await page.locator('#hdr-sub').textContent()).includes('Workout in progress'), 'not in workout');
  await page.locator('input[data-set="w"][data-x="1"][data-s="0"]').fill('50');
  await page.locator('input[data-set="r"][data-x="1"][data-s="0"]').fill('8');
  await click('[data-action="set-done"][data-x="1"][data-s="0"]');
  assert(/\d:\d\d/.test(await page.locator('#fab').innerText()), 'rest timer not running');
  await click('[data-action="workout-finish"]');
  assert((await page.locator('#sheet-title').textContent()) === 'Workout complete', 'no summary');
  await click('#sheet-body [data-action="close-sheet"]'); await waitSheetClosed();
  assert((await text()).includes('Recent workouts'), 'not back on lift');
});
await check('empty workout with a heavier set triggers a PR', async () => {
  assert(await page.locator('[data-action="workout-detail"]').count() >= 1, 'workout not listed');
  await click('[data-action="workout-new"]');
  // Repeat the exercise just logged, heavier.
  const logged = await page.evaluate(async () => {
    const r = indexedDB.open('utrain'); await new Promise(res => { r.onsuccess = res; });
    const tx = r.result.transaction('logs'); const all = await new Promise(res => { const q = tx.objectStore('logs').getAll(); q.onsuccess = () => res(q.result); });
    return all.find(l => l.kind === 'lift')?.exercise;
  });
  assert(logged, 'no lift log in IndexedDB');
  await page.fill('[data-ex-search]', logged);
  await page.locator('#sheet-body [data-action="ex-add"]', { hasText: logged }).first().click();
  await page.waitForTimeout(150);
  await page.locator('input[data-set="w"][data-x="0"][data-s="0"]').fill('70');
  await page.locator('input[data-set="r"][data-x="0"][data-s="0"]').fill('8');
  await click('[data-action="set-done"][data-x="0"][data-s="0"]');
  assert((await page.locator('#toasts').innerText()).includes('PR'), 'no PR toast');
  await click('[data-action="workout-finish"]');
  assert((await sheetText()).includes('Save as a routine'), 'no save-as-routine');
  await click('#sheet-body [data-action="close-sheet"]'); await waitSheetClosed();
});

console.log('Metrics + stats');
await check('log 40-yd twice; the faster time is a PR', async () => {
  await nav('metrics');
  assert((await text()).includes('40-yd dash'), 'football metrics missing');
  for (const v of ['4.95', '4.82']) {
    await click('[data-action="metric-log"]');
    await page.selectOption('select[name="metricId"]', 'forty');
    await page.fill('input[name="value"]', v);
    await click('form[data-form="metric"] button'); await waitSheetClosed();
  }
  assert((await page.locator('#toasts').innerText()).includes('PR · 40-yd dash'), 'no 40 PR');
  assert((await text()).includes('4.82'), 'best not shown');
});
await check('stats trends + history list entries', async () => {
  await nav('stats');
  assert((await text()).includes('Record board') && (await text()).includes('4.82'), 'record board');
  await click('[data-action="stats-tab"][data-v="history"]');
  const t = await text();
  assert(t.includes('40-yd dash') && t.includes('Readiness check-in'), 'history missing items');
});

console.log('Season, settings, backup');
await check('switch to in-season keeps custom session', async () => {
  await nav('plan');
  await click('[data-action="season-switch"][data-v="in"]');
  await click('[data-action="confirm-ok"]'); await waitSheetClosed();
  const t = await text();
  assert(t.includes('In-Season Lift A'), 'no in-season lifts');
  assert(t.includes('Pool recovery'), 'custom session lost');
});
await check('settings: switch to kg', async () => {
  await click('#hdr-settings');
  await tick('input[name="units"][value="kg"]');
  await click('form[data-form="settings"] button.inline-flex:has-text("Save")'); await waitSheetClosed();
  await nav('lift');
  assert((await text()).includes(' kg'), 'kg not shown');
});
let backupPath;
await check('export a backup file', async () => {
  await click('#hdr-settings');
  const [dl] = await Promise.all([page.waitForEvent('download'), click('[data-action="export"]')]);
  backupPath = 'test-results/backup.json';
  await dl.saveAs(backupPath);
  const j = JSON.parse(readFileSync(backupPath, 'utf8'));
  assert(j.app === 'you-train' && j.data.logs.length > 3, 'bad backup');
  await click('#sheet [data-action="close-sheet"]'); await waitSheetClosed();
});
await check('erase all → onboarding; import backup restores data', async () => {
  await click('#hdr-settings');
  await click('[data-action="reset-all"]');
  await click('[data-action="confirm-ok"]');
  await page.waitForTimeout(300);
  assert((await text()).includes('Your sport.'), 'not back at onboarding');
  await reload();
  assert((await text()).includes('Your sport.'), 'data came back after erase');
  await page.locator('#import-file').setInputFiles(backupPath);
  await page.waitForTimeout(200);
  await click('[data-action="confirm-ok"]');
  await page.waitForTimeout(400);
  await nav('metrics');
  assert((await text()).includes('4.82'), 'metrics not restored');
});
await check('switch sport to soccer: new plan, history kept', async () => {
  await click('#hdr-settings');
  await click('[data-action="ob-redo-settings"]');
  await click('[data-action="ob-sport"][data-v="soccer"]');
  await click('[data-action="ob-position"][data-v="midfielder"]');
  await click('[data-action="ob-season"][data-v="off"]');
  await click('[data-action="ob-next"]');
  await click('[data-action="ob-finish"]');
  await nav('plan');
  assert((await text()).includes('Ball Mastery'), 'no soccer sessions');
  await nav('stats'); await click('[data-action="stats-tab"][data-v="history"]');
  const h = await text(); assert(h.includes('Total Body Strength') && h.includes('40-yd dash'), 'football history lost');
});

console.log('Layout');
await check('no horizontal scroll on any tab at 390px', async () => {
  for (const tab of ['today', 'plan', 'lift', 'metrics', 'stats']) {
    await nav(tab);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(over <= 0, `${tab} overflows by ${over}px`);
  }
});
await check('wide screen switches to the web layout (sidebar, modal sheets)', async () => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(200);
  assert(await page.evaluate(() => document.documentElement.dataset.view) === 'web', 'not web layout');
  assert(await page.locator('#sidebar').isVisible() && !(await page.locator('#navbar').isVisible()), 'sidebar/nav wrong');
  await click('#side-nav [data-v="plan"]');
  assert((await page.locator('#hdr-title').textContent()) === 'Plan', 'sidebar nav broken');
  await click('#sidebar [data-action="settings"]');
  const box = await page.locator('#sheet').boundingBox();
  assert(box.y > 20 && box.x > 300, `sheet not centered: ${JSON.stringify(box)}`);
  await page.keyboard.press('Escape'); await waitSheetClosed();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  assert(await page.evaluate(() => document.documentElement.dataset.view) === 'ios', 'did not switch back');
});
await check('no console errors', async () => assert(!errors.length, errors.join(' | ')));

console.log(`\n${passed} passed, ${failed} failed`);
await browser.close();
server.httpServer.close();
process.exit(failed ? 1 : 0);
