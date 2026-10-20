export const CERTIFICATE_ORIGIN = 'https://acadear.lovable.app';
export function certificateUrl(id: string) {
  return `${CERTIFICATE_ORIGIN}/certificate/${encodeURIComponent(id)}`;
}
export function certificateDescription(kind: string, score?: string | null) {
  if (score) return `This certificate records successful completion of the quiz with a score of ${score}.`;
  if (kind === 'Completion') return 'This certificate records successful completion of the programme.';
  if (kind === 'Achievement') return 'This certificate recognizes achievement in the programme.';
  if (kind === 'Contribution') return 'This certificate recognizes contribution to the programme.';
  return 'This certificate records participation in the programme.';
}