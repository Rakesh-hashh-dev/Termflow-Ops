import { FLOWS, WORKFLOWS } from '../data/workflows.js';
import { LOOKS, lookOf } from './looks.js';

// ?flow=timetable-change&run=feed-down&step=4: steps count from 1, defaults are left out.
// ?flow=break-it&off=print-post: the buildings that are switched off.
// ?look=rain: the weather or festival.
export function readLink(search) {
  const q = new URLSearchParams(search);
  const flow = FLOWS.find(w => w.id === q.get('flow')) ?? WORKFLOWS[0];
  const run = flow.rebuild && q.get('off')
    ? flow.rebuild(q.get('off').split('-'))
    : flow.runs.find(r => r.id === q.get('run')) ?? flow.runs[0];
  const asked = Number(q.get('step'));
  const step = Number.isInteger(asked) && asked >= 1 && asked <= run.steps.length ? asked - 1 : 0;
  return { flow, run, step };
}

export const readLook = search => lookOf(new URLSearchParams(search).get('look')).id;

export function writeLink({ flow, run, step, look = LOOKS[0].id }) {
  const q = new URLSearchParams();
  if (flow !== WORKFLOWS[0]) q.set('flow', flow.id);
  if (run.off?.length) q.set('off', run.off.join('-'));
  else if (!run.off && run !== flow.runs[0]) q.set('run', run.id);
  if (step > 0) q.set('step', String(step + 1));
  if (look !== LOOKS[0].id) q.set('look', look);
  const text = q.toString();
  return text && `?${text}`;
}
