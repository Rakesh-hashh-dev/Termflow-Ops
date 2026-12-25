import { useEffect, useState } from 'react';
import { LOOKS } from '../lib/looks.js';
import { createSound } from '../lib/sound.js';

// Weather, festivals and sound, at the end of the View menu.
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
      <fieldset>
        <legend>Weather and festivals</legend>
        {LOOKS.map(({ id, name }) => (
          <label key={id}><input type="radio" name="look" value={id} checked={id === look} onChange={() => onLook(id)} />{name}</label>
        ))}
      </fieldset>
      <label className="sound"><input type="checkbox" role="switch" checked={heard} onChange={e => listen(e.target.checked)} />Sound</label>
    </>
  );
}
