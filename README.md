# Parity — Tokenized Stocks in Your Pocket

Parity is a native Android app (Solana Seeker compatible; runs on any Android phone with a
Mobile Wallet Adapter wallet) that lists tokenized stocks/ETFs on Solana and shows, for each:

- token price vs the real-world reference price (premium/discount in bps),
- liquidity grade and estimated slippage for $100 / $1k / $10k orders,
- whether the US market is open right now (Regular / Pre / After / Closed, America/New_York,
  with a US holiday list),
- a "Sign Trade Ticket" flow signed through the Mobile Wallet Adapter (MWA) on devnet.

Badges: **In line** (< 50 bps, green), **Watch** (50–150 bps, amber), **Dislocated** (> 150 bps, red),
**Not comparable** (grey) when the market is closed/holiday or the reference is older than 10 min.
A premium from a stale or closed-market reference is never shown as live.

Everything was built from 1 December (hackathon: CoinGecko API × Superteam "Long Tail", Seeker Mobile Apps track).

## Architecture

```
Android app (Expo / React Native, custom dev client — NOT Expo Go)
        │  HTTPS, no API keys in the app
        ▼
Cloudflare Worker proxy  →  https://parity-proxy.parity-shv-demo.workers.dev
        │                    (holds secrets, 20 s cache, last-good fallback with stale:true)
        ├─► CoinGecko Pro API (onchain, network=solana)   ← core of every data screen
        ├─► Finnhub /quote                                ← reference price (equities/ETFs)
        └─► Pyth Hermes (code path; public endpoint currently 401) ← fallback
        └─► Solana mainnet RPC (mint/freeze authority, top holders)
```

The proxy URL is baked into the app via `EXPO_PUBLIC_PROXY_URL` in `app/.env` (public URL — no keys
in the app, repo, README or logs).

## Setup

Prereqs: Node 24, JDK 17, Android SDK (platform 35, build-tools 35, platform-tools).

```bash
# proxy (local dev)
cd proxy && npm install && cp .env.example .dev.vars   # fill keys locally, never commit
npx wrangler dev          # local
npx wrangler secret put COINGECKO_API_KEY   # production
npx wrangler secret put REFERENCE_API_KEY
npx wrangler deploy       # -> https://parity-proxy.parity-shv-demo.workers.dev

# app
cd app && npm install
# set EXPO_PUBLIC_PROXY_URL in app/.env (already points at the deployed worker)
npx expo run:android      # builds, installs, launches on a connected phone
```

Run the app on a physical Android phone with USB debugging + an MWA wallet
(Solana Mobile Fake Wallet: https://github.com/solana-mobile/mobile-wallet-adapter/releases).
The app defaults to **Devnet** (top-right cluster selector).

## How the CoinGecko API is used

All market data comes from the CoinGecko onchain API on `pro-api.coingecko.com/api/v3`
(header `x-cg-pro-api-key`, held only by the worker). Endpoints the proxy calls:

| Proxy endpoint | CoinGecko call(s) | Used by |
|---|---|---|
| `GET /assets` | `GET /onchain/networks/solana/tokens/multi/{mints}` (≤30 mints, batch) + `GET /onchain/networks/solana/tokens/{mint}/pools` (for 24 h change — the token endpoint has no change field) | Markets screen (price, 24 h change, liquidity, volume, badge, grade) |
| `GET /assets/:mint` | same token endpoint + pools + security via Solana RPC | Asset Detail (top pools, security card, Parity snapshot) |

Token fields used (verified against the live API): `price_usd`, `total_reserve_in_usd`,
`volume_usd.h24`, `market_cap_usd`; pools: `reserve_in_usd`, `volume_usd.h24`,
`price_change_percentage.h24`, `base_token` relationship. Every data screen carries a visible
**"Data: CoinGecko API"** attribution; responses include `source: "CoinGecko API"`.

Reference prices: Finnhub `GET /api/v1/quote` (`c` current, `t` timestamp) — Pyth Hermes kept as
fallback code path. The Parity math (premium bps, session, badge, slippage, grade, summary line)
is pure functions with 17 vitest tests in `proxy/src/parity.ts`.

## How Solana Mobile is used

- Scaffolded from the official template: `npx solana-mobile@latest create --template expo-kit-wallet`
  (Expo 58 + React Native 0.88 + Solana Kit + `@wallet-ui/react-native-kit`, custom dev build).
- **Connect wallet**: MWA `connect()` via the template's `useMobileWallet()`.
- **Sign Trade Ticket (devnet)**: builds a memo-only transaction (fee payer = user, latest
  blockhash, memo program) and calls `signTransactions` over MWA. The memo contains
  `ticker, token price, reference price, premium bps, session, cluster, timestamp, "Data: CoinGecko API"`.
  Haptic feedback on success; Solscan link shown (`?cluster=devnet`). Sign-only — nothing is sent.

## Screenshots

- `docs/screenshots/markets.png` — TODO
- `docs/screenshots/detail.png` — TODO
- `docs/screenshots/sign-ticket.png` — TODO

## Download

- Release APK: `[APK_LINK_PLACEHOLDER]` (locally built path: `app/android/app/build/outputs/apk/release/app-release.apk`)
- Proxy: https://parity-proxy.parity-shv-demo.workers.dev

## Data attribution & disclaimer

- Data: **CoinGecko API** (on-chain market data), Finnhub (reference prices), Solana RPC (security info).
- **Not investment advice; tokenized assets may be restricted in your jurisdiction.**

## Secrets hygiene

- `.dev.vars`, `.env`, `local.properties` are gitignored; no API keys exist in the app, repo or logs.
- Repo, git history and APK strings were scanned for key patterns (see below).
