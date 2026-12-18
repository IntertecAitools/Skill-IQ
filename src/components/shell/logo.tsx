/* SkillIQ mark: "Play Circle", your video at the centre, your people in a ring around it.
   One colour, no background. Sources: brand/logos/current/ (play-circle.svg for large use,
   play-circle-small.svg, with heavier dots, for sidebar and favicon sizes). */
const RING = [-90, -30, 30, 90, 150, 210].map((a) => [128 + 92 * Math.cos((a * Math.PI) / 180), 128 + 92 * Math.sin((a * Math.PI) / 180)]);

export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className} aria-hidden="true">
      {RING.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={20} />
      ))}
      <path d="M104.9 88L104.9 168L174.2 128Z" stroke="currentColor" strokeWidth={22} strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark() {
  return <span className="font-display text-[21px] font-bold leading-none tracking-[-0.03em]">SkillIQ</span>;
}
