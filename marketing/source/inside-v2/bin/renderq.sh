#!/bin/bash
# renderq.sh N films...  : own HOME so the per-user render lock does not serialize queues
H=/root/hfh$1; shift; mkdir -p $H; chmod 700 $H
export HYPERFRAMES_BROWSER_PATH=/root/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.107/chrome-headless-shell-linux64/chrome-headless-shell
export HOME=$H HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_RENDER_DETACHED=1
for i in "$@"; do cd /home/user/hf/f$i; s=$(date +%s)
  npx hyperframes render --fps 60 --quality delivery -o /home/user/hf/out/f$i.mp4 > /home/user/hf/out/f$i.log 2>&1
  echo "f$i exit $? $(( $(date +%s) - s ))s" >> /home/user/hf/out/done.log; done
