---
name: apple-keynote
look: Pitch-black stage, small "Introducing" kicker, big gradient title, speaker in a centred rounded card
default_aspect: 9:16
needs: [chromium, ffmpeg]
---
## Canvas
Pure `#000000`, generous negative space. Optional very faint top light `rgba(255,255,255,0.04)`.
## Palette
black `#000000`, white `#F5F5F7`, muted `#86868B`, title gradient: `#5EE7FF` -> `#3A7BFF` -> `#8B5CF6` -> `#FF6FB5`
-> `#FFB86B` (`--brand-color`/`--accent` replace the first and last stops).
## Typography
Geometric sans: "SF Pro Display", "Inter", "Helvetica Neue", Arial. Kicker 500, 40 px, white. Title 700, 150 to 180 px,
tracking -3%, gradient fill (`background-clip:text`). Caption 400, 28 px, muted.
## Layers
1 black -> 2 kicker + title -> 3 video card -> 4 micro-caption.
## Video treatment
Centre crop, card x=90 y=760 w=900 h=900 (9:16), radius 48, no border, subtle shadow `0 40px 120px rgba(0,0,0,.6)`.
Gentle grade: `eq=contrast=1.04:saturation=1.05`.
## Overlays
Kicker centred at y=360. Title centred at y=430 to 640, one line, shrink to fit. Micro-caption centred at y=1720.
## Motion
Kicker fades up 20 px at 0.2 s (500 ms). Title fades up 30 px at 0.5 s (700 ms) then a light sheen sweeps across it
once (linear-gradient mask moving left to right over 1.2 s). Card fades in with scale 0.96 -> 1.0 at 0.9 s (800 ms
easeOutCubic). Idle: card breathes 1.00 to 1.01.
## Copy slots
kicker <- "Introducing" (or `--subtext` first word). title <- `--headline` <- product or idea name from the clip
(1 to 2 words). caption <- `--speaker` or a short date line.
## Audio
Source audio untouched.
## Fallbacks
None needed.
## FFmpeg recipe
Rounded card: scale/crop video to 900x900, alpha mask from a rounded-rect PNG (`alphamerge`), overlay at 90:760, then
the text PNG layer.
## QA checks
Gradient reads on every frame (no banding: render PNG at full res). Title never wraps.
