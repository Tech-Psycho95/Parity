# Parity — Tokenized Stocks in Your Pocket

**Parity** is a native Android app (built for Solana Seeker, works on any Android phone with a
Mobile Wallet Adapter wallet) that shows what tokenized stocks/ETFs on Solana are *really*
trading at, compared with the real-world equity price.

## The problem

Tokenized stocks trade 24/7. Stock markets don't. Outside market hours — or when a price feed
is stale — a token's DEX price can drift from the underlying stock, and there was no quick way
to see **what you are really paying**: a premium, a discount, and at what liquidity cost.

Parity answers, per asset: token price vs real-world reference price (premium/discount in bps),
liquidity grade and estimated slippage, whether the US market is currently open, and a wallet
flow to record a trade ticket signed through the Mobile Wallet Adapter.

## Key features

- **Markets screen** — live list of tokenized assets on Solana (xStocks): price, 24h change,
  liquidity, volume, liquidity grade (A–D) and a Parity badge (**In line** < 50 bps,
  **Watch** 50–150 bps, **Dislocated** > 150 bps, **Not comparable** when the market is closed
  or the reference is older than 10 min). Search, pull-to-refresh, loading/error/offline states.
- **Asset detail** — deterministic summary line; Parity card (token price, reference price,
  premium bps, reference age, market session); liquidity & slippage card ($100 / $1k / $10k);
  security card (mint/freeze authority, top-10 holder share); top pools.
- **Sign Trade Ticket (devnet)** — a memo transaction signed via the Mobile Wallet Adapter
  recording ticker, token price, reference price, premium bps, session, timestamp and
  "Data: CoinGecko API". Haptic feedback, Solscan link.
- **Cloudflare Worker proxy** — all market data goes through the worker; no API keys in the app.
- Badges always carry text; a premium from a stale or closed-market reference is never shown
  as live ("Not comparable").

## Screenshots

Placeholders — to be replaced with genuine device screenshots after on-device testing:

- `docs/screenshots/01-markets.png` — Markets screen
- `docs/screenshots/02-asset-detail.png` — Asset detail / Parity card
- `docs/screenshots/03-devnet-trade-ticket.png` — Devnet Trade Ticket signing result

## Technology stack

- App: Expo 58 / React Native 0.88 (custom dev client, **not Expo Go**), TypeScript,
  Solana Kit 8.x, `@wallet-ui/react-native-kit` (MWA), TanStack Query, expo-router,
  scaffolded with `npx solana-mobile@latest create --template expo-kit-wallet`.
- Proxy: Cloudflare Worker (TypeScript, wrangler), vitest for the parity engine.
- Data: CoinGecko onchain API (Pro), Finnhub quotes, Pyth Hermes (fallback code path),
  Solana mainnet RPC (security info).

## Architecture

```
Android app (com.parity.app)
   │  HTTPS only; the app contains NO API keys — just the public proxy URL
   ▼
Cloudflare Worker  https://parity-proxy.parity-shv-demo.workers.dev
   │  secrets via wrangler secrets; 20 s cache; last-good fallback with stale:true
   ├─► CoinGecko Pro API  (onchain, network=solana)   — core of every data screen
   ├─► Finnhub /api/v1/quote                          — reference prices
   ├─► Pyth Hermes /v2/updates/price/latest          — fallback (public endpoint currently 401)
   └─► Solana RPC (getAccountInfo, getTokenLargestAccounts, getTokenSupply)
```

## Setup (developers)

Prereqs: Node 24, JDK 17, Android SDK (platform 35, build-tools 35.0.0, platform-tools,
CMake 3.31+). On Windows, build from a short path (e.g. `C:\p`) — the stock SDK Ninja
fails on paths > 260 chars.

```bash
# Proxy
cd proxy && npm install
cp .env.example .dev.vars        # add your keys locally; never commit
npx wrangler dev                 # local dev
npx wrangler secret put COINGECKO_API_KEY   # production secrets
npx wrangler secret put REFERENCE_API_KEY
npx wrangler deploy              # -> https://parity-proxy.parity-shv-demo.workers.dev

# App
cd app && npm install
# app/.env already contains: EXPO_PUBLIC_PROXY_URL=https://parity-proxy.parity-shv-demo.workers.dev
npx expo run:android             # builds, installs and launches on a connected phone
```

