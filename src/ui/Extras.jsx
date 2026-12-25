import { useEffect, useState } from 'react';
import { LOOKS } from '../lib/looks.js';
import { createSound } from '../lib/sound.js';

// Weather, festivals and sound, in a small menu that the browser opens and closes itself.
export default function Extras({ player, look, onLook }) {
  const [sound] = useState(() => createSound(player));
  const [heard, setHeard] = useState(false);
  useEffect(() => () => { sound.off(); setHeard(false); }, [sound]);
  useEffect(() => sound.weather(look==='monsoon'?'rain':look), [sound, look]);

  function listen(on) {
    if (on) sound.on(); else sound.off();
    setHeard(on);
  }

  return (
    <>
      <button type="button" className="extras-open" popoverTarget="extras" aria-label="Weather and sound">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 4.5V3M4.4 6.4 3.3 5.3M13.6 6.4l1.1-1.1M3.5 11H2M5.6 12.6a4 4 0 1 1 7-3.6" />
          <path d="M9.5 20h8a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.4 1.1A3 3 0 0 0 9.5 20Z" />
        </svg>
      </button>
      <div id="extras" popover="auto" className="extras" role="group" aria-label="Weather and sound">
        <fieldset>
          <legend>Weather and festivals</legend>
          {LOOKS.map(({ id, name }) => (
            <label key={id}><input type="radio" name="look" value={id} checked={id === look} onChange={() => onLook(id)} />{name}</label>
          ))}
        </fieldset>
        <label className="sound"><input type="checkbox" role="switch" checked={heard} onChange={e => listen(e.target.checked)} />Sound</label>
      </div>
    </>
  );
}
