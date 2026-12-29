interface InstallPromptEvent extends Event { prompt(): Promise<void> }

const isStandalone = (): boolean =>
  matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIos = (): boolean => /iPhone|iPod/.test(navigator.userAgent);

/** Mostra "Installa" dove il browser lo permette, o le istruzioni su iPhone. */
export function setupInstall(button: HTMLElement, iosHint: HTMLElement): void {
  if (isStandalone()) return;
  if (isIos()) { iosHint.hidden = false; return; }
  let prompt: InstallPromptEvent | null = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e as InstallPromptEvent;
    button.hidden = false;
  });
  button.addEventListener('click', () => {
    button.hidden = true;
    void prompt?.prompt();
    prompt = null;
  });
  addEventListener('appinstalled', () => { button.hidden = true; });
}

/** Registra il service worker e avvisa quando una nuova versione è pronta. */
export async function setupUpdates(button: HTMLElement): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  let reloading = false;
  let requested = false;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const offer = (): void => {
      if (reg.waiting && navigator.serviceWorker.controller) button.hidden = false;
    };
    offer();
    reg.addEventListener('updatefound', () => {
      reg.installing?.addEventListener('statechange', offer);
    });
    button.addEventListener('click', () => {
      requested = true;
      reg.waiting?.postMessage('SKIP_WAITING');
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!requested || reloading) return;
      reloading = true;
      location.reload();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) reg.update().catch(() => undefined);
    });
  } catch (err) {
    console.warn('Modalità offline non disponibile', err);
  }
}
