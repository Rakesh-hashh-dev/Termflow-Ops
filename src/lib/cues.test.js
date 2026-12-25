import { expect, it } from 'vitest';
import { FLOWS } from '../data/workflows.js';
import { cuesOf, due } from './cues.js';

const steps = [{ ring: true, route: 'a>b', lights: { delivered: [1] } }, { trouble: { print: 'down' } }];

it('plays each sound of a step once, at its moment', () => {
  const heard = [];
  let before = null;
  for (let p = 0; p <= 1; p += 0.01) { const now = { index: 0, progress: p }; heard.push(...due(steps, before, now)); before = now; }
  expect(heard).toEqual(['bell', 'paper', 'push']);
});
it('starts again on a new step or after going back', () => {
  expect(due(steps, { index: 0, progress: 0.99 }, { index: 1, progress: 0.01 })).toEqual(['trouble']);
  expect(due(steps, { index: 0, progress: 0.9 }, { index: 0, progress: 0.02 })).toEqual(['bell']);
});
it('has a sound for the start of every step in every story', () => {
  for (const flow of FLOWS) for (const run of flow.runs) for (const step of run.steps) expect(cuesOf(step)[0][0]).toBe(0);
});
