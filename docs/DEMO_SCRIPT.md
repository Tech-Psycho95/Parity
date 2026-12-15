# Parity — Demo Script (~2 min 45 s)

Narration is natural; timings are approximate. Sections marked **[pending device test]** must be
recorded on a physical phone with the Fake Wallet installed — do not fabricate results.

---

## 0:00–0:20 — The problem

"Tokenized stocks trade 24/7. Stock markets don't. So when you buy a tokenized Tesla at 2 a.m.,
what are you actually paying?"

"The DEX price and the real Tesla price can drift apart — sometimes by a lot — and most apps
just show you one number. Parity shows you both, and the difference."

## 0:20–0:50 — Markets

Open the app on the **Markets** tab.

"Here are five tokenized assets on Solana — xStocks: Tesla, NVIDIA, Apple, the S&P 500 and
Nasdaq. For each one you see the live token price from CoinGecko, the 24-hour change, the
liquidity grade, and a Parity badge. Green means the token is in line with the real market —
under 50 basis points. Amber is 'watch', red means dislocated. Right now SPY is showing amber —
about 96 basis points above its reference. That's the premium you'd be paying."

"Pull to refresh — everything is live. The footer says Data: CoinGecko API."

## 0:50–1:25 — Asset detail

Tap an asset (e.g. **SPYx**).

"On the detail screen: the summary line tells you the state in one sentence. In the Parity card
you see the token price, the real-world reference price from Finnhub, the premium in basis
points, how old the reference is, and the market session. Liquidity and slippage: our estimate
of price impact for a $100, $1,000 and $10,000 order, plus the liquidity grade. Security card:
whether the mint and freeze authorities are revoked, and the top-10 holder share. And the top
pools where this token actually trades."

"Note the disclaimer at the bottom — not investment advice, and tokenized assets may be
restricted in your jurisdiction."

## 1:25–1:55 — Market-closed scenario

"Here's the key insight: the token trades 24/7, the stock market doesn't. When the US market is
closed — or on a holiday — Parity never shows a fake 'live' premium. The badge switches to
'Not comparable' and the card says why: market closed or reference older than ten minutes.
You can see the session right here in the Parity card."

**[pending device test]** If demonstrating outside US market hours (or on 25 Dec / 1 Jan), the
Closed state shows live; otherwise show the session field and explain the rule.

## 1:55–2:25 — Solana Mobile integration

**[pending device test]** Connect the Fake Wallet, then tap **Sign Trade Ticket (devnet)** and
approve in the wallet sheet.

"This is a native Solana Mobile app — it talks to any Mobile Wallet Adapter wallet. I connect
the wallet, and sign a trade ticket. The ticket is a memo transaction on devnet that records
exactly what I saw: the ticker, the token price, the reference price, the premium in basis
points, the market session, and the timestamp — with Data: CoinGecko API in the memo. Devnet
means judges can try the full wallet flow without spending real funds. On success you get a
haptic buzz and a Solscan link."

## 2:25–2:45 — Closing

"Parity is open source — link in the description — and the APK is available for sideloading.
All market data comes from the CoinGecko API, reference prices from Finnhub, and the wallet flow
runs on Solana Mobile's Mobile Wallet Adapter. Built for the CoinGecko × Superteam hackathon,
Seeker Mobile Apps track. Thanks for watching."

---

### Recording notes
- Record on the physical phone (screen capture), release APK installed.
- Do not script or fake a signing result — if signing fails during recording, cut that segment
  and keep the narration honest.
- Max 3 minutes for the submitted video.
