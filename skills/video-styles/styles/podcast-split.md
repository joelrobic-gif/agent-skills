---
name: podcast-split
look: Two stacked video panels with a white divider, REC badge, timecode, nameplate and topic pill
default_aspect: 9:16
needs: [chromium, ffmpeg]
---
## Canvas
Two panels of 1080x956 with an 8 px white divider at y=956. Outer background `#0B0B0C`.
## Palette
divider `#FFFFFF`, rec red `#FF3B30`, pill dark `rgba(10,10,12,0.72)`, text `#FFFFFF`, accent `--accent` default
`#FFD60A` (topic pill).
## Typography
Inter/Helvetica, 600. REC 28 px. Timecode monospace ("SF Mono", Menlo, Consolas) 28 px. Nameplate name 44 px 700,
role 28 px 500.
## Layers
1 top video -> 2 bottom video -> 3 divider -> 4 badges, nameplate, pill.
## Video treatment
Top: standard framing (scale to cover 1080x956, centre). Bottom: second clip if given; otherwise a punched-in crop of
the same clip (1.6x on the face, offset so it is not identical) for a second-angle feel. Same grade on both.
## Overlays
Top panel: `REC` badge with red dot top-left (x=40 y=40); timecode pill top-right (x=780 y=40) counting from 00:00:00;
nameplate lower third (x=40 y=780 w=720 h=130, accent bar 8 px on the left). Bottom panel: topic pill (x=40 y=1004).
## Motion
REC dot blinks (1 s period, ease). Timecode updates every frame. Nameplate slides in from left at 0.8 s (500 ms) and
out after 6 s, returns on speaker change. Topic pill pops in at 1.2 s. Optional: swap which panel is "live" on cuts.
## Copy slots
name <- `--speaker`. role <- `--subtext`. topic <- `--headline` <- the clip's topic in <= 4 words.
## Audio
Source audio untouched; if a second clip is given, keep the main clip's audio unless told to mix.
## Fallbacks
Single clip: punch-in crop as above.
## FFmpeg recipe
`[0:v]split=2[a][b]; [a]scale=1080:956:force_original_aspect_ratio=increase,crop=1080:956[top];
[b]crop=iw/1.6:ih/1.6,scale=1080:956:force_original_aspect_ratio=increase,crop=1080:956[bot];
color=white:1080x1920 [bg]; [bg][top]overlay=0:0[t1]; [t1][bot]overlay=0:964[t2]; [t2][1:v]overlay=0:0`.
## QA checks
Divider exactly 8 px. Faces not cut by the divider. Timecode readable.
