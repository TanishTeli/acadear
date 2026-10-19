export function certificateFilename(id: string) {
  return `Acadear-${id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || 'certificate'}.pdf`;
}
export async function createCertificatePdf(element: HTMLElement) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
  await document.fonts.ready;
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.width = '1120px';
  clone.querySelectorAll<HTMLElement>('.certificate').forEach((c) => c.style.setProperty('--cert-scale', '1'));
  if (clone.classList.contains('certificate')) clone.style.setProperty('--cert-scale', '1');
  clone.style.maxWidth = 'none';
  clone.style.position = 'fixed';
  clone.style.left = '-12000px';
  clone.style.top = '0';
  document.body.appendChild(clone);
  try {
    await Promise.all(Array.from(clone.querySelectorAll('img')).map(async (image) => {
      image.crossOrigin = 'anonymous';
      await image.decode();
    }));
    const canvas = await html2canvas(clone, { scale: 2, useCORS: true, logging: false });
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    pdf.setProperties({ title: 'Acadear Certificate', author: 'Acadear' });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 297, 210);
    return pdf.output('blob');
  } finally { clone.remove(); }
}
export async function deliverCertificatePdf(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: 'application/pdf' });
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