import { BookingSystem, ROOMS, DAY, clock, standIns } from './bookings.js';

const KEY = 'seminar-block-bookings';
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

function load() {
  try {
    return new BookingSystem(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new BookingSystem();
  }
}
let system = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(system.all()));
  } catch {
    $('message').textContent = 'This browser is not saving bookings.';
  }
}

const minutes = (value) => {
  const [h, m] = value.split(':').map(Number);
  return value ? h * 60 + m : NaN;
};

function render() {
  const date = $('date').value;
  const at = minutes($('moment').value);
  const list = system.onDate(date);

  $('now').textContent = date && !Number.isNaN(at) ? system.peopleAt(date, at) : '–';
  $('peak').textContent = date ? system.peak(date) : '–';
  const on = date ? system.powerMinutes(date) : 0;
  $('power').textContent = `${Math.floor(on / 60)} h ${on % 60} min`;

  $('timeline').replaceChildren(...ROOMS.map((room) => {
    const track = el('div', { className: 'track' });
    for (const b of list.filter((x) => x.roomId === room.id)) {
      const bar = el('span', { className: 'bar', title: `${b.title}, ${clock(b.start)}–${clock(b.end)}` });
      bar.style.left = `${(b.start / DAY) * 100}%`;
      bar.style.width = `${((b.end - b.start) / DAY) * 100}%`;
      track.append(bar);
    }
    return el('div', { className: 'row' }, el('span', { textContent: room.name }), track);
  }));

  $('list').replaceChildren(...list.map((b) => {
    const cancel = el('button', { type: 'button', textContent: 'Cancel' });
    cancel.onclick = () => {
      system = load(); // pick up changes made in other tabs
      system.cancel(b.id);
      save();
      render();
    };
    const room = ROOMS.find((r) => r.id === b.roomId).name;
    return el('li', {},
      el('span', { textContent: `${clock(b.start)}–${clock(b.end)} · ${room} · ${b.title} · ${b.people} people` }),
      cancel);
  }));
  if (!list.length) $('list').append(el('li', { textContent: 'No bookings on this date.' }));
}

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  system = load();
  const result = system.book({
    date: $('date').value,
    roomId: $('room').value,
    title: $('title').value,
    people: Number($('people').value),
    start: minutes($('start').value),
    end: minutes($('end').value),
  });
  $('message').textContent = result.ok ? 'Booked.' : result.error;
  $('message').className = result.ok ? 'ok' : 'error';
  if (result.ok) save();
  render();
});

const now = new Date();
$('date').value = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$('moment').value = clock(now.getHours() * 60 + now.getMinutes());
$('room').append(...ROOMS.map((r) => new Option(`${r.name} (seats ${r.capacity})`, r.id)));

const pending = Object.entries(standIns()).filter(([, s]) => s).map(([name]) => name);
$('standins').textContent = pending.length ? `Still using stand-ins: ${pending.join(', ')}.` : '';

$('date').addEventListener('input', render);
$('moment').addEventListener('input', render);
window.addEventListener('storage', () => { system = load(); render(); });
render();
