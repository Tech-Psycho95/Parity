# Edit decision list (EDL) — 90 s, 1920×1080, 30 fps

Palette: Ink `#101827` · Ivory `#F6F5F1` · Cobalt `#365CF5` · Lime `#C7F36A` · White `#FFFFFF`.
Type: system sans (Inter/Segoe), headings 700–800 with tight tracking, captions 500 at 90% white.
Motion: 300–500 ms ease-out (`cubic-bezier(.22,1,.36,1)`), fades 200 ms, no zoom-punches.
Phone footage sits in a 9:19.5 card on an ivory or ink field, radius 24 px, soft shadow, never cropped mid-element.

| Scene | Time | Visual | Overlay text | Transition out |
|---|---|---|---|---|
| S1 Opening | 0:00–0:08 | Ink field. Two 1-px timelines animate: token line keeps moving; reference line stops at "16:00", resumes at "09:30". Logo fades in at 0:05. | "Tokenized stocks trade 24/7." → "Their reference markets don't." (stacked, 300 ms apart) | 200 ms fade to ivory |
| S2 Markets | 0:08–0:23 | `01-markets.mp4` in ivory field, right-aligned card. Callout chips fade in at 0:10 (prices), 0:13 (badges), 0:17 (grades) — chips sit in the margin, never over rows. | "One view. The information behind the price." (bottom-left, fades at 0:09, out at 0:22) | 300 ms swipe-left into S3 |
| S3 Detail | 0:23–0:41 | `02-detail.mp4`. Three understated pointers (2 px cobalt underline + label) at 0:26 (premium), 0:31 (reference age + session), 0:35 (slippage rows). | none — let the product speak | 250 ms fade |
| S4 Not comparable | 0:41–0:52 | `03-not-comparable.mp4` left; right side gets a restrained two-track timeline graphic (24/7 token track vs 09:30–16:00 market track). Grey badge chip appears at 0:45. | "Not every price comparison is reliable." | 300 ms fade to ink |
| S5 Wallet | 0:52–1:13 | `04-wallet-connect.mp4` in ink field with lime accent hairline. Cluster chip "Devnet" highlighted at 0:56. Sign success card at 1:07; if `05-signature.mp4` exists, cut to it 1:08–1:12. | "Built with Solana Mobile." then "Devnet-safe signing demonstration." | 250 ms fade |
| S6 Technology | 1:13–1:22 | Minimal architecture diagram on ink: Android App → Cloudflare Proxy → CoinGecko / Finnhub nodes, lines draw in 400 ms staggered; Solana Mobile badge animates last. | "CoinGecko data. Finnhub reference prices. Solana Mobile integration." | 400 ms wash to ivory |
| S7 Closing | 1:22–1:30 | Ivory field; logo + wordmark slide up 24 px. Links fade in at 1:25. Ink vignette closes 1:28–1:30. | "Know the gap before you act." + repo URL + APK link (only when published) + one-line disclaimer | end card hold |

## Audio
- VO: 7 lines per `02-voiceover-script.md`, −16 LUFS.
- Music: sparse electronic, 80–90 BPM, no drums under VO in S5; duck −8 dB under narration, rise to −20 LUFS at S6–S7.
- SFX (optional, very low): single soft "tick" at S1 line stop; one low swell into S5.

## Deliverables checklist
- [ ] `parity-demo-1080p.mp4` (H.264, 30 fps, no burned subs)
- [ ] `parity-demo-1080p-subs.mp4` (subtitles burned)
- [ ] `03-subtitles.srt` shipped as a sidecar
- [ ] `02-voiceover-script.md` (this repo)
- [ ] Project file: if editing in CapCut/Premiere, save as `parity-demo.project`; with the ffmpeg route the "project" is the command script in `06-assembly-ffmpeg.md`
