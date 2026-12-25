const ask = (base, anon, token) =>
  fetch(new URL('/rest/v1/rpc/get_cron_health', base), {
    method: 'POST',
    body: '{}',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: { apikey: anon, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  });

// One reading of TermFlow's timers. The database decides who may have it: 403 means "not this person".
// Any other trouble is only "no reading", so the last good one stays until it is too old.
export async function readTimers(base, anon, getToken) {
  const token = await getToken();
  if (!token || !base.startsWith('https://')) throw new Error('Sign-in required');
  let response = await ask(base, anon, token);
  // 401 means a worn-out token, for example after the computer slept. A fresh one is worth one try.
  if (response.status === 401) response = await ask(base, anon, await getToken({ skipCache: true }));
  if (response.status === 403) throw new Error('Admin access required');
  if (!response.ok) throw new Error('No reading');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('No reading');
  // The timer's own message is left out.
  return rows.map(({ jobname, schedule, active, last_run, status }) => ({
    jobname,
    schedule,
    active,
    last_run,
    status,
  }));
}
