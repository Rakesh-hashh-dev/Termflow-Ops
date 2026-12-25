import { afterEach, expect, it, vi } from 'vitest';
import { readTimers } from './readTimers.js';

const BASE = 'https://example.supabase.co';
const row = { jobname: 'health-monitor', schedule: '*/15 * * * *', active: true, last_run: '2026-12-26T00:00:00Z', status: 'succeeded' };
const answer = (status, body) => new Response(JSON.stringify(body), { status });
const answers = (...list) => vi.stubGlobal('fetch', vi.fn(async () => list.shift()));
const token = async () => 'token';
afterEach(() => vi.unstubAllGlobals());

it('asks as the signed-in person and only for the timers', async () => {
  answers(answer(200, [{ ...row, message: 'left out' }]));
  expect(await readTimers(BASE, 'anon', token)).toEqual([row]);
  const [url, options] = fetch.mock.calls[0];
  expect(String(url)).toBe(BASE + '/rest/v1/rpc/get_cron_health');
  expect(options.headers).toMatchObject({ apikey: 'anon', Authorization: 'Bearer token' });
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
