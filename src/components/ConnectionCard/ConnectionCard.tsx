import { useState } from 'react'
import { AnimatedSection } from '../AnimatedSection'
import { Card } from '../Card/Card'
import { DataTable } from '../DataTable/DataTable'
import { SoftButton } from '../SoftButton/SoftButton'
import {
  CONNECTION_LOADING_LABEL,
  CONNECTION_RETRY_LABEL,
  CONNECTION_REVEAL_LABEL,
} from '../../constants/exposure'
import { fetchConnectionInfo } from '../../utils/connectionExposure'
import { formatCoordinates } from '../../utils/browserSnapshot'
import type { ConnectionInfo } from '../../types/exposure'
import './ConnectionCard.css'

type ConnectionStatus = 'idle' | 'loading' | 'done' | 'error'

type ConnectionCardProps = {
  onRevealed: (info: ConnectionInfo) => void
  revealDelayMs: number
}

function coordinateText(info: ConnectionInfo): string | null {
  if (info.latitude == null || info.longitude == null) return null
  return formatCoordinates(info.latitude, info.longitude)
}

function placeText(info: ConnectionInfo): string {
  return [info.city, info.region, info.country].filter(Boolean).join(', ') || 'Unknown'
}

export function ConnectionCard({ onRevealed, revealDelayMs }: ConnectionCardProps) {
  const [status, setStatus] = useState<ConnectionStatus>('idle')
  const [info, setInfo] = useState<ConnectionInfo | null>(null)

  const reveal = async () => {
    setStatus('loading')
    try {
      const result = await fetchConnectionInfo()
      setInfo(result)
      setStatus('done')
      onRevealed(result)
    } catch {
      setStatus('error')
    }
  }

  const rows: [string, string][] = info
    ? [
        ['IP address', info.ip],
        ['ISP / Organization', info.org ?? 'Unknown'],
        ['Network (ASN)', info.asn ?? 'Unknown'],
        ['Location', placeText(info)],
        ['Coordinates', coordinateText(info) ?? '—'],
      ]
    : []

  return (
    <AnimatedSection variant="card-swipe" delayMs={revealDelayMs} className="card">
      <Card.Heading>
        <p>Your connection, unmasked</p>
        <span aria-hidden="true">📡</span>
      </Card.Heading>

      {status !== 'done' && (
        <div className="connection-intro">
          <p>
            You never typed your address anywhere — yet every site you open already knows how to
            reach you. Ask a free, public IP lookup what your connection gives away.
          </p>
          <SoftButton
            variant="primary"
            onClick={reveal}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? CONNECTION_LOADING_LABEL : status === 'error' ? CONNECTION_RETRY_LABEL : CONNECTION_REVEAL_LABEL}
          </SoftButton>
          {status === 'error' && (
            <p className="connection-error" role="alert">
              The public lookup didn&apos;t answer just now. It may be blocked on this network — that
              in itself tells you something. Try again in a moment.
            </p>
          )}
          <p className="connection-consent">
            Uses <code>ipwho.is</code> (with a GeoJS fallback) — both free, keyless, and asked to
            store nothing.
          </p>
        </div>
      )}

      {status === 'done' && info && (
        <div className="connection-result">
          <div className="signal-stage" aria-hidden="true">
            <span className="signal-ring signal-ring--1" />
            <span className="signal-ring signal-ring--2" />
            <span className="signal-ring signal-ring--3" />
            <span className="signal-core">{info.countryCode ?? '·'}</span>
          </div>
          <div className="connection-data">
            <DataTable>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
            <p className="connection-source">Answered by {info.source}.</p>
          </div>
        </div>
      )}

      <Card.Footnote>
        Your IP travels with every request before any consent prompt appears. From it, anyone can
        look up your provider, your network, and your neighborhood — using only free tools like the
        one above.
      </Card.Footnote>
    </AnimatedSection>
  )
}
