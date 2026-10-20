export function certificateFilename(id: string) {
  return `Acadear-${id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || 'certificate'}.pdf`;
}
export async function captureCertificate(element: HTMLElement) {
  const { default: html2canvas } = await import('html2canvas-pro');
  await document.fonts.ready;
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.width = '1120px';
  clone.style.height = '792px';
  clone.style.border = '0';
  clone.style.borderRadius = '0';
  clone.style.boxShadow = 'none';
  clone.querySelectorAll<HTMLElement>('.certificate').forEach((c) => c.style.setProperty('--cert-scale', '1'));
  if (clone.classList.contains('certificate')) clone.style.setProperty('--cert-scale', '1');
  clone.style.maxWidth = 'none';
  clone.style.position = 'fixed';
   clone.style.left = '0';
  clone.style.top = '0';
  document.body.appendChild(clone);
  try {
    await Promise.all(Array.from(clone.querySelectorAll('img')).map(async (image) => {
      image.crossOrigin = 'anonymous';
      await image.decode();
    }));
    const canvas = await html2canvas(clone, { scale: 2, useCORS: true, logging: false, width: 1120, height: 792, windowWidth: 1280, windowHeight: 1000, scrollX: 0, scrollY: 0,
      onclone: (doc) => {
        // html2canvas does not consistently resolve container-query units.
        // Freeze computed sizes after the full-size capture clone has been laid out.
        const copy = doc.querySelector<HTMLElement>('[data-certificate-capture]');
        if (!copy) return;
        const originals = [clone, ...Array.from(clone.querySelectorAll<HTMLElement>('*'))];
        const copies = [copy, ...Array.from(copy.querySelectorAll<HTMLElement>('*'))];
        originals.forEach((original, index) => {
          const target = copies[index];
          if (!target) return;
          const computed = getComputedStyle(original);
          for (const property of ['font-size', 'line-height', 'letter-spacing', 'width', 'height', 'min-height', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-bottom', 'gap', 'border-radius', 'border-width']) {
            target.style.setProperty(property, computed.getPropertyValue(property));
          }
        });
      },
    });
    return canvas;
  } finally { clone.remove(); }
}
export async function createCertificateFiles(element: HTMLElement) {
    const [canvas, { jsPDF }] = await Promise.all([captureCertificate(element), import('jspdf')]);
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    pdf.setProperties({ title: 'Acadear Certificate', author: 'Acadear' });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 297, 210);
    const image = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not prepare image')), 'image/png'));
    return { pdf: pdf.output('blob'), image };
}
export async function createCertificatePdf(element: HTMLElement) {
  return (await createCertificateFiles(element)).pdf;
}
export async function deliverCertificatePdf(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if ((error as DOMException).name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}