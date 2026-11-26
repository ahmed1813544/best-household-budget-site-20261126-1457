// Small SVG charts for HearthLedger, drawn with no library: a spending donut
// and a two-month comparison bar chart.

import { money, pct } from "./format.js";

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    "M", x1.toFixed(2), y1.toFixed(2),
    "A", rOuter, rOuter, 0, large, 1, x2.toFixed(2), y2.toFixed(2),
    "L", x3.toFixed(2), y3.toFixed(2),
    "A", rInner, rInner, 0, large, 0, x4.toFixed(2), y4.toFixed(2),
    "Z",
  ].join(" ");
}

// slices: [{ name, value, color }]. Returns an SVG string with a centre total.
export function donut(slices, total, size) {
  const s = size || 210;
  const cx = s / 2;
  const cy = s / 2;
  const rOuter = s / 2 - 4;
  const rInner = rOuter - 34;
  const gap = 1.5; // degrees of breathing room between slices
  let angle = 0;
  let paths = "";
  for (const slice of slices) {
    const share = slice.value / total;
    const sweep = share * 360;
    if (sweep <= 0) continue;
    if (sweep >= 359.5) {
      paths += `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="${slice.color}" stroke-width="${rOuter - rInner}"/>`;
    } else {
      paths += `<path d="${arcPath(cx, cy, rOuter, rInner, angle + gap / 2, angle + sweep - gap / 2)}" fill="${slice.color}"><title>${slice.name}: ${money(slice.value)}</title></path>`;
    }
    angle += sweep;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="Spending by category, total ${money(total)}">
    ${paths}
    <text class="donut-center" x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="24" font-weight="700" fill="#22312b">${money(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12.5" fill="#5c6b63">spent this month</text>
  </svg>`;
}

// Two-month comparison: rows of paired horizontal bars.
export function compareBars(rows) {
  // rows: [{ name, a, b }] where a = this month, b = last month.
  const max = Math.max(1, ...rows.flatMap((r) => [r.a, r.b]));
  return rows.map((r) => {
    const aPct = pct(r.a, max);
    const bPct = pct(r.b, max);
    const diff = r.a - r.b;
    const diffText = diff === 0 ? "same as last month" : diff > 0 ? money(diff) + " more than last month" : money(-diff) + " less than last month";
    return `<div class="compare-row">
      <div class="compare-name">${r.name}</div>
      <div class="compare-bars">
        <div class="compare-bar"><span class="compare-label">This month</span><div class="bar-track"><div class="bar-fill" style="width:${aPct}%"></div></div><span class="compare-amt">${money(r.a)}</span></div>
        <div class="compare-bar"><span class="compare-label">Last month</span><div class="bar-track"><div class="bar-fill" style="width:${bPct}%;background:#c9bfa4"></div></div><span class="compare-amt">${money(r.b)}</span></div>
      </div>
      <div class="compare-diff">${diffText}</div>
    </div>`;
  }).join("");
}
