import { useEffect, useRef } from 'react';
import { STATIONS } from '../data/campus.js';

export default function StationCard({ id, onClose, children }) {
  const card = useRef(null);
  const { name, tech, text, facts } = STATIONS[id];

  useEffect(() => {
    const box = card.current;
    const from = document.activeElement;
    box.focus();
    return () => {
      // Only hand focus back if nothing else has taken it meanwhile.
      const now = document.activeElement;
      if (!now || now === document.body || box.contains(now)) from?.focus();
    };
  }, [id]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="card" ref={card} tabIndex={-1} role="dialog" aria-labelledby="card-name">
      <button type="button" className="close" aria-label="Close" onClick={onClose}>×</button>
      <h2 id="card-name">{name}</h2>
      <div className="tech">{tech}</div>
      <p>{text}</p>
      {children}
      <dl>
        {Object.entries(facts).map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
