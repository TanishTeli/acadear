export function allowServiceWorker(production: boolean, hostname: string, framed: boolean, search: string) {
  return production && !framed && !new URLSearchParams(search).has('sw') &&
    !/^(id-preview--|preview--)/.test(hostname) &&
    !/(^|\.)(lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(hostname);
}

export async function registerAcadearWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!allowServiceWorker(import.meta.env.PROD, location.hostname, window.self !== window.top, location.search)) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.filter((r) => [r.active, r.waiting, r.installing].some((w) => w && new URL(w.scriptURL).pathname === '/sw.js')).map((r) => r.unregister()));
    return;
  }
  await navigator.serviceWorker.register('/sw.js', { scope: '/' });
}