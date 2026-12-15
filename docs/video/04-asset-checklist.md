# Asset checklist — the 5 phone recordings to capture

Record on the physical phone with the **release APK** installed and the Fake Wallet available.
Save as `docs/video/raw/` with these exact names. 1080p, 30 fps if the recorder supports it;
if not, 720p/60 is acceptable — the edit scales to 1080p.

| File | Scene | Length | What to show | Gotchas |
|---|---|---|---|---|
| `01-markets.mp4` | S2 | 15–18 s | Start at top of Markets, scroll slowly through all 5 xStocks (badges + grades visible), pull-to-refresh once, hold on the footer "Data: CoinGecko API" | Keep "Updated …" line visible at least 2 s |
| `02-detail.mp4` | S3 | 18–22 s | Open SPYx (or whichever shows a non-grey badge). Slow vertical scroll: summary line → Parity card (token, reference, premium, reference age, session) → liquidity/slippage rows → security → top pools | Scroll slower than feels natural; no rapid flicks |
| `03-not-comparable.mp4` | S4 | 8–12 s | An asset in the Not comparable state: either outside market hours, or a devnet/demo moment where reference is stale. Show badge + "Premium not shown" line | If no closed-market window is available during recording, record the same card with the session chip and skip this clip — do **not** fake it |
| `04-wallet-connect.mp4` | S5 | 20–25 s | Detail screen → Connect wallet → Fake Wallet sheet appears → approve → address/cluster visible → Sign Trade Ticket → wallet approval sheet → success card | Must include the real wallet sheet and the cluster selector showing Devnet |
| `05-signature.mp4` | S5 end | 6–10 s | The success card with the signature and (if tapped) the Solscan devnet link | Only if the signature actually succeeded. If not, leave a title card placeholder — never fabricate |

## Recording settings
- Force dark mode (system setting) — the app follows it; keep it consistent across all clips.
- Enable "show taps" in Android developer options for the wallet scene only (helps judges follow).
- Disable notifications/screen overlays.
- Keep the phone language English; avoid the on-screen keyboard.

## Safety
- Devnet only for signing. Never record a real mainnet signature or seed phrase.
- Blur/hide any wallet balances if they appear and you don't want them public.
