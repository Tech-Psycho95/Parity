# Parity — 90s Product Demo · Production Package

Status: **pre-production complete, footage pending.**

## Why no MP4 yet (honest blocker)

1. **No phone recordings exist** in this workspace — the attachments are design references only
   (brand swatches, Vercel/Ramp/Linear screenshots, a disk-usage screenshot). The brief says to use
   "the genuine uploaded Parity Markets screen recording" — it was never uploaded.
2. **No ffmpeg** is installed on this machine (checked: not in PATH, no ImageMagick either).
   Only Windows SAPI TTS voices exist — robotic, not the "professional English voiceover" the brief
   requires.
3. Fabricating the app UI, wallet approval, or signature is explicitly forbidden by the brief —
   and I have not recorded / cannot record the device (you reserved the device pass).

## What IS in this package

| File | Purpose |
|---|---|
| `01-production-plan.md` | Director's treatment, per-scene motion specs, palette/type rules |
| `02-voiceover-script.md` | Final VO, per-scene timings, delivery + pronunciation notes |
| `03-subtitles.srt` | Accurate subtitles synced to the 90 s cut |
| `04-asset-checklist.md` | The exact 5 phone recordings to capture (settings + what to show) |
| `05-edit-decision-list.md` | Shot-by-shot EDL: in/out points, overlays, transitions |
| `06-assembly-ffmpeg.md` | Exact ffmpeg commands to assemble + burn subtitles + loudness-normalize |
| `title-cards.html` | Brand-accurate animated title cards (opening, Not comparable, architecture, closing) — screen-record these, no fake app UI |

## To finish the video

1. Record the 5 clips in `04-asset-checklist.md` → save to `docs/video/raw/`.
2. `winget install Gyan.FFmpeg` (then reopen the shell).
3. Follow `06-assembly-ffmpeg.md` — it produces `parity-demo-1080p.mp4` and
   `parity-demo-1080p-subs.mp4` (subtitles burned in), plus the separate VO script and SRT.

Once `raw/` has the clips, I can run the assembly myself on request.
