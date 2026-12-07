import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Periodically check for Service Worker updates without interrupting active playback
      window.setInterval(() => {
        if (!navigator.onLine) return;
        registration.update().catch(() => {
          // Ignore transient network errors during background update check
        });
      }, 60 * 60 * 1000);
    },
    onRegisterError(error) {
      console.error('Service Worker registration failed:', error);
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
