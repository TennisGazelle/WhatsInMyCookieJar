import {
  CONNECTION_ENDPOINT_FALLBACK,
  CONNECTION_ENDPOINT_PRIMARY,
} from '../constants/exposure'
import type { ConnectionInfo } from '../types/exposure'

/** ipwho.is response (only the fields we read). */
type IpWhoResponse = {
  success?: boolean
  ip?: string
  city?: string
  region?: string
  country?: string
  country_code?: string
  latitude?: number
  longitude?: number
  connection?: {
    asn?: number
    org?: string
    isp?: string
  }
}

/** GeoJS response (only the fields we read). */
type GeoJsResponse = {
  ip?: string
  city?: string
  region?: string
  country?: string
  country_code?: string
  latitude?: string
  longitude?: string
  organization_name?: string
  asn?: number
}

function orNull(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function toNumberOrNull(value: number | string | undefined): number | null {
  if (value == null) return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function formatAsn(asn: number | undefined, org: string | null): string | null {
  if (asn == null) return org
  const label = `AS${asn}`
  return org ? `${label} ${org}` : label
}

function normalizeIpWho(data: IpWhoResponse): ConnectionInfo | null {
  if (data.success === false || !data.ip) {
    return null
  }
  const org = orNull(data.connection?.isp) ?? orNull(data.connection?.org)
  return {
    ip: data.ip,
    city: orNull(data.city),
    region: orNull(data.region),
    country: orNull(data.country),
    countryCode: orNull(data.country_code),
    org,
    asn: formatAsn(data.connection?.asn, org),
    latitude: toNumberOrNull(data.latitude),
    longitude: toNumberOrNull(data.longitude),
    source: 'ipwho.is',
  }
}

function normalizeGeoJs(data: GeoJsResponse): ConnectionInfo | null {
  if (!data.ip) {
    return null
  }
  const org = orNull(data.organization_name)
  return {
    ip: data.ip,
    city: orNull(data.city),
    region: orNull(data.region),
    country: orNull(data.country),
    countryCode: orNull(data.country_code),
    org,
    asn: formatAsn(data.asn, org),
    latitude: toNumberOrNull(data.latitude),
    longitude: toNumberOrNull(data.longitude),
    source: 'GeoJS',
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) {
    throw new Error(`Request to ${url} failed (${response.status})`)
  }
  return (await response.json()) as T
}

/**
 * Look up what the visitor's connection reveals, using free public IP
 * intelligence. Tries ipwho.is first, falls back to GeoJS. Both are keyless
 * and CORS-enabled; neither is asked to store anything.
 */
export async function fetchConnectionInfo(): Promise<ConnectionInfo> {
  try {
    const primary = normalizeIpWho(await fetchJson<IpWhoResponse>(CONNECTION_ENDPOINT_PRIMARY))
    if (primary) {
      return primary
    }
  } catch {
    // Fall through to the backup provider.
  }

  const fallback = normalizeGeoJs(await fetchJson<GeoJsResponse>(CONNECTION_ENDPOINT_FALLBACK))
  if (!fallback) {
    throw new Error('No connection details available')
  }
  return fallback
}
