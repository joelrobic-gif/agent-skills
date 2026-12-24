---
name: retro-vhs
look: 1990s camcorder VHS playback: faded warm colour, soft blur, chroma bleed, tape noise, tracking lines, VCR OSD
default_aspect: 9:16
needs: [ffmpeg, chromium-optional]
---
## Canvas
Full-bleed video. Slight overscan (scale 1.03) so edges wobble off-frame.
## Palette
OSD white `#F4F4F4` with 2 px black hard shadow, warm fade.
## Typography
Blocky VCR bitmap: "VCR OSD Mono" if installed, else "Press Start 2P", "Courier New" bold. 44 px uppercase.
## Layers
1 degraded video -> 2 tracking lines + noise -> 3 OSD text.
## Video treatment
`scale=540:-2,scale=1080:-2:flags=neighbor` (soft resolution loss), `gblur=sigma=0.8`,
`eq=saturation=0.85:contrast=0.92:brightness=0.03:gamma_r=1.05:gamma_b=0.95`,
chroma bleed `rgbashift=rh=3:bh=-3`, `noise=alls=14:allf=t+u`, vignette `vignette=PI/6`.
Tracking: a 40 to 80 px band of horizontal displacement + white noise drifting up every 6 to 10 s (overlay layer).
Occasional 1-frame vertical jitter (crop offset +-2 px).
## Overlays
`PLAY ►` top-left (x=80 y=240), `SP` top-right (x=900 y=240), tape counter bottom-left (x=80 y=1500) running
`0:04:12` style from a start offset, date stamp bottom-right (x=640 y=1500) `DEC 22 1996` or the clip date in the
same format (uppercase month, 1990s year unless the user wants the real year).
## Motion
`PLAY ►` blinks for the first 2 s then stays. Counter increments in real time. Date static. Optional opening: 0.4 s
blue screen + tracking roll.
## Copy slots
date <- `--subtext` <- clip creation date (ffprobe `creation_time`) restyled, or `DEC 22 1996`. No headline by
default; `--headline` adds a centred title card in the OSD font.
## Audio
Source audio untouched by default. Optional tape hiss at -30 dB and slight low-pass only if asked (never on speech
clarity without consent).
## Fallbacks
FFmpeg-only: drawtext for OSD with a monospace font.
## FFmpeg recipe
`[0:v]<treatment>[v]; [v][1:v]overlay=0:0` (overlay = tracking + OSD sequence).
## QA checks
Speech-critical: face still recognisable. OSD inside safe area. Colour reads warm, not broken.
