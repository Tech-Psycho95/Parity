# Production plan — Parity 90s demo

## Director's treatment

One idea, stated plainly and then shown: *token markets never stop comparing badly when the
reference is unavailable*. The film alternates between two registers — **ink** (the market at
night: timelines, architecture, wallet) and **ivory** (the product: real screens on a quiet field).
Nothing else moves except what the viewer must see. The product footage is the only "rich" visual;
motion graphics stay 1-pixel-thin, typographic and calm.

Reference energy: Linear's restraint, Ramp's editorial confidence, Vercel's typographic scale —
without copying layout or assets.

## Rules for the edit

- Real recordings only. Every app frame comes from the phone capture. No recreated UI, no altered
  numbers, no invented signature.
- Motion adds context around footage, never over it: callouts live in the margins.
- One transition family: fades (200–300 ms) and a single directional swipe into Scene 3.
- Text overlays max two lines, sentence case, no exclamation marks, no claims.
- Silence is allowed: Scene 3 runs ~5 s with no VO underneath the scroll.

## Scene motion specs

| Scene | Background | Key motion | Duration |
|---|---|---|---|
| S1 Opening | Ink | Two timelines draw left→right (600 ms); token line continues past 16:00 while reference line stops; logo fade 400 ms | 8 s |
| S2 Markets | Ivory | Phone card slides in from right 24 px + fade; 3 callout chips stagger 300 ms | 15 s |
| S3 Detail | Ivory, slight vignette | Three 2-px cobalt underlines draw 200 ms each, label fades | 18 s |
| S4 Not comparable | Ink→Ivory split | Two-track timeline graphic; grey badge chip fades at 4 s | 11 s |
| S5 Wallet | Ink | Devnet chip highlighted with lime hairline; success card scales 0.98→1 | 21 s |
| S6 Technology | Ink | Architecture lines draw 400 ms staggered; nodes pop 120 ms | 9 s |
| S7 Closing | Ivory→Ink | Wordmark rises 24 px; links fade; 2 s end hold | 8 s |

## Typography

- Headlines: 700–800, −0.02em tracking, 56–72 px at 1080p.
- Captions/subtitles: 500, 22 px, 90% white on ink or 70% ink on ivory.
- All numerals tabular; currency always `$` + thousands separators.

## Audio direction

- VO: warm, unhurried male or female; British or neutral American; ~125 words total.
- Music: minimal electronic pulse, no risers, no drops; ducked under VO.
- Total mix target −16 LUFS integrated, true peak ≤ −1.5 dB.

## Sign-off gates

1. No fabricated UI, prices, approvals, or signatures anywhere in the cut.
2. Every claim matches `docs/RELEASE_READINESS.md`.
3. Subtitles match the spoken audio word-for-word.
4. Duration ≤ 92 s; 16:9; H.264; audio intelligible on phone speakers.
