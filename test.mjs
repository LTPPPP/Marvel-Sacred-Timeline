import test from 'node:test';
import assert from 'node:assert/strict';
import { norm, prefixDistance, indexDoc, search, prerequisites, findCycle, crossings } from './lib/logic.js';

test('norm bỏ dấu tiếng Việt và ký tự đặc biệt', () => {
  assert.equal(norm('Đa Vũ Trụ: Thunderbolts*'), 'da vu tru thunderbolts');
});

test('prefixDistance: gõ dở, gõ sai, đảo chữ', () => {
  assert.equal(prefixDistance('aveng', 'avengers'), 0);
  assert.equal(prefixDistance('avangers', 'avengers'), 1);
  assert.equal(prefixDistance('thro', 'thor'), 1);
});

test('search: gõ sai vẫn ra, mọi từ phải khớp, số không được đoán', () => {
  const ix = ['Iron Man', 'Iron Man 2', 'Iron Man 3', 'Thor', 'Doctor Strange'].map((x) => indexDoc(x, [[x, 3]]));
  assert.equal(search(ix, 'iron man')[0], 'Iron Man');
  assert.deepEqual(search(ix, 'iron man 3'), ['Iron Man 3']);
  assert.deepEqual(search(ix, 'docter strnage'), ['Doctor Strange']);
  assert.equal(search(ix, 'ironman')[0], 'Iron Man');
  assert.deepEqual(search(ix, 'iron thor'), []);
  assert.deepEqual(search(ix, '  '), []);
});

const T = (id, release, links = []) => [id, { id, release, links: links.map(([to, strength]) => ({ to, strength })) }];

test('prerequisites: đi nhiều đời, chỉ theo must, xếp theo ngày chiếu', () => {
  const m = new Map([T('a', '2008'), T('b', '2010', [['a', 'must']]), T('x', '2009'), T('c', '2012', [['b', 'must'], ['x', 'nice']])]);
  assert.deepEqual(prerequisites(m, 'c').map((t) => t.id), ['a', 'b']);
});

test('findCycle', () => {
  assert.equal(findCycle(new Map([T('a', '1'), T('b', '2', [['a', 'must']])])), null);
  assert.deepEqual(findCycle(new Map([T('a', '1', [['b', 'nice']]), T('b', '2', [['a', 'must']])])), ['a', 'b', 'a']);
});

test('crossings chỉ lấy nhân vật khác vũ trụ gốc', () => {
  const chars = new Map([['p', { id: 'p', universe: 'raimi' }], ['q', { id: 'q', universe: '616' }]]);
  const r = crossings([{ id: 't', universe: '616', cast: [{ c: 'p' }, { c: 'q' }] }], chars);
  assert.deepEqual(r.map((x) => [x.char.id, x.from, x.to]), [['p', 'raimi', '616']]);
});

test('gõ liền tên phim: bản trùng tên đứng trước bản có hậu tố', () => {
  const ix = ['Iron Man (1994)', 'Iron Man 2', 'Iron Man'].map((n) => indexDoc(n, [[n, 4]]));
  assert.equal(search(ix, 'ironman')[0], 'Iron Man');
});

