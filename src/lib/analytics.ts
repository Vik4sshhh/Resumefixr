declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
    fbq?: (...args: unknown[]) => void;
  }
}

export type SafeEventParams = Record<string, string | number | boolean | undefined>;

/**
 * Fires a privacy-safe analytics event to GA4, GTM, and Meta Pixel if configured.
 * Never pass resume contents, filenames, emails, or personal data.
 */
export function trackEvent(eventName: string, params: SafeEventParams = {}): void {
  if (typeof window === 'undefined') return;

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: eventName,
        ...params,
      });
    }

    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, params);
    }
  } catch {
    // Silently ignore analytics errors so UI never breaks
  }
}
