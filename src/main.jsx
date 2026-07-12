import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

/**
 * ENTRY POINT of the app.
 *
 * Before rendering React we start MSW (Mock Service Worker).
 * MSW intercepts real HTTP requests made by axios and answers them
 * with our fake backend (src/mocks). This lets us build "JWT auth +
 * axios interceptors" exactly like production, without a server —
 * and it still works when deployed to Vercel.
 */
async function enableMocking() {
  const { worker } = await import('./mocks/browser');
  return worker.start({ onUnhandledRequest: 'bypass' });
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      {/* BrowserRouter enables URL-based routing for the whole app */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
});
