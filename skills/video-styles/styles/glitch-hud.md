---
name: glitch-hud
look: Cyber terminal: phosphor-green video, CRT scanlines, RGB-split glitches, HUD reticles, terminal log box
default_aspect: 9:16
needs: [ffmpeg, chromium]
---
## Canvas
Full-bleed video on `#020703`.
## Palette
phosphor `--accent` default `#39FF6A`, dim `#0F3D1C`, glass `rgba(2,10,4,0.72)`, warning `#FFB000`.
## Typography
Monospace: "JetBrains Mono", "Fira Code", Menlo, Consolas. Status 26 px 700 uppercase. Terminal 30 px 500.
## Layers
1 green-tinted video -> 2 scanlines -> 3 glitch bursts -> 4 HUD brackets + status badge -> 5 terminal box.
## Video treatment
`hue=s=0,eq=contrast=1.25:brightness=0.02,colorchannelmixer=rr=0.1:gg=1.0:bb=0.25,format=yuv420p`, plus scanlines
(1 px dark every 3 px, from the overlay layer, 18% opacity) and a soft glow (`gblur` blended screen 25%).
Glitch bursts 3 to 5 per minute, 4 to 8 frames each: horizontal slice displacement + RGB split
(`rgbashift=rh=-8:bh=8` gated with `enable='between(t,a,b)'`).
## Overlays
- Corner brackets: 4 L-shapes, 90 px arms, 4 px, inset 70 px (top inset 230 px for platform UI).
- Status badge top centre y=240: glowing pill `SIGNAL: LOCKED  ●  REC 00:12`.
- Terminal box: x=60 y=1260 w=960 h=300, 1 px phosphor border, typed log lines, blinking block cursor.
## Motion
Brackets snap in with a 2-frame flicker at 0.2 s, then hold. Terminal lines type at 28 chars/s, one line per beat:
`> analyze --topic "<topic>"`, `[..] parsing`, `[OK] <short fact from the clip>`, `> render --style glitch-hud`,
`[OK] rendered.` Status counter ticks. Glitch bursts land on hard consonants or cuts when possible.
## Copy slots
topic <- `--headline` <- the clip topic. log facts <- 1 to 3 short facts from the clip. badge <- `--subtext`.
## Audio
Source audio untouched. Optional 40 ms static blip on bursts at -22 dB.
## Fallbacks
FFmpeg-only: drawtext for the terminal, drawbox for brackets.
## FFmpeg recipe
`[0:v]<treatment>[g]; [g]rgbashift=rh=-8:bh=8:enable='between(t,3.2,3.4)+between(t,9.1,9.3)'[x]; [x][1:v]overlay`.
## QA checks
Bursts are brief (never over 0.3 s). Face readable outside bursts. Terminal text inside safe area.
