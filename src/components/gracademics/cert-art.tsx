/** Decorative certificate artwork (filled icons, scalloped seal with laurels). */
export function CertIcon({ kind }: { kind: "date" | "mode" | "people" }) {
  if (kind === "date")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <rect x="6" y="1.5" width="2.4" height="4.5" rx="1.2" />
        <rect x="15.6" y="1.5" width="2.4" height="4.5" rx="1.2" />
        <path d="M4 4h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 5v11h16V9H4Z" />
        <g>
          {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={6 + c * 4.6} y={11 + r * 4} width="2.6" height="2.4" rx=".4" />))}
        </g>
      </svg>
    );
  if (kind === "mode")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path fillRule="evenodd" d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.6 7.5 13.5 7.5 13.5s7.5-7.9 7.5-13.5A7.5 7.5 0 0 0 12 1.5Zm0 4.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <circle cx="12" cy="7" r="3.6" />
      <circle cx="5" cy="8.6" r="2.6" />
      <circle cx="19" cy="8.6" r="2.6" />
      <path d="M5.5 21v-3.5A6.5 6.5 0 0 1 18.5 17.5V21Z" />
      <path d="M0.5 20v-2.6A4.5 4.5 0 0 1 6.2 13 8.4 8.4 0 0 0 4 18.6V20Z" />
      <path d="M23.5 20v-2.6A4.5 4.5 0 0 0 17.8 13a8.4 8.4 0 0 1 2.2 5.6V20Z" />
    </svg>
  );
}

function Laurel() {
  const cx = 100, cy = 72, R = 66;
  const leaves = [];
  for (let i = 0; i < 7; i++) {
    const a = ((118 + i * 16) * Math.PI) / 180;
    const x = cx + R * Math.cos(a);
    const y = cy + R * Math.sin(a);
    const deg = (a * 180) / Math.PI + 90;
    leaves.push(<ellipse key={`o${i}`} cx={x - 6 * Math.cos(a)} cy={y - 6 * Math.sin(a)} rx="3.4" ry="8" transform={`rotate(${deg - 35} ${x - 6 * Math.cos(a)} ${y - 6 * Math.sin(a)})`} />);
    leaves.push(<ellipse key={`i${i}`} cx={x + 6 * Math.cos(a)} cy={y + 6 * Math.sin(a)} rx="3.4" ry="8" transform={`rotate(${deg + 35} ${x + 6 * Math.cos(a)} ${y + 6 * Math.sin(a)})`} />);
  }
  return (
    <g className="cert-laurel-g">
      <path d={`M ${cx + R * Math.cos((112 * Math.PI) / 180)} ${cy + R * Math.sin((112 * Math.PI) / 180)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos((222 * Math.PI) / 180)} ${cy + R * Math.sin((222 * Math.PI) / 180)}`} fill="none" stroke="currentColor" strokeWidth="1.6" />
      {leaves}
    </g>
  );
}

export function CertSeal({ logoUrl }: { logoUrl: string }) {
  const bumps = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return <circle key={i} cx={100 + 47 * Math.cos(a)} cy={72 + 47 * Math.sin(a)} r="9" />;
  });
  return (
    <div className="cert-seal" aria-label="ACADEAR seal">
      <svg viewBox="0 0 200 144" aria-hidden="true">
        <g className="cert-laurel-svg" fill="currentColor">
          <Laurel />
          <g transform="translate(200 0) scale(-1 1)"><Laurel /></g>
        </g>
        <g className="cert-seal-shape">
          {bumps}
          <circle cx="100" cy="72" r="49" />
        </g>
        <circle cx="100" cy="72" r="37" fill="none" stroke="#ffffff" strokeWidth="2.6" />
      </svg>
      <img src={logoUrl} alt="" />
    </div>
  );
}
