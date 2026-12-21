import { IntervalTree } from './structures/intervalTree.js';
import { SegmentTree } from './structures/segmentTree.js';
import { UnionTree } from './structures/unionTree.js';

export const DAY = 24 * 60;

// Edit to match your block.
export const ROOMS = [
  { id: 'SH1', name: 'Seminar Hall 1', capacity: 120 },
  { id: 'SH2', name: 'Seminar Hall 2', capacity: 80 },
  { id: 'CR1', name: 'Conference Room', capacity: 30 },
];

export const clock = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export class BookingSystem {
  #days = new Map();
  #byId = new Map();
  #nextId = 1;

  constructor(saved = []) {
    for (const b of saved) this.book(b, b.id);
  }

  #day(date) {
    let day = this.#days.get(date);
    if (!day) {
      day = {
        rooms: new Map(ROOMS.map((r) => [r.id, new IntervalTree()])),
        people: new SegmentTree(DAY),
        power: new UnionTree(DAY),
      };
      this.#days.set(date, day);
    }
    return day;
  }

  book({ date, roomId, title, people, start, end }, id = this.#nextId) {
    const room = ROOMS.find((r) => r.id === roomId);
    title = String(title ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Choose a date.');
    if (!room) return fail('Choose a room.');
    if (!title) return fail('Enter an event name.');
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > DAY)
      return fail('Enter a start and end time.');
    if (start >= end) return fail('The end time must be after the start time.');
    if (!Number.isInteger(people) || people < 1) return fail('Enter the number of people.');
    if (people > room.capacity) return fail(`${room.name} holds ${room.capacity} people.`);

    const day = this.#day(date);
    const clash = day.rooms.get(roomId).findOverlap(start, end);
    if (clash) {
      const other = this.#byId.get(clash.id);
      return fail(`Clash: "${other.title}" has ${room.name} from ${clock(other.start)} to ${clock(other.end)}.`);
    }

    const booking = { id, date, roomId, title, people, start, end };
    day.rooms.get(roomId).insert(start, end, id);
    day.people.add(start, end, people);
    day.power.add(start, end);
    this.#byId.set(id, booking);
    this.#nextId = Math.max(this.#nextId, id + 1);
    return { ok: true, booking };
  }

  cancel(id) {
    const b = this.#byId.get(id);
    if (!b) return false;
    const day = this.#day(b.date);
    day.rooms.get(b.roomId).remove(b.start, id);
    day.people.add(b.start, b.end, -b.people);
    day.power.remove(b.start, b.end);
    this.#byId.delete(id);
    return true;
  }

  peopleAt(date, minute) { return this.#day(date).people.valueAt(minute); }
  peak(date) { return this.#day(date).people.max(); }
  powerMinutes(date) { return this.#day(date).power.coveredLength(); }

  all() { return [...this.#byId.values()]; }
  onDate(date) {
    return this.all().filter((b) => b.date === date).sort((a, b) => a.start - b.start);
  }
}

export const standIns = () => ({
  'Interval tree': IntervalTree.isStandIn,
  'Segment tree': SegmentTree.isStandIn,
  'Union tree': UnionTree.isStandIn,
});

function fail(error) {
  return { ok: false, error };
}
