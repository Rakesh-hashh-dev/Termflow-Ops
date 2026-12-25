import { StrictMode,lazy,Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/jetbrains-mono';
import '../styles.css';
import './monitor.css';
import Monitor from './Monitor.jsx';

const Live=lazy(()=>import('./Live.jsx'));
const live=new URLSearchParams(location.search).has('live');
createRoot(document.getElementById('root')).render(<StrictMode><Suspense fallback={<p>Loading monitor…</p>}>{live?<Live/>:<Monitor/>}</Suspense></StrictMode>);
