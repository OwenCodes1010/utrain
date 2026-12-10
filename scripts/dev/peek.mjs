import { getPack } from '../../src/packs/index.js';
import { generate } from '../../src/core/generator.js';
let n = 0;
const [packId = 'baseball', pos = 'pitcher', season = 'off', eq = 'gym', days = '4'] = process.argv.slice(2);
const { plan, sessions } = generate({ pack: getPack(packId), position: pos, season, daysPerWeek: +days, equipment: eq }, () => 's' + ++n);
const by = Object.fromEntries(sessions.map(s => [s.id, s]));
console.log('==', plan.name, eq, days + 'd');
for (const d of [1, 2, 3, 4, 5, 6, 0]) console.log(d, plan.week[d].map(id => by[id].title).join(' | '));
sessions.filter(s => s.type === 'lift').forEach(s => console.log(' ', s.title, ':', s.items.map(i => i.name).join(', ')));
