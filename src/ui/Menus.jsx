import { EXPLORE, TOUR } from '../data/workflows.js';
import Extras from './Extras.jsx';

// The header buttons and its three menus, which the browser opens and closes itself.
// menus.css decides what each screen size shows, so some choices appear both here and in the header.
const close = (id) => document.getElementById(id).hidePopover();

function Menu({ id, name, label, button, icon, children }) {
  return (
    <>
      <button type="button" className={button} popoverTarget={id} aria-label={label}>
        <span className="word">{name}</span>
        {icon && (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icon} />
          </svg>
        )}
      </button>
      <div id={id} popover="auto" className="menu" role="group" aria-label={name}>
        <h2>{name}</h2>
        {children}
      </div>
    </>
  );
}

export default function Menus({
  player, flow, failed, technical, tech, look, setLook, mode, setMode, quality, setQuality,
  angle, rotate, wide, overview, phone, setPhone, unpick, show, guide, report, presenter, blocked, launch,
}) {
  const choose = (way) => {
    close('explore');
    show(way);
  };
  return (
    <nav aria-label="Ways to explore">
      {!failed && (
        <button type="button" className="architecture" aria-pressed={technical} onClick={() => tech(!technical)}>
          X-ray
        </button>
      )}
      {EXPLORE.map((way) => (
        <button key={way.id} type="button" className="way" aria-pressed={way === flow} onClick={() => show(way)}>
          {way.short}
        </button>
      ))}
      <button type="button" className="tour" onClick={() => show(TOUR)}>
        Take the tour
      </button>

      <Menu id="explore" name="Explore" button="exploreToggle">
        <button type="button" className="accent in-phone" onClick={() => choose(TOUR)}>
          Take the tour
        </button>
        {EXPLORE.map((way) => (
          <button key={way.id} type="button" className="in-narrow" aria-pressed={way === flow} onClick={() => choose(way)}>
            {way.short}
          </button>
        ))}
        <button type="button" onClick={() => guide('directory')}>
          Search campus <kbd>/</kbd>
        </button>
        <button type="button" onClick={() => guide('challenge')}>
          Failure challenges
        </button>
      </Menu>

      <Menu
        id="share"
        name="Share"
        label="Share"
        button="shareToggle"
        icon="M12 15V3m-4 4 4-4 4 4M6 11H5v10h14V11h-1"
      >
        <button type="button" onClick={report}>
          Export run report
        </button>
        <button type="button" onClick={presenter}>
          Open presenter window
        </button>
        {blocked && <p role="status">Pop-up blocked. Allow pop-ups or use Present fullscreen.</p>}
        <button
          type="button"
          onClick={() => {
            close('share');
            launch();
          }}
        >
          Present fullscreen ↗
        </button>
      </Menu>

      {/* Without the 3D view, Break it yourself leaves nothing to put in this menu. */}
      {!(failed && flow.rebuild) && (
        <Menu
          id="views"
          name="View"
          label="View options"
          button="viewToggle"
          icon="M2 7h5m5 0h10M2 17h10m5 0h5M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"
        >
          {!failed && (
            <button type="button" className="in-phone" aria-pressed={technical} onClick={() => tech(!technical)}>
              X-ray
            </button>
          )}
          {!flow.rebuild && (
            <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>
              Phone preview
            </button>
          )}
          {!failed && (
            <>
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
                type="button"
                aria-pressed={wide}
                onClick={() => {
                  unpick();
                  overview(!wide);
                }}
              >
                Campus overview
              </button>
              <button
                type="button"
                onClick={() => {
                  rotate(0);
                  overview(false);
                  unpick();
                }}
              >
                Reset camera
              </button>
              <Extras player={player} look={look} onLook={setLook} />
            </>
          )}
        </Menu>
      )}
    </nav>
  );
}
