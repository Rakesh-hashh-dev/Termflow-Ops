import { phoneState } from '../lib/timeline.js';
import { useEffect, useSyncExternalStore } from 'react';
import { STATIONS } from '../data/campus.js';
import { RESULTS } from '../data/results.js';
import { aligned, metrics, related, report, service } from '../lib/insights.js';

export function Dependencies({ id, pick, open }) {
  const { inputs, outputs, flows } = related(id);
  return (
    <div className="relations">
      {[
        ['Receives from', inputs],
        ['Sends to', outputs],
      ].map(
        ([title, ids]) =>
          ids.length > 0 && (
            <div key={title}>
              <h3>{title}</h3>
              {ids.map((i) => (
                <button key={i} onClick={() => pick(i)}>
                  {STATIONS[i].name}
                </button>
              ))}
            </div>
          ),
      )}
      <h3>Appears in</h3>
      {flows.map((f) => (
        <button key={f.id} onClick={() => open(f)}>
          {f.name}
        </button>
      ))}
    </div>
  );
}
function Counts({ items }) {
  return items.map(([name, n, color]) => (
    <span key={name}>
      <i style={{ background: color }} />
      {n}{' '}
      {{
        'Push arrived': 'delivered',
        'Push held back': 'waiting',
        'In the app only': 'in-app only',
        'App updated': 'updated',
        'Nothing sent': 'without a message',
        Works: 'working',
        'Partly works': 'partially working',
        Waits: 'waiting',
        Stops: 'stopped',
      }[name] ?? name.toLowerCase()}
    </span>
  ));
}
function LiveCounts({ player, step }) {
  const items = metrics(step);
  // A primitive snapshot keeps React idle between phone arrivals.
  const counts = useSyncExternalStore(player.onFrame, () =>
    Object.entries(step.lights)
      .map(([state, ids]) => ids.filter((id) => phoneState(step, player.spot.progress, id) === state).length)
      .join(','),
  );
  const values = counts.split(',').map(Number);
  return <Counts items={items.map(([name, , colour], i) => [name, values[i], colour])} />;
}
export function Caption({ view, technical, player }) {
  const { run, step, ended } = view,
    s = run.steps[step];
  const numbers = ended ? report(run) : metrics(s);
  const path = s.route?.split('>') ?? [s.where];
  const payload = { sheet: 'Sheet', timetable: 'App data', notice: 'Notice or request' }[s.carries];
  const moving = !numbers.length && payload && path.length > 1;
  if (!technical && !numbers.length && !moving) return null;
  const runs = technical && STATIONS[s.where].facts.Runs;
  return (
    <div className="caption">
      {technical && (
        <strong>
          {path.map(service).join(' → ')}
          {s.count ? ' · ' + s.count + (s.count === 1 ? ' illustrated transfer' : ' illustrated transfers') : ''}
        </strong>
      )}
      {runs && (
        <small>
          {runs}
          {(numbers.length > 0 || moving) && ' · '}
        </small>
      )}
      {!ended && numbers.length > 0 ? (
        <LiveCounts step={s} player={player} />
      ) : numbers.length > 0 ? (
        <Counts items={numbers} />
      ) : (
        moving && (
          <span>
            {payload}: {STATIONS[path[0]].name} to {STATIONS[path.at(-1)].name}
          </span>
        )
      )}
    </div>
  );
}
export function Outcome({ view, player }) {
  const { flow, run } = view;
  const next = flow.runs[(flow.runs.indexOf(run) + 1) % flow.runs.length];
  return (
    <div className="outcome" role="status">
      <strong>Run complete · {run.steps.length} steps</strong>
      <p>{run.note && run.off ? run.note : run.steps.at(-1).text}</p>
      <Counts items={report(run)} />
      {flow.runs.length > 1 && <button onClick={() => player.open(flow, next)}>Try {next.name} →</button>}
    </div>
  );
}
export function Comparison({ view, close, id, set }) {
  const { flow, run, step, ended } = view;
  const options = flow.runs.filter((r) => r !== run);

  const other = options.find((r) => r.id === id) ?? options[0];
  const i = aligned(run, step, other, ended);
  const first = run.steps.findIndex(
    (s, n) => s.at !== other.steps[n]?.at || s.title !== other.steps[n]?.title || s.text !== other.steps[n]?.text,
  );
  return (
    <aside className="compare lens">
      <button className="close" onClick={close} aria-label="Close comparison">
        ×
      </button>
      <h2>Compare scenarios</h2>
      <select aria-label="Second scenario" value={other.id} onChange={(e) => set(e.target.value)}>
        {options.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
      <div className="pair">
        {[
          [run, step],
          [other, i],
        ].map(([r, n]) => {
          const s = r.steps[n];
          return (
            <div key={r.id}>
              <strong>{r.name}</strong>
              <time>{s?.at ?? 'Upcoming'}</time>
              <b>{s?.title ?? 'Waiting to start'}</b>
              <p>{s?.text}</p>
              <Counts items={s ? metrics(s) : []} />
            </div>
          );
        })}
      </div>
      <small>
        First difference · {run.steps[first]?.at ?? other.steps[run.steps.length]?.at ?? 'Same sequence'}
      </small>
    </aside>
  );
}
export function Phone({ view, close }) {
  const { run, step, clock } = view,
    s = run.steps[step];
  const received = s.where === 'hostel' || s.where === 'bidflow' || s.lights;
  const message =
    received || s.result
      ? s
      : run.steps.slice(0, step).findLast((t) => t.where === 'hostel' || t.where === 'bidflow' || t.lights);
  return (
    <aside className="phoneView">
      <div>
        {clock} <b>TermFlow</b>
        <button onClick={close} aria-label="Hide phone preview">
          ×
        </button>
      </div>
      <h3>{run.name}</h3>
      <article key={step}>
        <small>{RESULTS[s.result]?.name ?? (message ? 'Latest activity' : 'Standby')}</small>
        <b>{message?.title ?? 'No updates yet'}</b>
        <p>{message?.text ?? 'Waiting for the first update on this phone.'}</p>
      </article>
      {run.steps
        .slice(0, step)
        .filter((t) => ['delivered', 'inbox', 'updated'].includes(t.result))
        .slice(-2)
        .reverse()
        .map((t) => (
          <p key={t.at + t.title}>
            {t.at} · {t.title}
          </p>
        ))}
    </aside>
  );
}
export function Presentation({ view, player, exit, technical, toggleTech }) {
  const { run, step, playing, ended } = view;
  const move = (d) => {
    player.goTo(Math.max(0, Math.min(run.steps.length - 1, step + d)));
    player.pause();
  };
  useEffect(() => {
    function key(e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape') exit();
      if (e.key === 'Home') move(-step);
      if (e.key === 'End') move(run.steps.length - step - 1);
      if (e.key.toLowerCase() === 'x') toggleTech();
      if (e.key.toLowerCase() === 's') player.cycleSpeed();
      if (e.key.toLowerCase() === 'r') player.restart();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') move(e.key === 'ArrowLeft' ? -1 : 1);
      if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        player.toggle();
      }
    }
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });
  const s = run.steps[step];
  return (
    <section className="presentation lens">
      <strong>
        {step + 1} / {run.steps.length} · {technical ? service(s.where) : s.title}
      </strong>
      <p>{s.text}</p>
      <button onClick={() => move(-1)}>← Back</button>
      <button onClick={player.toggle}>{ended ? 'Replay' : playing ? 'Pause' : 'Play'}</button>
      <button onClick={() => move(1)}>Next →</button>
      <button onClick={exit}>Exit</button>
      <small className="keys">← → Step · Home / End · X X-ray · S Speed · R Restart · Esc Exit</small>
    </section>
  );
}
