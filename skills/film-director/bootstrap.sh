#!/bin/bash
# Wan 2.2 setup on the rented GPU box. Everything lives in /workspace (persists between rentals).
# Logs: /workspace/logs/{install,download}.log ; status files: /workspace/logs/*.done
set -u
W=/workspace; R=$W/Wan2.2; L=$W/logs; mkdir -p $L $W/outputs
cd $W
[ -d $R/.git ] || git clone -q --depth 1 https://github.com/Wan-Video/Wan2.2.git $R
git -C $R log -1 --format='%h %ad %s' --date=short > $L/commit.txt

# Weights download (runs in parallel with the install). Tool per README: huggingface-cli / hf.
(
  python3 -m venv $W/hfvenv && $W/hfvenv/bin/pip install -q "huggingface_hub[cli]" hf_transfer &&
  HF_HUB_ENABLE_HF_TRANSFER=1 $W/hfvenv/bin/hf download Wan-AI/Wan2.2-TI2V-5B --local-dir $R/Wan2.2-TI2V-5B &&
  touch $L/download.done || touch $L/download.failed
) > $L/download.log 2>&1 &

# Isolated venv for Wan itself
(
  set -e
  python3 -m venv $R/.venv
  . $R/.venv/bin/activate
  pip install -q --upgrade pip wheel setuptools
  # PyTorch pinned to 2.9.1 (CUDA 12.8) because model.py calls flash_attention() directly, and the official
  # FlashAttention 2.8.3 wheels stop at torch 2.9 for CUDA 12 (tested on L40S, 2026-12-24).
  pip install -q "torch==2.9.1" "torchvision==0.24.1" "torchaudio==2.9.1"
  grep -v -E '^(flash_attn|torch|torchvision|torchaudio)' $R/requirements.txt > $L/req-noflash.txt
  pip install -q -r $L/req-noflash.txt
  # Imported by wan/__init__ but not in requirements.txt (einops comes with flash_attn source builds; the rest from s2v/animate)
  pip install -q imageio-ffmpeg einops decord librosa peft
  pip install -q "https://github.com/Dao-AILab/flash-attention/releases/download/v2.8.3/flash_attn-2.8.3%2Bcu12torch2.9cxx11abiTRUE-cp312-cp312-linux_x86_64.whl"
  # ffmpeg/ffprobe: system package if apt works, else the static binary that imageio-ffmpeg ships
  if ! command -v ffmpeg >/dev/null; then
    (apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ffmpeg git-lfs) >/dev/null 2>&1 || true
  fi
  command -v ffmpeg || ln -sf "$(python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" /usr/local/bin/ffmpeg
  python -c "import torch;print('torch',torch.__version__,'cuda',torch.cuda.is_available(),torch.cuda.get_device_name(0))"
  ffmpeg -version | head -1
  command -v ffprobe && ffprobe -version | head -1 || echo "ffprobe: MISSING"
) > $L/install.log 2>&1 && touch $L/install.done || touch $L/install.failed
wait
