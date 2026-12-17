import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMoney, fmtMoney } from '../src/format.js';
import { applyPanel, frontmatterEnd, sanitizeName, slugify, toggleLineInContent } from '../src/notes.js';

test('parseMoney', () => {
  assert.equal(parseMoney('1.234,56'), 123456);
  assert.equal(parseMoney('-45,9'), -4590);
  assert.equal(parseMoney('R$ 10'), 1000);
  assert.equal(parseMoney('10.5'), 1050);
  assert.equal(parseMoney('1.000'), 100000);
  assert.equal(parseMoney('(12,00)'), -1200);
  assert.equal(parseMoney('abc'), null);
});

test('fmtMoney', () => {
  assert.equal(fmtMoney(123456).replace(/\s/g, ' '), 'R$ 1.234,56');
});

test('applyPanel insere cssclasses e bloco', () => {
  const out = applyPanel('# T\ntexto', 'x-panel', 'x-panel');
  assert.match(out, /cssclasses: \[x-panel\]/);
  assert.match(out, /```x-panel\n```/);
  assert.equal(applyPanel(out, 'x-panel', 'x-panel'), null);
});

test('notas', () => {
  assert.equal(frontmatterEnd(['---', 'a: 1', '---', 'x']), 3);
  assert.equal(sanitizeName(' a/b: c '), 'a b c');
  assert.equal(typeof slugify('Ação X'), 'string');
  assert.equal(toggleLineInContent('- [ ] a', 0, '- [ ] a'), '- [x] a');
});
