// Render display TeX to standalone SVG with MathJax 3 (no runtime JS needed in the editions).
// Usage: node tex2svg.js <in.json: [tex,...]> <out.json: {tex: {svg, w, h}}>
const fs = require('fs');
const path = require('path');
const MJ = path.join(process.env.MJ_HOME || __dirname + '/../tools/node_modules', 'mathjax-full');
const {mathjax} = require(MJ + '/js/mathjax.js');
const {TeX} = require(MJ + '/js/input/tex.js');
require(MJ + '/js/input/tex/AllPackages.js');
const {SVG} = require(MJ + '/js/output/svg.js');
const {liteAdaptor} = require(MJ + '/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler} = require(MJ + '/js/handlers/html.js');
const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const tex = new TeX({packages: ['base', 'ams', 'newcommand', 'noerrors', 'noundefined', 'boldsymbol', 'textmacros']});
const svg = new SVG({fontCache: 'none'});
const doc = mathjax.document('', {InputJax: tex, OutputJax: svg});
const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = {}; let errors = 0;
for (const t of items) {
  const node = doc.convert(t, {display: true, em: 16, ex: 8, containerWidth: 640});
  let s = adaptor.innerHTML(node);
  if (/data-mjx-error|merror/.test(s)) { errors++; console.error('ERROR in', t.slice(0, 80)); }
  out[t] = s;
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(`rendered ${items.length} expressions, ${errors} errors`);
