import { ROUTES } from '../data/campus.js';

export const toMinutes = clock => { const [h, m] = clock.split(':').map(Number); return h * 60 + m; };
export const toClock = minutes => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

export const lengthOf = steps => steps.reduce((sum, step) => sum + step.secs, 0);
export const startOf = (steps, index) => lengthOf(steps.slice(0, index));

// Which step is on screen at `time` seconds, and how far through it we are (0 to 1).
export function locate(steps, time) {
  let left = Math.max(0, time);
  for (let index = 0; index < steps.length; index++) {
    if (left < steps[index].secs) return { index, progress: left / steps[index].secs };
    left -= steps[index].secs;
  }
  return { index: steps.length - 1, progress: 1 };
}

// The campus clock holds during a step, then runs to the next step's time at its end.
const HOLD = 0.7;
export function clockAt(steps, { index, progress }) {
  const now = toMinutes(steps[index].at);
  const next = steps[index + 1];
  if (!next) return now;
  return Math.floor(now + Math.max(0, (progress - HOLD) / (1 - HOLD)) * (toMinutes(next.at) - now) + 1e-6);
}

// The moment in a story when the campus clock shows `minutes`: clockAt the other way round.
export function timeAt(steps, minutes) {
  const index = steps.findLastIndex(step => toMinutes(step.at) <= minutes);
  if (index < 0) return 0;
  const now = toMinutes(steps[index].at);
  // Several steps can share a minute; the first one opens it.
  if (now === minutes) return startOf(steps, steps.findIndex(step => step.at === steps[index].at));
  const next = steps[index + 1];
  if (!next) return lengthOf(steps);
  return startOf(steps, index) + steps[index].secs * (HOLD + (1 - HOLD) * (minutes - now) / (toMinutes(next.at) - now));
}

// Changes that last beyond their own step: the edited sheet, waiting letters, troubles.
export function lasting(steps, { index, progress }) {
  const state = { sheet: null, pile: 0, trouble: {} };
  for (let i = 0; i <= index; i++) {
    const step = steps[i];
    const past = i < index;
    if (step.sheet && (past || progress > 0.35)) state.sheet = step.sheet;
    if (step.pile) state.pile = past ? step.count : Math.min(step.count, Math.max(0, Math.floor((progress - 0.4) / 0.04)));
    for (const id of step.fixed ?? []) delete state.trouble[id];
    if (step.trouble) Object.assign(state.trouble, step.trouble);
  }
  return state;
}

// 'a>b' is a road on the map, or the same road walked back; 'a>b>c' joins two of them.
export function pathOf(route) {
  const stops = route.split('>');
  const points = [];
  for (let i = 1; i < stops.length; i++) {
    const leg = ROUTES[`${stops[i - 1]}>${stops[i]}`] ?? ROUTES[`${stops[i]}>${stops[i - 1]}`]?.toReversed();
    if (!leg) throw new Error(`No road for ${stops[i - 1]}>${stops[i]}`);
    points.push(...(points.length ? leg.slice(1) : leg));
  }
  return points;
}

export function pointAlong(path, share) {
  const legs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let left = Math.min(1, Math.max(0, share)) * legs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i] || i === legs.length - 1) {
      const f = legs[i] ? Math.min(1, left / legs[i]) : 0;
      const [a, b] = [path[i], path[i + 1]];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    left -= legs[i];
  }
  return path[0];
}

// The last letter arrives before the step ends, so that its result can be seen.
const PACE = 1.3;
const gapOf = count => Math.min(0.05, 0.6 / count);
const firstArrival = count => (1 - (count - 1) * gapOf(count)) / PACE;

// Where letter n of `count` is at this point of a step, or null when it isn't on the road.
export function letterAt(progress, n, count) {
  const gap = gapOf(count);
  const share = (progress * PACE - n * gap) / (1 - (count - 1) * gap);
  return share > 0 && share < 1 ? share : null;
}

// 'delivered' | 'waiting' | 'inbox' | 'updated' | null for one phone.
export function phoneState(step, progress, phone) {
  for (const [state, phones] of Object.entries(step.lit ?? {})) if (phones.includes(phone)) return state;
  for (const [state, phones] of Object.entries(step.lights ?? {})) {
    if (!phones.includes(phone)) continue;
    const all = Object.values(step.lights).flat().sort((a, b) => a - b);
    // With letters on the road, the first phone waits for the first letter to arrive.
    const first = step.route ? firstArrival(step.count) : 0.12;
    return progress > first + all.indexOf(phone) * Math.min(0.045, (0.95 - first) / all.length) ? state : null;
  }
  return null;
}
