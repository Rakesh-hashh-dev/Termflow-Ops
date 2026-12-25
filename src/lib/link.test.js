import { expect, it } from 'vitest';
import { breakIt } from '../data/breakIt.js';
import { FLOWS, WORKFLOWS } from '../data/workflows.js';
import { readLink, readLook, writeLink } from './link.js';
import { LOOKS } from './looks.js';

it('round-trips every step of every run', () => {
  for (const flow of FLOWS) for (const run of flow.runs) run.steps.forEach((_, step) => {
    expect(readLink(writeLink({ flow, run, step }))).toEqual({ flow, run, step });
  });
});
it('keeps the buildings that are switched off', () => {
  const run = breakIt.rebuild(['post', 'print']);
  const link = writeLink({ flow: breakIt, run, step: 2 });
  expect(link).toBe('?flow=break-it&off=print-post&step=3');
  expect(readLink(link)).toEqual({ flow: breakIt, run, step: 2 });
  expect(readLink('?flow=break-it&off=nope-print-print').run.off).toEqual(['print']);
});
it('keeps the plain address for the default view', () => {
  expect(writeLink(readLink(''))).toBe('');
});
it.each(['?run=nope', '?step=0', '?step=99', '?step=2.5', '?step=abc', '?flow=x&run=y&step=-1'])('falls back safely for %s', search => {
  const { run, step } = readLink(search);
  expect(run).toBe(WORKFLOWS[0].runs[0]);
  expect(step).toBe(0);
});
it('keeps the weather', () => {
  for (const { id } of LOOKS) expect(readLook(writeLink({ ...readLink(''), look: id }))).toBe(id);
  expect(readLook('?look=nope')).toBe('clear');
});
