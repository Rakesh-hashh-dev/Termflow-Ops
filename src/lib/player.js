import { clockAt, lengthOf, locate, startOf, timeAt, toClock, toMinutes } from './timeline.js';

// Holds the playing workflow. React reads `view()`, which only changes when a step, the
// clock or a control changes; the 3D scene reads `time` on every frame.
export function createPlayer({ flow, run, step }, { still = false } = {}) {
  const viewers = new Set();
  const frames = new Set();
  // With reduced motion a step is shown finished, because nothing moves to its end.
  const land = (r, i) => startOf(r.steps, i) + (still ? r.steps[i].secs * 0.999 : 0);
  let time = land(run, step), playing = false, speed = 1, raf = 0, last = 0, current;

  // A step parked at its end still shows its own time, not the next step's.
  function minutes() {
    const spot = locate(run.steps, time);
    return still && !playing ? toMinutes(run.steps[spot.index].at) : clockAt(run.steps, spot);
  }
  function read() {
    const step = locate(run.steps, time).index;
    // With reduced motion the last step is parked just before its end, and that is the end.
    const ended = time >= lengthOf(run.steps) || (still && !playing && step === run.steps.length - 1);
    return { flow, run, step, clock: toClock(minutes()), playing, speed, ended };
  }
  function publish() {
    const next = read();
    if (!current || Object.keys(next).some(key => next[key] !== current[key])) { current = next; viewers.forEach(f => f()); }
    frames.forEach(f => f());
  }
  function tick(now) {
    // A hidden tab stops ticking; the cap keeps the story from jumping when it returns.
    time = Math.min(lengthOf(run.steps), time + Math.min(0.05, Math.max(0, now - last) / 1000) * speed);
    last = now;
    if (time >= lengthOf(run.steps)) playing = false;
    raf = playing ? requestAnimationFrame(tick) : 0;
    publish();
  }
  function start() {
    playing = true;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    publish();
  }
  function pause() { playing = false; cancelAnimationFrame(raf); raf = 0; publish(); }

  current = read();
  return {
    view: () => current,
    onView: f => { viewers.add(f); return () => viewers.delete(f); },
    onFrame: f => { frames.add(f); return () => frames.delete(f); },
    get spot() { return locate(run.steps, time); },
    get steps() { return run.steps; },
    get minutes() { return minutes(); },
    get still() { return still; },
    start, pause,
    toggle() { if (current.ended) { time = 0; start(); } else if (playing) pause(); else start(); },
    restart() { time = 0; start(); },
    open(nextFlow, nextRun = nextFlow.runs[0], step = 0) { flow = nextFlow; run = nextRun; time = land(run, step); if (still) pause(); else start(); },
    // Playing on from the chosen step shows what happens in it.
    goTo(index) { time = land(run, index); if (still) pause(); else start(); },
    // Moves the campus clock. With reduced motion it goes from step to step, and an arrow key
    // always moves on by one. While the handle is held it only follows the finger.
    seek(minutes, { held = false } = {}) {
      time = timeAt(run.steps, minutes);
      if (still) {
        const here = current.step, there = locate(run.steps, time).index;
        const moved = minutes - toMinutes(run.steps[here].at);
        // An arrow key moves less than 8 minutes, counting the slider's rounding.
        const next = !held && (there === here || Math.abs(moved) < 8) ? here + Math.sign(moved) : there;
        time = land(run, Math.min(run.steps.length - 1, Math.max(0, next)));
        pause();
      } else publish();
    },
    cycleSpeed() { speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1; publish(); },
  };
}
