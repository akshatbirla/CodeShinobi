/// <reference types="vite/client" />
import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { isUnmeteredWifi, triggerGymVideoDownload } from './utils/offlineVideos';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#070709] p-6 text-center text-zinc-100">
          <h1 className="text-lg font-bold text-amber-300">CodeShinobi hit a render error</h1>
          <p className="mt-2 max-w-md text-xs text-red-300">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-red-800 px-4 py-2 text-xs font-semibold text-white"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (!import.meta.env.PROD) {
      // Unregister SW in local dev so Vite HMR never serves stale cached HTML/assets
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const r of regs) r.unregister();
      });
      return;
    }

    navigator.serviceWorker
      .register('/sw.js')
      .then(() => {
        // Defer gym video pre-download until page is idle AND on Wi-Fi/unmetered
        const scheduleIdleDownload = () => {
          if (isUnmeteredWifi()) {
            triggerGymVideoDownload();
          }
        };

        const win = window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        };
        if (typeof win.requestIdleCallback === 'function') {
          win.requestIdleCallback(scheduleIdleDownload, { timeout: 4000 });
        } else {
          window.setTimeout(scheduleIdleDownload, 3000);
        }
      })
      .catch(() => {
        // Ignore registration failure in restricted contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
);
