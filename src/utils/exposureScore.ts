import {
  EXPOSURE_BASELINE,
  EXPOSURE_DEVICE_PASSIVE,
  EXPOSURE_LOCATION_CITY,
  EXPOSURE_LOCATION_INFERRED,
  EXPOSURE_LOCATION_PRECISE,
  FINGERPRINT_BITS_CEILING,
  TRACKER_COUNT_CEILING,
} from '../constants/exposure'
import type { ConnectionInfo, ExposureState, FingerprintResult } from '../types/exposure'

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/** Starting radar: passive device read, inferred location, everything else idle. */
export function initialExposure(): ExposureState {
  return {
    device: EXPOSURE_DEVICE_PASSIVE,
    location: EXPOSURE_LOCATION_INFERRED,
    network: EXPOSURE_BASELINE,
    fingerprint: EXPOSURE_BASELINE,
    trackers: EXPOSURE_BASELINE,
  }
}

/** A populated network lookup means city-level location too, if not already precise. */
export function networkExposureFromConnection(info: ConnectionInfo): number {
  const known = [info.ip, info.org, info.asn, info.city].filter(Boolean).length
  return clamp01(0.55 + known * 0.1)
}

export function locationExposureFromConnection(info: ConnectionInfo): number {
  return info.city || info.latitude != null ? EXPOSURE_LOCATION_CITY : EXPOSURE_LOCATION_INFERRED
}

export const LOCATION_EXPOSURE_PRECISE = EXPOSURE_LOCATION_PRECISE

export function fingerprintExposure(result: FingerprintResult): number {
  return clamp01(result.bits / FINGERPRINT_BITS_CEILING)
}

export function trackerExposureFromCount(count: number): number {
  if (count <= 0) return EXPOSURE_BASELINE
  return clamp01(count / TRACKER_COUNT_CEILING)
}

/** Overall 0..100 headline score: average of the five channels. */
export function overallExposureScore(state: ExposureState): number {
  const values = Object.values(state)
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  return Math.round(mean * 100)
}
