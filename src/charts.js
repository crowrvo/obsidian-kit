export const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgEl(parent, tag, attrs, text) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k of Object.keys(attrs || {})) e.setAttribute(k, String(attrs[k]));
  if (text != null) e.textContent = text;
  parent.appendChild(e);
  return e;
}

export function niceMax(v) {
  const m = Math.max(1, v);
  const mag = Math.pow(10, Math.floor(Math.log10(m)));
  for (const f of [1, 2, 5, 10]) if (m <= f * mag) return f * mag;
  return 10 * mag;
}

export const CHART = { W: 360, H: 200, L: 30, R: 8, T: 18, B: 28 };

export function chartFrame(parent, aria, max) {
  const svg = svgEl(parent, 'svg', { viewBox: '0 0 ' + CHART.W + ' ' + CHART.H, class: 'kit-chart', role: 'img', 'aria-label': aria });
  const top = niceMax(max);
  const steps = top <= 5 ? top : 5;
  for (let i = 0; i <= steps; i++) {
    const v = (top * i) / steps;
    const y = CHART.T + (CHART.H - CHART.T - CHART.B) * (1 - i / steps);
    svgEl(svg, 'line', { x1: CHART.L, x2: CHART.W - CHART.R, y1: y, y2: y, class: 'pf-grid' });
    svgEl(svg, 'text', { x: CHART.L - 4, y: y + 3.5, 'text-anchor': 'end', class: 'pf-axis' }, String(v));
  }
  return { svg, top };
}

// Barras agrupadas por semana. series: [{values, cls, name, fmt?}]; valor null = sem barra.
export function groupedBars(parent, labels, series, aria) {
  let max = 0;
  for (const s of series) for (const v of s.values) if (v != null && v > max) max = v;
  const { svg, top } = chartFrame(parent, aria, max);
  const slot = (CHART.W - CHART.L - CHART.R) / labels.length;
  const gw = slot * 0.76;
  const bw = gw / series.length;
  const ph = CHART.H - CHART.T - CHART.B;
  labels.forEach((lab, i) => {
    const x0 = CHART.L + slot * i + (slot - gw) / 2;
    svgEl(svg, 'text', { x: CHART.L + slot * (i + 0.5), y: CHART.H - 10, 'text-anchor': 'middle', class: 'pf-axis' }, lab);
    series.forEach((s, j) => {
      const v = s.values[i];
      if (v == null) return;
      const h = (ph * v) / top;
      const txt = s.fmt ? s.fmt(v) : String(v);
      const r = svgEl(svg, 'rect', { x: x0 + bw * j, y: CHART.H - CHART.B - h, width: Math.max(1, bw - 1.5), height: Math.max(h, 0), rx: 2, class: s.cls });
      svgEl(r, 'title', {}, 'Semana de ' + lab + ' — ' + s.name + ': ' + txt);
      if (v > 0) svgEl(svg, 'text', { x: x0 + bw * j + bw / 2, y: CHART.H - CHART.B - h - 3, 'text-anchor': 'middle', class: 'pf-val' }, txt);
    });
  });
}

export function lineChart(parent, labels, values, name, aria) {
  const { svg, top } = chartFrame(parent, aria, Math.max.apply(null, values.concat([0])));
  const slot = (CHART.W - CHART.L - CHART.R) / labels.length;
  const ph = CHART.H - CHART.T - CHART.B;
  const pts = values.map((v, i) => [CHART.L + slot * (i + 0.5), CHART.H - CHART.B - (ph * v) / top]);
  svgEl(svg, 'polyline', { points: pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), class: 'pf-line' });
  pts.forEach((p, i) => {
    svgEl(svg, 'text', { x: p[0], y: CHART.H - 10, 'text-anchor': 'middle', class: 'pf-axis' }, labels[i]);
    const c = svgEl(svg, 'circle', { cx: p[0], cy: p[1], r: 4, class: 'pf-dot' });
    svgEl(c, 'title', {}, 'Semana de ' + labels[i] + ' — ' + name + ': ' + values[i]);
    svgEl(svg, 'text', { x: p[0], y: p[1] - 8, 'text-anchor': 'middle', class: 'pf-val' }, String(values[i]));
  });
}

export function hBars(parent, rows, aria) {
  const rowH = 28;
  const H = rows.length * rowH + 8;
  const labelW = 116;
  const svg = svgEl(parent, 'svg', { viewBox: '0 0 ' + CHART.W + ' ' + H, class: 'kit-chart', role: 'img', 'aria-label': aria });
  const max = Math.max.apply(null, rows.map((r) => r.n).concat([1]));
  const barMax = CHART.W - labelW - 36;
  rows.forEach((r, i) => {
    const y = 4 + i * rowH;
    const t = svgEl(svg, 'text', { x: 0, y: y + 17, class: 'pf-axis' }, r.name.length > 18 ? r.name.slice(0, 17) + '…' : r.name);
    svgEl(t, 'title', {}, r.name + ': ' + r.n);
    const w = Math.max(3, (barMax * r.n) / max);
    const b = svgEl(svg, 'rect', { x: labelW, y: y + 4, width: w, height: rowH - 10, rx: 3, class: 'pf-bar-accent' });
    svgEl(b, 'title', {}, r.name + ': ' + r.n + (r.n === 1 ? ' concluída' : ' concluídas'));
    svgEl(svg, 'text', { x: labelW + w + 5, y: y + 17, class: 'pf-val' }, String(r.n));
  });
}
