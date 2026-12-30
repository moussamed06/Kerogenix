/* The world on the landing page's globe: 240 x 120 cells, 2 bits each (0 sea, 1 land, 2 one of the ten largest oil producers
   in data/countries.json). Outlines: Natural Earth 1:110m, public domain, through the world-atlas package.
   In an empty folder: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1, then from the site root
   node landing-source/time/land.mjs <that folder>. It rewrites the LAND line of assets/js/time.js. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const dir=path.resolve(process.argv[2]),req=createRequire(dir+'/x.js');
const topo=await import(pathToFileURL(req.resolve('topojson-client'))),geo=await import(pathToFileURL(dir+'/node_modules/d3-geo/src/index.js'));
const world=JSON.parse(fs.readFileSync(dir+'/node_modules/world-atlas/countries-110m.json')),all=topo.feature(world,world.objects.countries).features;
const alias={'United States':'United States of America'};
const top=JSON.parse(fs.readFileSync('data/countries.json')).oil_production_top10.map(c=>alias[c.country]||c.country);
const miss=top.filter(n=>!all.some(f=>f.properties.name===n));if(miss.length)throw Error('not on the map: '+miss);
const box=all.map(f=>({f,b:geo.geoBounds(f),k:top.includes(f.properties.name)?2:1}));
const W=240,H=120,out=new Uint8Array(W*H/4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=[(x+.5)/W*360-180,90-(y+.5)/H*180];let v=0;
 for(const {f,b,k} of box){if(p[1]<b[0][1]||p[1]>b[1][1])continue;if(geo.geoContains(f,p)){v=k;break}}
 const i=y*W+x;out[i>>2]|=v<<(i&3)*2}
/* a country smaller than a cell still gets one */
for(const {f,k} of box)if(k===2){const c=geo.geoCentroid(f),i=Math.floor((90-c[1])/180*H)*W+Math.floor((c[0]+180)/360*W);out[i>>2]=out[i>>2]&~(3<<(i&3)*2)|2<<(i&3)*2}
const s=fs.readFileSync('assets/js/time.js','utf8');fs.writeFileSync('assets/js/time.js',s.replace(/const LAND='[^']*'/,"const LAND='"+Buffer.from(out).toString('base64')+"'"));
console.log('land cells written, producers:',top.join(', '));
