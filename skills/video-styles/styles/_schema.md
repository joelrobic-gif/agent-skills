# Style spec schema (every style file uses these headings, in this order)

```
---
name: <kebab-name>
look: <one line>
default_aspect: 9:16
needs: [chromium, ffmpeg]          # plus segmentation if it truly needs it
---
## Canvas        background, texture, lighting; hex colors
## Palette       named hex values; which flag (--brand-color/--accent) overrides which
## Typography    family stack (web-safe or bundled), weight, size at 1080x1920, tracking, case
## Layers        z-order from back to front (plate, back text, video, front overlays)
## Video treatment  crop/frame/mask + FFmpeg filter chain
## Overlays      each element: position (px at 1080x1920), size, content slot, entry beat
## Motion        entries, exits, idle motion, easing, timings
## Copy slots    slot -> flag -> default derivation from transcript
## Audio         always: keep source audio untouched; any SFX is optional and quiet (-18 dB)
## Fallbacks     what to do when a dependency is missing
## FFmpeg recipe the composite command (W/H/D placeholders)
## QA checks     style-specific things to look at in the stills
```
