import { describe, expect, it } from 'vitest';
import { MAX_LETTERS, PHONES, ROUTES, STATIONS } from '../data/campus.js';
import { RESULTS } from '../data/results.js';
import { EXPLORE, FLOWS, TOUR, WORKFLOWS } from '../data/workflows.js';
import { clockAt, lasting, lengthOf, letterAt, locate, pathOf, phoneState, pointAlong, startOf, timeAt, toMinutes } from './timeline.js';

const all = FLOWS.flatMap(flow => flow.runs.map(run => [`${flow.id}/${run.id}`, run.steps]));
const run = id => WORKFLOWS[0].runs.find(r => r.id === id).steps;

describe('campus map', () => {
  it.each(Object.entries(ROUTES))('%s starts and ends at its buildings and follows the grid', (name, path) => {
    const [from, to] = name.split('>');
    expect(path[0]).toEqual(STATIONS[from].at);
    expect(path.at(-1)).toEqual(STATIONS[to].at);
    for (let i = 1; i < path.length; i++) expect(path[i][0] === path[i - 1][0] || path[i][1] === path[i - 1][1]).toBe(true);
  });
});

describe.each(all)('%s', (_, steps) => {
  it('uses real buildings and roads, and phones that exist', () => {
    for (const step of steps) {
      expect(STATIONS[step.where], step.title).toBeDefined();
      if (step.route) { expect(() => pathOf(step.route)).not.toThrow(); expect(step.count).toBeGreaterThan(0); expect(step.count).toBeLessThanOrEqual(MAX_LETTERS); expect(['sheet', 'timetable', 'notice']).toContain(step.carries); }
      for (const id of [...Object.keys(step.trouble ?? {}), ...(step.fixed ?? [])]) expect(STATIONS[id]).toBeDefined();
      if (step.result) expect(RESULTS[step.result], step.title).toBeDefined();
      const phones = Object.values({ ...step.lights }).concat(Object.values({ ...step.lit })).flat();
      expect(new Set(phones).size).toBe(phones.length);
      for (const phone of phones) expect(phone).toBeLessThan(PHONES);
    }
  });
  it('never goes back in time', () => {
    const times = steps.map(s => toMinutes(s.at));
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
  it('has every phone lit by the end of its step', () => {
    for (const step of steps) for (const phone of Object.values(step.lights ?? {}).flat()) expect(phoneState(step, 1, phone)).not.toBeNull();
  });
});

describe('timeline', () => {
  it('finds the step on screen, including the exact edges', () => {
    const steps = run('normal');
    expect(locate(steps, 0)).toEqual({ index: 0, progress: 0 });
    expect(locate(steps, startOf(steps, 3))).toEqual({ index: 3, progress: 0 });
    expect(locate(steps, lengthOf(steps) + 9)).toEqual({ index: steps.length - 1, progress: 1 });
  });
  it('holds the clock, then runs it to the next step', () => {
    const steps = run('normal');
    expect(clockAt(steps, { index: 0, progress: 0.5 })).toBe(toMinutes('10:02'));
    expect(clockAt(steps, { index: 0, progress: 1 })).toBe(toMinutes('10:10'));
    expect(clockAt(steps, { index: 6, progress: 1 })).toBe(toMinutes('10:21'));
  });
  it('finds the moment for a clock time, both ways', () => {
    const [{ steps, from, to }] = EXPLORE.find(f => f.slider).runs;
    expect(steps[0].at).toBe('6:00');
    expect(toMinutes(steps.at(-1).at)).toBe(to);
    for (let minutes = from; minutes <= to; minutes++) expect(clockAt(steps, locate(steps, timeAt(steps, minutes)))).toBe(minutes);
    // The first of several steps at the same minute.
    const twice = run('normal');
    expect(locate(twice, timeAt(twice, toMinutes('10:20'))).index).toBe(3);
    expect(timeAt(twice, 0)).toBe(0);
    expect(timeAt(twice, 1440)).toBe(lengthOf(twice));
  });
  it('keeps lasting changes after their step', () => {
    const steps = run('push-paused');
    expect(lasting(steps, { index: 0, progress: 0 }).sheet).toBeNull();
    expect(lasting(steps, { index: 6, progress: 0 })).toEqual({ sheet: 'moved', pile: 12, trouble: { post: 'paused' } });
    expect(lasting(steps, { index: 5, progress: 1 }).pile).toBe(12);
  });
  it('sends every letter the whole way', () => {
    for (const count of [1, 2, 9, 12, 16]) for (let n = 0; n < count; n++) {
      expect(letterAt(0, n, count)).toBeNull();
      expect(letterAt(1, n, count)).toBeNull();
      const seen = Array.from({ length: 400 }, (_, i) => letterAt(i / 400, n, count)).filter(Boolean);
      expect(Math.min(...seen)).toBeLessThan(0.02);
      expect(Math.max(...seen)).toBeGreaterThan(0.98);
    }
  });
  it('lights no phone and stacks no letter before the first one arrives', () => {
    for (const step of all.flatMap(([, steps]) => steps).filter(s => s.route && s.lights)) {
      const arrives = Array.from({ length: 1000 }, (_, i) => i / 1000).find(p => p > 0.1 && letterAt(p, 0, step.count) === null);
      for (const phone of Object.values(step.lights).flat()) expect(phoneState(step, arrives - 0.01, phone)).toBeNull();
    }
    const steps = run('push-paused');
    const first = Array.from({ length: 1000 }, (_, i) => i / 1000).find(p => p > 0.1 && letterAt(p, 0, 12) === null);
    expect(lasting(steps, { index: 5, progress: first - 0.01 }).pile).toBe(0);
  });
  it('joins roads and walks along them', () => {
    const path = pathOf('records>post>admin');
    expect(path).toHaveLength(5);
    expect(pointAlong(path, 0)).toEqual([-1, 5]);
    expect(pointAlong(path, 1)[0]).toBeCloseTo(3.1);
    expect(pointAlong(path, 1)[1]).toBeCloseTo(-1);
    expect(() => pathOf('desk>gate')).toThrow();
  });
  it('walks a road back the other way', () => {
    expect(pathOf('records>desk')).toEqual([[-1, 5], [-1, -3]]);
    expect(ROUTES['desk>records'][0]).toEqual([-1, -3]);
  });
  it('ends a trouble once it is fixed, and keeps lit phones lit', () => {
    const fails = WORKFLOWS.find(f => f.id === 'pull-timetable').runs.find(r => r.id === 'import-fails').steps;
    expect(lasting(fails, { index: 1, progress: 0 }).trouble).toEqual({ registrar: 'import failed' });
    expect(lasting(fails, { index: 2, progress: 0 }).trouble).toEqual({});
    const last = WORKFLOWS.find(f => f.id === 'class-reminders').runs[0].steps.at(-1);
    expect(phoneState(last, 0, 3)).toBe('delivered');
    expect(phoneState(last, 0, 8)).toBeNull();
  });
  it('takes about a minute for the tour', () => {
    expect(lengthOf(TOUR.runs[0].steps)).toBeGreaterThan(50);
    expect(lengthOf(TOUR.runs[0].steps)).toBeLessThan(70);
  });
  it('matches the numbers in the story', () => {
    const last = run('normal').at(-1);
    expect(last.lights.delivered).toHaveLength(9);
    expect(last.count).toBe(9);
    expect(last.lights.waiting).toHaveLength(2);
    expect(last.lights.inbox).toHaveLength(1);
    expect(toMinutes(last.at) - toMinutes(run('normal')[0].at)).toBe(19);
    expect(run('push-paused').at(-1).lights.inbox).toHaveLength(12);
  });
});
