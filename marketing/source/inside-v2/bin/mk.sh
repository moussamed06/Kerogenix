#!/bin/bash
# mk.sh N name  -> /home/user/hf/fN with the shared kit copied in
set -e
D=/home/user/hf/f$1; mkdir -p $D/assets
rm -rf $D/assets/kit; cp -r /home/user/hf/kit $D/assets/kit
[ -f $D/hyperframes.json ] || cp /home/user/hf/t1/hyperframes.json $D/
[ -f $D/meta.json ] || printf '{ "id": "f%s", "name": "%s", "createdAt": "2026-12-23T08:30:00.000Z" }\n' $1 "$2" > $D/meta.json
[ -f $D/package.json ] || sed "s/\"t1\"/\"f$1\"/" /home/user/hf/t1/package.json > $D/package.json
echo $D
