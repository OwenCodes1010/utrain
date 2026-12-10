// Dev helper: serve dist/, run a script of steps, screenshot each one. Usage: node scripts/dev/shots.mjs <outDir>
import { preview } from 'vite';
import { launch } from '../browser.mjs';

const out = process.argv[2] || 'shots';
const server = await preview({ preview: { port: 4178, strictPort: true }, logLevel: 'silent' });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
let n = 0;
const shot = async name => { await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const click = sel => page.click(sel);

await page.goto('http://localhost:4178/');
await shot('welcome');
await page.fill('[data-ob-name]', 'Sam');
await click('[data-action="ob-next"]'); await shot('sport');
await click('[data-action="ob-sport"][data-v="baseball"]'); await shot('position');
await click('[data-action="ob-position"][data-v="infield"]'); await shot('season');
await click('[data-action="ob-season"][data-v="off"]'); await shot('setup');
await click('[data-action="ob-next"]'); await shot('preview');
await click('[data-action="ob-finish"]'); await shot('today');
await click('[data-action="checkin"]'); await shot('checkin');
await click('form[data-form="checkin"] button'); await shot('today-after-checkin');
await click('[data-action="nav"][data-v="plan"]'); await shot('plan');
await click('[data-action="nav"][data-v="lift"]'); await shot('lift');
await click('[data-action="nav"][data-v="metrics"]'); await shot('metrics');
await click('[data-action="nav"][data-v="stats"]'); await shot('stats');
console.log(errors.length ? errors.join('\n') : 'no errors');
await browser.close();
server.httpServer.close();
