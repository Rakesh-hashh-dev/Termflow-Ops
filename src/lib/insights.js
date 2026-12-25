import { toMinutes } from './timeline.js';
import { STATIONS } from '../data/campus.js';
import { RESULTS } from '../data/results.js';
import { WORKFLOWS } from '../data/workflows.js';
export const service = (id) =>
  ({
    desk: 'schedule-diff / reminders',
    health: 'health-monitor',
    post: 'dispatch',
    records: 'PostgreSQL',
    hostel: 'Student app',
  })[id] ?? STATIONS[id].tech;
export const stops = (s) => [...new Set([s.where, ...(s.route?.split('>') ?? []), ...(s.ring ? ['tower'] : [])])];

// Use actual directed story paths, not every road in the physical campus.
export function linksFor(steps) {
  const edges = new Map();
  for (const s of steps) {
    const path = s.route?.split('>') ?? [];
    const add = (a, b) => edges.set(a + '>' + b, [a, b]);
    for (let i = 1; i < path.length; i++) add(path[i - 1], path[i]);
    if (s.ring) {
      if (path.includes('post')) add('tower', 'post');
      else if (['desk', 'health', 'post'].includes(s.where)) add('tower', s.where);
      else if (s.where === 'tower' && !s.whole) add('tower', 'admin');
    }
  }
  return [...edges.values()];
}
const all = WORKFLOWS.flatMap((f) => f.runs.flatMap((r) => r.steps));
export const network = linksFor(all);
export function related(id) {
  return {
    inputs: network.filter(([, b]) => b === id).map(([a]) => a),
    outputs: network.filter(([a]) => a === id).map(([, b]) => b),
    flows: WORKFLOWS.filter((f) => f.runs.some((r) => r.steps.some((s) => stops(s).includes(id)))),
  };
}
export function metrics(step) {
  return Object.entries(step.lights ?? {})
    .filter(([, ids]) => ids.length)
    .map(([id, ids]) => [RESULTS[id].name, ids.length, RESULTS[id].colour]);
}
export function report(run) {
  const counts = {};
  for (const s of run.steps) if (s.result) counts[s.result] = (counts[s.result] ?? 0) + 1;
  return Object.keys(counts).length
    ? Object.entries(counts).map(([id, n]) => [RESULTS[id].name, n, RESULTS[id].colour])
    : metrics(run.steps.at(-1));
}
// Two runs share the campus clock. At a tied timestamp align events by their ordinal.
export function aligned(run, index, other, ended) {
  if (ended) return other.steps.length - 1;
  const at = run.steps[index].at;
  const ordinal = run.steps.slice(0, index).filter((s) => s.at === at).length;
  const first = other.steps.findIndex((s) => s.at === at);
  if (first < 0) return other.steps.findLastIndex((s) => toMinutes(s.at) < toMinutes(at));
  return Math.min(
    first + ordinal,
    other.steps.findLastIndex((s) => s.at === at),
  );
}
