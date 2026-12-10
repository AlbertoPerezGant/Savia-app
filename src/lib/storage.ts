/**
 * Asks the browser not to evict the local database under storage pressure. Without
 * it, iOS in particular may wipe a web app's data after weeks without use. Browsers
 * grant it to installed apps, so it is asked again when the app is installed.
 */
export function requestPersistentStorage(): void {
  const ask = () => {
    navigator.storage?.persisted?.().then((persisted) => {
      if (!persisted) void navigator.storage.persist?.();
    });
  };
  ask();
  window.addEventListener('appinstalled', ask);
}
