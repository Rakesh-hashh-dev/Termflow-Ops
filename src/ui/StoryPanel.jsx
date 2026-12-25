import { useEffect, useRef, useState } from 'react';
import { RESULTS } from '../data/results.js';
import { EXPLORE, TOUR, WORKFLOWS } from '../data/workflows.js';
import { layoutOf } from '../lib/layout.js';

import DayBar from './DayBar.jsx';
import { Outcome } from './Insights.jsx';
import Switches from './Switches.jsx';

const LISTED = [...EXPLORE, ...WORKFLOWS];
const GROUPS = [...new Set(LISTED.map((w) => w.group))];

export default function StoryPanel({ fold, setFold, compare, onCompare, player, view, link, onFlip, onRepair }) {
  const { flow, run, step, clock, playing, speed, ended } = view;

  const { still } = player;
  const list = useRef(null);
  const runs = useRef(null);
  const shown = useRef({ run, step });
  const swipe = useRef(null);
  const touring = flow === TOUR;
  const breaking = Boolean(flow.rebuild);

  // Scrolls the row of runs sideways only, never the page.
  useEffect(() => {
    const box = runs.current;
    if (!box) return;
    const item = box.querySelector('[aria-pressed="true"]').getBoundingClientRect();
    const seen = box.getBoundingClientRect();
    const left =
      item.left < seen.left + 14 ? item.left - seen.left - 14 : Math.max(0, item.right - seen.right + 14);
    if (left) box.scrollBy({ left, behavior: still ? 'auto' : 'smooth' });
  }, [run, still]);

  // Scrolls the list only, so the page itself never moves. Someone who has scrolled away is left alone.
  useEffect(() => {
    const box = list.current;
    if (ended) {
      box.scrollTop = 0;
      return;
    }
    const seen = box.getBoundingClientRect();
    const items = box.querySelectorAll('ol button');
    const before = shown.current;
    shown.current = { run, step };
    if (run === before.run && step === before.step + 1) {
      const last = items[before.step].getBoundingClientRect();
      if (last.bottom < seen.top || last.top > seen.bottom) return;
    }
    const item = items[step];
    const room = Math.max(0, box.clientHeight - item.offsetHeight);
    const top = item.getBoundingClientRect().top - seen.top + box.scrollTop;
    box.scrollTo({ top: top - Math.min(room, 56), behavior: still ? 'auto' : 'smooth' });
  }, [run, step, still, ended, fold]);

  // A swipe on the top row folds or opens the panel, where it is a sheet at the bottom.
  function press(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary || layoutOf(innerWidth, innerHeight) !== 'sheet') return;
    swipe.current = { x: e.clientX, y: e.clientY };
  }
  function lift(e) {
    const from = swipe.current;
    swipe.current = null;
    if (!from || !e.isPrimary) return;
    const down = e.clientY - from.y;
    if (Math.abs(down) > 32 && Math.abs(down) > Math.abs(e.clientX - from.x)) setFold(down > 0);
  }

  return (
    <section className={fold ? 'panel folded' : 'panel'} aria-label={flow.name}>
      <div
        className="progressRow"
        onPointerDown={press}
        onPointerUp={lift}
        onPointerCancel={() => (swipe.current = null)}
      >
        <button aria-expanded={!fold} onClick={() => setFold(!fold)}>
          {fold ? '＋ Show steps' : '− Steps'} {step + 1}/{run.steps.length}
        </button>
        <progress value={step + 1} max={run.steps.length} aria-label="Workflow progress" />
        {flow.runs.length > 1 && (
          <button aria-pressed={compare} onClick={onCompare}>
            Compare
          </button>
        )}
      </div>
      <div className="now-at">
        <label className="sr-only" htmlFor="workflow">
          Workflow
        </label>
        <select
          id="workflow"
          value={flow.id}
          onChange={(e) => player.open(LISTED.find((w) => w.id === e.target.value))}
        >
          {touring && <option value={TOUR.id}>{TOUR.name}</option>}
          {GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {LISTED.filter((w) => w.group === group).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {!breaking && <time className="clock">{clock}</time>}
        <h2 className="sr-only">{flow.runs.length > 1 ? `${flow.name}: ${run.name}` : flow.name}</h2>
      </div>
      {flow.slider && <DayBar player={player} view={view} />}
      {breaking && <Switches off={run.off} onFlip={onFlip} />}
      {flow.runs.length > 1 && (
        <select
          className="compactRuns"
          aria-label={flow.choose ?? 'Scenario'}
          value={run.id}
          onChange={(e) =>
            player.open(
              flow,
              flow.runs.find((r) => r.id === e.target.value),
            )
          }
        >
          {flow.runs.map((r) => (
            <option value={r.id} key={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      )}
      {flow.runs.length > 1 && (
        <div className="runs" ref={runs} role="group" aria-label={flow.choose ?? 'What happens'}>
          {flow.runs.map((r) => (
            <button key={r.id} type="button" aria-pressed={r === run} onClick={() => player.open(flow, r)}>
              {r.name}
            </button>
          ))}
        </div>
      )}
      {run.note && (
        <p className="note" role={breaking ? 'status' : undefined}>
          {run.note}
        </p>
      )}
      <div className={breaking ? 'steps untimed' : 'steps'} ref={list}>
        {ended && <Outcome player={player} view={view} />}
        <ol>
          {run.steps.map((s, i) => (
            <li key={`${run.id}-${i}`}>
              <button
                type="button"
                className={i === step ? 'now' : i < step ? 'done' : undefined}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => player.goTo(i)}
              >
                {!breaking && <time>{s.at}</time>}
                <span>
                  <b>{s.title}</b>
                  {s.result && (
                    <span className="result">
                      <i style={{ background: RESULTS[s.result].colour }} />
                      {RESULTS[s.result].name}
                    </span>
                  )}
                  <span className={i === step ? 'detail' : 'sr-only'}>{s.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <p className="phone-only made-up">
          TermFlow is a student timetable app. Students and classes here are made up.
        </p>
      </div>
      <div className="controls">
        {touring && ended ? (
          <>
            <button type="button" className="main" onClick={() => player.open(WORKFLOWS[0])}>
              See a workflow
            </button>
            <button type="button" onClick={player.restart}>
              Play again
            </button>
          </>
        ) : (
          <>
            <button type="button" className="main" onClick={player.toggle}>
              {ended ? 'Play again' : playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" aria-label={`Speed ${speed}×, change speed`} onClick={player.cycleSpeed}>
              {speed}×
            </button>
            {breaking ? (
              // Stays in place when there is nothing to repair, so that focus isn't lost.
              <button
                type="button"
                aria-disabled={!run.off.length}
                onClick={() => {
                  if (run.off.length) onRepair();
                }}
              >
                All on
              </button>
            ) : (
              <button type="button" onClick={player.restart}>
                Restart
              </button>
            )}
          </>
        )}
        <CopyLink link={link} />
      </div>
    </section>
  );
}

function CopyLink({ link }) {
  const [copied, setCopied] = useState(false);
  const [byHand, setByHand] = useState(null);
  const field = useRef(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (byHand) field.current.select();
  }, [byHand]);

  async function copy() {
    const address = new URL(location.pathname + link, location.origin).href;
    try {
      await navigator.clipboard.writeText(address);
      setByHand(null);
      setCopied(true);
    } catch {
      setByHand(address);
    }
  }

  return (
    <>
      <button type="button" className="copy" onClick={copy}>
        {copied ? 'Copied' : 'Copy link'}
      </button>
      <span className="sr-only" role="status">
        {copied ? 'Link copied' : byHand ? 'Copy the address from the field' : ''}
      </span>
      {byHand && (
        <input
          ref={field}
          className="address"
          readOnly
          value={byHand}
          aria-label="Address of this step"
          onFocus={(e) => e.target.select()}
          onBlur={() => setByHand(null)}
        />
      )}
    </>
  );
}
