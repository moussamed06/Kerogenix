// Sand grains on the cut face, drawn in the shader and known to the story: both sides use the same integer hash, so the parcel stays between the grains.
export const CELL = 0.17
/** Half the width of a pore throat, in cells. */
export const GAP = 0.045
const K = 0.3
const hash = (x: number, y: number): [number, number] => {
  let a = (x + 32768) >>> 0, b = (y + 32768) >>> 0; const m = (v: number) => (Math.imul(v, 1664525) + 1013904223) >>> 0
  a = m(a); b = m(b); a = (a + Math.imul(b, 1664525)) >>> 0; b = (b + Math.imul(a, 1664525)) >>> 0; a = (a ^ (a >>> 16)) >>> 0; b = (b ^ (b >>> 16)) >>> 0
  a = (a + Math.imul(b, 1664525)) >>> 0; b = (b + Math.imul(a, 1664525)) >>> 0; a = (a ^ (a >>> 16)) >>> 0; b = (b ^ (b >>> 16)) >>> 0
  return [a / 4294967295, b / 4294967295]
}
const smin = (a: number, b: number) => { const h = Math.max(K - Math.abs(a - b), 0) / K; return Math.min(a, b) - h * h * K * 0.25 }
/** Distance in cells from the edge of the nearest grain's cell; below GAP the point lies in a pore. */
export function grain(X: number, Y: number): number {
  const x = X / CELL, y = Y / CELL, ix = Math.floor(x), iy = Math.floor(y), c = (i: number, j: number) => { const h = hash(ix + i, iy + j); return [ix + i + 0.5 + (h[0] - 0.5) * 0.72 - x, iy + j + 0.5 + (h[1] - 0.5) * 0.72 - y] }
  let best = 9, m = [0, 0], mi = 0, mj = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const r = c(i, j), d = r[0] * r[0] + r[1] * r[1]; if (d < best) { best = d; m = r; mi = i; mj = j } }
  let e = 1
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { if (!i && !j) continue; const r = c(mi + i, mj + j), dx = r[0] - m[0], dy = r[1] - m[1], l = Math.hypot(dx, dy); e = smin(e, ((m[0] + r[0]) * 0.5 * dx + (m[1] + r[1]) * 0.5 * dy) / l) }
  return e
}
export const GRAIN_GLSL = `
uvec2 pcg(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
vec2 gc(ivec2 c){ return vec2(c)+.5+(vec2(pcg(uvec2(c+32768)))/4294967295.-.5)*.72; }
float smn(float a,float b){ float h=max(${K}-abs(a-b),0.)/${K}; return min(a,b)-h*h*${K}*.25; }
/** x: distance from the cell edge, y: a number that belongs to the grain. */
vec2 grain(vec2 P){ vec2 x=P/${CELL}; ivec2 ip=ivec2(floor(x)),mc=ip; float best=9.; vec2 m=vec2(0);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ ivec2 c=ip+ivec2(i,j); vec2 r=gc(c)-x; float d=dot(r,r); if(d<best){best=d;m=r;mc=c;} }
 float e=1.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ if(i==0&&j==0)continue; vec2 r=gc(mc+ivec2(i,j))-x; e=smn(e,dot(.5*(m+r),normalize(r-m))); }
 return vec2(e,float(pcg(uvec2(mc+9000)).x)/4294967295.); }
`
