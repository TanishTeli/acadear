import { describe, expect, it } from 'vitest';
import { certificateDescription, certificateUrl } from './certificate-content';
describe('certificate rules', () => {
  it('QR opens the certificate itself, not a verification form', () => {
    expect(certificateUrl('ACA-2026-QZ-123')).toBe('https://acadear.lovable.app/certificate/ACA-2026-QZ-123');
  });
  it('quiz certificates record the actual quiz score, not event participation', () => {
    expect(certificateDescription('Achievement', '1/1')).toBe('This certificate records successful completion of the quiz with a score of 1/1.');
  });
});