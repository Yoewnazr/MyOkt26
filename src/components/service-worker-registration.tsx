"use client";

import { useEffect } from "react";

/**
 * Registers the service worker on mount (production only). Registration is
 * guarded so it never runs during SSR and only when the browser supports it.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silently ignore registration failures (e.g. non-secure context);
        // the app remains fully functional without offline support.
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }
  }, []);

  return null;
}
