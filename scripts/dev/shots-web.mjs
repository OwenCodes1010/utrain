// Dev helper: screenshots of the web layout (1440 wide) and the dev iOS phone frame.
// Usage: node scripts/dev/shots-web.mjs <outDir>   (run `npm run build` first)
import { preview } from 'vite';
import { launch } from '../browser.mjs';

const out = process.argv[2] || 'shots';
const server = await preview({ preview: { port: 4180, strictPort: true }, logLevel: 'silent' });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
let n = 0;
const shot = async name => { await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const click = sel => page.locator(sel).first().click();

await page.goto('http://localhost:4180/?dev');
await shot('web-welcome');
await click('[data-action="ob-next"]');
await click('[data-action="ob-sport"][data-v="basketball"]');
await click('[data-action="ob-position"][data-v="guard"]');
await click('[data-action="ob-season"][data-v="off"]');
await click('[data-action="ob-next"]'); await shot('web-preview');
await click('[data-action="ob-finish"]'); await shot('web-today');
await click('#side-nav [data-v="plan"]'); await shot('web-plan');
await click('#side-nav [data-v="lift"]'); await shot('web-lift');
await click('[data-action="settings"]'); await shot('web-settings-modal');
await page.keyboard.press('Escape');
await page.goto('http://localhost:4180/?dev');
await click('[data-view-set="ios"]');
await page.waitForTimeout(1200); await shot('ios-frame');
console.log(errors.length ? errors.join('\n') : 'no errors');
await browser.close();
server.httpServer.close();
