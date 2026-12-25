import { useRef } from 'react';
import { skyStrip } from '../lib/daylight.js';
import { toMinutes } from '../lib/timeline.js';

const HOURS = [6, 9, 12, 15, 18, 21, 24];
// Minutes per arrow key. The browser rounds to this too, and would report its own rounding
// back as a move, so the value it gets is rounded already.
const NOTCH = 5;

// Drag through the day. The strip behind the handle is the colour of the sky at that time.
export default function DayBar({ player, view }) {
  const resume = useRef(false);
  const held = useRef(false);
  const { run, step, clock, playing } = view;
  const { from, to } = run;
  const place = minutes => ({ '--at': (minutes - from) / (to - from) });
  const events = [...new Set(run.steps.map(s => s.at))];

  // The clock waits while the handle is held.
  function hold() {
    held.current = true;
    resume.current = playing;
    if (playing) player.pause();
  }
  function release() {
    held.current = false;
    if (resume.current) player.start();
    resume.current = false;
  }

  return (
    <div className="daybar">
      <div className="events" aria-hidden="true">
        {events.map(at => <i key={at} className={toMinutes(at) <= toMinutes(clock) ? 'past' : undefined} style={place(toMinutes(at))} />)}
      </div>
      <input
        type="range"
        min={from}
        max={to}
        step={NOTCH}
        value={Math.round(toMinutes(clock) / NOTCH) * NOTCH}
        style={{ '--strip': skyStrip(from, to) }}
        aria-label="Time of day"
        // While it plays, once per step: a screen reader would read out every minute.
        aria-valuetext={`${playing ? run.steps[step].at : clock}, ${run.steps[step].title}`}
        onChange={e => player.seek(Number(e.target.value), { held: held.current })}
        onPointerDown={hold}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <div className="hours" aria-hidden="true">
        {HOURS.map(hour => <span key={hour} style={place(hour * 60)}>{hour}:00</span>)}
      </div>
    </div>
  );
}
