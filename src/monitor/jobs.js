// What TermFlow's timers say about its jobs. The rows come from get_cron_health():
// { jobname, schedule, active, last_run, status, message }.
//
// "succeeded" there only means that the timer started the job. The jobs do their work after
// that, so on their own the timers never show that a job finished. A row that also has the job's
// own result (results.js) can say more. Nothing here may claim more than its row shows.
import { didOf, dayOf, endOf } from './results.js';

export const JOBS = {
  dispatch: { name: 'Push delivery', at: 'post', does: 'Sends the waiting pushes' },
  'class-reminders': { name: 'Class reminders', at: 'desk', does: 'Writes reminders and tells students about cancelled classes' },
  'schedule-diff': { name: 'Timetable changes', at: 'desk', does: 'Writes notices about moved and added classes' },
  'dispatch-scheduled-pushes': { name: 'Planned messages', at: 'admin', does: 'Sends messages that an admin planned' },
  'apply-scheduled-config': { name: 'Planned changes', at: 'admin', does: 'Publishes changes that an admin planned' },
  'health-monitor': { name: 'Health check', at: 'health', does: 'Looks for problems and tells the admins' },
  'cron-history-cleanup': { name: 'Tidying up', at: 'records', does: 'Clears old timer records' },
};
export const idOf = jobname => jobname.replace(/^termflow-/, '');

export const LAMPS = { good: '#2FC68A', warn: '#F2A93B', bad: '#F0563F', off: '#8B93A5' };

const MINUTE = 60_000;
const GRACE = 2; // minutes that a start may take to show up
const STOPPED = 20; // minutes, the same limit as TermFlow's own admin pages
const ANSWER = 7; // minutes for a run to say how it ended; TermFlow cuts a run off before that
const FORGET = 3; // minutes after which an old reading says nothing any more

function field(text, size) {
  const values = new Set();
  for (const part of text.split(',')) {
    const [, range, every = 1] = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(part) ?? [];
    if (!range || Number(every)<1) return null;
    const [from, to = part.includes('/') ? size - 1 : from] = range === '*' ? [0, size - 1] : range.split('-').map(Number);
    if(from>to || to>=size) return null;
    for (let v = from; v <= to; v += Number(every)) values.add(v);
  }
  return values;
}

