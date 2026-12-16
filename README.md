<p align="center">
  <img src="docs/logo.svg" alt="Parity logo" width="132" />
</p>

# Parity

**Know the gap before you act.**

Built for the **CoinGecko API × Superteam Long Tail Hackathon — Seeker Mobile Apps track**.

Parity is a native Android application that helps you understand how tokenized-stock prices on
Solana relate to the real-world equity markets behind them — before you make a decision.

[Live website](https://website-theta-ashy-43.vercel.app/) · [Download Android APK](https://github.com/Tech-Psycho95/Parity/releases/download/v0.1.0/app-release.apk) · [GitHub](https://github.com/Tech-Psycho95/Parity)

---

## The problem

Tokenized stocks trade **24/7** — nights, weekends, holidays. The stock markets behind them do
not; US equities trade 09:30–16:00 (America/New_York) on business days.

Because of that, a token's price on a crypto market can drift away from the underlying stock's
real price. A user who only sees the token price has no idea whether they are paying a
**premium** or getting a **discount** — and how much **liquidity** and **slippage** sit behind
that price. During off-hours, the gap can be especially misleading, because there is no live
reference price to compare against at all.

Parity exists to make that gap visible and honest.

## What Parity does

- **Markets screen** — a curated list of tokenized xStocks on Solana (TSLAx, NVDAx, AAPLx, SPYx,
  QQQx) with live token price, 24h change, liquidity, volume, a liquidity grade (A–D) and a
  Parity badge, plus search, pull-to-refresh and offline/last-known states.
- **Asset detail** — token price vs the real-world reference price, the **premium/discount in
  basis points**, how fresh the reference is (age in seconds), and the current US market
  session (Regular / Pre / After / Closed).
- **Liquidity & slippage** — pool liquidity, 24h volume, and estimated price impact for
  $100 / $1,000 / $10,000 orders.
- **Security & pools** — mint and freeze authority status, top-10 holder share, and the top
  pools where the token trades.
- **Honest "Not comparable"** — when the market is closed or the reference is older than
  10 minutes, Parity says so instead of showing a stale premium as if it were live.
- **Solana Mobile wallet integration** — connect any Mobile Wallet Adapter wallet and sign a
  **Devnet Trade Ticket** (see below).

## Screenshots & demo

Device screenshots and the demo video are being captured from the release build and will be
added to `docs/screenshots/` and linked here once available.

## How it works

1. The app retrieves token market data (price, 24h change, liquidity, volume, pools) from the
   CoinGecko onchain API for Solana, through a Cloudflare Worker proxy.
2. It retrieves the reference equity price (with its publish timestamp) from Finnhub.
3. It computes **premium (bps) = (token price − reference price) / reference price × 10,000**.
4. It checks whether the comparison is reliable: session not Closed **and** reference younger
   than 10 minutes.
5. It presents the result as **In line** (< 50 bps), **Watch** (50–150 bps), **Dislocated**
   (> 150 bps) — or **Not comparable** when the conditions above are not met.

Liquidity grade: **A** if estimated impact < 0.5% at a $10k order, **B** if < 0.5% at $1k,
**C** if < 1% at $1k, otherwise **D**. Slippage estimate = S / (R + S), where S is the order size
and R is half of the pool liquidity (a rough estimate; a live DEX quote is the source of truth
for an actual trade). The parity rules are pure functions with unit tests (`proxy/src/parity.ts`).

## How CoinGecko API is used

CoinGecko supplies all token market and pool data. The app never calls CoinGecko directly and
contains no API key — it talks to our Cloudflare Worker proxy, which holds the key and adds a
20-second cache with a last-good fallback.

Proxy base: `https://parity-proxy.parity-shv-demo.workers.dev` (public; secrets stay server-side).

| Proxy endpoint | CoinGecko API call | Used for | Screen |
|---|---|---|---|
| `GET /assets` | `GET /onchain/networks/solana/tokens/multi/{mints}` (batch ≤ 30 mints, network `solana`) | price, liquidity, volume per asset | Markets |
| `GET /assets` | `GET /onchain/networks/solana/tokens/{mint}/pools?page=1` | 24h change, per-pool data | Markets |
| `GET /assets/:mint` | both of the above | full asset view, top pools | Asset Detail |

Fields used: `price_usd`, `total_reserve_in_usd`, `volume_usd.h24`, `market_cap_usd` (tokens);
`price_change_percentage.h24`, `reserve_in_usd` (pools). Auth: `x-cg-pro-api-key` header, sent only
by the proxy against `https://pro-api.coingecko.com/api/v3`. Every data screen carries a visible
**"Data: CoinGecko API"** attribution.

## Built for Solana Mobile

Parity is a native Android app scaffolded from the official Solana Mobile template
(`expo-kit-wallet`: Expo + React Native + Solana Kit + Mobile Wallet Adapter, custom dev client).

- **Wallet connection** goes through the Mobile Wallet Adapter: `connect()` opens the user's MWA
  wallet (e.g. Solana Mobile Fake Wallet for testing) for approval.
- **Devnet Sign Trade Ticket**: on an asset page, the user signs a memo-only transaction that
  records the ticker, token price, reference price, premium bps, market session, cluster,
  timestamp and `Data: CoinGecko API`. The transaction is **signed but never broadcast** — a
  review-and-sign demonstration that needs no mainnet funds. On success the app shows the
  signature with a Solscan (devnet) link and a haptic confirmation.

Parity does **not** execute stock purchases or Jupiter swaps; the wallet flow in this build is the
devnet memo ticket only. Only sign transactions you fully understand.

## Architecture

```
Android app (com.parity.app, Expo/RN, dev client)
      │  HTTPS, public proxy URL only — no keys in the app
      ▼
Cloudflare Worker  https://parity-proxy.parity-shv-demo.workers.dev
      │  secrets (wrangler), 20 s cache, last-good fallback (stale: true)
      ├─► CoinGecko Pro API  /api/v3/onchain/networks/solana/...   (token market + pools)
      ├─► Finnhub  /api/v1/quote                                    (reference prices + timestamp)
      └─► Solana RPC mainnet                                        (mint/freeze authority, top holders)

Wallet:  app ◄── Mobile Wallet Adapter ──► user's MWA wallet (devnet signing demo)
```

## Technology stack

| Layer | Technologies |
|---|---|
| Android app | Expo 58, React Native 0.88, TypeScript, Solana Kit, `@wallet-ui/react-native-kit` (MWA), TanStack Query, expo-router |
| Blockchain / wallet | Solana (devnet default), Mobile Wallet Adapter, memo program |
| Data | CoinGecko onchain API (Pro), Finnhub quotes, Solana RPC |
| Proxy | Cloudflare Worker (TypeScript), deployed with wrangler |
| Website | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, hosted on Vercel |
| Testing | vitest (parity engine, 17 tests) |

## Installation (Android)

1. Download the preview APK on your Android phone:
   **[app-release.apk](https://github.com/Tech-Psycho95/Parity/releases/download/v0.1.0/app-release.apk)**
   (45.6 MB, SHA-256 `9a088ef1b102b2f1bf45dd3ddaebb4dc9eed39312526a5f0b3d9beee0efeeb0c`).
2. Open the file and allow installation from your file manager/browser if Android prompts.
3. Launch **Parity**. To try the wallet flow, install an MWA wallet (e.g. the
   [Solana Mobile Fake Wallet](https://github.com/solana-mobile/mobile-wallet-adapter/releases))
   — the app defaults to **Devnet**.

Notes: this is a development preview signed with a debug keystore — it is **not** a Google Play
release and must be sideloaded. Wallet signing in this build is devnet-only.

## Development setup

Prerequisites: Node 24, JDK 17, Android SDK (platform 35, build-tools 35.0.0, platform-tools).

```bash
# Proxy (local)
cd proxy && npm install
cp .env.example .dev.vars     # add your own keys locally — never commit this file
npx wrangler dev              # http://localhost:8787
# production: npx wrangler secret put COINGECKO_API_KEY (and REFERENCE_API_KEY), then npx wrangler deploy

# App
cd app && npm install
# app/.env: EXPO_PUBLIC_PROXY_URL=https://parity-proxy.parity-shv-demo.workers.dev
npx expo run:android          # build, install and launch on a connected phone

# Website
cd website && npm install && npm run dev    # http://localhost:3210

# Tests
cd proxy && npm test          # parity engine unit tests
```

Environment variables (all secrets live only in `proxy/.dev.vars` / wrangler secrets, never in
the app or repo): `COINGECKO_API_KEY` (CoinGecko Pro), `REFERENCE_API_KEY` (Finnhub),
`EXPO_PUBLIC_PROXY_URL` (app, public URL). See `proxy/.env.example` and `app/.env.example`.

## Limitations

- The registry currently covers **5 verified xStocks assets** on Solana.
- Reference prices depend on the Finnhub quote feed; when a fresh reference is unavailable
  (market closed / stale), the asset shows **Not comparable** by design.
- The current version includes Markets, Asset Detail and the Devnet Trade Ticket. It does **not**
  include swap execution, portfolio tracking, price charts, or price alerts.
- The APK is a debug-signed sideload preview, not a Play Store build; the wallet demo is
  devnet-only.

## Attribution & disclaimer

- Market data: **CoinGecko API**. Reference prices: **Finnhub**. Security data: Solana RPC.
- Parity is informational software — **not investment advice**. Tokenized assets may be restricted
  in some jurisdictions.

## Hackathon

Built for the **CoinGecko API × Superteam Long Tail Hackathon**, **Seeker Mobile Apps** track.

## License

The Android app sources under `app/` are licensed under the Apache License 2.0 (see
[`app/LICENSE`](app/LICENSE), inherited from the official Solana Mobile template).
