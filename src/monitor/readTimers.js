import { idOf } from './jobs.js';

const ask = (name, base, anon, token) =>
  fetch(new URL('/rest/v1/rpc/' + name, base), {
    method: 'POST',
    body: '{}',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: { apikey: anon, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  });

async function rowsOf(name, base, anon, getToken) {
  let response = await ask(name, base, anon, await getToken());
  // 401 means a worn-out token, for example after the computer slept. A fresh one is worth one try.
  if (response.status === 401) response = await ask(name, base, anon, await getToken({ skipCache: true }));
  if (response.status === 403) throw new Error('Admin access required');
  if (!response.ok) throw new Error('No reading');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('No reading');
  return rows;
}

// One reading of TermFlow's timers. The database decides who may have it: 403 means "not this person".
// Any other trouble is only "no reading", so the last good one stays until it is too old.
export async function readTimers(base, anon, getToken) {
  if (!(await getToken()) || !base.startsWith('https://')) throw new Error('Sign-in required');
  const [timers, ends] = await Promise.all([
    rowsOf('get_cron_health', base, anon, getToken),
    // Without the results the timers still say something, so this reading goes on without them.
    rowsOf('get_job_results', base, anon, getToken).catch(() => null),
  ]);
  const results = ends && new Map(ends.map(({ job, ...end }) => [job, end]));
  // The timer's own message is left out.
  return timers.map(({ jobname, schedule, active, last_run, status }) => ({
    jobname,
    schedule,
    active,
    last_run,
    status,
    ...(results && { result: results.get(idOf(jobname)) ?? null }),
  }));
}
