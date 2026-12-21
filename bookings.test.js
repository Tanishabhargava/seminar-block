import test from 'node:test';
import assert from 'node:assert/strict';
import { BookingSystem } from '../js/bookings.js';

const base = { date: '2027-01-11', roomId: 'SH1', title: 'Talk', people: 50, start: 600, end: 660 };

test('rejects clashes, allows back-to-back and other rooms', () => {
  const s = new BookingSystem();
  assert.ok(s.book(base).ok);
  assert.equal(s.book({ ...base, start: 630, end: 690 }).ok, false);
  assert.ok(s.book({ ...base, start: 660, end: 720 }).ok);
  assert.ok(s.book({ ...base, roomId: 'SH2' }).ok);
});

test('head count, power time and cancelling', () => {
  const s = new BookingSystem();
  const a = s.book(base).booking;
  s.book({ ...base, roomId: 'SH2', people: 20, start: 630, end: 720 });
  assert.equal(s.peopleAt(base.date, 645), 70);
  assert.equal(s.peopleAt(base.date, 660), 20);
  assert.equal(s.peak(base.date), 70);
  assert.equal(s.powerMinutes(base.date), 120);
  s.cancel(a.id);
  assert.equal(s.peopleAt(base.date, 645), 20);
  assert.equal(s.powerMinutes(base.date), 90);
});

test('rejects bad input and reloads saved bookings', () => {
  const s = new BookingSystem();
  assert.equal(s.book({ ...base, people: 500 }).ok, false);
  assert.equal(s.book({ ...base, end: 600 }).ok, false);
  assert.equal(s.book({ ...base, start: NaN }).ok, false);
  s.book(base);
  assert.equal(new BookingSystem(s.all()).book(base).ok, false);
});
