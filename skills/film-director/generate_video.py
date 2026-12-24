#!/usr/bin/env python3
"""Wan 2.2 wrapper for the Film Director workflow.

Builds and runs the inference command documented in the Wan2.2 README
(https://github.com/Wan-Video/Wan2.2, generate.py), then checks the result with ffprobe.
Runs on the GPU machine (a rented Higgsfield GPU box or a local 24 GB+ NVIDIA GPU).

Examples
  python generate_video.py --prompt "A red fox trots through fresh snow at dawn" --seconds 3
  python generate_video.py --prompt "..." --aspect 9:16 --seed 42 --image ref.jpg
  python generate_video.py --prompt "..." --dry-run          # print the command only

Documented limits (Wan2.2 README and wan/configs):
  ti2v-5B : 1280*704 or 704*1280, 24 fps, default 121 frames (about 5 s), text or image input,
            24 GB+ GPU with --offload_model True --convert_model_dtype --t5_cpu
  t2v-A14B: 1280*720, 720*1280, 832*480, 480*832, 16 fps, default 81 frames, 80 GB GPU
  i2v-A14B: same sizes as t2v-A14B, needs --image, 80 GB GPU
  frame count must be 4n+1.
"""
import argparse, json, os, random, re, shlex, shutil, subprocess, sys, time
from datetime import datetime

VARIANTS = {
    "ti2v-5B": {"fps": 24, "sizes": {"16:9": "1280*704", "9:16": "704*1280"}, "ckpt": "Wan2.2-TI2V-5B",
                "low_vram": ["--offload_model", "True", "--convert_model_dtype", "--t5_cpu"]},
    "t2v-A14B": {"fps": 16, "sizes": {"16:9": "1280*720", "9:16": "720*1280", "16:9@480": "832*480", "9:16@480": "480*832"},
                 "ckpt": "Wan2.2-T2V-A14B", "low_vram": ["--offload_model", "True", "--convert_model_dtype"]},
    "i2v-A14B": {"fps": 16, "sizes": {"16:9": "1280*720", "9:16": "720*1280", "16:9@480": "832*480", "9:16@480": "480*832"},
                 "ckpt": "Wan2.2-I2V-A14B", "low_vram": ["--offload_model", "True", "--convert_model_dtype"]},
}

def frames_for(seconds, fps):
    n = max(1, round((seconds * fps - 1) / 4))
    return 4 * n + 1

def slug(text, n=40):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:n] or "clip"

def ffprobe(path):
    if not shutil.which("ffprobe"):  # fallback: read the file with OpenCV (installed by Wan's requirements)
        import cv2
        c = cv2.VideoCapture(path); n = int(c.get(cv2.CAP_PROP_FRAME_COUNT)); fps = c.get(cv2.CAP_PROP_FPS)
        w, h = int(c.get(cv2.CAP_PROP_FRAME_WIDTH)), int(c.get(cv2.CAP_PROP_FRAME_HEIGHT))
        cc = int(c.get(cv2.CAP_PROP_FOURCC)); codec = "".join(chr((cc >> 8 * i) & 0xFF) for i in range(4))
        c.release()
        return None if n == 0 else {"codec": codec, "width": w, "height": h, "frames": n, "fps": fps,
                                    "duration_s": round(n / fps, 3) if fps else None, "probe": "opencv"}
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                          "-show_entries", "stream=codec_name,width,height,nb_read_frames,r_frame_rate:format=duration",
                          "-of", "json", path], capture_output=True, text=True)
    if out.returncode != 0:
        return None
    d = json.loads(out.stdout); s = d["streams"][0]
    return {"codec": s.get("codec_name"), "width": s.get("width"), "height": s.get("height"),
            "frames": int(s.get("nb_read_frames", 0)), "fps": s.get("r_frame_rate"),
            "duration_s": round(float(d["format"]["duration"]), 3)}

