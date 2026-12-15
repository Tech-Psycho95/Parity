# Assembly with ffmpeg

Prereq: `winget install Gyan.FFmpeg` (reopen the shell; `ffmpeg -version` must work).
All commands run from `C:/p/docs/video`.

Phone clips are portrait (assume 1080×1920). We place them on a brand field, 1920×1080:

```bash
# 1) Normalise one clip onto the ivory field (repeat per clip, change input/output)
ffmpeg -y -i raw/01-markets.mp4 -filter_complex "\
color=c=0xF6F5F1:s=1920x1080:d=1[bg];\
[0:v]scale=-2:900,pad=520:900:20:0:0xF6F5F1[phone];\
[bg][phone]overlay=1300:90" -r 30 -an s2_markets.mp4
```

```bash
# 2) Title cards: render from title-cards.html (OBS/screen-capture) or as still frames:
ffmpeg -y -f lavfi -i "color=c=0x101827:s=1920x1080:d=8" \
  -vf "drawtext=fontfile='C\:/Windows/Fonts/seguisb.ttf':text='Tokenized stocks trade 24/7.':fontcolor=0xF6F5F1:fontsize=64:x=(w-text_w)/2:y=380,drawtext=fontfile='C\:/Windows/Fonts/seguisb.ttf':text='Their reference markets don\x27t.':fontcolor=0xC7F36A:fontsize=64:x=(w-text_w)/2:y=480" \
  -r 30 s1_opening.mp4
```

```bash
# 3) Join scenes (file list in order, each already 1920x1080 / 30 fps)
printf "file 's1_opening.mp4'\nfile 's2_markets.mp4'\nfile 's3_detail.mp4'\nfile 's4_notcomparable.mp4'\nfile 's5_wallet.mp4'\nfile 's6_tech.mp4'\nfile 's7_closing.mp4'\n" > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -r 30 video-only.mp4
```

```bash
# 4) Mux voiceover (single WAV track assembled from the 7 recorded lines) + music bed
ffmpeg -y -i video-only.mp4 -i vo.wav -i music.mp3 -filter_complex "\
[1:a]loudnorm=I=-16:TP=-1.5:LRA=11[vo];\
[2:a]volume=0.18,afade=t=in:st=0:d=2,afade=t=out:st=86:d=4[bed];\
[vo][bed]amix=inputs=2:duration=first:dropout_transition=3[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k parity-demo-1080p.mp4
```

```bash
# 5) Subtitles: sidecar copy + burned-in version
cp 03-subtitles.srt parity-demo.srt
ffmpeg -y -i parity-demo-1080p.mp4 -vf "subtitles=03-subtitles.srt:force_style='FontName=Segoe UI,FontSize=22,PrimaryColour=&HFFFFFF&,OutlineColour=&H101827&,BorderStyle=1,Outline=1,Shadow=0,MarginV=40'" \
  -c:v libx264 -crf 18 -preset slow -c:a copy parity-demo-1080p-subs.mp4
```

## Checks before delivery
- `ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate parity-demo-1080p-subs.mp4`
- Duration 88–92 s, 1920×1080, 30/1, h264 + aac.
- Watch once at 100% + once on a phone — text must be readable at phone size.
- Ensure no frame shows a fabricated signature or invented price.
