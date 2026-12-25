import { expect, test } from 'vitest';
import { aligned, metrics, network, related, report, stops } from './insights.js';
import { FLOWS, WORKFLOWS } from '../data/workflows.js';
import { STATIONS } from '../data/campus.js';
import { nextStart } from '../monitor/jobs.js';
import { readTimers } from '../monitor/readTimers.js';
import { vi } from 'vitest';

test('Tied events compare in order and across single digit hours', () => {
  const run = { steps: ['7:10', '10:05', '10:05'].map((at) => ({ at })) };
  const other = { steps: ['7:20', '9:10', '10:05', '10:05'].map((at) => ({ at })) };
  expect(aligned(run, 0, other, false)).toBe(-1);
  expect(aligned(run, 2, other, false)).toBe(3);
  expect(aligned(run, 1, { steps: other.steps.slice(0, 2) }, false)).toBe(1);
});
test('The timetable report counts actual phone outcomes', () => {
  expect(report(WORKFLOWS[0].runs[0]).map(([, n]) => n)).toEqual([9, 2, 1]);
});
test('Dependencies have real endpoints', () => {
  expect(related('post').outputs).toContain('hostel');
  expect(network.every((pair) => pair.every((id) => STATIONS[id]))).toBe(true);
});
for (const flow of FLOWS)
  test(flow.id + ' has renderable annotations', () => {
    for (const run of flow.runs) {
      expect(() => report(run)).not.toThrow();
      for (const s of run.steps) {
        expect(stops(s).every((id) => STATIONS[id])).toBe(true);
        expect(() => metrics(s)).not.toThrow();
      }
    }
  });
test('Invalid cron intervals are rejected', () => {
  expect(nextStart('*/0 * * * *', Date.now())).toBeNull();
  expect(nextStart('0-80 * * * *', Date.now())).toBeNull();
});
test('A denied RPC cannot become a green timer', async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 403 }));
  vi.stubGlobal('fetch', fetch);
  try {
    await expect(readTimers('https://example.invalid', 'public', async () => null)).rejects.toThrow('Sign-in required');
    expect(fetch).not.toHaveBeenCalled();
    await expect(readTimers('https://example.invalid', 'public', async () => 'session')).rejects.toThrow(
      'Admin access required',
    );
    expect(fetch.mock.calls[0][0].pathname).toBe('/rest/v1/rpc/get_cron_health');
  } finally {
    vi.unstubAllGlobals();
  }
});
test('Live responses discard raw messages', async () => {
  vi.stubGlobal('fetch', async () => Response.json([{ jobname: 'dispatch', message: 'private' }]));
  try {
    expect((await readTimers('https://example.invalid', 'public', async () => 'session'))[0]).not.toHaveProperty('message');
  } finally {
    vi.unstubAllGlobals();
  }
});
