---
name: swiss-grid
look: International Typographic Style: cream paper, black gridlines, red title block, B/W speaker in a grid cell
default_aspect: 9:16
needs: [chromium, ffmpeg]
---
## Canvas
Warm cream paper `#F2EDE3` with faint paper texture (2% noise). Grid: 4 columns x 6 rows, 3 px solid `#111111` lines,
outer margin 48 px.
## Palette
paper `#F2EDE3`, ink `#111111`, signal red `--brand-color` default `#E3241B`, white `#FFFFFF`.
## Typography
Neo-grotesque: "Helvetica Neue", "Inter", Arial. Headline 700, 92 px, white, tight leading 0.95, sentence case.
Index numeral: 900, 300 px, black. Metadata: 500, 26 px, uppercase, tracking 12%, rotated -90 deg.
## Layers
1 paper + grid -> 2 red title block + numeral + red circle -> 3 video cell -> 4 metadata + footer.
## Video treatment
Desaturated high contrast: `hue=s=0,eq=contrast=1.35:brightness=0.02,unsharp=5:5:0.6`. Cropped to fill the
bottom-right cell block (cols 2 to 4, rows 4 to 6: x=318 y=1080 w=714 h=792) with a 3 px black frame. No rounding.
## Overlays
- Red title block: cols 1 to 3, rows 1 to 2 (x=48 y=48 w=738 h=520), headline bottom-left aligned, 40 px padding.
- Index `01` upper-right cell (x=786 y=48), aligned to the cell's bottom-right.
- Red circle: diameter 260, in row 3, col 1 to 2, solid red.
- Vertical metadata in left gutter (rotated), e.g. `EPISODE 01 / TOPIC / 2026`.
- Footer: 2 lines max, 28 px, inside rows 4 to 6 col 1.
## Motion
Gridlines draw from top-left (line length 0 to 100% over 500 ms, staggered 60 ms). Red block wipes in left to right
(clip-path) 450 ms easeOutCubic. Numeral slides up 40 px. Circle scales 0 to 1 with a small overshoot. Idle: circle
drifts 6 px. Everything else stays rigidly still (that is the style).
## Copy slots
headline <- `--headline` <- the clip's thesis in <= 6 words. Index <- `01` or a given episode number. Metadata <-
`--speaker` and topic. Footer <- `--subtext` <- one supporting line from the clip.
## Audio
Source audio untouched.
## Fallbacks
None needed; works with Chromium + FFmpeg only.
## FFmpeg recipe
Plate PNGs as base, `[0:v]` scaled/cropped to the cell, `overlay=318:1080`, then front PNGs on top.
## QA checks
Gridlines crisp (even pixel widths). Headline never touches block edges. Face stays inside the video cell.
