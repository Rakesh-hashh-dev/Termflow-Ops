import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/jetbrains-mono';
import '../styles.css';
import './monitor.css';
import Monitor from './Monitor.jsx';

const Live = lazy(() => import('./Live.jsx'));
const params = new URLSearchParams(location.search);
// The private build has the keys and is live. Without them, or with ?sample, the data is made up.
const live = params.has('live') || (Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) && !params.has('sample'));
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<p>Loading monitor…</p>}>{live ? <Live /> : <Monitor />}</Suspense>
  </StrictMode>,
);
