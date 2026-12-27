/** Line drawings of the "Méthode" cards, one per step: the plan, the shoot, the edit, the delivery. */

const round = (value: number) => Math.round(value * 100) / 100;

/** Moodboard: a wall of frames, one of them chosen. */
function Board() {
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={30 + (i % 4) * 47} y={24 + Math.floor(i / 4) * 47} width={39} height={39} opacity={i === 5 ? 1 : 0.45} />
      ))}
      <path d="M77 71 116 110M116 71 77 110" />
    </>
  );
}

/** Lens: six aperture blades in a ring. */
function Aperture() {
  const point = (radius: number, degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${round(120 + radius * Math.cos(angle))} ${round(90 + radius * Math.sin(angle))}`;
  };
  return (
    <>
      <circle cx="120" cy="90" r="80" strokeDasharray="1 5" />
      <circle cx="120" cy="90" r="68" />
      {Array.from({ length: 6 }, (_, i) => (
        // Each blade follows one side of the opening, out to the ring.
        <path key={i} d={`M${point(34, i * 60)}L${point(68, i * 60 + 94.3)}`} />
      ))}
    </>
  );
}

/** Timeline: clips of different lengths over a sound wave, with the playhead. */
function Timeline() {
  return (
    <>
      <path d="M20 40H220M20 78H220" strokeDasharray="1 5" />
      <path d="M20 46h52v26H20zM76 46h30v26H76zM110 46h74v26h-74zM188 46h32v26h-32z" />
      {Array.from({ length: 41 }, (_, i) => {
        const height = 6 + 26 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31));
        return <path key={i} opacity={0.6} d={`M${20 + i * 5} ${round(116 - height)}V${round(116 + height)}`} />;
      })}
      <path d="M137 26V154M131 26h12l-6 8z" />
    </>
  );
}

/** Delivery: finished pictures stacked one behind the other. */
function Stack() {
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={24 + i * 15} y={56 - i * 6} width={102} height={102} opacity={0.2 + i * 0.133} />
      ))}
      <path d="m148 71 12 12 24-24" />
    </>
  );
}

const DRAWINGS = [Board, Aperture, Timeline, Stack];

export function LineArt({ index, className }: { index: number; className?: string }) {
  const Drawing = DRAWINGS[index % DRAWINGS.length];
  return (
    <svg aria-hidden viewBox="0 0 240 180" fill="none" stroke="currentColor" strokeWidth="1" className={className}>
      <Drawing />
    </svg>
  );
}
