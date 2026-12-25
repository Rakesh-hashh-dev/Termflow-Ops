export async function readTimers(base, anon, token) {
  if (!token || !base.startsWith('https://')) throw new Error('Sign-in required');
  const response = await fetch(new URL('/rest/v1/rpc/get_cron_health', base), {
    method: 'POST',
    body: '{}',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: { apikey: anon, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  });
  if (response.status === 401 || response.status === 403) throw new Error('Admin access required');
  if (!response.ok) throw new Error('No reading');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Invalid reading');
  return rows.map(({ jobname, schedule, active, last_run, status }) => ({
    jobname,
    schedule,
    active,
    last_run,
    status,
  }));
}
