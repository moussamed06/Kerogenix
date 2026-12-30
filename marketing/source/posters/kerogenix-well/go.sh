# bash go.sh 4962 3 1.3059 -> dark/light A2 (-out.png) and Facebook 4:5 (-fb.png). Paints the layers from landing-source/art with the inks in inks.json.
export NODE_PATH=$(npm root -g); PX=$1; D=$2; F=$3
for m in dark light; do (timeout 110 node layers.mjs $m $PX; cd $m; for f in bit26 pipe rig-mast; do convert $f.png -trim +repage $f.png; done; cd ..; timeout 60 node shoot.js $m-out.png $D $m; timeout 60 node shoot.js $m-fb.png $F $m fb)& done; wait
