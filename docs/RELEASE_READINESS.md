# Parity — Release Readiness Audit

Date: 2026-12-16. Audited from source at `C:\p` (commits `5bae566`, `e24ff55`).

## Identity

- App: name **Parity**, slug/scheme `parity`, Android package `com.parity.app`, versionName `0.0.0`, versionCode `1`.
- Release APK: `app/android/app/build/outputs/apk/release/app-release.apk` — 45,651,421 bytes, debug-keystore signed (sideload OK, not Play-ready).
- Proxy: Cloudflare Worker `parity-proxy`, deployed at `https://parity-proxy.parity-shv-demo.workers.dev` (verified live, HTTP 200).
- Git: local repo at `C:\p`, 2 commits, **no remote configured** — repository is NOT public yet.

## Feature matrix

| Feature | Status | Evidence |
|---|---|---|
| Markets list: ticker, price, 24h change, liquidity grade, Parity badge, search, pull-to-refresh, loading/error/empty/stale states, last-updated | Implemented | `app/src/features/parity/markets-feature.tsx` |
| Asset Detail: summary line, Parity card (token vs reference price, premium bps, reference age, session), liquidity + slippage card ($100/$1k/$10k), security card, top pools | Implemented | `app/src/features/parity/asset-detail-feature.tsx` |
| "Data: CoinGecko API" attribution on both data screens | Implemented | both features + proxy `source` field / `x-data-source` header |
| Disclaimer on detail screen | Implemented | `DISCLAIMER` in `config.ts`, rendered on Detail (and proxy response) |
| MWA connect wallet | Implemented | `useMobileWallet().connect` via `WalletUiConnectButton` |
| Sign Trade Ticket (devnet memo via MWA, haptics, Solscan link) | Implemented — **requires physical-device verification** | `parity-sign-test-memo.tsx`; never run on a device |
| Proxy `GET /assets`, `GET /assets/:mint`, `GET /health` | Implemented, deployed, verified live with real data | `proxy/src/index.ts`; curl verified |
| CoinGecko onchain data (multi-token batch ≤30, pools) | Implemented | `proxy/src/cg.ts`; endpoints verified against live API |
| Reference price via Finnhub `/quote` | Implemented, working (verified live) | `proxy/src/reference.ts` |
| Reference price via Pyth Hermes | Partially implemented — code path exists, but public Hermes returns 401 (verified) | `proxy/src/reference.ts` |
| Security card (mint/freeze authority, top-10 share) | Partially implemented — authorities work; top-10 share reads "Unavailable" on public RPC (returned 0) | `proxy/src/index.ts` `fetchSecurity` |
| Parity engine (premiumBps, sessionStatus, isComparable, badge, slippage, grade, allInCostBps, summaryLine) + tests | Implemented — 17/17 vitest tests pass | `proxy/src/parity.ts`, `parity.test.ts` |
| 20 s cache + last-good `stale: true` fallback | Implemented | `proxy/src/cg.ts` |
| US market session (Regular/Pre/After/Closed, America/New_York, holidays incl. 2026-12-25, 2027-01-01) | Implemented, unit-tested | `parity.ts` |
| Default cluster = Devnet | Implemented | `DEFAULT_CLUSTER_ID = 'solana:devnet'` in cluster-store.ts |
| Registry of assets | Partially implemented — **5 xStocks assets** (TSLAx, NVDAx, AAPLx, SPYx, QQQx); PRD acceptance criteria mention 8 assets | `proxy/src/registry.json` |
| Charts (OHLCV) | Not implemented (scope cut) | no chart endpoint in proxy |
| Alerts (background task + notifications) | Not implemented (scope cut) | — |
| Portfolio (Token + Token-2022 holdings) | Not implemented (scope cut) | — |
| Jupiter swap / quote / POST /swap | Not implemented (scope cut) | — |
| "gap vs last close" when not comparable | Not implemented — shows "Not comparable" badge instead (spec-compliant alternative) | badge logic |
| Whole app on a physical phone | **Requires physical-device verification** | no adb device was connected during build |

## PRD discrepancies

- PRD expects 8 assets; implementation ships 5 verified xStocks mints (extra mints would need issuer verification — deliberately not guessed).
- No charts/alerts/portfolio/swap — intentionally descoped for the deadline; recorded here honestly.
