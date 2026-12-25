import { nextStart } from './jobs.js';

// Made-up readings in the shape that readTimers() gives, to build and try the monitor without TermFlow.
const TIMERS = {
  'termflow-dispatch': '* * * * *', 'class-reminders': '*/5 1-17 * * *', 'termflow-schedule-diff': '*/10 * * * *',
  'dispatch-scheduled-pushes': '* * * * *', 'apply-scheduled-config': '* * * * *', 'health-monitor': '*/15 * * * *', 'cron-history-cleanup': '17 */6 * * *',
};
const MINUTE = 60_000;
// One run and one day of each job.
const DID = {
  'termflow-dispatch': [{ delivered: 12, failed: 1 }, { delivered: 640, failed: 9 }, 1440],
  'class-reminders': [{ created: 12, partsFailed: 0 }, { created: 410, partsFailed: 0 }, 204],
  'termflow-schedule-diff': [{ created: 0, restored: 0 }, { created: 31, restored: 4 }, 144],
  'dispatch-scheduled-pushes': [{ fired: 0, broadcastsFired: 0 }, { fired: 1, broadcastsFired: 1 }, 1440],
  'apply-scheduled-config': [{ applied: 0, failed: 0 }, { applied: 2, failed: 0 }, 1440],
  'health-monitor': [{ recipients: 2 }, { recipients: 190 }, 96],
  'cron-history-cleanup': [{ removed: 1050 }, { removed: 4200 }, 4],
};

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
  { id: 'broken', name: 'Runs that went wrong', change: {
    'termflow-dispatch': { result: { outcome: 'failed', counts: {}, note: 'Could not load pending notifications', failures: 3 } },
    'class-reminders': { result: { counts: { created: 8, partsFailed: 1 } } },
    'termflow-schedule-diff': { result: { outcome: 'skipped', counts: {}, note: 'no CHANGES in feed' } },
    'health-monitor': { result: { counts: { found: 2, alerted: 2, recipients: 2 } } },
  } },
  { id: 'unheard', name: 'A job never says how it ended', change: { 'termflow-dispatch': { result: { ended: 25 } } } },
  { id: 'timers', name: 'Timers without results', timers: true },
  { id: 'silent', name: 'TermFlow doesn’t answer', silent: true },
];

export async function readSample(id, now) {
  const { change = {}, silent, timers } = SAMPLES.find(sample => sample.id === id);
  if (silent) throw new Error('No answer');
  return Object.entries(TIMERS).map(([jobname, schedule]) => {
    const { ago, result: { ended, ...end } = {}, ...rest } = change[jobname] ?? {};
    const start = ago ? now - ago * MINUTE : latest(schedule, now);
    const [counts, totals, runs] = DID[jobname];
    const result = {
      started_at: new Date(start).toISOString(),
      finished_at: new Date(ended ? now - ended * MINUTE : Math.min(now, start + 4000)).toISOString(),
      outcome: 'done', counts, note: null, runs, failures: 0, last_failure: null, totals, ...end,
    };
    return { jobname, schedule, active: true, status: 'succeeded', message: '1 row', last_run: new Date(start).toISOString(), ...(!timers && { result }), ...rest };
  });
}
