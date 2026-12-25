import { expect, it } from 'vitest';
import { JOBS, board, headline, stateOf } from './jobs.js';
import { dayOf, didOf, endOf } from './results.js';
import { readSample } from './sample.js';

const at = text => Date.parse(`2026-12-26T${text}Z`);
const done = (counts, more) => ({ outcome: 'done', counts, note: null, runs: 0, failures: 0, totals: {}, ...more });
const row = (schedule, last, ended, more) => ({
  jobname: 'termflow-dispatch', schedule, active: true, status: 'succeeded', last_run: new Date(last).toISOString(),
  result: done({ delivered: 1 }, { finished_at: new Date(ended).toISOString(), ...more }),
});

it('says what each job did, and when that was nothing', () => {
  expect(didOf('dispatch', done({ delivered: 1 }))).toBe('1 push sent');
  expect(didOf('class-reminders', done({ created: 12 }))).toBe('12 notices written');
  expect(didOf('schedule-diff', done({ created: 3, restored: 2 }))).toBe('5 notices written');
  expect(didOf('dispatch-scheduled-pushes', done({ fired: 1, broadcastsFired: 1 }))).toBe('2 planned messages passed on');
  for (const id of Object.keys(JOBS)) expect(didOf(id, done({})), id).toMatch(/^(Nothing|No) /);
  expect(didOf('new-job', done({ made: 4 }))).toBeNull();
});
it('tells a good end from a bad one', () => {
  expect(endOf('dispatch', done({}))).toEqual({ lamp: 'good', text: 'Finished' });
  expect(endOf('dispatch', { outcome: 'failed', counts: {} })).toEqual({ lamp: 'bad', text: 'Last run failed' });
  expect(endOf('class-reminders', done({ created: 5, partsFailed: 1 })).lamp).toBe('warn');
  expect(endOf('health-monitor', done({ found: 1 }))).toEqual({ lamp: 'warn', text: '1 problem found' });
  expect(endOf('apply-scheduled-config', done({ applied: 1, failed: 1 })).lamp).toBe('warn');
  expect(endOf('dispatch', { outcome: 'skipped', note: 'dispatch disabled by admin kill-switch' })).toEqual({ lamp: 'warn', text: 'Pushes are switched off by an admin' });
  expect(endOf('dispatch', { outcome: 'skipped', note: 'something new' })).toEqual({ lamp: 'warn', text: 'Last run was skipped' });
  expect(endOf('dispatch', {}).lamp).toBe('warn');
});
it('leaves a few unreachable phones alone, but not many', () => {
  expect(endOf('dispatch', done({ delivered: 0, failed: 2 })).lamp).toBe('good');
  expect(endOf('dispatch', done({ delivered: 200, failed: 12 })).lamp).toBe('good');
  expect(endOf('dispatch', done({ delivered: 3, failed: 240 }))).toEqual({ lamp: 'warn', text: '240 pushes couldn’t be sent' });
});
it('adds up a day, without counting the same problem twice', () => {
  expect(dayOf('dispatch', done({}, { runs: 1440, failures: 2, totals: { delivered: 640 } }))).toBe('640 pushes sent in 1440 runs, 2 failed');
  expect(dayOf('health-monitor', done({}, { runs: 96, totals: { found: 40 } }))).toBe('96 runs, none failed');
  expect(dayOf('dispatch', done({}))).toBeNull();
});
it('notices a run that never says how it ended, and lets the night rest', () => {
  const every = '* * * * *', now = at('10:10:30');
  expect(stateOf(row(every, now - 30_000, at('10:04:00')), now).text).toBe('Finished');
  expect(stateOf(row(every, now - 30_000, at('10:00:04')), now)).toEqual({ lamp: 'warn', text: 'No result for 10 min' });
  const reminders = '*/5 1-17 * * *', night = at('17:55:06');
  expect(stateOf(row(reminders, at('17:55:01'), night), at('23:30:00')).text).toBe('Finished');
  // The morning's first run is under way: last night's result still stands.
  expect(stateOf(row(reminders, at('01:00:01') + 86_400_000, night), at('01:00:05') + 86_400_000).text).toBe('Finished');
});
it('lets trouble with the timer win over an old good result', () => {
  const now = at('11:00:00');
  expect(stateOf(row('* * * * *', at('10:00:01'), at('10:00:04')), now)).toMatchObject({ lamp: 'bad', text: 'Missing for 59 min' });
  expect(stateOf({ ...row('* * * * *', now, now), active: false }, now).text).toBe('Paused');
});
it('says "finished" only when every job said so', async () => {
  const now = at('10:00:30'), rows = await readSample('fine', now);
  const says = list => headline(board({ rows: list, at: now }, now)).text;
  expect(says(rows)).toBe('All 7 jobs finished their last run');
  expect(says([{ ...rows[0], result: null }, ...rows.slice(1)])).toBe('All 7 jobs started on time');
  expect(says(await readSample('timers', now))).toBe('All 7 jobs started on time');
  expect(says(await readSample('unheard', now))).toBe('Push delivery: no result for 25 min');
});
