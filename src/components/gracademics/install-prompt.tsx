import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registerAcadearWorker } from '@/lib/pwa';
import logo from '@/assets/acadear-symbol.png.asset.json';

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [instructions, setInstructions] = useState(false);
  useEffect(() => {
    const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    setDismissed(Boolean(standalone || sessionStorage.getItem('acadear-install-dismissed')));
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) && !standalone);
    const capture = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    const installed = () => { setEvent(null); setDismissed(true); };
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', installed);
    registerAcadearWorker().catch(() => { /* Installation remains available via browser menus. */ });
    return () => {
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  if (dismissed || (!event && !ios)) return null;
  const install = async () => {
    if (!event) { setInstructions(true); return; }
    await event.prompt();
    await event.userChoice;
    setEvent(null);
  };
  return (
    <aside aria-label="Install Acadear" className="fixed inset-x-3 bottom-3 z-50 flex flex-wrap items-center gap-3 rounded-lg border bg-background p-4 shadow-lg sm:hidden print:hidden">
      <img src={logo.url} alt="" className="size-9 object-contain" />
      <div className="min-w-0 flex-1"><p className="font-semibold">Acadear on your phone</p><p className="text-xs text-muted-foreground">Add to your home screen</p></div>
      <Button size="sm" onClick={install}><Download />Install</Button>
      <Button variant="ghost" size="icon" aria-label="Dismiss install prompt" onClick={() => { sessionStorage.setItem('acadear-install-dismissed', '1'); setDismissed(true); }}><X /></Button>
      {instructions && <p className="w-full text-sm">In Safari, tap Share, then “Add to Home Screen”.</p>}
    </aside>
  );
}