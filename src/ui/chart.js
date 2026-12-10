// Small dependency-free SVG line chart (ported from the baseball app). points: [{ x: 'YYYY-MM-DD', y }]
import { esc, fmtDay, parseKey } from '../core/util.js';

let chartN = 0;
export function chart(points, { lowerBetter = false, color = '#22d3ee', fmt = v => v } = {}) {
  if (points.length < 2) return `<div class="grid h-40 place-items-center rounded-2xl bg-black/20 text-sm text-zinc-500">Log 2+ days to see a trend line</div>`;
  const id = 'g' + (++chartN), W = 340, H = 170, P = { l: 40, r: 14, t: 14, b: 26 };
  const xs = points.map(p => parseKey(p.x).getTime()), ys = points.map(p => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
  const lo = Math.min(...ys), hi = Math.max(...ys);
  const padY = (hi - lo) * 0.18 || Math.abs(hi) * 0.05 || 1;
  const y0 = lo - padY, y1 = hi + padY;
  const sx = t => P.l + (t - x0) / (x1 - x0) * (W - P.l - P.r);
  const sy = v => { const f = (v - y0) / (y1 - y0); return P.t + (lowerBetter ? f : 1 - f) * (H - P.t - P.b); };
  const pts = points.map((p, i) => [sx(xs[i]), sy(p.y)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const area = `${line}L${pts.at(-1)[0].toFixed(1)},${H - P.b}L${pts[0][0].toFixed(1)},${H - P.b}Z`;
  const grid = [hi, (hi + lo) / 2, lo].map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${sy(v)}" y2="${sy(v)}" stroke="rgba(255,255,255,.06)" stroke-dasharray="3 4"/>
    <text x="${P.l - 8}" y="${sy(v) + 3.5}" text-anchor="end" fill="#71717a" font-size="10" font-weight="600">${fmt(v)}</text>`).join('');
  const dots = points.map((p, i) => {
    const last = i === points.length - 1;
    return `<g data-action="pt" data-label="${esc(fmtDay(p.x) + ' · ' + fmt(p.y))}" style="cursor:pointer">
      <circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="14" fill="transparent"/>
      ${last ? `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="8" fill="${color}" opacity=".25"/>` : ''}
      <circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="${last ? 4.5 : 3}" fill="${last ? color : '#18181b'}" stroke="${color}" stroke-width="2"/></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="h-auto w-full select-none">
    <defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${grid}<path d="${area}" fill="url(#${id})"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}
    <text x="${P.l}" y="${H - 6}" fill="#71717a" font-size="10" font-weight="600">${fmtDay(points[0].x)}</text>
    <text x="${W - P.r}" y="${H - 6}" text-anchor="end" fill="#71717a" font-size="10" font-weight="600">${fmtDay(points.at(-1).x)}</text>
  </svg>`;
}

// Best value per day (for charts): [{ x: date, y }]
export function bestPerDay(list, val, agg = Math.max) {
  const m = {};
  list.forEach(l => { const v = val(l); if (v == null || isNaN(v)) return; m[l.date] = m[l.date] == null ? v : agg(m[l.date], v); });
  return Object.keys(m).sort().map(x => ({ x, y: m[x] }));
}
