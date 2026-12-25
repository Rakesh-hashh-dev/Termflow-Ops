import { STATIONS } from '../data/campus.js';

const RANK = ['works', 'partly', 'waits', 'stops'];

// The part of a route that letters still travel: up to the first building that is off.
function cut(route, off) {
  const stops = route.split('>');
  const end = stops.findIndex(id => off.includes(id));
  return end === 0 ? null : end < 0 ? route : stops.slice(0, end + 1).join('>');
}

// One service as a step of the story, with some buildings switched off.
// See breakIt.js for what an entry of `breaks` can say.
export function serviceStep(service, off) {
  const { breaks, route, count, carries, lights, ...step } = service;
  const hits = breaks.filter(b => off.includes(b.off) && !off.includes(b.unless))
    .sort((a, b) => RANK.indexOf(b.result) - RANK.indexOf(a.result));
  const hit = hits[0];
  const base = { ...step, at: '10:20', secs: 6, off, trouble: Object.fromEntries(off.map(id => [id, 'switched off'])) };
  if (!hit) return { ...base, result: 'works', route, count, carries, lights };

  const alone = hits.filter(b => b.result === 'waits' || b.result === 'stops').length < 2;
  // What still works is shown where it ends up; what doesn't, at the building that is off.
  const running = hit.result === 'works' || hit.result === 'partly';
  const road = cut(hit.route ?? route, off);
  const whole = road && road.endsWith(route.split('>').at(-1)) && !off.includes(road.split('>').at(-1));
  return {
    ...base,
    where: running ? step.where : hit.off, result: hit.result, text: alone && hit.alone ? `${hit.text} ${hit.alone}` : hit.text,
    ...(road && { route: road, count, carries }),
    // Phones light up only when the letters get there.
    ...(whole && { lights }),
  };
}

const names = ids => new Intl.ListFormat('en').format(ids.map(id => STATIONS[id].name));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function summary(steps, off) {
  if (!off.length) return 'Everything is running. Switch a building off to see what happens.';
  const n = result => steps.filter(step => step.result === result).length;
  const parts = [
    n('stops') && plural(n('stops'), 'stops', 'stop'),
    n('waits') && plural(n('waits'), 'waits', 'wait'),
    n('partly') && plural(n('partly'), 'partly works', 'partly work'),
    n('works') && plural(n('works'), 'works as usual', 'work as usual'),
  ].filter(Boolean);
  return `${names(off)} off: ${parts.join(', ')}.`;
}

export function brokenRun(services, asked) {
  const off = Object.keys(STATIONS).filter(id => asked.includes(id));
  const steps = services.map(service => serviceStep(service, off));
  return { id: 'break', name: 'Switches', off, steps, note: summary(steps, off) };
}
