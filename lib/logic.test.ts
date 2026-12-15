import test from 'node:test';
import assert from 'node:assert/strict';
import { norm, prefixDistance, indexDoc, search, prerequisites, findCycle, crossings } from './logic.ts';

test('norm strips Vietnamese marks and symbols', () => {
  assert.equal(norm('Đa Vũ Trụ: Thunderbolts*'), 'da vu tru thunderbolts');
});

test('prefixDistance: half-typed, typos, swapped letters', () => {
  assert.equal(prefixDistance('aveng', 'avengers'), 0);
  assert.equal(prefixDistance('avangers', 'avengers'), 1);
  assert.equal(prefixDistance('thro', 'thor'), 1);
});

test('search: tolerates typos, needs every word, never guesses numbers', () => {
  const ix = ['Iron Man', 'Iron Man 2', 'Iron Man 3', 'Thor', 'Doctor Strange'].map((x) => indexDoc(x, [[x, 3]]));
  assert.equal(search(ix, 'iron man')[0], 'Iron Man');
  assert.deepEqual(search(ix, 'iron man 3'), ['Iron Man 3']);
  assert.deepEqual(search(ix, 'docter strnage'), ['Doctor Strange']);
  assert.equal(search(ix, 'ironman')[0], 'Iron Man');
  assert.deepEqual(search(ix, 'iron thor'), []);
  assert.deepEqual(search(ix, '  '), []);
});

type Node = { id: string; release: string; links: { to: string; strength: string }[] };
const T = (id: string, release: string, links: [string, string][] = []): [string, Node] => [id, { id, release, links: links.map(([to, strength]) => ({ to, strength })) }];

test('prerequisites: follows must links through several steps, oldest first', () => {
  const m = new Map([T('a', '2008'), T('b', '2010', [['a', 'must']]), T('x', '2009'), T('c', '2012', [['b', 'must'], ['x', 'nice']])]);
  assert.deepEqual(prerequisites(m, 'c').map((t) => t.id), ['a', 'b']);
});

test('findCycle', () => {
  assert.equal(findCycle(new Map([T('a', '1'), T('b', '2', [['a', 'must']])])), null);
  assert.deepEqual(findCycle(new Map([T('a', '1', [['b', 'nice']]), T('b', '2', [['a', 'must']])])), ['a', 'b', 'a']);
});

test('crossings only lists characters outside their home universe', () => {
  const chars = new Map([['p', { id: 'p', universe: 'raimi' }], ['q', { id: 'q', universe: '616' }]]);
  const r = crossings([{ id: 't', universe: '616', cast: [{ c: 'p' }, { c: 'q' }] }], chars);
  assert.deepEqual(r.map((x) => [x.char.id, x.from, x.to]), [['p', 'raimi', '616']]);
});

test('typing a title without spaces puts the exact name before suffixed ones', () => {
  const ix = ['Iron Man (1994)', 'Iron Man 2', 'Iron Man'].map((n) => indexDoc(n, [[n, 4]]));
  assert.equal(search(ix, 'ironman')[0], 'Iron Man');
});

