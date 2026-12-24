#!/bin/bash
# Run once at the start of every new GPU box: /workspace persists, but system packages (ffmpeg) do not.
command -v ffprobe >/dev/null || (apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ffmpeg) >/dev/null 2>&1
command -v ffprobe >/dev/null && echo "ffprobe ok" || echo "ffprobe missing (wrapper falls back to OpenCV)"
/workspace/Wan2.2/.venv/bin/python -c "import torch,flash_attn;print('torch',torch.__version__,'cuda',torch.cuda.is_available(),'flash_attn',flash_attn.__version__)"
ls -d /workspace/Wan2.2/Wan2.2-TI2V-5B >/dev/null && echo "weights ok"
