/* Global install prompt store.
   Captures beforeinstallprompt as early as possible (before React mounts). */

let deferredPrompt = null;
let installed = false;
const listeners = new Set();

// Detect if already installed (standalone mode)
if (typeof window !== 'undefined') {
  installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
}

// Capture the prompt event AS EARLY AS POSSIBLE (module load time)
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log('[PWA] beforeinstallprompt captured');
    listeners.forEach((fn) => fn());
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    console.log('[PWA] appinstalled');
    listeners.forEach((fn) => fn());
  });
}

export const getInstallState = () => ({
  canInstall: !!deferredPrompt,
  installed
});

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const triggerInstall = async () => {
  if (!deferredPrompt) {
    console.warn('[PWA] No install prompt available');
    return { ok: false, reason: 'no-prompt' };
  }
  try {
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    console.log('[PWA] user choice:', choice.outcome);
    deferredPrompt = null;
    listeners.forEach((fn) => fn());
    return {
      ok: choice.outcome === 'accepted',
      reason: choice.outcome
    };
  } catch (err) {
    console.error('[PWA] prompt failed', err);
    return { ok: false, reason: 'error' };
  }
};
