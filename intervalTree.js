// FEATURE 1: clash-free booking. One tree per room per date.
// STAND-IN: a plain list, O(n) per search. Replace it with your interval tree
// and set isStandIn to false. Keep the method names and behaviour.
//
// Intervals are half-open [start, end), so 10:00-11:00 and 11:00-12:00 do not clash.
//
// Suggested design: a balanced BST (AVL or red-black) keyed on (start, id),
// where each node also stores maxEnd, the largest end in its subtree.
//  - Keep maxEnd correct after inserts, deletes AND rotations.
//  - findOverlap: ask when the left subtree can be skipped safely.
// Target: insert, remove, findOverlap in O(log n).
export class IntervalTree {
  static isStandIn = true;
  #items = [];

  insert(start, end, id) {
    this.#items.push({ start, end, id });
  }

  /** Removes the interval with this start and id. Returns true if it existed. */
  remove(start, id) {
    const i = this.#items.findIndex((x) => x.start === start && x.id === id);
    if (i < 0) return false;
    this.#items.splice(i, 1);
    return true;
  }

  /** Returns any stored {start, end, id} overlapping [start, end), or null. */
  findOverlap(start, end) {
    return this.#items.find((x) => x.start < end && start < x.end) ?? null;
  }
}