def main():
    here = os.path.dirname(os.path.abspath(__file__))
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--prompt", required=True, help="Cinematic prompt (subject, action, setting, camera, light, mood, style)")
    p.add_argument("--variant", default="ti2v-5B", choices=VARIANTS)
    p.add_argument("--aspect", default="16:9", choices=["16:9", "9:16"])
    p.add_argument("--res", default="720", choices=["720", "480"], help="A14B only; ti2v-5B is always 720p")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--seconds", type=float, help="Length; converted to a 4n+1 frame count")
    g.add_argument("--frames", type=int, help="Exact frame count (must be 4n+1)")
    p.add_argument("--seed", type=int, default=None, help="Random if omitted; always recorded")
    p.add_argument("--image", default=None, help="Optional start image (ti2v-5B) or required (i2v-A14B)")
    p.add_argument("--steps", type=int, default=None, help="Sampling steps (docs default: 50 for 5B, 40 for A14B)")
    default_wan = os.environ.get("WAN_DIR") or next((d for d in ("/workspace/Wan2.2", os.path.join(here, "Wan2.2"),
                                                   os.path.abspath("Wan2.2")) if os.path.isdir(d)), "Wan2.2")
    p.add_argument("--wan-dir", default=default_wan, help="Wan2.2 clone (env WAN_DIR)")
    p.add_argument("--ckpt-dir", default=None, help="Defaults to <wan-dir>/<model folder>")
    p.add_argument("--out", default=None, help="Output .mp4 (default ./outputs/<time>-<slug>-s<seed>.mp4)")
    p.add_argument("--full-vram", action="store_true", help="Drop the low-VRAM flags (80 GB GPUs only)")
    p.add_argument("--python", default=None, help="Default: <wan-dir>/.venv/bin/python if present")
    p.add_argument("--dry-run", action="store_true")
    a = p.parse_args()
    a.wan_dir = os.path.abspath(a.wan_dir)

    v = VARIANTS[a.variant]
    if a.variant == "i2v-A14B" and not a.image:
        p.error("i2v-A14B needs --image")
    key = a.aspect if (a.variant == "ti2v-5B" or a.res == "720") else f"{a.aspect}@480"
    size = v["sizes"][key]
    frames = a.frames if a.frames else (frames_for(a.seconds, v["fps"]) if a.seconds else None)
    if frames is not None and (frames - 1) % 4:
        p.error(f"--frames must be 4n+1 (got {frames})")
    seed = a.seed if a.seed is not None else random.randint(0, 2**31 - 1)
    ckpt = a.ckpt_dir or os.path.join(a.wan_dir, v["ckpt"])
    out = a.out or os.path.join(os.environ.get("WAN_OUTPUTS", "outputs"), f"{datetime.now():%Y%m%d-%H%M%S}-{slug(a.prompt)}-s{seed}.mp4")
    out = os.path.abspath(out); os.makedirs(os.path.dirname(out), exist_ok=True)

    py = a.python or next((x for x in (os.path.join(a.wan_dir, ".venv", "bin", "python"),
                                        os.path.join(a.wan_dir, ".venv", "Scripts", "python.exe")) if os.path.isfile(x)), sys.executable)
    cmd = [py, "generate.py", "--task", a.variant, "--size", size, "--ckpt_dir", ckpt,
           "--base_seed", str(seed), "--save_file", out, "--prompt", a.prompt]
    if frames: cmd += ["--frame_num", str(frames)]
    if a.steps: cmd += ["--sample_steps", str(a.steps)]
    if a.image: cmd += ["--image", os.path.abspath(a.image)]
    if not a.full_vram: cmd += v["low_vram"]
    print("cwd:", a.wan_dir); print("cmd:", shlex.join(cmd), flush=True)
    if a.dry_run:
        return 0
    if not os.path.isdir(ckpt):
        sys.exit(f"weights not found: {ckpt}")
    t0 = time.time()
    rc = subprocess.run(cmd, cwd=a.wan_dir).returncode
    took = round(time.time() - t0, 1)
    if rc != 0 or not os.path.isfile(out) or os.path.getsize(out) == 0:
        sys.exit(f"generation failed (exit {rc}) after {took}s; no output at {out}")
    info = ffprobe(out)
    if not info:
        sys.exit(f"ffprobe could not read {out}")
    meta = {"file": out, "seconds_taken": took, "prompt": a.prompt, "variant": a.variant, "size": size,
            "frames_requested": frames, "seed": seed, "image": a.image, "steps": a.steps, "ffprobe": info}
    with open(os.path.splitext(out)[0] + ".json", "w") as f:
        json.dump(meta, f, indent=2)
    print("RESULT " + json.dumps(meta), flush=True)
    return 0

if __name__ == "__main__":
    sys.exit(main())
