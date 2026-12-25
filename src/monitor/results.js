// How a job's last run ended. The rows come from get_job_results(): each job saves one when it
// finishes, with an outcome (done, skipped or failed), a few numbers and TermFlow's own short note.
const plural = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

// What each job's numbers mean: what it did, what to say when that was nothing, and what needs a look.
const SAYS = {
  dispatch: {
    did: c => c.delivered, say: n => `${plural(n, 'push', 'pushes')} sent`, none: 'Nothing to send',
    // A few phones that can't be reached are normal and get another try. Many at once are not.
    look: c => c.failed >= 10 && c.failed > c.delivered && `${c.failed} pushes couldn’t be sent`,
  },
  'class-reminders': { did: c => c.created, say: n => `${plural(n, 'notice')} written`, none: 'Nothing was due' },
  'schedule-diff': { did: c => (c.created ?? 0) + (c.restored ?? 0), say: n => `${plural(n, 'notice')} written`, none: 'No changes to tell' },
  'dispatch-scheduled-pushes': { did: c => c.fired + c.broadcastsFired, say: n => `${plural(n, 'planned message')} passed on`, none: 'Nothing was planned for now' },
  'apply-scheduled-config': {
    did: c => c.applied, say: n => `${plural(n, 'planned change')} published`, none: 'Nothing was planned for now',
    look: c => c.failed > 0 && `${plural(c.failed, 'planned change')} couldn’t be published`,
  },
  'health-monitor': { did: c => c.found, say: n => `${plural(n, 'problem')} found`, none: 'No problems found', look: c => c.found > 0 && `${plural(c.found, 'problem')} found` },
  'cron-history-cleanup': { did: c => c.removed, say: n => `${plural(n, 'old record')} cleared`, none: 'Nothing to clear' },
};
// TermFlow's notes about a run that it skipped, in plain words.
const SKIPPED = {
  'dispatch disabled by admin kill-switch': 'Pushes are switched off by an admin',
  'no schedule available (feed down, cache empty)': 'There was no timetable to read',
  'no FEED_URL': 'There was no timetable to read',
  'no CHANGES in feed': 'The timetable didn’t answer',
  'too many recent changes — likely churn': 'Too many changes at once, so nobody was told',
  'no admin recipients configured': 'No admin is set to get alerts',
};

// The lamp and the words for the last run. A run that never says how it ended is caught in jobs.js.
export function endOf(id, { outcome, counts, note }) {
  if (outcome === 'failed') return { lamp: 'bad', text: 'Last run failed' };
  if (outcome === 'skipped') return { lamp: 'warn', text: SKIPPED[note] ?? 'Last run was skipped' };
  if (outcome !== 'done') return { lamp: 'warn', text: 'Not known' };
  if (counts?.partsFailed > 0) return { lamp: 'warn', text: 'A part of the last run failed' };
  const look = SAYS[id]?.look?.(counts ?? {});
  return look ? { lamp: 'warn', text: look } : { lamp: 'good', text: 'Finished' };
}

// "12 notices written", or null when there's nothing to say about the run.
export function didOf(id, { outcome, counts, note }) {
  if (outcome === 'failed') return note ?? null;
  const says = SAYS[id], n = says?.did(counts ?? {}) || 0;
  if (!says || (outcome !== 'done' && !n)) return null;
  return n ? says.say(n) : says.none;
}

// What the last 24 hours add up to.
export function dayOf(id, { runs, failures, totals }) {
  if (!runs) return null;
  const says = SAYS[id], n = says?.did(totals ?? {}) || 0;
  // The same problem is found again on every check, so those don't add up.
  const did = n && id !== 'health-monitor' ? `${says.say(n)} in ` : '';
  return `${did}${plural(Number(runs), 'run')}, ${failures > 0 ? `${failures} failed` : 'none failed'}`;
}
