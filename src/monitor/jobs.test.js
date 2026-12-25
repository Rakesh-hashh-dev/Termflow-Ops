import { expect, it } from 'vitest';
import { STATIONS } from '../data/campus.js';
import { JOBS, board, clock, describe as inWords, headline, minutesOf, nextStart, notes, span, stateOf, urgent } from './jobs.js';
import { SAMPLES, readSample } from './sample.js';

const at = text => Date.parse(`2026-12-26T${text}Z`);
const job = (schedule, last, more) => ({ jobname: 'x', schedule, active: true, status: 'succeeded', last_run: new Date(last).toISOString(), ...more });
const REMINDERS = '*/5 1-17 * * *';

it('finds the next start of every kind of schedule in use', () => {
  expect(nextStart('* * * * *', at('10:00:03'))).toBe(at('10:01:00'));
  expect(nextStart('*/15 * * * *', at('10:15:00'))).toBe(at('10:30:00'));
  expect(nextStart('17 */6 * * *', at('06:17:01'))).toBe(at('12:17:00'));
  expect(nextStart(REMINDERS, at('17:55:01'))).toBe(at('01:00:00') + 86_400_000);
  expect(nextStart('0 9 * * 1', at('10:00:00'))).toBeNull();
  expect(nextStart('nonsense', at('10:00:00'))).toBeNull();
});
it('says schedules in words, in Indian time', () => {
  expect(['* * * * *', '*/10 * * * *', REMINDERS, '17 */6 * * *', '0 9 * * 1'].map(inWords))
    .toEqual(['Every minute', 'Every 10 minutes', 'Every 5 minutes, 6:30 to 23:25', 'Every 6 hours', 'Timer: 0 9 * * 1 (UTC)']);
  expect([clock(at('18:35:00')), minutesOf(at('18:35:00'))]).toEqual(['0:05', 5]);
  expect([span(0), span(59 * 60_000), span(60 * 60_000), span(50 * 3_600_000)]).toEqual(['0 min', '59 min', '1 hour', '2 days']);
});
it.each([
  ['10:01:30', 'good', 'Started on time'],
  ['10:05:00', 'warn', 'Late by 4 min'],
  ['10:21:00', 'warn', 'Late by 20 min'],
  ['10:22:00', 'bad', 'Missing for 21 min'],
])('judges an every-minute job at %s', (now, lamp, text) => {
  expect(stateOf(job('* * * * *', at('10:00:02')), at(now))).toEqual({ lamp, text });
});
it('lets the reminders rest at night and start again in the morning', () => {
  const last = at('17:55:02');
  for (const now of ['18:30:00', '23:59:00']) expect(stateOf(job(REMINDERS, last), at(now)).lamp).toBe('good');
  const morning = 86_400_000;
  expect(stateOf(job(REMINDERS, last), at('01:01:00') + morning).lamp).toBe('good');
  expect(stateOf(job(REMINDERS, last), at('01:10:00') + morning)).toEqual({ lamp: 'warn', text: 'Late by 10 min' });
});
it('tells the other states apart', () => {
  const now = at('10:00:30'), last = at('10:00:00');
  const text = more => stateOf(job('* * * * *', last, more), now).text;
  expect([text({ active: false }), text({ last_run: null }), text({ status: 'failed' }), text({ status: 'running' }), text({ status: null })])
    .toEqual(['Paused', 'Never started', 'Timer reports a failure', 'Started on time', 'Not known']);
});
it('goes grey without a fresh reading instead of staying green', async () => {
  const now = at('10:00:30'), rows = await readSample('fine', now);
  const lamps = (reading, when) => [...new Set(board(reading, when).map(j => j.lamp))];
  expect(lamps({ rows, at: now }, now)).toEqual(['good']);
  expect(lamps({ rows, at: now }, now + 200_000)).toEqual(['off']);
  expect(lamps({ rows: [], at: now }, now)).toEqual(['off']);
  expect(lamps(null, now)).toEqual(['off']);
});
it('notices a job that is missing from the list, and shows one it doesn’t know', async () => {
  const now = at('10:00:30'), rows = await readSample('fine', now);
  const some = board({ rows: [...rows.slice(1), job('* * * * *', now, { jobname: 'new-job' })], at: now }, now);
  expect(some.find(j => j.id === 'dispatch')).toMatchObject({ lamp: 'bad', text: 'Not reported' });
  expect(some.at(-1)).toMatchObject({ id: 'new-job', at: 'tower', lamp: 'good' });
});
it('puts every job in a building and never claims that a job worked', async () => {
  for (const { at: place } of Object.values(JOBS)) expect(STATIONS[place]).toBeDefined();
  for (const { id, silent } of SAMPLES) for (let minute = 3; minute < 1440; minute += 37) {
    const now = at('00:00:20') + minute * 60_000;
    const jobs = board(silent ? null : { rows: await readSample(id, now), at: now }, now);
    const said = JSON.stringify([jobs.map(j => [j.text, j.did, j.day]), headline(jobs), notes(jobs)]);
    expect(said).not.toMatch(/\b(works?|worked|working|fine|healthy|ok)\b/i);
    expect(headline(jobs).lamp, `${id} at ${clock(now)}`).toBe({ fine: 'good', late: 'warn', stopped: 'bad', failed: 'bad', broken: 'bad', unheard: 'warn', timers: 'good', silent: 'off' }[id]);
  }
});
it('puts the worst first and keeps the order inside each group', () => {
  const jobs = ['good', 'off', 'warn', 'bad', 'good', 'warn', 'bad'].map((lamp, id) => ({ id, lamp }));
  expect(urgent(jobs).map(j => j.id)).toEqual([3, 6, 2, 5, 1, 0, 4]);
  expect(jobs.map(j => j.id)).toEqual([0, 1, 2, 3, 4, 5, 6]);
});
it('says when a late or missing job should have started, and only then', async () => {
  const now = at('10:00:30'), rows = await readSample('fine', now);
  const due = (more, when = now) => board({ rows: [{ ...rows[0], ...more }, ...rows.slice(1)], at: when }, when)[0].due;
  expect(due({ last_run: new Date(at('09:50:02')).toISOString() })).toBe(at('09:51:00'));
  expect(due({ last_run: new Date(at('09:00:02')).toISOString() })).toBe(at('09:01:00'));
  expect(due({})).toBeNull();
  const old = new Date(at('09:00:02')).toISOString();
  for (const more of [{ active: false }, { last_run: null }, { status: 'failed' }, { status: null }, { schedule: '0 9 * * 1' }])
    expect(due({ last_run: old, ...more })).toBeNull();
  expect(board({ rows, at: now }, now + 200_000)[0].due).toBeNull();
});
it('never mistakes a start in progress or a failure for a job that never started', () => {
  const now = at('09:00:30');
  const row = extra => ({ jobname: 'termflow-dispatch', schedule: '* * * * *', active: true, last_run: null, ...extra });
  expect(stateOf(row({ status: 'failed' }), now)).toEqual({ lamp: 'bad', text: 'Timer reports a failure' });
  expect(stateOf(row({ status: 'starting' }), now)).toEqual({ lamp: 'off', text: 'Starting now' });
  expect(stateOf(row({ status: null }), now)).toEqual({ lamp: 'warn', text: 'Never started' });
  const good = { lamp: 'good', text: 'Started on time' };
  expect(headline([good, { lamp: 'off', text: 'Starting now' }])).toEqual({ lamp: 'good', text: '1 of 2 jobs started on time, 1 starting now' });
});
