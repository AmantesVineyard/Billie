/**
 * Register the service worker for the Billie PWA.
 *
 * This helper registers a service worker on page load to enable offline
 * caching and the "Add to Home Screen" install prompt on supported
 * browsers. It safely checks for service worker support before
 * attempting to register.
 */
export function registerSW() {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        // Log errors silently; failure to register a service worker shouldn't crash the app.
        console.error("Service worker registration failed:", err);
      });
    });
  }
}