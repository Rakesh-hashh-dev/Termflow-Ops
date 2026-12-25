import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { STATIONS } from '../data/campus.js';
import { RESULTS } from '../data/results.js';
import { challenge, directory, exercises, markdown } from '../lib/guide.js';
import './guide.css';

export function download(view, url) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([markdown(view, url)], { type: 'text/markdown;charset=utf-8' }));
  link.download = 'termflow-' + view.flow.id + '-' + view.run.id + '.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

function Practice({ inspect }) {
  const [answers, set] = useState([]);
  const [hint, reveal] = useState(false);
  const [index, go] = useState(0);
  const q = challenge(index);
  const chosen = answers[index];
  const score = answers.filter((a, i) => a === challenge(i).answer).length;
  const final = index === exercises.length - 1;
  return (
    <div className="practice">
      <small>
        Challenge {index + 1} of {exercises.length} · {score} correct
      </small>
      <h3>{q.target}</h3>
      <p>Offline · {q.off.map((id) => STATIONS[id].name).join(' + ')}</p>
      <p>What happens to this service?</p>
      <div className="answers">
        {['works', 'partly', 'waits', 'stops'].map((id) => (
          <button key={id} aria-pressed={chosen === id} disabled={!!chosen} onClick={() => set([...answers, id])}>
            {RESULTS[id].name}
          </button>
        ))}
      </div>
      {chosen ? (
        <div role="status">
          <h4>{chosen === q.answer ? 'Correct' : 'Expected outcome · ' + RESULTS[q.answer].name}</h4>
          <p>{q.run.steps[q.step].text}</p>
          {final && (
            <p>
              Finished · {score} of {exercises.length} correct
            </p>
          )}
          <button
            className="accent"
            onClick={() => {
              reveal(false);
              if (final) set([]);
              go(final ? 0 : index + 1);
            }}
          >
            {final ? 'Start again' : 'Next challenge →'}
          </button>
          <button onClick={() => inspect(q)}>Inspect on campus</button>
        </div>
      ) : hint ? (
        <p>{q.hint}</p>
      ) : (
        <button onClick={() => reveal(true)}>Show hint</button>
      )}
    </div>
  );
}

export function Guide({ tab, close, pick, show, inspect }) {
  const modal = useRef(null);
  const [query, search] = useState('');
  const [practice, switchTab] = useState(tab === 'challenge');
  // Closed before React takes it off the page, or the browser can't give the focus back.
  useLayoutEffect(() => {
    const box = modal.current;
    box.showModal();
    box.querySelector('input')?.focus();
    return () => box.close();
  }, []);
  const matches = directory(query);
  function choose(item) {
    close();
    if (item.flow) show(item.flow);
    else pick(item.id);
  }
  return (
    <dialog
      ref={modal}
      aria-label="Explore campus"
      className="guide"
      onCancel={close}
      onClick={(e) => {
        if (e.target === modal.current) close();
      }}
    >
      <div className="guideBody">
        <div className="guideTabs">
          <button aria-pressed={!practice} onClick={() => switchTab(false)}>
            Directory
          </button>
          <button aria-pressed={practice} onClick={() => switchTab(true)}>
            Challenges
          </button>
          <button aria-label="Close guide" onClick={close}>
            ×
          </button>
        </div>
        {practice ? (
          <Practice
            inspect={(q) => {
              close();
              inspect(q);
            }}
          />
        ) : (
          <>
            <input
              type="search"
              aria-label="Search campus"
              value={query}
              placeholder="Find a building, service or workflow"
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches.length) choose(matches[0]);
              }}
            />
            <div className="matches">
              {matches.map((item) => (
                <button key={item.id ? 'station-' + item.id : 'flow-' + item.flow.id} onClick={() => choose(item)}>
                  <b>{item.name}</b>
                  <small>{item.detail}</small>
                </button>
              ))}
              {!matches.length && <p>No matches. Try “health” or “dispatch”.</p>}
            </div>
            <small>Press / to search · Enter opens the first result</small>
          </>
        )}
      </div>
    </dialog>
  );
}

export function Remote({ win, view, player, exit, toggleTech }) {
  const { flow, run, step, playing, ended } = view;
  useEffect(() => {
    const end = () => win.close();
    window.addEventListener('pagehide', end);
    return () => window.removeEventListener('pagehide', end);
  }, [win]);
  function move(i) {
    player.goTo(i);
    player.pause();
  }
  if (win.closed) return null;
  return createPortal(
    <main>
      <small>TermFlow · Presenter controls</small>
      <h1>{flow.name}</h1>
      <p>
        {run.name} · {view.clock} · {step + 1} / {run.steps.length}
      </p>
      <progress max={run.steps.length} value={step + 1} />
      <h2>{run.steps[step].title}</h2>
      <p>{run.steps[step].text}</p>
      <p>Up next · {run.steps[step + 1]?.title ?? 'End of scenario'}</p>
      <button disabled={!step} onClick={() => move(step - 1)}>
        Back
      </button>
      <button onClick={player.toggle}>{ended ? 'Replay' : playing ? 'Pause' : 'Play'}</button>
      <button disabled={step === run.steps.length - 1} onClick={() => move(step + 1)}>
        Next
      </button>
      <button onClick={toggleTech}>X-ray</button>
      <button onClick={player.cycleSpeed}>{view.speed}×</button>
      <button onClick={exit}>End presentation</button>
    </main>,
    win.document.body,
  );
}
