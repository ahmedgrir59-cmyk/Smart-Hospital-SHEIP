/**
 * SHEIP Service Worker Registration
 *
 * Offline Cache Structure (future implementation):
 * interface OfflineCache {
 *   hospitals: Hospital[];           // Last known hospital status
 *   firstAid: FirstAid[];            // Always cached
 *   patients: Map<string, Patient>;  // Encrypted patient records
 *   predictions: Map<string, any>;   // Cached ML predictions
 *   auditLogs: AuditLog[];           // Synced when back online
 *   lastSync: string;                // Last successful sync timestamp
 * }
 *
 * Sync strategy:
 * 1. On connect: sync audit logs, update hospital data, fetch new predictions
 * 2. On disconnect: serve from cache, queue new actions for later sync
 * 3. Conflict resolution: server data wins, log conflicts for audit
 */

export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('SHEIP Service Worker registered:', registration.scope);
        })
        .catch((error) => {
          // Safe: app works without service worker
          console.log('SHEIP SW registration skipped:', error.message);
        });
    });
  }
}
