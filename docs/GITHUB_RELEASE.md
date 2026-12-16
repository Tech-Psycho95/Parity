# GitHub Release draft

## Status check (verified 2026-12-16)

- Git remote: **none configured** — the repository at `C:\p` has NOT been pushed anywhere and
  is NOT public. A remote must be added and the repo made public before creating a release
  (requires explicit approval — not done in this stage).

## Suggested release

- **Title:** `Parity v0.1.0 — tokenized-stock parity on Solana (Seeker Mobile Apps hackathon)`
- **Tag:** `v0.1.0` (bump app `version` from `0.0.0` to `0.1.0` and rebuild if you want the
  tag to match the APK's versionName; otherwise tag `v0.0.0` to match the built APK exactly.)

## Description (paste into the release body)

Parity is a native Android app (Solana Seeker track) that compares tokenized stock/ETF prices
on Solana with real-world reference prices: premium/discount in bps, liquidity grade and
slippage estimates, US market session state, and a Mobile Wallet Adapter "Sign Trade Ticket"
flow on devnet.

- Market data: CoinGecko API (onchain, Solana) via a Cloudflare Worker proxy
  (https://parity-proxy.parity-shv-demo.workers.dev) — no API keys in the app.
- Reference prices: Finnhub (Pyth Hermes fallback path included).
- Wallet: Solana Mobile Mobile Wallet Adapter; default cluster devnet.

### Download

- **app-release.apk** — **PUBLISHED**: https://github.com/Tech-Psycho95/Parity/releases/download/v0.1.0/app-release.apk
  (release page: https://github.com/Tech-Psycho95/Parity/releases/tag/v0.1.0 — pre-release `v0.1.0`;
  local build: `app/android/app/build/outputs/apk/release/app-release.apk`, 45,651,421 bytes,
  SHA-256 `9a088ef1b102b2f1bf45dd3ddaebb4dc9eed39312526a5f0b3d9beee0efeeb0c`,
  versionCode 1, debug-keystore signed; uploaded checksum verified identical)

### Install

1. Enable USB debugging on your Android phone.
2. Install an MWA wallet, e.g. the Solana Mobile Fake Wallet
   (https://github.com/solana-mobile/mobile-wallet-adapter/releases).
3. `adb install -r app-release.apk` (or sideload the file).
4. Open Parity → Markets → tap an asset → connect wallet → Sign Trade Ticket (devnet).

### Known limitations

- 5 xStocks assets in the registry (PRD mentions 8; extra mints need issuer verification).
- No charts, alerts, portfolio, or Jupiter swap (descoped).
- Pyth public Hermes endpoint returns 401; Finnhub is the working reference source.
- Top-10 holder share may show "Unavailable" on the public RPC.
- Debug-keystore signed APK (sideload only).
- MWA flow pending final physical-device verification at time of writing.

Data: CoinGecko API. Not investment advice; tokenized assets may be restricted in your jurisdiction.
