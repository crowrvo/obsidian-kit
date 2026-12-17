import * as obsidian from 'obsidian';
const moment = obsidian.moment;

export const MONTHS_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function normDate(v) {
  if (v instanceof Date) return moment(v).format('YYYY-MM-DD');
  if (typeof v === 'string') {
    const m = v.trim().match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : '';
  }
  return '';
}

export function fmtDM(dateStr) {
  const p = dateStr.split('-');
  return p[2] + '/' + p[1];
}

export function longDate(m) {
  const d = m.toDate();
  const wd = WEEKDAYS[d.getDay()];
  return wd.charAt(0).toUpperCase() + wd.slice(1) + ', ' + d.getDate() + ' de ' + MONTHS[d.getMonth()] + ' de ' + d.getFullYear();
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function pad2(n) { return String(n).padStart(2, '0'); }

export function normTime(v) {
  // YAML 1.1 pode converter 09:00 sem aspas em minutos (número).
  if (typeof v === 'number' && isFinite(v)) return pad2(Math.floor(v / 60) % 24) + ':' + pad2(v % 60);
  if (typeof v === 'string') {
    const m = v.trim().match(/^(\d{1,2}):(\d{2})/);
    if (m && +m[1] < 24 && +m[2] < 60) return pad2(+m[1]) + ':' + m[2];
  }
  return '';
}

export function utcMs(s) { const p = String(s).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
export function addDaysStr(s, n) { return new Date(utcMs(s) + n * 86400000).toISOString().slice(0, 10); }
export function daysBetween(a, b) { return Math.round((utcMs(b) - utcMs(a)) / 86400000); }
export function isoWeekStart(s) { const dow = new Date(utcMs(s)).getUTCDay(); return addDaysStr(s, -((dow + 6) % 7)); }
export function fmtDMs(s) { return s.slice(8, 10) + '/' + s.slice(5, 7); }
