// Random operations on each structure, checked against brute force.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IntervalTree } from '../js/structures/intervalTree.js';
import { SegmentTree } from '../js/structures/segmentTree.js';
import { UnionTree } from '../js/structures/unionTree.js';

let seed = 1;
const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
const range = (size) => {
  const l = random(size);
  return [l, l + 1 + random(size - l)];
};

test('interval tree matches brute force', () => {
  for (const size of [8, 100, 1440]) {
    const tree = new IntervalTree();
    const items = [];
    for (let step = 0; step < 2000; step++) {
      if (items.length && random(3) === 0) {
        const [gone] = items.splice(random(items.length), 1);
        assert.equal(tree.remove(gone.start, gone.id), true);
        assert.equal(tree.remove(gone.start, gone.id), false);
      } else {
        const [start, end] = range(size);
        tree.insert(start, end, step);
        items.push({ start, end, id: step });
      }
      const [l, r] = range(size);
      const hits = items.filter((x) => x.start < r && l < x.end).map((x) => x.id);
      const found = tree.findOverlap(l, r);
      if (hits.length) assert.ok(found && hits.includes(found.id), `missed [${l}, ${r})`);
      else assert.equal(found, null);
    }
  }
});

test('segment tree matches brute force, including max', () => {
  for (const size of [1, 7, 1440]) {
    const tree = new SegmentTree(size);
    const values = new Array(size).fill(0);
    const live = [];
    for (let step = 0; step < 1000; step++) {
      const undo = live.length && random(3) === 0;
      const [l, r, n] = undo ? live.splice(random(live.length), 1)[0] : [...range(size), 1 + random(50)];
      if (!undo) live.push([l, r, n]);
      const delta = undo ? -n : n;
      tree.add(l, r, delta);
      for (let i = l; i < r; i++) values[i] += delta;
      const t = random(size);
      assert.equal(tree.valueAt(t), values[t]);
      assert.equal(tree.max(), Math.max(...values));
    }
  }
});

test('union tree matches brute force', () => {
  for (const size of [1, 7, 1440]) {
    const tree = new UnionTree(size);
    const live = [];
    for (let step = 0; step < 1000; step++) {
      if (live.length && random(2) === 0) {
        tree.remove(...live.splice(random(live.length), 1)[0]);
      } else {
        const r = range(size);
        live.push(r);
        tree.add(...r);
      }
      const covered = new Set();
      for (const [l, r] of live) for (let i = l; i < r; i++) covered.add(i);
      assert.equal(tree.coveredLength(), covered.size);
    }
  }
});
