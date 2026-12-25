import { afterEach, expect, it, vi } from 'vitest';
import { readTimers } from './readTimers.js';

const BASE = 'https://example.supabase.co';
const row = { jobname: 'health-monitor', schedule: '*/15 * * * *', active: true, last_run: '2026-12-26T00:00:00Z', status: 'succeeded' };
const answer = (status, body) => new Response(JSON.stringify(body), { status });
// The timers get these answers in turn. The results are not there, unless a test gives them.
const answers = (...list) => withResults(() => answer(404, {}), ...list);
const withResults = (results, ...list) =>
  vi.stubGlobal('fetch', vi.fn(async url => (String(url).endsWith('get_job_results') ? results() : list.shift())));
const token = async () => 'token';
afterEach(() => vi.unstubAllGlobals());

it('asks as the signed-in person and only for the timers and the results', async () => {
  answers(answer(200, [{ ...row, message: 'left out' }]));
  expect(await readTimers(BASE, 'anon', token)).toEqual([row]);
  expect(fetch.mock.calls.map(([url]) => String(url))).toEqual([BASE + '/rest/v1/rpc/get_cron_health', BASE + '/rest/v1/rpc/get_job_results']);
  for (const [, options] of fetch.mock.calls) expect(options.headers).toMatchObject({ apikey: 'anon', Authorization: 'Bearer token' });
});
it('tries once more with a fresh token', async () => {
  answers(answer(401, {}), answer(200, [row]));
  const getToken = vi.fn(token);
  expect(await readTimers(BASE, 'anon', getToken)).toHaveLength(1);
  expect(getToken).toHaveBeenLastCalledWith({ skipCache: true });
});
it('tells a refused person apart from a missing answer', async () => {
  answers(answer(403, {}));
  await expect(readTimers(BASE, 'anon', token)).rejects.toThrow('Admin access required');
  answers(answer(401, {}), answer(401, {}));
  await expect(readTimers(BASE, 'anon', token)).rejects.toThrow('No reading');
  answers(answer(500, {}));
  await expect(readTimers(BASE, 'anon', token)).rejects.toThrow('No reading');
});
it('puts each result next to its timer', async () => {
  const end = { outcome: 'done', counts: { found: 0 } };
  withResults(() => answer(200, [{ job: 'dispatch', ...end }]), answer(200, [{ ...row, jobname: 'termflow-dispatch' }, row]));
  expect((await readTimers(BASE, 'anon', token)).map(r => r.result)).toEqual([end, null]);
});
it('keeps the timers when the results don’t come', async () => {
  for (const results of [() => answer(404, {}), () => answer(500, {}), () => answer(403, {}), () => { throw new TypeError('offline'); }]) {
    withResults(results, answer(200, [row]));
    expect(await readTimers(BASE, 'anon', token)).toEqual([row]);
  }
});
