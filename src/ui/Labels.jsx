import { useCallback } from 'react';
import { service } from '../lib/insights.js';
import { STATIONS } from '../data/campus.js';

export default function Labels({ context=[], mode="All",technical, labels, active, picked, trouble, onPick, onFocus }) {
  return (
    <div className="labels" role="group" aria-label="Buildings">
      {Object.keys(STATIONS).map(id => (
        <Label
          key={id}
          title={technical?service(id):STATIONS[id].name}
          hidden={mode!=='All' && (mode==='Minimal'||!context.includes(id))}
          id={id}
          labels={labels}
          on={id === active}
          open={id === picked}
          trouble={trouble[id]}
          onPick={onPick}
          onFocus={onFocus}
        />
      ))}
    </div>
  );
}

// The scene places these by writing to their style, so React must not set one.
function Label({ title, hidden, id, labels, on, open, trouble, onPick, onFocus }) {
  const register = useCallback(el => {
    labels.set(id, el);
    return () => labels.delete(id);
  }, [id, labels]);
  const name = title;

  return (
    <button
      ref={register}
      data-muted={hidden && !on && !trouble ? "yes":undefined}
      type="button"
      className={['label', trouble && 'trouble', on && 'on'].filter(Boolean).join(' ')}
      aria-expanded={open}
      onClick={() => onPick(id)}
      // Keyboard focus only: the camera shouldn't jump on a tap or click.
      onFocus={e => { if (e.target.matches(':focus-visible')) onFocus(id); }}
      onBlur={() => onFocus(null)}
    >
      {trouble ? `${name}: ${trouble}` : name}
    </button>
  );
}
