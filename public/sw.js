// Minimal service worker to enable PWA installation.
self.addEventListener("install", () => self.skipWaiting());

// Immediately take control of uncontrolled clients once activated.
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});