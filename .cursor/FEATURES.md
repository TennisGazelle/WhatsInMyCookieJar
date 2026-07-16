# Features

The page escalates from *passive* reads (no consent) to *opt-in* reveals the
visitor triggers themselves. Every reveal uses only free, public sources and is
gated behind an explicit button. The goal is to show people their own exposure —
never anyone else's.

## Reveal flow (top to bottom)

| Section | Consent | Source | What it shows |
|---------|---------|--------|---------------|
| [SnapshotCard](../src/components/SnapshotCard/SnapshotCard.tsx) | passive (location is opt-in) | browser APIs | Browser, OS, device, screen, timezone, dark mode, inferred location. |
| [ExposureRadar](../src/components/ExposureRadar/ExposureRadar.tsx) | passive | derived | A 5-axis radar (Device / Location / Network / Fingerprint / Trackers) + a 0–100 score that **fills in as you use the reveals below**. |
| [ConnectionCard](../src/components/ConnectionCard/ConnectionCard.tsx) | opt-in button | `ipwho.is` → GeoJS fallback | IP, ISP/org, ASN, city/region/country, coordinates. |
| [FingerprintCard](../src/components/FingerprintCard/FingerprintCard.tsx) | opt-in button | on-device only | Estimated identifying entropy, a "1 in N" figure, a generative fingerprint whorl, and per-signal bars. No network. |
| [CookieJarModal](../src/components/CookieJarModal/CookieJarModal.tsx) | opt-in modal | same-origin cookies | Readable cookies + known-tracker matches. Reports the tracker count back to fill the radar's Trackers axis. |

## How the radar fills

`App` holds an [`ExposureState`](../src/types/exposure.ts) (0..1 per channel),
initialized by [`initialExposure()`](../src/utils/exposureScore.ts). Each reveal
calls back into `App`, which **raises** the relevant channel (never lowers it):

- Sharing precise location → Location axis to near-max.
- Connection reveal → Network + city-level Location.
- Fingerprint reveal → Fingerprint axis (scaled against a bits ceiling).
- Opening the cookie jar → Trackers axis (scaled against a match-count ceiling).

## File map

| File | Role — change here when… |
|------|--------------------------|
| [src/types/exposure.ts](../src/types/exposure.ts) | Shared shapes (`ExposureState`, `ConnectionInfo`, `FingerprintResult`) change. |
| [src/constants/exposure.ts](../src/constants/exposure.ts) | Channel list, entropy weights, IP endpoints, or labels change (no magic strings elsewhere). |
| [src/utils/connectionExposure.ts](../src/utils/connectionExposure.ts) | IP-intelligence provider or parsing changes. |
| [src/utils/fingerprint.ts](../src/utils/fingerprint.ts) | Fingerprint signals or hashing change. |
| [src/utils/exposureScore.ts](../src/utils/exposureScore.ts) | Channel scoring / the overall score change. |
| [src/components/ExposureRadar/](../src/components/ExposureRadar) | Radar geometry, tween, or legend change. |
| [src/components/FingerprintCard/FingerprintWhorl.tsx](../src/components/FingerprintCard/FingerprintWhorl.tsx) | Generative art changes. |

## Style notes

- **No magic strings.** Reveal delays live in [reveal.ts](../src/constants/reveal.ts);
  everything else feature-specific in [exposure.ts](../src/constants/exposure.ts).
- **No chart libraries.** Visuals are hand-rolled SVG + CSS to keep the dependency
  surface at just React (matches the rest of the repo).
- **Consent + honesty.** Network reveals name their source in the UI; the
  fingerprint entropy is labelled an estimate. Respect
  `prefers-reduced-motion` (all animations already gate on it).
