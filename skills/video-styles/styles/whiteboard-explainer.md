---
name: whiteboard-explainer
look: Off-white whiteboard, hand-drawn headline with red wavy underline, animated flowchart, circular talking-head PiP
default_aspect: 9:16
needs: [chromium, ffmpeg]
---
## Canvas
Off-white board `#FAFAF7` with faint marker ghosting texture, rounded outer frame (radius 36, 14 px grey `#D9D9D6`
border with an inner shadow).
## Palette
board `#FAFAF7`, marker black `#1C1C1C`, red `--accent` default `#E5322D`, blue `--brand-color` default `#2C6BED`.
## Typography
Hand-drawn: "Caveat", "Patrick Hand", "Comic Neue", "Segoe Print", cursive. Headline 96 px 700. Box text 48 px.
## Layers
1 board -> 2 headline + underline -> 3 flowchart -> 4 pen tip -> 5 PiP bubble.
## Video treatment
Circular PiP bottom-right: diameter 380, centre x=820 y=1450 (inside safe area), 10 px `#1C1C1C` ring. Face-centred
crop. Grade neutral.
## Overlays
- Headline at y=240, red wavy underline (SVG path) under it.
- Flowchart: 3 to 4 rounded rectangles (w=640 h=150, radius 18, 5 px marker stroke) stacked from y=460, 70 px gaps,
  joined by downward hand-drawn arrows. Left-aligned at x=80 so the PiP has room.
## Motion
Every stroke is drawn with stroke-dashoffset, in reading order: headline (letters fade in left to right), underline,
box 1 outline, its text, arrow, box 2... Each box on its own beat from the transcript. A small marker tip (SVG pen)
follows the current stroke end. Strokes have slight jitter (filter: turbulence displacement 1 px) for a hand feel.
PiP pops in at 0.3 s with spring.
## Copy slots
headline <- `--headline` <- "How X works" from the clip. steps <- 3 to 4 steps actually described in the clip,
<= 4 words each. If the clip has no steps, ask for them.
## Audio
Source audio untouched. Optional faint marker squeak at -24 dB per stroke only if asked.
## Fallbacks
None needed.
## FFmpeg recipe
Board + strokes sequence as base, circular PiP via a circle alpha mask (`geq` or mask PNG + `alphamerge`) overlaid at
630:1260, then the ring PNG.
## QA checks
Arrows connect boxes exactly. Steps match the speech order. PiP does not cover the last box.
