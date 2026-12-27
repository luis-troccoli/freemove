import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadMoveText } from './content/text';
import './styles.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('sw.js');

// After the first screen is up, fetch the move how-to text in the background: move pages open instantly
// and the service worker caches it for offline use. A failure (offline) just retries on first need.
const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 2000));
idle(() => { loadMoveText().catch(() => {}); });
