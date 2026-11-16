interface ScoreRingProps {
  score: number;
  outOf: number;
}

const SIZE = 80;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// The score as a ring filled clockwise from the top, with "8/10" inside.
const ScoreRing = ({ score, outOf }: ScoreRingProps) => {
  const share = outOf > 0 ? Math.min(1, Math.max(0, score / outOf)) : 0;

  return (
    <div
      role="img"
      aria-label={`Scored ${score} out of ${outOf}`}
      className="relative shrink-0"
      style={{ width: SIZE, height: SIZE }}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#E3EAED"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#013B4D"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * share} ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>

      <span className="absolute inset-0 flex items-center justify-center text-base font-semibold text-blue">
        {score}/{outOf}
      </span>
    </div>
  );
};

export default ScoreRing;
