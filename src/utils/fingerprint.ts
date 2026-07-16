import { FINGERPRINT_BITS } from '../constants/exposure'
import type { FingerprintResult, FingerprintSignal } from '../types/exposure'

type NavigatorExtras = Navigator & {
  deviceMemory?: number
  userAgentData?: { platform?: string; brands?: { brand: string; version: string }[] }
}

/** cyrb53 — a small, fast, non-cryptographic 53-bit string hash. */
function cyrb53(input: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed
  let h2 = 0x41c6ce57 ^ seed
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

function toHex(value: number): string {
  return Math.abs(value).toString(16).padStart(12, '0').slice(0, 12)
}

/** Rasterize text + shapes and hash the pixels — a classic canvas fingerprint. */
function canvasSignature(): string | null {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 240
    canvas.height = 60
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.textBaseline = 'top'
    ctx.font = "16px 'Arial'"
    ctx.fillStyle = '#d6a06a'
    ctx.fillRect(2, 2, 120, 24)
    ctx.fillStyle = '#2f2924'
    ctx.fillText('WhatsInMyCookieJar 🍪', 6, 6)
    ctx.strokeStyle = 'rgba(146,64,14,0.6)'
    ctx.beginPath()
    ctx.arc(180, 30, 18, 0, Math.PI * 1.6)
    ctx.stroke()
    return canvas.toDataURL()
  } catch {
    return null
  }
}

/** Ask WebGL for the (usually unmasked) GPU vendor + renderer. */
function webglSignature(): string | null {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ??
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (!gl) return null
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const vendor = debug
      ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL)
      : gl.getParameter(gl.VENDOR)
    const renderer = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER)
    return `${vendor ?? ''} · ${renderer ?? ''}`.trim()
  } catch {
    return null
  }
}

/** Render a fixed tone offline and hash the waveform — an audio fingerprint. */
async function audioSignature(): Promise<string | null> {
  try {
    const Ctx =
      (window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext })
        .OfflineAudioContext ??
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext
    if (!Ctx) return null
    const ctx = new Ctx(1, 4096, 44100)
    const oscillator = ctx.createOscillator()
    const compressor = ctx.createDynamicsCompressor()
    oscillator.type = 'triangle'
    oscillator.frequency.value = 10000
    oscillator.connect(compressor)
    compressor.connect(ctx.destination)
    oscillator.start(0)
    const buffer = await ctx.startRendering()
    const channel = buffer.getChannelData(0)
    let acc = 0
    for (let i = 0; i < channel.length; i += 1) {
      acc += Math.abs(channel[i])
    }
    return acc.toString()
  } catch {
    return null
  }
}

function shorten(value: string, max = 40): string {
  return value.length <= max ? value : `${value.slice(0, max)}…`
}

/**
 * Collect fingerprinting signals entirely on-device, estimate the identifying
 * entropy they carry, and derive a stable digest + seed for the visual.
 */
export async function computeFingerprint(): Promise<FingerprintResult> {
  const nav = navigator as NavigatorExtras
  const signals: FingerprintSignal[] = []

  const push = (key: string, label: string, raw: string | null | undefined) => {
    if (raw == null || raw === '') return
    signals.push({ key, label, value: shorten(raw), bits: FINGERPRINT_BITS[key] ?? 0 })
  }

  const canvas = canvasSignature()
  push('canvas', 'Canvas rendering', canvas ? `hash ${toHex(cyrb53(canvas))}` : null)
  push('webgl', 'Graphics (WebGL)', webglSignature())
  push('audio', 'Audio stack', await audioSignature())

  const platform = nav.userAgentData?.platform ?? nav.platform
  push('platform', 'Platform', platform)
  push('screen', 'Screen', `${window.screen.width}×${window.screen.height} @${window.devicePixelRatio}x`)
  push('timezone', 'Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone)
  push('languages', 'Languages', (navigator.languages ?? [navigator.language]).join(', '))
  push('cores', 'CPU cores', navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : null)
  push('memory', 'Device memory', nav.deviceMemory ? `${nav.deviceMemory} GB` : null)
  push('touch', 'Touch points', navigator.maxTouchPoints ? String(navigator.maxTouchPoints) : null)
  push('color', 'Color depth', `${window.screen.colorDepth}-bit`)

  const combined = signals.map((signal) => `${signal.key}=${signal.value}`).join('|')
  const seed = cyrb53(combined) >>> 0
  const bits = signals.reduce((total, signal) => total + signal.bits, 0)

  return {
    hash: toHex(cyrb53(combined, 1)),
    seed,
    bits,
    oneInN: Math.round(2 ** bits),
    signals: signals.sort((a, b) => b.bits - a.bits),
  }
}
