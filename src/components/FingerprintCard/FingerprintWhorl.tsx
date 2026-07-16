const VIEW = 200
const C = VIEW / 2
const RINGS = 28
const SPOKES = 24

/** mulberry32 — tiny deterministic PRNG seeded from the fingerprint. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type FingerprintWhorlProps = {
  seed: number
}

/**
 * A unique "iris" derived entirely from the visitor's fingerprint hash. The same
 * browser always draws the same figure; a different browser draws a different one
 * — which is exactly the point being made.
 */
export function FingerprintWhorl({ seed }: FingerprintWhorlProps) {
  const rng = mulberry32(seed)

  const ellipses = Array.from({ length: RINGS }, (_, i) => {
    const t = (i + 1) / RINGS
    const radius = 8 + t * 84
    return {
      key: `e${i}`,
      rx: radius * (0.7 + rng() * 0.5),
      ry: radius * (0.7 + rng() * 0.5),
      rotate: rng() * 180,
      opacity: 0.12 + rng() * 0.4,
      width: 0.6 + rng() * 0.8,
    }
  })

  const spokes = Array.from({ length: SPOKES }, (_, i) => {
    const angle = (i / SPOKES) * Math.PI * 2 + rng() * 0.2
    const inner = 10 + rng() * 20
    const outer = 60 + rng() * 34
    return {
      key: `s${i}`,
      x1: C + Math.cos(angle) * inner,
      y1: C + Math.sin(angle) * inner,
      x2: C + Math.cos(angle) * outer,
      y2: C + Math.sin(angle) * outer,
      opacity: 0.08 + rng() * 0.22,
    }
  })

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className="whorl-svg"
      role="img"
      aria-label="A generated pattern unique to your browser fingerprint."
    >
      <defs>
        <radialGradient id="whorlCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e6b878" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#92400e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r={94} className="whorl-backdrop" />
      {spokes.map((spoke) => (
        <line
          key={spoke.key}
          x1={spoke.x1}
          y1={spoke.y1}
          x2={spoke.x2}
          y2={spoke.y2}
          stroke="#92400e"
          strokeWidth={0.7}
          strokeOpacity={spoke.opacity}
        />
      ))}
      {ellipses.map((ellipse) => (
        <ellipse
          key={ellipse.key}
          cx={C}
          cy={C}
          rx={ellipse.rx}
          ry={ellipse.ry}
          transform={`rotate(${ellipse.rotate} ${C} ${C})`}
          fill="none"
          stroke="#92400e"
          strokeWidth={ellipse.width}
          strokeOpacity={ellipse.opacity}
        />
      ))}
      <circle cx={C} cy={C} r={26} fill="url(#whorlCore)" />
    </svg>
  )
}
