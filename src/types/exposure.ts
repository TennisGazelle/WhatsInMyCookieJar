export type ExposureChannel =
  | 'device'
  | 'location'
  | 'network'
  | 'fingerprint'
  | 'trackers'

/** Each channel carries a 0..1 "how exposed are you here" level. */
export type ExposureState = Record<ExposureChannel, number>

export type ConnectionInfo = {
  ip: string
  city: string | null
  region: string | null
  country: string | null
  countryCode: string | null
  /** ISP / hosting organization behind the IP. */
  org: string | null
  /** Autonomous System label, e.g. "AS7922 Comcast". */
  asn: string | null
  latitude: number | null
  longitude: number | null
  /** Which free provider answered (shown for transparency). */
  source: string
}

export type FingerprintSignal = {
  key: string
  label: string
  /** Human-readable observed value for this signal. */
  value: string
  /** Estimated identifying entropy this signal contributes, in bits. */
  bits: number
}

export type FingerprintResult = {
  /** Stable hex digest of every signal combined. */
  hash: string
  /** Numeric seed derived from the hash, for deterministic art. */
  seed: number
  /** Estimated total identifying entropy, in bits. */
  bits: number
  /** Roughly how many browsers share this profile: 2^bits. */
  oneInN: number
  signals: FingerprintSignal[]
}
