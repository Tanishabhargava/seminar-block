// FEATURE 2: people in the block. One tree per date, over the minutes of the day.
// STAND-IN: a plain array, O(size) per operation. Replace it with your segment
// tree and set isStandIn to false. Keep the method names and behaviour.
//
// add(l, r, delta) adds delta to every minute in [l, r). Cancelling uses -delta.
//
// Suggested design: each node covers a range and stores
//   add  = amount applying to its whole range
//   best = add + the larger of the children's best (just add at a leaf)
//  - add: stop at nodes lying fully inside [l, r); no need to go further down.
//  - valueAt: sum `add` along the path from the root to the leaf.
// Target: add and valueAt in O(log size), max in O(1).
export class SegmentTree {
  static isStandIn = true;
  #values;

  constructor(size) {
    this.#values = new Array(size).fill(0);
  }

  add(l, r, delta) {
    for (let i = l; i < r; i++) this.#values[i] += delta;
  }

  valueAt(t) {
    return this.#values[t];
  }

  /** Largest value anywhere in the day. */
  max() {
    return Math.max(...this.#values);
  }
}
