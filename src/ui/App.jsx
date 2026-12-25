import { Component, lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPlayer } from '../lib/player.js';
import { readLink, readLook, readSettings, writeLink } from '../lib/link.js';
import { lasting } from '../lib/timeline.js';
import { Guide, Remote, download } from './Guide.jsx';
import Labels from './Labels.jsx';
import { Caption, Comparison, Dependencies, Phone, Presentation } from './Insights.jsx';
import { related, stops } from '../lib/insights.js';
import './studio.css';
import './menus.css';
import Menus from './Menus.jsx';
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
  const [initial] = useState(() => readSettings(location.search, flow));
  const previousFlow = useRef(flow);
  const [guide, openGuide] = useState(null);
  const [remote, setRemote] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const [technical, tech] = useState(initial.technical);
  const [mode, setMode] = useState(initial.mode);
  const [quality, setQuality] = useState('Auto');
  const [angle, rotate] = useState(initial.angle);
  const [fold, setFold] = useState(false);
  const [wide, overview] = useState(initial.wide);
  const [compare, setCompare] = useState(!!initial.comparison);
  const [against, setAgainst] = useState(initial.comparison);
  const [present, setPresent] = useState(false);
  const [phone, setPhone] = useState(initial.phone);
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
  const comparison = comparing
    ? (flow.runs.find((r) => r !== run && r.id === against) ?? flow.runs.find((r) => r !== run)).id
    : '';
  const link = writeLink({ flow, run, step, look, technical, mode, angle, wide, phone, comparison });
  const closeMenu = () => document.querySelector('.menu:popover-open')?.hidePopover();
  function explore(tab) {
    closeMenu();
    setIntro(false);
    player.pause();
    openGuide(tab);
  }
  useEffect(() => {
    const key = (e) => {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !present &&
        !guide &&
        !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
      ) {
        e.preventDefault();
        explore('directory');
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });
  function presenter() {
    const win = window.open('', '_blank', 'popup,width=450,height=570');
    if (!win) {
      setBlocked(true);
      return;
    }
    win.document.title = 'TermFlow presenter';
    const css = win.document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('/presenter.css', location.origin).href;
    win.document.head.append(css);
    win.addEventListener('pagehide', () => setRemote(null), { once: true });
    closeMenu();
    setRemote(win);
    setBlocked(false);
    setPicked(null);
    setPresent(true);
  }
  function pick(id) {
    setPicked(id);
    if (id) {
      player.pause();
      overview(false);
    }
  }
  function exit() {
    remote?.close();
    setRemote(null);
    setPresent(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  // The button that ended the presentation is gone, so the focus goes back to the menu that started it.
  const presented = useRef(false);
  useEffect(() => {
    if (presented.current && !present) document.querySelector('.shareToggle')?.focus();
    presented.current = present;
  }, [present]);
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
    if (previousFlow.current === flow) return;
    previousFlow.current = flow;
    setCompare(false);
    setAgainst('');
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
      history.replaceState(history.state, '', location.pathname + link + location.hash);
    }, 200);
    return () => clearTimeout(timer);
  }, [link]);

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
        <Menus
          {...{ player, flow, failed, technical, tech, look, setLook, mode, setMode, quality, setQuality }}
          {...{ angle, rotate, wide, overview, phone, setPhone, show, presenter, blocked, launch }}
          unpick={() => setPicked(null)}
          guide={explore}
          report={() => download(view, new URL(location.pathname + link, location.origin).href)}
        />
      </header>
      <main>
        {guide && (
          <Guide
            tab={guide}
            close={() => openGuide(null)}
            pick={pick}
            show={show}
            inspect={(q) => {
              setFold(false);
              setPicked(null);
              player.open(q.flow, q.run, q.step);
              player.pause();
            }}
          />
        )}
        {remote && (
          <Remote win={remote} view={view} player={player} exit={exit} toggleTech={() => tech(!technical)} />
        )}
        {present && (
          <Presentation
            toggleTech={() => tech(!technical)}
            view={view}
            player={player}
            exit={exit}
            technical={technical}
          />
        )}
        {comparing && <Comparison id={comparison} set={setAgainst} view={view} close={() => setCompare(false)} />}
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
          link={link}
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
