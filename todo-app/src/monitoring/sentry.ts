import * as Sentry from "@sentry/react";

/**
 * Initialise Sentry only when a DSN is configured at build time.
 * Set VITE_SENTRY_DSN in your .env.production to enable error tracking
 * and performance monitoring on the deployed app.
 */
export function initMonitoring() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 0.2,
  });
}
