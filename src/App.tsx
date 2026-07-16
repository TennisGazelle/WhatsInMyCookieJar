import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatedSection } from './components/AnimatedSection'
import { ConnectionCard } from './components/ConnectionCard/ConnectionCard'
import { CookieCtaCard } from './components/CookieCtaCard/CookieCtaCard'
import { CookieJarModal } from './components/CookieJarModal/CookieJarModal'
import { ExposureRadar } from './components/ExposureRadar/ExposureRadar'
import { FingerprintCard } from './components/FingerprintCard/FingerprintCard'
import { RejectCookieModal } from './components/RejectCookieModal/RejectCookieModal'
import { SiteFooter } from './components/SiteFooter/SiteFooter'
import { SnapshotCard } from './components/SnapshotCard/SnapshotCard'
import {
  REVEAL_CSS_VAR_CARD_SHADOW_DELAY,
  REVEAL_CARD_SHADOW_DELAY_VALUE,
  REVEAL_DELAY_CONNECTION_CARD_MS,
  REVEAL_DELAY_COOKIE_CARD_MS,
  REVEAL_DELAY_EXPOSURE_RADAR_MS,
  REVEAL_DELAY_FINGERPRINT_CARD_MS,
  REVEAL_DELAY_INTRO_MS,
  REVEAL_DELAY_QUOTE_MS,
  REVEAL_DELAY_SNAPSHOT_CARD_MS,
} from './constants/reveal'
import type { ConnectionInfo, ExposureChannel, ExposureState, FingerprintResult } from './types/exposure'
import type { SnapshotState } from './types/snapshot'
import {
  buildInitialSnapshot,
  detectBrowser,
  LOCATION_SHARE_LABEL,
  LOCATION_UPDATE_LABEL,
  requestBrowserLocation,
} from './utils/browserSnapshot'
import {
  fingerprintExposure,
  initialExposure,
  LOCATION_EXPOSURE_PRECISE,
  locationExposureFromConnection,
  networkExposureFromConnection,
  trackerExposureFromCount,
} from './utils/exposureScore'
import './styles/reveal-animations.css'
import './App.css'

function App() {
  const [snapshot, setSnapshot] = useState<SnapshotState>(() => buildInitialSnapshot())
  const [locationButtonLabel, setLocationButtonLabel] = useState(LOCATION_SHARE_LABEL)
  const [locationButtonDisabled, setLocationButtonDisabled] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [acceptModalOpen, setAcceptModalOpen] = useState(false)
  const [exposure, setExposure] = useState<ExposureState>(() => initialExposure())

  useEffect(() => {
    document.documentElement.style.setProperty(
      REVEAL_CSS_VAR_CARD_SHADOW_DELAY,
      REVEAL_CARD_SHADOW_DELAY_VALUE,
    )
  }, [])

  useEffect(() => {
    detectBrowser().then((browser) => {
      setSnapshot((previous) => ({ ...previous, browser }))
    })
  }, [])

  /** Raise a channel toward `value`; never lowers it, and no-ops when unchanged. */
  const raiseExposure = useCallback((channel: ExposureChannel, value: number) => {
    setExposure((previous) => {
      const next = Math.max(previous[channel], value)
      return next === previous[channel] ? previous : { ...previous, [channel]: next }
    })
  }, [])

  const quote = useMemo(
    () =>
      `You are on your ${snapshot.operatingSystem} ${snapshot.deviceCategory} in ${snapshot.location} and you like ${snapshot.darkMode === 'Enabled' ? 'dark mode' : 'light mode'}.`,
    [snapshot],
  )

  const onRequestLocation = () => {
    setLocationButtonDisabled(true)
    requestBrowserLocation({
      onLocating: () => {
        setLocationButtonLabel('Locating...')
        setSnapshot((previous) => ({ ...previous, location: 'Requesting permission...' }))
      },
      onLocation: (location) => {
        setSnapshot((previous) => ({ ...previous, location }))
      },
      onComplete: (buttonLabel) => {
        setLocationButtonDisabled(false)
        setLocationButtonLabel(buttonLabel)
        if (buttonLabel === LOCATION_UPDATE_LABEL) {
          raiseExposure('location', LOCATION_EXPOSURE_PRECISE)
        }
      },
    })
  }

  const onConnectionRevealed = useCallback(
    (info: ConnectionInfo) => {
      raiseExposure('network', networkExposureFromConnection(info))
      raiseExposure('location', locationExposureFromConnection(info))
    },
    [raiseExposure],
  )

  const onFingerprintRevealed = useCallback(
    (result: FingerprintResult) => {
      raiseExposure('fingerprint', fingerprintExposure(result))
    },
    [raiseExposure],
  )

  const onCookiesRead = useCallback(
    (trackerCount: number) => {
      raiseExposure('trackers', trackerExposureFromCount(trackerCount))
    },
    [raiseExposure],
  )

  return (
    <main className="page">
      <div className="page-shell">
        <header className="hero">
          <div className="hero-title-row">
            <div className="hero-emoji" aria-hidden="true">
              🍪
            </div>
            <div>
              <h1>What&apos;s In My Cookie Jar?</h1>
              <p className="hero-subtitle">A calmer way to understand internet tracking</p>
            </div>
          </div>
          <AnimatedSection variant="text-swipe" delayMs={REVEAL_DELAY_INTRO_MS}>
            <p className="quote-intro">
              Websites quietly learn things about your browser and device before you even click
              &quot;Accept Cookies.&quot;
            </p>
          </AnimatedSection>
          <AnimatedSection variant="text-swipe" delayMs={REVEAL_DELAY_QUOTE_MS}>
            <blockquote className="snapshot-quote">{quote}</blockquote>
          </AnimatedSection>
        </header>

        <SnapshotCard
          snapshot={snapshot}
          locationButtonLabel={locationButtonLabel}
          locationButtonDisabled={locationButtonDisabled}
          onRequestLocation={onRequestLocation}
          revealDelayMs={REVEAL_DELAY_SNAPSHOT_CARD_MS}
        />

        <ExposureRadar exposure={exposure} revealDelayMs={REVEAL_DELAY_EXPOSURE_RADAR_MS} />

        <ConnectionCard
          onRevealed={onConnectionRevealed}
          revealDelayMs={REVEAL_DELAY_CONNECTION_CARD_MS}
        />

        <FingerprintCard
          onRevealed={onFingerprintRevealed}
          revealDelayMs={REVEAL_DELAY_FINGERPRINT_CARD_MS}
        />

        <CookieCtaCard
          onReject={() => setRejectModalOpen(true)}
          onOpenJar={() => setAcceptModalOpen(true)}
          revealDelayMs={REVEAL_DELAY_COOKIE_CARD_MS}
        />

        <SiteFooter />
      </div>

      {rejectModalOpen && (
        <RejectCookieModal onClose={() => setRejectModalOpen(false)} />
      )}
      {acceptModalOpen && (
        <CookieJarModal onClose={() => setAcceptModalOpen(false)} onCookiesRead={onCookiesRead} />
      )}
    </main>
  )
}

export default App
