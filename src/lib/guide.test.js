import { expect, it } from 'vitest';
import { directory, challenge, exercises, markdown } from './guide.js';
import { readLink, readSettings, writeLink } from './link.js';
import { lasting } from './timeline.js';
import { healthCheck } from '../data/healthCheck.js';

it('finds buildings by technical service and workflows by scenario', () => {
  expect(directory('dispatch')[0].id).toBe('post');
  expect(directory('slow first')[0].flow).toBe(healthCheck);
});
it('restores shared options and compares the intended run', () => {
  const search =
    '?flow=health-check&run=outage&step=2&look=mist&xray=1&labels=All&orbit=-17&map=1&phone=1&vs=retry';
  const view = readLink(search);
  expect(writeLink({ ...view, ...readSettings(search, view.flow), look: 'mist' })).toBe(search);
});
it('rejects invalid settings', () => {
  expect(readSettings('?labels=bogus&orbit=999&vs=normal', healthCheck)).toMatchObject({
    mode: 'Contextual',
    angle: 0,
    comparison: '',
  });
});
it('uses all four possible service outcomes', () => {
  expect(exercises.map((_, i) => challenge(i).answer).sort()).toEqual(['partly', 'stops', 'waits', 'works']);
});
it('clears the warning when the retry succeeds', () => {
  const steps = healthCheck.runs[1].steps;
  expect(lasting(steps, { index: 1, progress: 1 }).trouble.print).toBeTruthy();
  expect(lasting(steps, { index: 3, progress: 1 }).trouble.print).toBeUndefined();
});
it('exports the actual failure and a return link', () => {
  const text = markdown(challenge(0), 'https://example.invalid');
  expect(text).toContain('Post office off');
  expect(text).toContain('https://example.invalid');
  expect(text).toContain('Class reminders');
});
