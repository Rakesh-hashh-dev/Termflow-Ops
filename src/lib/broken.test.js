import { describe, expect, it } from 'vitest';
import { breakIt } from '../data/breakIt.js';
import { STATIONS } from '../data/campus.js';
import { pathOf } from './timeline.js';

const IDS = Object.keys(STATIONS);
const all = breakIt.runs[0].steps;
const step = (off, title) => breakIt.rebuild(off).steps.find(s => s.title === title);

describe('break it yourself', () => {
  it('starts with everything working', () => {
    expect(all.every(s => s.result === 'works')).toBe(true);
  });
  it('shows an effect for every building', () => {
    for (const id of IDS) expect(breakIt.rebuild([id]).steps.some((s, i) => s.text !== all[i].text), id).toBe(true);
  });
  it('never sends a letter through or out of a building that is off', () => {
    for (const a of IDS) for (const b of IDS) for (const c of IDS) {
      const { off, steps } = breakIt.rebuild([a, b, c]);
      for (const s of steps.filter(s => s.route)) {
        expect(() => pathOf(s.route)).not.toThrow();
        for (const id of s.route.split('>').slice(0, -1)) expect(off, `${off}: ${s.title}`).not.toContain(id);
        if (s.lights) expect(off).not.toContain(s.route.split('>').at(-1));
      }
    }
  });
  it('never gets better when a second building is switched off', () => {
    // Except that a print works that is down does raise the alert that an unreadable sheet doesn’t.
    const rank = ['works', 'partly', 'waits', 'stops'];
    for (const a of IDS) for (const b of IDS) breakIt.rebuild([a, b]).steps.forEach((s, i) => {
      if (a === 'office' && b === 'print' && s.where === 'health') return;
      expect(rank.indexOf(s.result)).toBeGreaterThanOrEqual(rank.indexOf(breakIt.rebuild([a]).steps[i].result));
    });
  });
  it('falls back to a saved copy only while the records hall is open', () => {
    expect(step(['print'], 'Class reminders')).toMatchObject({ result: 'partly', where: 'hostel' });
    expect(step(['print', 'records'], 'Class reminders')).toMatchObject({ result: 'stops', where: 'records' });
  });
  it('promises nothing that another closed building prevents', () => {
    const cancelled = 'News that a class is cancelled', faults = 'Telling the admins about faults';
    expect(step(['admin'], cancelled).text).toMatch(/already published still go out/);
    for (const other of ['desk', 'tower', 'post', 'records', 'hostel']) expect(step(['admin', other], cancelled).text).toBe('Nobody can cancel a class in the app.');
    expect(step(['admin', 'print'], cancelled).text).toMatch(/already published still go out/);
    expect(step(['office'], faults).text).toMatch(/raises no alert/);
    expect(step(['office', 'print'], faults).text).toMatch(/get a push that the print works is down/);
  });
  it('sums up what is left', () => {
    expect(breakIt.rebuild([]).note).toMatch(/^Everything is running/);
    expect(breakIt.rebuild(['registrar']).note).toBe('Registrar off: 1 stops, 10 work as usual.');
  });
});
