import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registerAcadearWorker } from '@/lib/pwa';
import logo from '@/assets/acadear-symbol.png.asset.json';

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
const KEY = 'acadear-install-dismissed';
export const OPEN_INSTALL_EVENT = 'acadear:open-install';
export function openInstallPrompt() {
  window.dispatchEvent(new Event(OPEN_INSTALL_EVENT));
}

export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [instructions, setInstructions] = useState(false);
  useEffect(() => {
    const standalone = matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    setInstalled(standalone);
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIos(isIos);
    const dismissed = Boolean(localStorage.getItem(KEY));
    if (!standalone && !dismissed && isIos) setVisible(true);
    const capture = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
      if (!localStorage.getItem(KEY)) setVisible(true);
    };
    const done = () => { setEvent(null); setVisible(false); setInstalled(true); };
    const reopen = () => { setInstructions(false); setVisible(true); };
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', done);
    window.addEventListener(OPEN_INSTALL_EVENT, reopen);
    registerAcadearWorker().catch(() => { /* Browser menu installation still works. */ });
    return () => {
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', done);
      window.removeEventListener(OPEN_INSTALL_EVENT, reopen);
    };
  }, []);
  if (!visible) return null;
  const install = async () => {
    if (!event) { setInstructions(true); return; }
    await event.prompt();
    const choice = await event.userChoice;
    setEvent(null);
    if (choice.outcome === 'accepted') setVisible(false);
  };
  const close = () => { localStorage.setItem(KEY, '1'); setVisible(false); };
  return (
    <aside aria-label="Install Acadear" className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-lg border bg-background p-3 shadow-lg print:hidden">
      <img src={logo.url} alt="" className="size-9 object-contain" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{installed ? 'Acadear is installed' : 'Install our app for quick access'}</p>
        <p className="text-xs text-muted-foreground">Open Acadear right from your home screen or desktop.</p>
      </div>
      {!installed && <Button size="sm" onClick={install}><Download />Install App</Button>}
      <Button variant="ghost" size="icon" aria-label="Close install banner" onClick={close}><X /></Button>
      {instructions && (
        <p className="w-full text-xs leading-5 text-muted-foreground">
          {ios
            ? 'In Safari, tap the Share button, then choose “Add to Home Screen”.'
            : 'Open your browser menu (⋮), then choose “Install app” or “Add to Home screen”.'}
        </p>
      )}
    </aside>
  );
}
