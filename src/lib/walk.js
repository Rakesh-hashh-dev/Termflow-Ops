import { pathOf, pointAlong } from './timeline.js';

const PACE = 0.95; // ground units per second
const REST = 5; // seconds inside a building before walking back

// Moves a road sideways, so that people keep to its edge. Roads only turn at right angles.
export function edgeOf(path, side) {
  const out = path.slice(1).map((p, i) => [-Math.sign(p[1] - path[i][1]) * side, Math.sign(p[0] - path[i][0]) * side]);
  return path.map(([x, z], i) => {
    const before = out[i - 1] ?? out[i], after = out[i] ?? before;
    const straight = before[0] === after[0] && before[1] === after[1];
    return straight ? [x + before[0], z + before[1]] : [x + before[0] + after[0], z + before[1] + after[1]];
  });
}

const lengthOf = path => path.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);

export function walkOf(route, side = 0.42) {
  const road = pathOf(route);
  const ways = [road, road.toReversed()].map(way => edgeOf(way, side)).map(path => ({ path, length: lengthOf(path) }));
  return { ways, round: ways.reduce((sum, way) => sum + way.length / PACE + REST, 0) };
}

// Where someone is after `seconds` of going back and forth, or null while they are inside.
export function whereabouts({ ways, round }, seconds) {
  let left = ((seconds % round) + round) % round;
  for (const { path, length } of ways) {
    const walked = left * PACE;
    if (walked < length) {
      const [x, z] = pointAlong(path, walked / length);
      const [x2, z2] = pointAlong(path, Math.min(1, walked / length + 0.01));
      // People step in and out of doors instead of popping up.
      return { x, z, angle: Math.atan2(x2 - x, z2 - z), size: Math.min(1, walked / 0.5, (length - walked) / 0.5) };
    }
    left -= length / PACE + REST;
    if (left < 0) return null;
  }
  return null;
}

// How many people are out at a time of day, of the twelve there are.
const OUT = [[0, 0], [390, 2], [450, 6], [510, 12], [1110, 8], [1260, 4], [1350, 1]];
export const crowdAt = (minutes, look) => {
  const out = OUT.findLast(([from]) => minutes >= from)[1];
  return look === 'rain' ? Math.ceil(out / 2) : out;
};
