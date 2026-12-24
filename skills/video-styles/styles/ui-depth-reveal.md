---
name: ui-depth-reveal
look: Dark moody studio, giant white keyword behind the speaker, frosted-glass UI cards around them
default_aspect: 9:16
needs: [chromium, ffmpeg, segmentation-optional]
---
## Canvas
Near-black studio `#07090D` with a cool blue radial depth light (`#1E3A5F` at 35% opacity, centred behind the head,
radius 70% of width) and a soft floor falloff. Grain 3%.
## Palette
bg `#07090D`, depth `#1E3A5F`, glass `rgba(18,22,30,0.55)` + 1 px `rgba(255,255,255,0.12)` border, text `#FFFFFF`,
muted `#9AA4B2`, accent `--accent` default `#5AC8FA` (sparkline, badge number).
## Typography
Keyword: Inter/Helvetica Neue/Arial Black, 900, 300 to 360 px, uppercase, tracking -2%. Cards: Inter 600, label 30 px
muted, stat 64 px white.
## Layers
1 plate (bg + depth light) -> 2 back layer: KEYWORD -> 3 speaker cutout (segmented) -> 4 glass cards -> 5 captions.
## Video treatment
Darken surroundings: `eq=contrast=1.08:brightness=-0.04:saturation=0.9`, slight cool shift `colorbalance=bs=0.05`.
With segmentation: per-frame alpha matte so the keyword sits behind the person. Extract frames
(`ffmpeg -i src -vf scale=W:-2 work/src/f%05d.png`), then `rembg p -m u2net_human_seg -om work/src work/matte`
(-om = mask only, about 2 s per 1080p frame on CPU; for long clips matte every 2nd frame and hold). Composite:
plate -> keyword -> `[video][matte]alphamerge` -> cards.
## Overlays
- KEYWORD: centred, top edge at y=360, behind the head.
- Metric card (upper right): x=600 y=300 w=400 h=240, radius 28, blur 24: label, bold stat, upward sparkline (SVG
  path drawn with stroke-dashoffset).
- Profile pill (lower left): x=60 y=1380 w=440 h=110: circle avatar crop of the speaker + `--speaker` + small role.
- Numbered pill (lower right): x=620 y=1400 w=340 h=96: `Ingredient #1` style, number in accent.
## Motion
Keyword: from scale 0.92 + y+80 to 1.0 over 700 ms easeOutCubic at 0.4 s, then breathes 1.00 to 1.015.
Cards: spring in one by one on beats 2, 3 and 4 (start scale 0.85, opacity 0, y+30). Sparkline draws over 900 ms.
Exit: cards fade and drop 20 px in the last 0.4 s.
## Copy slots
KEYWORD <- `--headline` (first word, uppercase) <- the clip's main noun. Metric <- `--subtext` <- a number spoken in
the clip; if none, use a label-only card (no fake number). Pill <- "Point #1" style from the first listed idea.
## Audio
Source audio untouched. Optional soft whoosh per card at -20 dB.
## Fallbacks
No segmentation: put the keyword in an upper headline band (y=230 to 560) above a framed rounded cutout of the video
(inset 60 px, radius 40) so it still reads as layered. Say this in the report.
## FFmpeg recipe
`[1:v]` back plate PNGs, `[0:v]` graded + matte (alphamerge), `[2:v]` front PNGs:
`overlay=0:0` back -> speaker -> front; `-map 0:a? -c:v libx264 -pix_fmt yuv420p -r 30 -c:a aac`.
## QA checks
Keyword never crosses the face without a matte. Cards inside safe area. Stat matches what was said.
