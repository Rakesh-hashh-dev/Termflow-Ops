import { STATIONS } from '../data/campus.js';

// One switch per building.
export default function Switches({ off, onFlip }) {
  return (
    <div className="switches" role="group" aria-label="Switch buildings off and on">
      {Object.entries(STATIONS).map(([id, { name, short }]) => (
        <button key={id} type="button" role="switch" aria-label={name} aria-checked={!off.includes(id)} onClick={() => onFlip(id)}>
          <i />{short ?? name}
        </button>
      ))}
    </div>
  );
}