## Environment configuration

- Proxy secrets (wrangler secrets / `.dev.vars`, never committed): `COINGECKO_API_KEY`,
  `REFERENCE_API_KEY`, optional `CG_USE_DEMO`. See `proxy/.env.example`.
- App: `app/.env` with `EXPO_PUBLIC_PROXY_URL` (public URL, not a secret). See `app/.env.example`.
- Ignored: `.dev.vars`, `.env`, `local.properties`, `.wrangler/`, build outputs.

## How the CoinGecko API is used

All market data comes from the CoinGecko onchain API, base
`https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key` (held only by the worker):

| Proxy endpoint | CoinGecko calls | Fields used | App screen |
|---|---|---|---|
| `GET /assets` | `GET /onchain/networks/solana/tokens/multi/{mints}` (batch ≤ 30) | `price_usd`, `total_reserve_in_usd`, `volume_usd.h24`, `market_cap_usd` | Markets |
| `GET /assets` | `GET /onchain/networks/solana/tokens/{mint}/pools?page=1` | `price_change_percentage.h24` (the token endpoint has no change field), `reserve_in_usd` | Markets (24h change) |
| `GET /assets/:mint` | same token + pools endpoints | as above + top-5 pools | Asset Detail |

Verified against the live API. Every data screen shows **"Data: CoinGecko API"**; proxy
responses carry `source: "CoinGecko API"` and an `x-data-source` header.

## How Solana Mobile is used

- Scaffolded from the official `expo-kit-wallet` template (MWA-capable custom dev build).
- **Connect wallet**: MWA `connect()` through `useMobileWallet()` — works with any MWA wallet
  (tested path: Solana Mobile Fake Wallet).
- **Sign Trade Ticket (devnet)**: builds a memo-only transaction (fee payer = connected wallet,
  latest blockhash, memo program) and requests `signTransactions` over MWA. The memo records
  `ticker | token price | reference price | premium bps | session | cluster | timestamp |
  Data: CoinGecko API`. Haptic feedback on success; Solscan link (`?cluster=devnet`). Sign-only,
  nothing is broadcast — so judges can demo the wallet flow without mainnet funds.
- The app defaults to **Devnet** (cluster selector in the header).

## Install the APK

1. Enable USB debugging on an Android phone, connect it.
2. Install the Fake Wallet: https://github.com/solana-mobile/mobile-wallet-adapter/releases
3. `adb install -r app/android/app/build/outputs/apk/release/app-release.apk` (or sideload the file)
4. Open **Parity**, tap the asset, connect the wallet, sign a Trade Ticket.

APK download: **https://github.com/Tech-Psycho95/Parity/releases/download/v0.1.0/app-release.apk**
(release: https://github.com/Tech-Psycho95/Parity/releases/tag/v0.1.0 — pre-release, debug-keystore signed, devnet default)

## Build from source

```bash
cd app && npm install && npx expo run:android          # debug/dev-client build
cd app/android && ./gradlew assembleRelease              # release APK
cd proxy && npm test                                    # parity engine tests (17)
```

## Known limitations

- 5 assets (xStocks) in the registry; the PRD mentions 8 — extra mints must be verified with
  issuers, not guessed.
- No charts, alerts, portfolio, or Jupiter swap (descoped for the deadline).
- Pyth Hermes public endpoint currently returns 401 — Finnhub is the working reference source.
- Top-10 holder share may read "Unavailable" on the public Solana RPC.
- Release APK is signed with the debug keystore (sideload OK; not a Play release).
- MWA connect/sign has **not yet been verified on a physical device**.

## Timeline

Built from **December 1, 2026** onwards for the CoinGecko API × Superteam "Long Tail" hackathon
(Seeker Mobile Apps track).

## Attribution & disclaimer

- Market data: **CoinGecko API**. Reference prices: Finnhub. Security info: Solana RPC.
- **Not investment advice; tokenized assets may be restricted in your jurisdiction.**

## License

No license has been chosen yet; template LICENSE (Apache-2.0 from create-solana-dapp) is present
in `app/` — confirm before publishing.