// The first time after `after` that a schedule asks for, or null. Timers run on UTC.
// Only minutes and hours are read, which is all that the jobs use.
export function nextStart(schedule, after) {
  const [minute, hour, ...rest] = schedule.trim().split(/\s+/);
  if (rest.length !== 3 || rest.some(part => part !== '*')) return null;
  const minutes = field(minute, 60), hours = field(hour, 24);
  if (!minutes || !hours) return null;
  let at = (Math.floor(after / MINUTE) + 1) * MINUTE;
  for (let i = 0; i < 1440; i++, at += MINUTE) {
    const when = new Date(at);
    if (minutes.has(when.getUTCMinutes()) && hours.has(when.getUTCHours())) return at;
  }
  return null;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export function span(ms) {
  const minutes = Math.max(0, Math.round(ms / MINUTE));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? plural(hours, 'hour') : plural(Math.round(hours / 24), 'day');
}

const CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
const parts = at => Object.fromEntries(CLOCK.formatToParts(at).map(p => [p.type, p.value]));
export const clock = at => { const { hour, minute } = parts(at); return `${Number(hour)}:${minute}`; };
export const minutesOf = at => { const { hour, minute } = parts(at); return Number(hour) * 60 + Number(minute); };

export function describe(schedule) {
  const [, minute, every, hour] = /^(\*|\d+)(?:\/(\d+))? (\S+) \* \* \*$/.exec(schedule) ?? [];
  if (minute === '*') {
    const pace = every ? `Every ${every} minutes` : 'Every minute';
    if (hour === '*') return pace;
    const [, from, to] = /^(\d+)-(\d+)$/.exec(hour) ?? [];
    if (from) return `${pace}, ${clock(Date.UTC(2026, 0, 1, from))} to ${clock(Date.UTC(2026, 0, 1, to, 60 - Number(every ?? 1)))}`;
  }
  if (minute && !every && /^\*\/\d+$/.test(hour)) return `Every ${hour.slice(2)} hours`;
  return `Timer: ${schedule} (UTC)`;
}

const BUSY = ['starting', 'running', 'connecting', 'sending'];
// The lamp of one job: how it stands, in a colour and in words.
export function stateOf(job, now) {
  if (!job) return { lamp: 'bad', text: 'Not reported' };
  if (!job.active) return { lamp: 'warn', text: 'Paused' };
  const status = String(job.status ?? '').toLowerCase();
  // Most jobs only hand over to TermFlow, but the tidying runs in the timer itself and can fail halfway.
  if (status === 'failed') return { lamp: 'bad', text: 'Timer reports a failure' };
  // A run gets its start time a moment after it appears. Grey, so that a job stuck there never looks fine.
  if (!job.last_run) return BUSY.includes(status) ? { lamp: 'off', text: 'Starting now' } : { lamp: 'warn', text: 'Never started' };
  if (status !== 'succeeded' && !BUSY.includes(status)) return { lamp: 'warn', text: 'Not known' };
  // Counted from the first start that didn't come, so a job that rests at night isn't late in the morning.
  const due = nextStart(job.schedule, Date.parse(job.last_run));
  if(due===null || !Number.isFinite(due)) return {lamp:'warn', text:'Schedule unknown'};
  const late = (now - due) / MINUTE;
  if (late > STOPPED) return { lamp: 'bad', text: `Missing for ${span(late * MINUTE)}` };
  if (late > GRACE) return { lamp: 'warn', text: `Late by ${span(late * MINUTE)}` };
  if (!job.result) return { lamp: 'good', text: 'Started on time' };
  // Counted from the first run after that result, so a job that rests at night isn't silent in the morning.
  const ended = Date.parse(job.result.finished_at);
  if (now - nextStart(job.schedule, ended) > ANSWER * MINUTE) return { lamp: 'warn', text: `No result for ${span(now - ended)}` };
  return endOf(idOf(job.jobname), job.result);
}

// Every job with its lamp, from the latest reading: { rows, at } or null.
export function board(reading, now) {
  const rows = new Map((reading?.rows ?? []).map(row => [idOf(row.jobname), row]));
  // TermFlow answers with an empty list when it can't read its timers.
  const blind = !rows.size || now - reading.at > FORGET * MINUTE;
  const known = Object.entries(JOBS).map(([id, job]) => ({ id, ...job, row: rows.get(id) }));
  const others = [...rows].filter(([id]) => !JOBS[id]).map(([id, row]) => ({ id, name: id, at: 'tower', does: 'A job that this page doesn’t know yet', row }));
  return [...known, ...others].map(({ row, ...job }) => {
    const { id } = job;
    const state = blind ? { lamp: 'off', text: 'Not known' } : stateOf(row, now);
    return {
      ...job,
      next: row?.active ? nextStart(row.schedule,now) : null,
      schedule: row ? describe(row.schedule) : '',
      last: row?.last_run ? Date.parse(row.last_run) : null,
      // undefined: this reading has no results at all. null: this job hasn't saved one yet.
      ended: row?.result ? Date.parse(row.result.finished_at) : row?.result,
      did: row?.result ? didOf(id, row.result) : null,
      day: row?.result ? dayOf(id, row.result) : null,
      // The timer's own words, only when it has something to complain about.
      message: !blind && String(row?.status).toLowerCase() === 'failed' ? row.message : null,
      ...state,
      // When a late or missing job should have started: the same time that stateOf() counts from.
      due: /^(Late|Missing)/.test(state.text) ? nextStart(row.schedule, Date.parse(row.last_run)) : null,
    };
  });
}

// The worst first. The sort is stable, so jobs that stand the same keep their order.
const URGENCY = ['bad', 'warn', 'off', 'good'];
export const urgent = jobs => [...jobs].sort((a, b) => URGENCY.indexOf(a.lamp) - URGENCY.indexOf(b.lamp));

// For the middle of a sentence.
export const lower = text => text.replace(/^./, c => c.toLowerCase());

export function headline(jobs) {
  if (jobs.every(job => job.lamp === 'off')) return { lamp: 'off', text: 'No fresh reading' };
  const wrong = jobs.filter(job => job.lamp === 'warn' || job.lamp === 'bad');
  const good = jobs.filter(job => job.lamp === 'good').length;
  if (jobs.every(job => job.text === 'Finished')) return { lamp: 'good', text: `All ${good} jobs finished their last run` };
  if (good === jobs.length) return { lamp: 'good', text: `All ${good} jobs started on time` };
  if (!wrong.length) return { lamp: 'good', text: `${good} of ${jobs.length} jobs started on time, ${jobs.length - good} starting now` };
  return {
    lamp: wrong.some(job => job.lamp === 'bad') ? 'bad' : 'warn',
    text: wrong.length === 1 ? `${wrong[0].name}: ${lower(wrong[0].text)}` : `${wrong.length} of ${jobs.length} jobs need a look`,
  };
}

const RANK = ['off', 'good', 'warn', 'bad'];
// What each building's label adds: its worst job, or nothing when all is well.
export function notes(jobs) {
  const out = {};
  for (const id of new Set(jobs.map(job => job.at))) {
    const wrong = jobs.filter(job => job.at === id && ['warn', 'bad'].includes(job.lamp)).sort((a, b) => RANK.indexOf(b.lamp) - RANK.indexOf(a.lamp));
    if (wrong.length) out[id] = wrong.length === 1 ? lower(wrong[0].text) : `${wrong.length} jobs need a look`;
  }
  return out;
}
