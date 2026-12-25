import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Labels from '../ui/Labels.jsx';
import StationCard from '../ui/StationCard.jsx';

import { LAMPS, board, clock, headline, lower, minutesOf, notes, span } from './jobs.js';
import { SAMPLES, readSample } from './sample.js';
import { useReading } from './useReading.js';

// The wall display has no panel: the campus gets everything below the headline.
const NightCampus = lazy(() => import('./NightCampus.jsx'));
class MapBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const WALL = (width, height) => ({
  left: 16,
  right: width - 16,
  top: Math.min(230, height * 0.36),
  bottom: height - 16,
});

const Lamp = ({ lamp }) => <i className="lamp" style={{ background: LAMPS[lamp] }} />;

export default function Monitor({ liveRead, account }) {
  const [sample, setSample] = useState(
    () => SAMPLES.find((s) => s.id === new URLSearchParams(location.search).get('sample'))?.id ?? SAMPLES[0].id,
  );
  const [wall, setWall] = useState(() => new URLSearchParams(location.search).has('wall'));
  const [picked, setPicked] = useState(null);
  const [labels] = useState(() => new Map());
  const sampleRead = useCallback(() => readSample(sample, Date.now()), [sample]);
  const { reading: latest, failed, now: current, history, denied } = useReading(liveRead ?? sampleRead);
  const [replay, setReplay] = useState(null);
  const [issues, filter] = useState(false);
  const [compact, setCompact] = useState(false);
  const reading = history.find((h) => h.at === replay && h.at !== latest?.at) ?? latest;
  const now = reading !== latest ? reading.at : current;
  const frames = useMemo(
    () => (reading === latest ? history : history.filter((h) => h.at <= reading.at)),
    [history, reading, latest],
  );
  const timeline = useMemo(
    () =>
      frames
        .flatMap((frame, i) =>
          frame.jobs.flatMap((job) => {
            const before = frames[i - 1]?.jobs.find((other) => other.id === job.id);
            if (before?.lamp === job.lamp || (!before && job.lamp === 'good')) return [];
            return [{ name: job.name, at: frame.at, text: job.lamp === 'good' ? 'Back on schedule' : job.text }];
          }),
        )
        .reverse(),
    [frames],
  );
  const badge = <b className="sample">{liveRead ? 'Live timers' : 'Made-up data'}</b>;
  const jobs = useMemo(() => board(reading, now), [reading, now]);
  const summary = headline(jobs);
  const wrong = jobs.filter((job) => job.lamp === 'warn' || job.lamp === 'bad');

  useEffect(() => {
    const q = new URLSearchParams();
    if (liveRead) q.set('live', '1');
    else if (sample !== SAMPLES[0].id) q.set('sample', sample);
    if (wall) q.set('wall', '');
    window.history.replaceState(null, '', location.pathname + (q.size ? `?${q}`.replace('wall=', 'wall') : ''));
  }, [sample, wall, liveRead]);

  // Leaving full screen, with Escape for example, also leaves the wall display.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setWall(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  function openWall() {
    setPicked(null);
    setReplay(null);
    setWall(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  }
  function closeWall() {
    setWall(false);
    if (document.fullscreenElement) document.exitFullscreen();
  }

  const readAt = reading
    ? `${reading === latest ? 'Last reading' : 'Recorded at'} ${clock(reading.at)}`
    : failed
      ? 'No reading yet'
      : 'Reading';

  return (
    <>
      <div className="scene" aria-hidden="true">
        <MapBoundary>
          <Suspense fallback={null}>
            <NightCampus
              jobs={jobs}
              minutes={minutesOf(now)}
              area={wall ? WALL : undefined}
              labels={labels}
              picked={picked}
              onPick={wall ? () => {} : setPicked}
            />
          </Suspense>
        </MapBoundary>
      </div>
      {wall ? (
        <main className="wall">
          <h1 className="sr-only">TermFlow monitor, wall display</h1>
          <div className="wall-top">
            <p className="wall-now" role="status">
              <Lamp lamp={summary.lamp} />
              {summary.text}
            </p>
            <time>{clock(now)}</time>
          </div>
          {wrong.length > 1 && (
            <ul>
              {wrong.map((job) => (
                <li key={job.id}>
                  <Lamp lamp={job.lamp} />
                  {job.name}: {lower(job.text)}
                </li>
              ))}
            </ul>
          )}
          <p className="wall-foot">
            {badge} {readAt}. Green means started, not finished.{' '}
            <button type="button" onClick={closeWall}>
              Leave wall display
            </button>
          </p>
          <Labels
            mode={compact ? 'Minimal' : 'All'}
            labels={labels}
            active={null}
            picked={null}
            trouble={notes(jobs)}
            onPick={() => {}}
            onFocus={() => {}}
          />
        </main>
      ) : (
        <>
          <header>
            <div>
              <h1>TermFlow monitor</h1>
              <p>
                {badge}{' '}
                <span className="wide-only">{liveRead ? 'Read-only · IST' : 'Not connected to TermFlow yet'}</span>
              </p>
            </div>
            <nav aria-label="View">
              {account}
              <button type="button" onClick={openWall}>
                <span className="wide-only">Wall display</span>
                <span className="phone-only">Wall</span>
              </button>
            </nav>
          </header>
          <main>
            <section className="panel" aria-label="Jobs">
              <div className="now-at">
                {!liveRead && (
                  <>
                    <label className="sr-only" htmlFor="sample">
                      What to show
                    </label>
                    <select
                      id="sample"
                      value={sample}
                      onChange={(e) => {
                        setReplay(null);
                        setSample(e.target.value);
                      }}
                    >
                      {SAMPLES.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <div className="summary" role="status">
                  <h2>
                    {reading !== latest ? 'Replay · ' : ''}
                    <Lamp lamp={summary.lamp} />
                    {summary.text}
                  </h2>
                  <p>
                    {readAt}
                    {reading !== latest
                      ? ' IST'
                      : failed
                        ? '. TermFlow didn’t answer the last time'
                        : ', then every minute'}
                    .
                  </p>
                </div>
              </div>
              <div className="steps">
                <div className="filters">
                  <button aria-pressed={issues} onClick={() => filter(!issues)}>
                    Issues only
                  </button>
                  <button aria-pressed={compact} onClick={() => setCompact(!compact)}>
                    Quiet wall
                  </button>
                </div>
                {denied && <p role="alert">This account needs diagnostics.read access.</p>}
                {history.length > 1 && (
                  <label>
                    Replay this session
                    <select
                      value={reading === latest ? '' : reading.at}
                      onChange={(e) => setReplay(Number(e.target.value) || null)}
                    >
                      <option value="">Latest reading</option>
                      {history
                        .slice(0, -1)
                        .reverse()
                        .map((h) => (
                          <option key={h.at} value={h.at}>
                            {clock(h.at)} IST
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                {timeline.length > 0 && (
                  <details>
                    <summary>Incident history · {timeline.length}</summary>
                    {timeline.map((t) => (
                      <p key={t.name + t.at}>
                        {clock(t.at)} · {t.name} · {t.text}
                      </p>
                    ))}
                  </details>
                )}
                {issues && jobs.every((j) => j.lamp === 'good') && <p>No timer issues.</p>}
                <ul className="jobs">
                  {jobs
                    .filter((job) => !issues || job.lamp !== 'good')
                    .map((job) => (
                      <li key={job.id}>
                        <Lamp lamp={job.lamp} />
                        <div>
                          <h3>
                            <button className="joblink" onClick={() => setPicked(job.at)}>
                              {job.name}
                            </button>
                          </h3>
                          <div className="history" aria-label="Recent timer readings">
                            {frames.slice(-18).map((f) => {
                              const sampleJob = f.jobs.find((j) => j.id === job.id);
                              return (
                                <i
                                  key={f.at}
                                  title={clock(f.at) + ' · ' + (sampleJob?.text ?? 'Unknown')}
                                  style={{ background: LAMPS[sampleJob?.lamp ?? 'off'] }}
                                />
                              );
                            })}
                          </div>
                          {job.next && <p>Next scheduled · {clock(job.next)} IST</p>}
                          <p className="state">{job.text}</p>
                          <p>{job.does}.</p>
                          {job.last && (
                            <p>
                              Last start {clock(job.last)}
                              {now - job.last > 12 * 3_600_000 ? `, ${span(now - job.last)} ago` : ''}.{' '}
                              {job.schedule}.
                            </p>
                          )}
                          {job.message && <p className="message">{job.message}</p>}
                        </div>
                      </li>
                    ))}
                </ul>
                <p className="fine-print">
                  A green lamp means that the timer started the job. It doesn’t show that the job finished. The
                  print works has its own timer at Google and isn’t listed here. Times are Indian time.
                </p>
              </div>
            </section>
            <Labels
              labels={labels}
              active={picked}
              picked={picked}
              trouble={notes(jobs)}
              onPick={setPicked}
              onFocus={() => {}}
            />
            {picked && (
              <StationCard id={picked} onClose={() => setPicked(null)}>
                {jobs
                  .filter((j) => j.at === picked)
                  .map((j) => (
                    <p key={j.id}>
                      <Lamp lamp={j.lamp} /> {j.name} · {j.text}
                    </p>
                  ))}
              </StationCard>
            )}
          </main>
        </>
      )}
    </>
  );
}
