import { Component, lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { EXPLORE, TOUR } from '../data/workflows.js';
import { createPlayer } from '../lib/player.js';
import { readLink, readLook, writeLink } from '../lib/link.js';
import { lasting } from '../lib/timeline.js';
import Extras from './Extras.jsx';
import Labels from './Labels.jsx';
import { Caption, Comparison, Dependencies, Phone, Presentation } from './Insights.jsx';
import { related, stops } from '../lib/insights.js';
import './studio.css';
import StationCard from './StationCard.jsx';
import StoryPanel from './StoryPanel.jsx';

const Campus = lazy(() => import('../scene/Campus.jsx'));

// Checked up front, because a renderer that fails to start doesn't always reach an error boundary.
function canDraw() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

// The story starts by itself once, and never after the visitor has taken over.
function createStory() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const player = createPlayer(readLink(location.search), { still });
  let taken = still;
  for (const name of ['toggle', 'restart', 'open', 'goTo', 'seek']) {
    const act = player[name];
    player[name] = (...args) => {
      taken = true;
      act(...args);
    };
  }
  player.begin = () => {
    if (taken) return;
    taken = true;
    player.start();
  };
  return player;
}

class SceneBoundary extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

function firstVisit() {
  try {
    return !sessionStorage.getItem('ops.welcome');
  } catch {
    return true;
  }
}
export default function App() {
  const [player] = useState(createStory);
  const view = useSyncExternalStore(player.onView, player.view);
  const [look, setLook] = useState(() => readLook(location.search));
  const [picked, setPicked] = useState(null);
  const [focused, setFocused] = useState(null);
  const [failed, setFailed] = useState(() => !canDraw());
  const [labels] = useState(() => new Map());
  const { flow, run, step } = view;
  const [technical, tech] = useState(false);
  const [mode, setMode] = useState('Contextual');
  const [quality, setQuality] = useState('Auto');
  const [angle, rotate] = useState(0);
  const [fold, setFold] = useState(false);
  const [wide, overview] = useState(false);
  const [compare, setCompare] = useState(false);
  const [present, setPresent] = useState(false);
  const [phone, setPhone] = useState(flow.id === 'one-student');
  const [intro, setIntro] = useState(() => !player.still && !location.search && !failed && firstVisit());
  const selected = run.steps[step];
  const connections = picked && related(picked);
  const context = picked
    ? [picked, ...connections.inputs, ...connections.outputs]
    : technical
      ? [...new Set(run.steps.flatMap(stops))]
      : stops(selected);
  const comparing = compare && flow.runs.length > 1 && !present && !picked;
  const preview = !flow.rebuild && phone && !picked && !comparing && !present;
  function pick(id) {
    setPicked(id);
    if (id) {
      player.pause();
      overview(false);
    }
  }
  function exit() {
    setPresent(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  function launch() {
    setPicked(null);
    setPresent(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  }
  useEffect(() => {
    const change = () => {
      if (!document.fullscreenElement) setPresent(false);
    };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  useEffect(() => {
    setCompare(false);
    setPicked(null);
    setPhone(flow.id === 'one-student');
  }, [flow]);
  useEffect(() => {
    if (failed) {
      setIntro(false);
      return;
    }
    if (!intro) return;
    try {
      sessionStorage.setItem('ops.welcome', '1');
    } catch {
      /* storage disabled */
    }
    const skip = () => setIntro(false);
    const timer = setTimeout(skip, 4500);
    addEventListener('keydown', skip);
    addEventListener('pointerdown', skip);
    return () => {
      clearTimeout(timer);
      removeEventListener('keydown', skip);
      removeEventListener('pointerdown', skip);
    };
  }, [intro, failed]);

  // These play for a while, so the pause button should be the next thing at hand.
  function show(next) {
    setPicked(null);
    setFold(false);
    player.open(next);
    document.querySelector('.controls .main').focus();
  }

  // Break it yourself: the story goes to the first thing that the switch has changed.
  function switchTo(off) {
    const next = flow.rebuild(off);
    const changed = next.steps.findIndex(
      (s, i) => s.result !== run.steps[i].result || s.text !== run.steps[i].text,
    );
    player.open(flow, next, changed < 0 ? step : changed);
  }
  const flip = (id) => switchTo(run.off.includes(id) ? run.off.filter((other) => other !== id) : [...run.off, id]);

  useEffect(() => player.pause, [player]);

  // The scene starts the story when it has drawn. This covers a failed or very slow one.
  useEffect(() => {
    if (intro && !failed) return;
    const timer = setTimeout(player.begin, failed ? 0 : 4000);
    return () => clearTimeout(timer);
  }, [player, failed, intro]);

  // Not on every step of a fast drag: Safari throws after 100 changes in a short time.
  useEffect(() => {
    const timer = setTimeout(() => {
      history.replaceState(
        history.state,
        '',
        location.pathname + writeLink({ flow, run, step, look }) + location.hash,
      );
    }, 200);
    return () => clearTimeout(timer);
  }, [flow, run, step, look]);

  return (
    <div
      className={['studio', technical && 'technical', present && 'present', intro && 'intro']
        .filter(Boolean)
        .join(' ')}
    >
      {intro && (
        <button className="welcome" onClick={() => setIntro(false)}>
          Inside TermFlow · Skip intro →
        </button>
      )}
      {!failed && (
        <div className="scene" aria-hidden="true">
          <SceneBoundary onFail={() => setFailed(true)}>
            <Suspense fallback={null}>
              <Campus
                player={player}
                look={look}
                labels={labels}
                picked={picked}
                focused={focused}
                onPick={present || intro ? () => {} : pick}
                onReady={player.begin}
                {...{ quality, technical, angle, wide, present, intro, comparing, preview, view, mode, fold }}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      <header>
        <div>
          <h1>TermFlow Operations</h1>
          <p>
            <span className="wide-only">Inside the timetable app · Simulated classes and students</span>
            <span className="phone-only">Inside a timetable app</span>
          </p>
        </div>
        <nav aria-label="Ways to explore">
          {!failed && (
            <button className="architecture" aria-pressed={technical} onClick={() => tech(!technical)}>
              X-ray
            </button>
          )}
          {EXPLORE.map((way) => (
            <button
              key={way.id}
              type="button"
              className="way"
              aria-pressed={way === flow}
              onClick={() => show(way)}
            >
              {way.short}
            </button>
          ))}
          <button type="button" className="tour" onClick={() => show(TOUR)}>
            <span className="wide-only">Take the tour</span>
            <span className="phone-only">Tour</span>
          </button>
          <button className="viewToggle" popoverTarget="views" aria-label="View options">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none">
              <path d="M2 7h5m5 0h10M2 17h10m5 0h5" />
              <circle cx="9.5" cy="7" r="2.5" />
              <circle cx="14.5" cy="17" r="2.5" />
            </svg>
          </button>
          <div id="views" popover="auto" className="extras views">
            <h2>Campus view</h2>
            {!failed && (
              <>
                <button aria-pressed={technical} onClick={() => tech(!technical)}>
                  X-ray architecture
                </button>
                <label>
                  Labels
                  <select aria-label="Labels" value={mode} onChange={(e) => setMode(e.target.value)}>
                    {['Minimal', 'Contextual', 'All'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Quality
                  <select aria-label="Quality" value={quality} onChange={(e) => setQuality(e.target.value)}>
                    {['Auto', 'Economy', 'Balanced', 'Ultra'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Orbit
                  <input type="range" min="-35" max="35" value={angle} onChange={(e) => rotate(+e.target.value)} />
                </label>
                <button
                  aria-pressed={wide}
                  onClick={() => {
                    setPicked(null);
                    overview(!wide);
                  }}
                >
                  Campus overview
                </button>
                <button
                  onClick={() => {
                    rotate(0);
                    overview(false);
                    setPicked(null);
                  }}
                >
                  Reset camera
                </button>
              </>
            )}
            {!flow.rebuild && (
              <button aria-pressed={phone} onClick={() => setPhone(!phone)}>
                Phone preview
              </button>
            )}
            <button
              onClick={() => {
                document.getElementById('views').hidePopover();
                launch();
              }}
            >
              Present fullscreen ↗
            </button>
          </div>
          {!failed && <Extras player={player} look={look} onLook={setLook} />}
        </nav>
      </header>
      <main>
        {present && <Presentation view={view} player={player} exit={exit} technical={technical} />}
        {comparing && <Comparison view={view} close={() => setCompare(false)} />}
        {preview && <Phone view={view} close={() => setPhone(false)} />}
        <StoryPanel
          fold={fold}
          setFold={setFold}
          compare={comparing}
          onCompare={() => {
            setPicked(null);
            setCompare(!comparing);
          }}
          player={player}
          view={view}
          look={look}
          onFlip={flip}
          onRepair={() => switchTo([])}
        />
        {failed ? (
          <p className="no-scene" role="status">
            The 3D view didn’t load. The steps <span className="beside">on the left</span>
            <span className="below">below</span> tell the whole story.
          </p>
        ) : (
          <>
            <Labels
              labels={labels}
              active={picked ?? run.steps[step].where}
              picked={picked}
              trouble={lasting(run.steps, { index: step, progress: 0 }).trouble}
              context={context}
              mode={mode}
              technical={technical}
              onPick={pick}
              onFocus={setFocused}
            />
            {!present && !picked && <Caption player={player} view={view} technical={technical} />}
          </>
        )}
        {picked && (
          <StationCard id={picked} onClose={() => setPicked(null)}>
            <Dependencies id={picked} pick={pick} open={show} />
            {run.off && (
              <button type="button" className="flip" onClick={() => flip(picked)}>
                {run.off.includes(picked) ? 'Switch it back on' : 'Switch it off'}
              </button>
            )}
          </StationCard>
        )}
      </main>
    </div>
  );
}
