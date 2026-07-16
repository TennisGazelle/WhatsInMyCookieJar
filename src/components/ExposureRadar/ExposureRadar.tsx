import { useEffect, useRef, useState } from 'react'
import { AnimatedSection } from '../AnimatedSection'
import { Card } from '../Card/Card'
import { EXPOSURE_CHANNELS } from '../../constants/exposure'
import { overallExposureScore } from '../../utils/exposureScore'
import type { ExposureState } from '../../types/exposure'
import './ExposureRadar.css'

const SIZE = 340
const CENTER = SIZE / 2
const MAX_R = 116
const LABEL_R = 144
const RING_LEVELS = [0.25, 0.5, 0.75, 1]
const TWEEN_MS = 800

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function angleFor(index: number, count: number): number {
  return (-90 + (360 / count) * index) * (Math.PI / 180)
}

function pointFor(index: number, count: number, radius: number): [number, number] {
  const angle = angleFor(index, count)
  return [CENTER + Math.cos(angle) * radius, CENTER + Math.sin(angle) * radius]
}

function polygonPoints(values: number[]): string {
  return values
    .map((value, index) => pointFor(index, values.length, MAX_R * value).join(','))
    .join(' ')
}

/** Ease a set of numbers toward their targets with requestAnimationFrame. */
function useTweenedNumbers(targets: number[], animate: boolean): number[] {
  const [display, setDisplay] = useState(targets)
  const displayRef = useRef(targets)
  const rafRef = useRef(0)
  const key = targets.join(',')

  useEffect(() => {
    if (!animate) {
      return
    }
    const from = displayRef.current
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / TWEEN_MS)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = from.map((value, index) => value + (targets[index] - value) * eased)
      displayRef.current = next
      setDisplay(next)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step)
      }
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
    // `targets` is captured via `key`; depending on the array would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, animate])

  // When motion is disabled, mirror targets straight through (no state churn).
  return animate ? display : targets
}

type ExposureRadarProps = {
  exposure: ExposureState
  revealDelayMs: number
}

export function ExposureRadar({ exposure, revealDelayMs }: ExposureRadarProps) {
  const targets = EXPOSURE_CHANNELS.map(({ key }) => exposure[key])
  const values = useTweenedNumbers(targets, !prefersReducedMotion())
  const score = overallExposureScore(exposure)
  const count = EXPOSURE_CHANNELS.length

  return (
    <AnimatedSection variant="card-swipe" delayMs={revealDelayMs} className="card">
      <Card.Heading>
        <p>Your exposure, at a glance</p>
        <span aria-hidden="true">🛰️</span>
      </Card.Heading>

      <div className="radar-layout">
        <div className="radar-figure">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="radar-svg"
            role="img"
            aria-label={`Exposure radar. Overall exposure ${score} out of 100.`}
          >
            <defs>
              <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e6b878" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#d6a06a" stopOpacity="0.28" />
              </radialGradient>
            </defs>

            {RING_LEVELS.map((level) => (
              <polygon
                key={level}
                className="radar-ring"
                points={polygonPoints(EXPOSURE_CHANNELS.map(() => level))}
              />
            ))}

            {EXPOSURE_CHANNELS.map((channel, index) => {
              const [x, y] = pointFor(index, count, MAX_R)
              return <line key={channel.key} className="radar-spoke" x1={CENTER} y1={CENTER} x2={x} y2={y} />
            })}

            <polygon className="radar-area" points={polygonPoints(values)} fill="url(#radarFill)" />

            {values.map((value, index) => {
              const [x, y] = pointFor(index, count, MAX_R * value)
              return <circle key={EXPOSURE_CHANNELS[index].key} className="radar-vertex" cx={x} cy={y} r={4} />
            })}

            <circle className="radar-score-disc" cx={CENTER} cy={CENTER} r={38} />

            {EXPOSURE_CHANNELS.map((channel, index) => {
              const angle = angleFor(index, count)
              const [x, y] = pointFor(index, count, LABEL_R)
              const cos = Math.cos(angle)
              const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
              return (
                <text key={channel.key} className="radar-axis-label" x={x} y={y} textAnchor={anchor}>
                  {channel.label}
                </text>
              )
            })}

            <text className="radar-score" x={CENTER} y={CENTER - 4} textAnchor="middle">
              {score}
            </text>
            <text className="radar-score-caption" x={CENTER} y={CENTER + 18} textAnchor="middle">
              / 100 exposed
            </text>
          </svg>
        </div>

        <ul className="radar-legend">
          {EXPOSURE_CHANNELS.map((channel) => {
            const percent = Math.round(exposure[channel.key] * 100)
            return (
              <li key={channel.key} className="radar-legend-item">
                <div className="radar-legend-top">
                  <span className="radar-legend-label">{channel.label}</span>
                  <span className="radar-legend-value">{percent}%</span>
                </div>
                <div className="radar-legend-track" aria-hidden="true">
                  <div className="radar-legend-fill" style={{ width: `${percent}%` }} />
                </div>
                <p className="radar-legend-blurb">{channel.blurb}</p>
              </li>
            )
          })}
        </ul>
      </div>

      <Card.Footnote>
        This dial fills in as you use the reveals below. Nothing here required your permission to
        gather — it is simply what any site can line up about you the moment you arrive.
      </Card.Footnote>
    </AnimatedSection>
  )
}
