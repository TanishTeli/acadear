import { useEffect, useState, type RefObject } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { certificateFilename, createCertificatePdf, deliverCertificatePdf } from '@/lib/certificate-pdf';

export function CertificateDownload({ target, id, version }: { target: RefObject<HTMLDivElement | null>; id: string; version: string }) {
  const [file, setFile] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setFile(null); setError(''); }, [version]);
  const download = async () => {
    if (file) { await deliverCertificatePdf(file, certificateFilename(id)); return; }
    const certificate = target.current?.querySelector<HTMLElement>('.certificate');
    if (!certificate) return;
    setBusy(true); setError('');
    try { setFile(await createCertificatePdf(certificate)); }
    catch { setError('Could not prepare the PDF. Please try again or use Print.'); }
    finally { setBusy(false); }
  };
  return <div><Button variant="outline" onClick={download} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Download />}{busy ? 'Preparing PDF…' : file ? 'Save PDF' : 'Download PDF'}</Button>{error && <p role="alert" className="mt-2 max-w-64 text-xs text-destructive">{error}</p>}</div>;
}