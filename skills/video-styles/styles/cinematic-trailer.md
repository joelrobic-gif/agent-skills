---
name: cinematic-trailer
look: Letterboxed widescreen movie-trailer frame, teal/orange filmic grade, serif title, COMING SOON in the bar
default_aspect: 9:16
needs: [ffmpeg, chromium]
---
## Canvas
Pure black canvas. Picture area 2.39:1 is too thin for vertical, so use 1080x1080 picture centred (y=420 to 1500)
with heavy black bars above and below. For 16:9 output use true 2.39:1 bars.
## Palette
black `#000000`, title gold/cream `--accent` default `#E9D8A6`, lead line `#D9D9D9`, teaser `#BFBFBF`.
## Typography
High-contrast serif: "Trajan Pro", "Cinzel", "Playfair Display", "Times New Roman". Lead line 30 px, uppercase,
tracking 40%. Title 140 px, 600, tracking 8%, warm gold. Teaser 28 px uppercase, tracking 50%.
## Layers
1 black -> 2 graded picture -> 3 grain + vignette -> 4 title -> 5 teaser in bottom bar.
## Video treatment
`crop` to the picture box, then grade: `curves=r='0/0 0.5/0.48 1/0.97':g='0/0.02 0.5/0.5 1/0.98':b='0/0.06 0.5/0.52
1/0.95',colorbalance=rs=-0.06:bs=0.08:rh=0.04:bh=-0.03,eq=contrast=1.12:saturation=0.9,vignette=PI/5,
noise=alls=6:allf=t`. Skin stays warm (highlights warm, shadows teal).
## Overlays
Lead line centred y=860 ("A STORY ABOUT"), title centred y=900 to 1060, teaser centred in the bottom bar y=1640.
## Motion
Opening: 0.5 s black, picture fades in. Title appears on a beat with a slow fade + 2% scale settle over 1.2 s, holds,
fades out. Teaser fades in last 3 s. Optional single flash-cut to black between beats. Slow push-in on picture
(scale 1.00 to 1.04 across the clip).
## Copy slots
lead <- `--subtext` <- short framing line. title <- `--headline` <- one strong word from the clip. teaser <- `COMING
SOON` or a date.
## Audio
Source audio untouched. No music unless asked (then -16 LUFS under speech, ducked).
## Fallbacks
FFmpeg-only works: draw text with `drawtext` using a system serif font if Chromium is missing.
## FFmpeg recipe
`[0:v]scale=-2:1080,crop=1080:1080,<grade>[pic]; color=black:1080x1920[bg]; [bg][pic]overlay=0:420[v];
[v][1:v]overlay=0:0`.
## QA checks
Bars pure black (0,0,0). Faces keep natural skin tone. Title legible over bright frames (add a 20% dark gradient
behind it if needed).
