export function fmt1(n) { return (Math.round(n * 10) / 10).toFixed(1).replace('.', ','); }

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export function fmtMoney(cents, currency) {
  if (!currency || currency === 'BRL') return BRL.format(cents / 100);
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100);
}

// "1.234,56", "-45,9", "R$ 10", "10.5" -> centavos (inteiro). null se inválido.
export function parseMoney(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) : null;
  let s = String(v == null ? '' : v).replace(/R\$|\s/g, '');
  if (!s) return null;
  const neg = /^-|^\(.*\)$/.test(s);
  s = s.replace(/^[-+(]|\)$/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const c = Math.round(parseFloat(s) * 100);
  return neg ? -c : c;
}
