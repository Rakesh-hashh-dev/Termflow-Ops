import { FLOWS, WORKFLOWS } from '../data/workflows.js';
import { LOOKS, lookOf } from './looks.js';

// ?flow=timetable-change&run=feed-down&step=4: steps count from 1, defaults are left out.
// ?flow=break-it&off=print-post: the buildings that are switched off.
// ?look=rain: the weather or festival.
export function readLink(search) {
  const q = new URLSearchParams(search);
  const flow = FLOWS.find((w) => w.id === q.get('flow')) ?? WORKFLOWS[0];
  const run =
    flow.rebuild && q.get('off')
      ? flow.rebuild(q.get('off').split('-'))
      : (flow.runs.find((r) => r.id === q.get('run')) ?? flow.runs[0]);
  const asked = Number(q.get('step'));
  const step = Number.isInteger(asked) && asked >= 1 && asked <= run.steps.length ? asked - 1 : 0;
  return { flow, run, step };
}

export const readLook = (search) => lookOf(new URLSearchParams(search).get('look')).id;

export function readSettings(search, flow) {
  const q = new URLSearchParams(search);
  const angle = Number(q.get('orbit'));
  const active = flow.runs.find((r) => r.id === q.get('run')) ?? flow.runs[0];
  return {
    technical: q.get('xray') === '1',
    mode: ['All', 'Minimal'].includes(q.get('labels')) ? q.get('labels') : 'Contextual',
    angle: Number.isInteger(angle) && Math.abs(angle) <= 35 ? angle : 0,
    wide: q.get('map') === '1',
    phone: q.has('phone') ? q.get('phone') === '1' : flow.id === 'one-student',
    comparison: flow.runs.find((r) => r.id === q.get('vs') && r !== active)?.id ?? '',
  };
}
export function writeLink({
  flow,
  run,
  step,
  look = LOOKS[0].id,
  technical,
  mode,
  angle,
  wide,
  phone,
  comparison,
}) {
  const q = new URLSearchParams();
  if (flow !== WORKFLOWS[0]) q.set('flow', flow.id);
  if (run.off?.length) q.set('off', run.off.join('-'));
  else if (!run.off && run !== flow.runs[0]) q.set('run', run.id);
  if (step > 0) q.set('step', String(step + 1));
  if (look !== LOOKS[0].id) q.set('look', look);
  if (technical) q.set('xray', '1');
  if (mode && mode !== 'Contextual') q.set('labels', mode);
  if (angle) q.set('orbit', String(angle));
  if (wide) q.set('map', '1');
  if (phone != null && phone !== (flow.id === 'one-student') && !flow.rebuild) q.set('phone', phone ? '1' : '0');
  if (comparison && comparison !== run.id) q.set('vs', comparison);
  const text = q.toString();
  return text && `?${text}`;
}
