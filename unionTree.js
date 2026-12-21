// FEATURE 3: power and AC run time = length of the UNION of all booked intervals.
// One tree per date, over the minutes of the day.
// STAND-IN: a count per minute, O(size) per operation. Replace it with your union
// tree and set isStandIn to false. Keep the method names and behaviour.
//
// remove(l, r) is only ever called for an interval added earlier.
//
// Suggested design: a segment tree where each node stores
//   count   = intervals covering this whole node (and stored here)
//   covered = the node's full length if count > 0, otherwise the sum of the
//             children's covered (0 at a leaf)
//  - Ask why count never has to be pushed down to the children.
// Target: add and remove in O(log size), coveredLength in O(1).
export class UnionTree {
  static isStandIn = true;
  #count;

  constructor(size) {
    this.#count = new Array(size).fill(0);
  }

  add(l, r) {
    for (let i = l; i < r; i++) this.#count[i]++;
  }

  remove(l, r) {
    for (let i = l; i < r; i++) this.#count[i]--;
  }

  /** Number of minutes covered by at least one interval. */
  coveredLength() {
    return this.#count.filter((c) => c > 0).length;
  }
}
