import { useState } from 'react'
import { AnimatedSection } from '../AnimatedSection'
import { Card } from '../Card/Card'
import { SoftButton } from '../SoftButton/SoftButton'
import { FingerprintWhorl } from './FingerprintWhorl'
import {
  FINGERPRINT_BITS_CEILING,
  FINGERPRINT_LOADING_LABEL,
  FINGERPRINT_REVEAL_LABEL,
} from '../../constants/exposure'
import { computeFingerprint } from '../../utils/fingerprint'
import type { FingerprintResult } from '../../types/exposure'
import './FingerprintCard.css'

type FingerprintStatus = 'idle' | 'loading' | 'done'

type FingerprintCardProps = {
  onRevealed: (result: FingerprintResult) => void
  revealDelayMs: number
}

function formatOneInN(oneInN: number): string {
  if (oneInN >= 1_000_000) return `1 in ${(oneInN / 1_000_000).toFixed(1)} million`
  if (oneInN >= 1_000) return `1 in ${Math.round(oneInN / 1_000)}k`
  return `1 in ${oneInN}`
}

export function FingerprintCard({ onRevealed, revealDelayMs }: FingerprintCardProps) {
  const [status, setStatus] = useState<FingerprintStatus>('idle')
  const [result, setResult] = useState<FingerprintResult | null>(null)

  const reveal = async () => {
    setStatus('loading')
    const computed = await computeFingerprint()
    setResult(computed)
    setStatus('done')
    onRevealed(computed)
  }

  const maxBits = result
    ? Math.max(...result.signals.map((signal) => signal.bits), 1)
    : 1

  return (
    <AnimatedSection variant="card-swipe" delayMs={revealDelayMs} className="card">
      <Card.Heading>
        <p>Your browser fingerprint</p>
        <span aria-hidden="true">🫧</span>
      </Card.Heading>

      {status !== 'done' && (
        <div className="fingerprint-intro">
          <p>
            Delete every cookie and you can still be recognized. Dozens of small, boring settings —
            your fonts, your graphics card, your screen — combine into a pattern that is often
            unique. This runs entirely on your device.
          </p>
          <SoftButton variant="primary" onClick={reveal} disabled={status === 'loading'}>
            {status === 'loading' ? FINGERPRINT_LOADING_LABEL : FINGERPRINT_REVEAL_LABEL}
          </SoftButton>
          <p className="fingerprint-consent">
            Computed locally in your browser. No network request, nothing stored or sent.
          </p>
        </div>
      )}

      {status === 'done' && result && (
        <div className="fingerprint-result">
          <div className="fingerprint-hero">
            <FingerprintWhorl seed={result.seed} />
            <div className="fingerprint-headline">
              <span className="fingerprint-oneinn">{formatOneInN(result.oneInN)}</span>
              <span className="fingerprint-sub">browsers likely share this exact profile</span>
              <div className="fingerprint-meter" aria-hidden="true">
                <div
                  className="fingerprint-meter-fill"
                  style={{ width: `${Math.min(100, (result.bits / FINGERPRINT_BITS_CEILING) * 100)}%` }}
                />
              </div>
              <span className="fingerprint-bits">
                ≈ {result.bits.toFixed(1)} bits of identifying entropy (estimated)
              </span>
              <span className="fingerprint-digest">digest {result.hash}</span>
            </div>
          </div>

          <ul className="fingerprint-signals">
            {result.signals.map((signal) => (
              <li key={signal.key} className="fingerprint-signal">
                <div className="fingerprint-signal-top">
                  <span className="fingerprint-signal-label">{signal.label}</span>
                  <span className="fingerprint-signal-bits">{signal.bits.toFixed(1)} bits</span>
                </div>
                <div className="fingerprint-signal-track" aria-hidden="true">
                  <div
                    className="fingerprint-signal-fill"
                    style={{ width: `${(signal.bits / maxBits) * 100}%` }}
                  />
                </div>
                <p className="fingerprint-signal-value">{signal.value}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Card.Footnote>
        No cookies were involved. A profile like this is stable enough to recognize your browser
        across unrelated websites that never share data with each other.
      </Card.Footnote>
    </AnimatedSection>
  )
}
