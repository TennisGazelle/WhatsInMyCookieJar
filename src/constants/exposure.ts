import type { ExposureChannel } from '../types/exposure'

/**
 * Ordered channels for the Exposure Radar. Order fixes the polygon vertices
 * (clockwise from the top), so keep it stable.
 */
export const EXPOSURE_CHANNELS: {
  key: ExposureChannel
  label: string
  blurb: string
}[] = [
  { key: 'device', label: 'Device', blurb: 'Screen, OS, and hardware hints' },
  { key: 'location', label: 'Location', blurb: 'Where you are, roughly or exactly' },
  { key: 'network', label: 'Network', blurb: 'Your IP, ISP, and route' },
  { key: 'fingerprint', label: 'Fingerprint', blurb: 'A cookie-free way to recognize you' },
  { key: 'trackers', label: 'Trackers', blurb: 'Third parties already watching' },
]

/** Small floor so an untouched axis is still visible on the radar. */
export const EXPOSURE_BASELINE = 0.06

/** Passive signals the page reads before any consent. */
export const EXPOSURE_DEVICE_PASSIVE = 0.72
export const EXPOSURE_LOCATION_INFERRED = 0.34
export const EXPOSURE_LOCATION_CITY = 0.66
export const EXPOSURE_LOCATION_PRECISE = 0.95

/** Fingerprint bits map onto 0..1 against this "effectively unique" ceiling. */
export const FINGERPRINT_BITS_CEILING = 24

/** Tracker-cookie count saturates the axis at this many matches. */
export const TRACKER_COUNT_CEILING = 8

/** Free, keyless, CORS-enabled IP intelligence providers (primary, fallback). */
export const CONNECTION_ENDPOINT_PRIMARY = 'https://ipwho.is/'
export const CONNECTION_ENDPOINT_FALLBACK = 'https://get.geojs.io/v1/ip/geo.json'

export const CONNECTION_REVEAL_LABEL = 'Reveal what my connection shows'
export const CONNECTION_LOADING_LABEL = 'Looking up…'
export const CONNECTION_RETRY_LABEL = 'Try again'

export const FINGERPRINT_REVEAL_LABEL = 'Generate my fingerprint'
export const FINGERPRINT_LOADING_LABEL = 'Reading signals…'

/**
 * Estimated entropy weight (bits) per fingerprint signal. Illustrative but
 * tuned so a typical desktop browser lands near the ~18-22 bits that
 * real-world studies (e.g. EFF's Cover Your Tracks) report.
 */
export const FINGERPRINT_BITS: Record<string, number> = {
  canvas: 5.5,
  webgl: 4,
  audio: 3,
  platform: 2,
  screen: 2.5,
  timezone: 2,
  languages: 1.5,
  cores: 1.5,
  memory: 1,
  touch: 0.5,
  color: 0.5,
}
