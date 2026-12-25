import { board } from './jobs.js';
import { useEffect, useState } from 'react';

const EVERY = 60_000;

// The latest reading of the jobs, once a minute. After a failed one the last good reading stays,
// and grows old: board() turns the lamps grey by itself.
export function useReading(read) {
  const [reading, setReading] = useState(null);
  const [history, setHistory] = useState([]);
  const [denied, setDenied] = useState(false);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    let stopped = false;
    async function look() {
      try {
        const rows = await read();
        if (stopped) return;
        const snapshot = { rows, at: Date.now() };
        setReading(snapshot);
        setHistory((items) => [...items.slice(-179), { ...snapshot, jobs: board(snapshot, snapshot.at) }]);
        setDenied(false);
        setFailed(false);
      } catch (error) {
        if (!stopped && ['Admin access required', 'Sign-in required'].includes(error.message)) {
          setDenied(true);
          setHistory([]);
          setReading(null);
        }
        if (!stopped) setFailed(true);
      }
      if (!stopped) setNow(Date.now());
    }
    setReading(null);
    setHistory([]);
    setDenied(false);
    look();
    const timer = setInterval(look, EVERY);
    // Keeps the clock and "late by" moving between two readings.
    const tick = setInterval(() => setNow(Date.now()), 10_000);
    return () => {
      stopped = true;
      clearInterval(timer);
      clearInterval(tick);
    };
  }, [read]);

  return { reading, failed, now, history, denied };
}
