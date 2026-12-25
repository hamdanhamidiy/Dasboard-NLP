import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../src/lib/data.ts';
import { analyse } from '../src/lib/text.ts';

test('jumlah data konsisten', () => {
  assert.equal(d.TOTAL, 4840); assert.equal(d.TEST, 968); assert.equal(d.TRAIN, 3872);
  assert.equal(d.EXPERIMENTS.length, 26);
});
test('matriks cocok dengan akurasi Exp 26', () => {
  const s = d.scores(d.MATRIX);
  assert.equal(s.correct, 844);
  assert.equal(s.correct, d.correctOf(d.EXPERIMENTS[25]));
  assert.equal(s.accuracy.toFixed(4), d.EXPERIMENTS[25].accuracy.toFixed(4));
});
test('setiap akurasi adalah kelipatan 1/968 dan sama dengan recall weighted', () => {
  for (const e of d.EXPERIMENTS) {
    assert.ok(Math.abs(d.correctOf(e) / d.TEST - e.accuracy) < 6e-5, `Exp ${e.id}`);
    assert.equal(e.accuracy, e.recall);
  }
});
test('temuan yang dikutip di halaman', () => {
  assert.equal(d.BELOW_BASELINE.length, 9);
  assert.equal(d.SMOTE_PAIRS.length, 6);
  assert.equal(d.SMOTE_PAIRS.filter((p) => p.delta < 0).length, 5);
});
test('analisis teks', () => {
  assert.equal(analyse('Net sales fell by 10.5%').label, 'neg');
  assert.equal(analyse('The group supplies equipment').label, 'neu'); // "up" di dalam "group" tidak dihitung
  assert.equal(analyse('There was no growth').label, 'neg');
  assert.equal(analyse('').label, 'neu');
  assert.ok(!analyse('Profit is up').kept.includes('up'));
});
