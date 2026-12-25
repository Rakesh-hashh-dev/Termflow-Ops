import { expect, it } from 'vitest';
import { ROUTES } from '../data/campus.js';
import { pathOf } from './timeline.js';
import { crowdAt, edgeOf, walkOf, whereabouts } from './walk.js';

// Road slabs have square corners, so the longer of the two distances counts.
const away = ([x, z], path) => Math.min(...path.slice(1).map((b, i) => {
  const a = path[i];
  const across = Math.max(0, Math.min(a[0], b[0]) - x, x - Math.max(a[0], b[0]));
  const along = Math.max(0, Math.min(a[1], b[1]) - z, z - Math.max(a[1], b[1]));
  return Math.max(across, along);
}));

it('keeps to one side of a road, around corners too', () => {
  expect(edgeOf([[0, 0], [4, 0], [4, 6]], 0.5)).toEqual([[0, 0.5], [3.5, 0.5], [3.5, 6]]);
  expect(edgeOf([[0, 0], [2, 0], [5, 0]], 0.5)).toEqual([[0, 0.5], [2, 0.5], [5, 0.5]]);
});
it.each(Object.keys(ROUTES))('never leaves the road from %s', route => {
  const walk = walkOf(route);
  const road = pathOf(route);
  for (let t = 0; t < walk.round; t += 0.25) {
    const spot = whereabouts(walk, t);
    // Half the width of a road, see Ground.jsx.
    if (spot) expect(away([spot.x, spot.z], road), `after ${t} s`).toBeLessThan(0.55);
  }
});
it('walks without jumping and only disappears at a door', () => {
  const walk = walkOf('hostel>registrar');
  for (let t = 0; t < walk.round; t += 0.05) {
    const [a, b] = [whereabouts(walk, t), whereabouts(walk, t + 0.05)];
    if (a && b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.1);
    else if (a || b) expect((a ?? b).size).toBeLessThan(0.15);
  }
});
it('has a quiet night, a busy day and fewer people out in the rain', () => {
  expect([0, 400, 600, 1200, 1300, 1440].map(m => crowdAt(m))).toEqual([0, 2, 12, 8, 4, 1]);
  expect(crowdAt(600, 'rain')).toBe(6);
});
