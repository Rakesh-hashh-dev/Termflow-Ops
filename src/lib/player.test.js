import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readLink } from './link.js';
import { createPlayer } from './player.js';
import { lengthOf, toMinutes } from './timeline.js';

// A hand-driven animation clock: frame(ms) runs the one waiting callback.
let waiting, now;
const frame = ms => { now += ms; const f = waiting; waiting = null; f?.(now); };
beforeEach(() => {
  waiting = null; now = 1000;
  vi.stubGlobal('requestAnimationFrame', f => { waiting = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { waiting = null; });
  vi.stubGlobal('performance', { now: () => now });
});
afterEach(() => vi.unstubAllGlobals());
const seconds = s => { for (let i = 0; i < s * 25; i++) frame(40); };

it('plays to the end, stops, and plays again from the start', () => {
  const p = createPlayer(readLink(''));
  p.start();
  seconds(lengthOf(p.steps) + 1);
  expect(p.view()).toMatchObject({ ended: true, playing: false, step: p.steps.length - 1 });
  expect(waiting).toBeNull();
  p.toggle();
  expect(p.view()).toMatchObject({ ended: false, playing: true, step: 0 });
});
it('pauses without moving, and resumes without a jump', () => {
  const p = createPlayer(readLink(''));
  p.start(); seconds(1); p.pause();
  const { progress } = p.spot;
  now += 60_000;
  p.start(); frame(40);
  expect(p.spot.progress).toBeGreaterThan(progress);
  expect(p.spot.progress).toBeLessThan(progress + 0.05);
});
it('never runs two loops at once', () => {
  const p = createPlayer(readLink(''));
  const asked = vi.fn(f => { waiting = f; return 1; });
  vi.stubGlobal('requestAnimationFrame', asked);
  p.start(); p.start(); p.restart();
  expect(asked).toHaveBeenCalledTimes(1);
});
it('only tells the panels when something they show has changed', () => {
  const p = createPlayer(readLink(''));
  const panels = vi.fn(), scene = vi.fn();
  p.onView(panels); p.onFrame(scene);
  p.start(); panels.mockClear(); scene.mockClear();
  for (let i = 0; i < 10; i++) frame(40);
  expect(panels).not.toHaveBeenCalled();
  expect(scene).toHaveBeenCalledTimes(10);
});
it('opens a link on its step, and shows steps finished under reduced motion', () => {
  expect(createPlayer(readLink('?run=feed-down&step=5')).spot).toEqual({ index: 4, progress: 0 });
  const p = createPlayer(readLink('?step=7'), { still: true });
  expect(p.view()).toMatchObject({ step: 6, playing: false });
  expect(p.spot.progress).toBeGreaterThan(0.99);
  expect(p.view().clock).toBe('10:21');
  p.open(p.view().flow, p.view().flow.runs[2]);
  expect(p.view()).toMatchObject({ step: 0, playing: false });
});
it('plays on from a step chosen after the end', () => {
  const p = createPlayer(readLink(''));
  p.start(); seconds(lengthOf(p.steps) + 1);
  p.goTo(6);
  expect(p.view()).toMatchObject({ step: 6, playing: true, ended: false });
});
it('follows the time slider, and keeps playing or waiting as it was', () => {
  const p = createPlayer(readLink('?flow=full-day'));
  p.seek(toMinutes('12:35'));
  expect(p.view()).toMatchObject({ clock: '12:35', playing: false });
  p.start(); p.seek(toMinutes('20:01'));
  expect(p.view()).toMatchObject({ clock: '20:01', playing: true });
  expect(p.steps[p.view().step].at).toBe('20:01');
  p.seek(1440);
  expect(p.view()).toMatchObject({ clock: '24:00', step: p.steps.length - 1, ended: false });
});
it('moves the slider from step to step with reduced motion', () => {
  const p = createPlayer(readLink('?flow=full-day'), { still: true });
  // What the slider holds: the clock, rounded to 5 minutes.
  const press = by => p.seek(Math.round(toMinutes(p.view().clock) / 5) * 5 + by);
  for (let i = 1; i < p.steps.length; i++) { press(5); expect(p.view().step).toBe(i); }
  for (let i = p.steps.length - 2; i >= 0; i--) { press(-5); expect(p.view().step).toBe(i); }
  p.seek(toMinutes('14:01'));
  expect(p.steps[p.view().step].at).toBe('14:01');
  // Dragged slowly, it never jumps back and forth.
  p.seek(360, { held: true });
  let last = 0;
  for (let minutes = 360; minutes <= 1440; minutes += 5) {
    p.seek(minutes, { held: true });
    expect(p.view().step).toBeGreaterThanOrEqual(last);
    expect(toMinutes(p.view().clock)).toBeLessThanOrEqual(minutes);
    last = p.view().step;
  }
});
it('never runs backwards when the first frame is older than the start', () => {
  const p = createPlayer(readLink('?step=5'));
  p.start(); frame(-8);
  expect(p.view().step).toBe(4);
});
it('is over on the last step with reduced motion, and plays from the start again', () => {
  const p = createPlayer(readLink('?step=7'), { still: true });
  expect(p.view()).toMatchObject({ ended: true, clock: '10:21' });
  p.toggle();
  expect(p.view()).toMatchObject({ step: 0, playing: true, ended: false });
});
