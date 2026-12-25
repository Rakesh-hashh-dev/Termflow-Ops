import { nextStart } from './jobs.js';

// Made-up readings in the shape of get_cron_health(), to build and try the monitor without TermFlow.
const TIMERS = {
  'termflow-dispatch': '* * * * *', 'class-reminders': '*/5 1-17 * * *', 'termflow-schedule-diff': '*/10 * * * *',
  'dispatch-scheduled-pushes': '* * * * *', 'apply-scheduled-config': '* * * * *', 'health-monitor': '*/15 * * * *', 'cron-history-cleanup': '17 */6 * * *',
};
const MINUTE = 60_000;

// The latest start that a schedule asked for up to `now`.
function latest(schedule, now) {
  // Minute jobs account for most simulated starts. No daily scan is needed.
  if (schedule === '* * * * *') return Math.floor(now / MINUTE) * MINUTE;
  let at = now - 1440 * MINUTE;
  for (let next = at; next !== null && next <= now; next = nextStart(schedule, next)) at = next;
  return at;
}

export const SAMPLES = [
  { id: 'fine', name: 'All on time' },
  { id: 'late', name: 'One job is late', change: { 'termflow-schedule-diff': { ago: 16 } } },
  { id: 'stopped', name: 'Push delivery stopped', change: { 'termflow-dispatch': { ago: 47 } } },
  { id: 'failed', name: 'Two problems at once', change: { 'health-monitor': { status: 'failed', message: 'job startup timeout' }, 'apply-scheduled-config': { active: false } } },
  { id: 'silent', name: 'TermFlow doesn’t answer', silent: true },
];

export async function readSample(id, now) {
  const { change = {}, silent } = SAMPLES.find(sample => sample.id === id);
  if (silent) throw new Error('No answer');
  return Object.entries(TIMERS).map(([jobname, schedule]) => {
    const { ago, ...rest } = change[jobname] ?? {};
    return { jobname, schedule, active: true, status: 'succeeded', message: '1 row', last_run: new Date(ago ? now - ago * MINUTE : latest(schedule, now)).toISOString(), ...rest };
  });
}
