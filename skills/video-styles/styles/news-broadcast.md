---
name: news-broadcast
look: Navy TV studio, glowing wireframe globe, LIVE header bar, BREAKING NEWS lower third, scrolling ticker
default_aspect: 9:16
needs: [chromium, ffmpeg]
---
## Canvas
Deep navy to royal blue vertical gradient `#06122B` -> `#0B2A6B`, soft vignette. Wireframe globe (SVG, 760 px,
stroke `rgba(120,180,255,0.35)` 1.5 px, outer glow) centred behind the speaker at y=700, slowly rotating.
## Palette
navy `#06122B`, royal `#0B2A6B`, red `--brand-color` default `#D7191F`, white `#FFFFFF`, ticker bg `#0A0F1C`,
ticker text `#E6EDF7`, accent `--accent` default `#FFC400` (ticker bullets).
## Typography
"Roboto Condensed", "Arial Narrow", Arial. Header 32 px 700 uppercase. BREAKING tab 34 px 800 uppercase.
Banner headline 58 px 800, white, max 2 lines. Ticker 30 px 500. Clock monospace digits, 34 px.
## Layers
1 studio plate + globe -> 2 speaker (framed, centred) -> 3 header bar -> 4 lower third -> 5 ticker.
## Video treatment
Speaker scaled to fill width x=0 y=200 w=1080 h=1250 with a soft bottom fade into the plate, or full-bleed if the
clip already has a background. Grade `eq=contrast=1.06:saturation=1.05,colorbalance=bs=0.04`.
## Overlays
- Header bar y=0 h=120 (keep text below y=60 for status bars): red `LIVE` badge + channel logo text (`NEWS 24`) left,
  digital clock `HH:MM` right (static clip time, or `09:41`).
- Lower third: red `BREAKING NEWS` tab x=40 y=1290 w=420 h=70, white banner x=40 y=1360 w=1000 h=150, navy text.
- Ticker: y=1530 h=76 (above platform UI), items separated by accent bullets, scrolling right to left 120 px/s.
## Motion
Header slides down at 0.2 s (400 ms). Tab wipes in left to right at 0.6 s, banner expands from the tab at 0.9 s
(500 ms easeOutCubic), headline text fades up. Ticker starts at 1.2 s and loops seamlessly. LIVE dot pulses. Globe
rotates 6 deg/s.
## Copy slots
headline <- `--headline` <- the clip's hook in <= 9 words, newsroom style. channel <- `--subtext` or `NEWS 24`.
ticker <- 3 to 5 short facts actually said in the clip (no invented news).
## Audio
Source audio untouched. Optional sting at 0 s at -18 dB only if asked.
## Fallbacks
None needed.
## FFmpeg recipe
Plate PNG (or back sequence with the rotating globe) -> speaker overlay at 0:200 -> front PNG sequence.
## QA checks
Ticker loop has no gap. Headline fits in 2 lines. Nothing inside the bottom 380 px except the ticker edge.
