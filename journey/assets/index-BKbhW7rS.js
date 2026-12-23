(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},t={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1010,p=1011,m=1012,h=1013,g=1014,_=1015,v=1016,y=1017,b=1018,x=1020,S=35902,C=35899,w=1021,T=1022,E=1023,D=1026,O=1027,k=1028,A=1029,j=1030,ee=1031,te=1033,M=33776,ne=33777,N=33778,re=33779,ie=35840,ae=35841,oe=35842,se=35843,ce=36196,le=37492,ue=37496,de=37488,fe=37489,pe=37490,me=37491,he=37808,ge=37809,_e=37810,ve=37811,ye=37812,be=37813,xe=37814,Se=37815,Ce=37816,we=37817,Te=37818,Ee=37819,et=37820,tt=37821,nt=36492,rt=36494,it=36495,at=36283,ot=36284,st=36285,ct=36286,P=2300,lt=2301,ut=2302,dt=2303,F=2400,ft=2401,I=2402,pt=3200,mt=`srgb`,ht=`srgb-linear`,gt=`linear`,_t=`srgb`,vt=7680,yt=35044,bt=2e3;function xt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function St(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ct(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function wt(){let e=Ct(`canvas`);return e.style.display=`block`,e}var Tt={};function Et(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function en(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function L(...e){e=en(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function R(...e){e=en(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function tn(...e){let t=e.join(` `);t in Tt||(Tt[t]=!0,L(...e))}function nn(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var rn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},an=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},on=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),sn=1234567,cn=Math.PI/180,ln=180/Math.PI;function un(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(on[e&255]+on[e>>8&255]+on[e>>16&255]+on[e>>24&255]+`-`+on[t&255]+on[t>>8&255]+`-`+on[t>>16&15|64]+on[t>>24&255]+`-`+on[n&63|128]+on[n>>8&255]+`-`+on[n>>16&255]+on[n>>24&255]+on[r&255]+on[r>>8&255]+on[r>>16&255]+on[r>>24&255]).toLowerCase()}function z(e,t,n){return Math.max(t,Math.min(n,e))}function dn(e,t){return(e%t+t)%t}function fn(e,t,n){return(1-n)*e+n*t}function pn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function mn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function hn(e,t){if(t.constructor===Float32Array)return e;let n=mn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function gn(e,t){if(t.constructor===Float32Array)return e;let n=mn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var _n={DEG2RAD:cn,RAD2DEG:ln,generateUUID:un,clamp:z,euclideanModulo:dn,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:fn,damp:function(e,t,n,r){return fn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(dn(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(sn=e);let t=sn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*cn},radToDeg:function(e){return e*ln},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:pn,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:L(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:gn,denormalize:hn},B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:L(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(z(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(bn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(bn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return yn.copy(this).projectOnVector(e),this.sub(yn)}reflect(e){return this.sub(yn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},yn=new V,bn=new vn,xn=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return tn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Sn.makeScale(e,t)),this}rotate(e){return tn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Sn.makeRotation(-e)),this}translate(e,t){return tn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Sn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Sn=new xn,Cn=new xn().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wn=new xn().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),Tn=function(){let e={enabled:!0,workingColorSpace:ht,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=En(e.r),e.g=En(e.g),e.b=En(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=er(e.r),e.g=er(e.g),e.b=er(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?gt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ht]:{primaries:t,whitePoint:r,transfer:gt,toXYZ:Cn,fromXYZ:wn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:mt},outputColorSpaceConfig:{drawingBufferColorSpace:mt}},[mt]:{primaries:t,whitePoint:r,transfer:_t,toXYZ:Cn,fromXYZ:wn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:mt}}}),e}();function En(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function er(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var tr,nr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{tr===void 0&&(tr=Ct(`canvas`)),tr.width=e.width,tr.height=e.height;let t=tr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=tr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ct(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=En(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(En(t[e]/255)*255):t[e]=En(t[e]);return{data:t,width:e.width,height:e.height}}return L(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},rr=0,ir=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:rr++}),this.uuid=un(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ar(r[t].image)):e.push(ar(r[t]))}else e=ar(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ar(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?nr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(L(`Texture: Unable to serialize Texture.`),{})}var or=0,sr=new V,cr=class e extends an{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=E,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:or++}),this.uuid=un(),this.name=``,this.source=new ir(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xn,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(sr).x}get height(){return this.source.getSize(sr).y}get depth(){return this.source.getSize(sr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){L(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};cr.DEFAULT_IMAGE=null,cr.DEFAULT_MAPPING=300,cr.DEFAULT_ANISOTROPY=1;var lr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this.w=z(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this.w=z(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ur=class extends an{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lr(0,0,e,t),this.scissorTest=!1,this.viewport=new lr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new cr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:c,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new ir(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},dr=class extends ur{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},fr=class extends cr{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},pr=class extends cr{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},mr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/hr.setFromMatrixColumn(e,0).length(),i=1/hr.setFromMatrixColumn(e,1).length(),a=1/hr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(_r,e,vr)}lookAt(e,t,n){let r=this.elements;return xr.subVectors(e,t),xr.lengthSq()===0&&(xr.z=1),xr.normalize(),yr.crossVectors(n,xr),yr.lengthSq()===0&&(Math.abs(n.z)===1?xr.x+=1e-4:xr.z+=1e-4,xr.normalize(),yr.crossVectors(n,xr)),yr.normalize(),br.crossVectors(xr,yr),r[0]=yr.x,r[4]=br.x,r[8]=xr.x,r[1]=yr.y,r[5]=br.y,r[9]=xr.y,r[2]=yr.z,r[6]=br.z,r[10]=xr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],te=r[3],M=r[7],ne=r[11],N=r[15];return i[0]=a*x+o*T+s*k+c*te,i[4]=a*S+o*E+s*A+c*M,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*ee+c*N,i[1]=l*x+u*T+d*k+f*te,i[5]=l*S+u*E+d*A+f*M,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*ee+f*N,i[2]=p*x+m*T+h*k+g*te,i[6]=p*S+m*E+h*A+g*M,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*ee+g*N,i[3]=_*x+v*T+y*k+b*te,i[7]=_*S+v*E+y*A+b*M,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*ee+b*N,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=hr.set(r[0],r[1],r[2]).length(),o=hr.set(r[4],r[5],r[6]).length(),s=hr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),gr.copy(this);let c=1/a,l=1/o,u=1/s;return gr.elements[0]*=c,gr.elements[1]*=c,gr.elements[2]*=c,gr.elements[4]*=l,gr.elements[5]*=l,gr.elements[6]*=l,gr.elements[8]*=u,gr.elements[9]*=u,gr.elements[10]*=u,t.setFromRotationMatrix(gr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=bt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=bt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},hr=new V,gr=new mr,_r=new V(0,0,0),vr=new V(1,1,1),yr=new V,br=new V,xr=new V,Sr=new mr,Cr=new vn,wr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(z(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-z(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(z(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-z(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(z(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-z(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:L(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Sr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Sr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Cr.setFromEuler(this),this.setFromQuaternion(Cr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wr.DEFAULT_ORDER=`XYZ`;var Tr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Er=0,ei=new V,ti=new vn,ni=new mr,ri=new V,ii=new V,ai=new V,oi=new vn,si=new V(1,0,0),ci=new V(0,1,0),li=new V(0,0,1),ui={type:`added`},di={type:`removed`},fi={type:`childadded`,child:null},pi={type:`childremoved`,child:null},mi=class e extends an{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Er++}),this.uuid=un(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new wr,r=new vn,i=new V(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new mr},normalMatrix:{value:new xn}}),this.matrix=new mr,this.matrixWorld=new mr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.multiply(ti),this}rotateOnWorldAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.premultiply(ti),this}rotateX(e){return this.rotateOnAxis(si,e)}rotateY(e){return this.rotateOnAxis(ci,e)}rotateZ(e){return this.rotateOnAxis(li,e)}translateOnAxis(e,t){return ei.copy(e).applyQuaternion(this.quaternion),this.position.add(ei.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(si,e)}translateY(e){return this.translateOnAxis(ci,e)}translateZ(e){return this.translateOnAxis(li,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ni.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ri.copy(e):ri.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ii.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ni.lookAt(ii,ri,this.up):ni.lookAt(ri,ii,this.up),this.quaternion.setFromRotationMatrix(ni),r&&(ni.extractRotation(r.matrixWorld),ti.setFromRotationMatrix(ni),this.quaternion.premultiply(ti.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(R(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ui),fi.child=e,this.dispatchEvent(fi),fi.child=null):R(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(di),pi.child=e,this.dispatchEvent(pi),pi.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ni.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ni.multiply(e.parent.matrixWorld)),e.applyMatrix4(ni),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ui),fi.child=e,this.dispatchEvent(fi),fi.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ii,e,ai),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ii,oi,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};mi.DEFAULT_UP=new V(0,1,0),mi.DEFAULT_MATRIX_AUTO_UPDATE=!0,mi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var H=class extends mi{constructor(){super(),this.isGroup=!0,this.type=`Group`}},hi={type:`move`},gi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new H,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new H,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new H,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(hi)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new H;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},_i={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},vi={h:0,s:0,l:0},yi={h:0,s:0,l:0};function bi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=mt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Tn.workingColorSpace){return this.r=e,this.g=t,this.b=n,Tn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Tn.workingColorSpace){if(e=dn(e,1),t=z(t,0,1),n=z(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=bi(i,r,e+1/3),this.g=bi(i,r,e),this.b=bi(i,r,e-1/3)}return Tn.colorSpaceToWorking(this,r),this}setStyle(e,t=mt){function n(t){t!==void 0&&parseFloat(t)<1&&L(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:L(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);L(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=mt){let n=_i[e.toLowerCase()];return n===void 0?L(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=En(e.r),this.g=En(e.g),this.b=En(e.b),this}copyLinearToSRGB(e){return this.r=er(e.r),this.g=er(e.g),this.b=er(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=mt){return Tn.workingToColorSpace(xi.copy(this),e),Math.round(z(xi.r*255,0,255))*65536+Math.round(z(xi.g*255,0,255))*256+Math.round(z(xi.b*255,0,255))}getHexString(e=mt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tn.workingColorSpace){Tn.workingToColorSpace(xi.copy(this),t);let n=xi.r,r=xi.g,i=xi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Tn.workingColorSpace){return Tn.workingToColorSpace(xi.copy(this),t),e.r=xi.r,e.g=xi.g,e.b=xi.b,e}getStyle(e=mt){Tn.workingToColorSpace(xi.copy(this),e);let t=xi.r,n=xi.g,r=xi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(vi),this.setHSL(vi.h+e,vi.s+t,vi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vi),e.getHSL(yi);let n=fn(vi.h,yi.h,t),r=fn(vi.s,yi.s,t),i=fn(vi.l,yi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},xi=new U;U.NAMES=_i;var Si=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new U(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ci=class extends mi{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wr,this.environmentIntensity=1,this.environmentRotation=new wr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},wi=new V,Ti=new V,Ei=new V,ea=new V,ta=new V,na=new V,ra=new V,ia=new V,aa=new V,oa=new V,sa=new lr,ca=new lr,la=new lr,ua=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),wi.subVectors(e,t),r.cross(wi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){wi.subVectors(r,t),Ti.subVectors(n,t),Ei.subVectors(e,t);let a=wi.dot(wi),o=wi.dot(Ti),s=wi.dot(Ei),c=Ti.dot(Ti),l=Ti.dot(Ei),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ea)!==null&&ea.x>=0&&ea.y>=0&&ea.x+ea.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ea)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ea.x),s.addScaledVector(a,ea.y),s.addScaledVector(o,ea.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return sa.setScalar(0),ca.setScalar(0),la.setScalar(0),sa.fromBufferAttribute(e,t),ca.fromBufferAttribute(e,n),la.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(sa,i.x),a.addScaledVector(ca,i.y),a.addScaledVector(la,i.z),a}static isFrontFacing(e,t,n,r){return wi.subVectors(n,t),Ti.subVectors(e,t),wi.cross(Ti).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wi.subVectors(this.c,this.b),Ti.subVectors(this.a,this.b),wi.cross(Ti).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;ta.subVectors(r,n),na.subVectors(i,n),ia.subVectors(e,n);let s=ta.dot(ia),c=na.dot(ia);if(s<=0&&c<=0)return t.copy(n);aa.subVectors(e,r);let l=ta.dot(aa),u=na.dot(aa);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(ta,a);oa.subVectors(e,i);let f=ta.dot(oa),p=na.dot(oa);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(na,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ra.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ra,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(ta,a).addScaledVector(na,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},da=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(pa.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(pa.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=pa.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,pa):pa.fromBufferAttribute(r,t),pa.applyMatrix4(e.matrixWorld),this.expandByPoint(pa);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ma.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ma.copy(e.boundingBox)),ma.applyMatrix4(e.matrixWorld),this.union(ma)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,pa),pa.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(xa),Sa.subVectors(this.max,xa),ha.subVectors(e.a,xa),ga.subVectors(e.b,xa),_a.subVectors(e.c,xa),va.subVectors(ga,ha),ya.subVectors(_a,ga),ba.subVectors(ha,_a);let t=[0,-va.z,va.y,0,-ya.z,ya.y,0,-ba.z,ba.y,va.z,0,-va.x,ya.z,0,-ya.x,ba.z,0,-ba.x,-va.y,va.x,0,-ya.y,ya.x,0,-ba.y,ba.x,0];return!Ta(t,ha,ga,_a,Sa)||(t=[1,0,0,0,1,0,0,0,1],!Ta(t,ha,ga,_a,Sa))?!1:(Ca.crossVectors(va,ya),t=[Ca.x,Ca.y,Ca.z],Ta(t,ha,ga,_a,Sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,pa).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(pa).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(fa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),fa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),fa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),fa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),fa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),fa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),fa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),fa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(fa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},fa=[new V,new V,new V,new V,new V,new V,new V,new V],pa=new V,ma=new da,ha=new V,ga=new V,_a=new V,va=new V,ya=new V,ba=new V,xa=new V,Sa=new V,Ca=new V,wa=new V;function Ta(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){wa.fromArray(e,a);let o=i.x*Math.abs(wa.x)+i.y*Math.abs(wa.y)+i.z*Math.abs(wa.z),s=t.dot(wa),c=n.dot(wa),l=r.dot(wa);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Ea=new V,eo=new B,to=0,no=class extends an{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:to++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=yt,this.updateRanges=[],this.gpuType=_,this.version=0,this._normalizationScale=e===void 0?void 0:mn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)eo.fromBufferAttribute(this,t),eo.applyMatrix3(e),this.setXY(t,eo.x,eo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ea.fromBufferAttribute(this,t),Ea.applyMatrix3(e),this.setXYZ(t,Ea.x,Ea.y,Ea.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ea.fromBufferAttribute(this,t),Ea.applyMatrix4(e),this.setXYZ(t,Ea.x,Ea.y,Ea.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ea.fromBufferAttribute(this,t),Ea.applyNormalMatrix(e),this.setXYZ(t,Ea.x,Ea.y,Ea.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ea.fromBufferAttribute(this,t),Ea.transformDirection(e),this.setXYZ(t,Ea.x,Ea.y,Ea.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?hn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?gn(e,this.array):Math.round(e*t)}},ro=class extends no{constructor(e,t,n){super(new Uint16Array(e),t,n)}},io=class extends no{constructor(e,t,n){super(new Uint32Array(e),t,n)}},ao=class extends no{constructor(e,t,n){super(new Float32Array(e),t,n)}},oo=new da,so=new V,co=new V,lo=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?oo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;so.subVectors(e,this.center);let t=so.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(so,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(co.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(so.copy(e.center).add(co)),this.expandByPoint(so.copy(e.center).sub(co))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},uo=0,fo=new mr,po=new mi,mo=new V,ho=new da,go=new da,_o=new V,vo=class e extends an{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uo++}),this.uuid=un(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(xt(e)?io:ro)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new xn().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return fo.makeRotationFromQuaternion(e),this.applyMatrix4(fo),this}rotateX(e){return fo.makeRotationX(e),this.applyMatrix4(fo),this}rotateY(e){return fo.makeRotationY(e),this.applyMatrix4(fo),this}rotateZ(e){return fo.makeRotationZ(e),this.applyMatrix4(fo),this}translate(e,t,n){return fo.makeTranslation(e,t,n),this.applyMatrix4(fo),this}scale(e,t,n){return fo.makeScale(e,t,n),this.applyMatrix4(fo),this}lookAt(e){return po.lookAt(e),po.updateMatrix(),this.applyMatrix4(po.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(mo).negate(),this.translate(mo.x,mo.y,mo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new ao(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&L(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new da);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ho.setFromBufferAttribute(n),this.morphTargetsRelative?(_o.addVectors(this.boundingBox.min,ho.min),this.boundingBox.expandByPoint(_o),_o.addVectors(this.boundingBox.max,ho.max),this.boundingBox.expandByPoint(_o)):(this.boundingBox.expandByPoint(ho.min),this.boundingBox.expandByPoint(ho.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&R(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new lo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(ho.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];go.setFromBufferAttribute(n),this.morphTargetsRelative?(_o.addVectors(ho.min,go.min),ho.expandByPoint(_o),_o.addVectors(ho.max,go.max),ho.expandByPoint(_o)):(ho.expandByPoint(go.min),ho.expandByPoint(go.max))}ho.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)_o.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(_o));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)_o.fromBufferAttribute(a,t),o&&(mo.fromBufferAttribute(e,t),_o.add(mo)),r=Math.max(r,n.distanceToSquared(_o))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&R(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){R(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new no(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let l=new V,u=new V,d=new V,f=new B,p=new B,m=new B,h=new V,g=new V;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new V,b=new V,x=new V,S=new V;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new no(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)_o.fromBufferAttribute(e,t),_o.normalize(),e.setXYZ(t,_o.x,_o.y,_o.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new no(a,r,i)}if(this.index===null)return L(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},yo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=yt,this.updateRanges=[],this.version=0,this.uuid=un()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=bo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=bo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function bo(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=un()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var xo=new V,So=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:mn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyMatrix4(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyNormalMatrix(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.transformDirection(e),this.setXYZ(t,xo.x,xo.y,xo.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Et(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new no(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Et(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?hn(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?gn(e,this.data.array):Math.round(e*t)}},Co=new V,wo=new V,To=new xn,Eo=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Co.subVectors(n,t).cross(wo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Co),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||To.getNormalMatrix(e),r=this.coplanarPoint(Co).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},es=0,ts=class extends an{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:es++}),this.uuid=un(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vt,this.stencilZFail=vt,this.stencilZPass=vt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){L(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Eo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ns=class extends ts{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},rs,is=new V,as=new V,os=new V,ss=new B,cs=new B,ls=new mr,us=new V,ds=new V,fs=new V,ps=new B,ms=new B,hs=new B,gs=class extends mi{constructor(e=new ns){if(super(),this.isSprite=!0,this.type=`Sprite`,rs===void 0){rs=new vo;let e=new yo(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);rs.setIndex([0,1,2,0,2,3]),rs.setAttribute(`position`,new So(e,3,0,!1)),rs.setAttribute(`uv`,new So(e,2,3,!1))}this.geometry=rs,this.material=e,this.center=new B(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&R(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),as.setFromMatrixScale(this.matrixWorld),ls.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),os.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&as.multiplyScalar(-os.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;_s(us.set(-.5,-.5,0),os,a,as,r,i),_s(ds.set(.5,-.5,0),os,a,as,r,i),_s(fs.set(.5,.5,0),os,a,as,r,i),ps.set(0,0),ms.set(1,0),hs.set(1,1);let o=e.ray.intersectTriangle(us,ds,fs,!1,is);if(o===null&&(_s(ds.set(-.5,.5,0),os,a,as,r,i),ms.set(0,1),(o=e.ray.intersectTriangle(us,fs,ds,!1,is))===null))return;let s=e.ray.origin.distanceTo(is);s<e.near||s>e.far||t.push({distance:s,point:is.clone(),uv:ua.getInterpolation(is,us,ds,fs,ps,ms,hs,new B),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function _s(e,t,n,r,i,a){ss.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?cs.copy(ss):(cs.x=a*ss.x-i*ss.y,cs.y=i*ss.x+a*ss.y),e.copy(t),e.x+=cs.x,e.y+=cs.y,e.applyMatrix4(ls)}var vs=new V,ys=new V,bs=new V,xs=new V,Ss=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,vs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=vs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(vs.copy(this.origin).addScaledVector(this.direction,t),vs.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ys.copy(e).add(t).multiplyScalar(.5),bs.copy(t).sub(e).normalize(),xs.copy(this.origin).sub(ys);let i=e.distanceTo(t)*.5,a=-this.direction.dot(bs),o=xs.dot(this.direction),s=-xs.dot(bs),c=xs.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ys).addScaledVector(bs,d),f}intersectSphere(e,t){if(e.radius<0)return null;vs.subVectors(e.center,this.origin);let n=vs.dot(this.direction),r=vs.dot(vs)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,vs)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,te;if(y>=b&&y>=x?(w=s,D=u,A=p,te=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,te=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,te=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let M=S/w,ne=C/w,N=1/w,re=T-M*D,ie=E-ne*D,ae=O-M*A,oe=k-ne*A,se=j-M*te,ce=ee-ne*te,le=se*oe-ce*ae,ue=re*ce-ie*se,de=ae*ie-oe*re;if(r){if(le<0||ue<0||de<0)return null}else if((le<0||ue<0||de<0)&&(le>0||ue>0||de>0))return null;let fe=le+ue+de;if(fe===0)return null;let pe=N*(le*D+ue*A+de*te);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Cs=class extends ts{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ws=new mr,Ts=new Ss,Es=new lo,ec=new V,tc=new V,nc=new V,rc=new V,ic=new V,ac=new V,oc=new V,sc=new V,cc=class extends mi{constructor(e=new vo,t=new Cs){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ac.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(ic.fromBufferAttribute(s,e),a?ac.addScaledVector(ic,r):ac.addScaledVector(ic.sub(t),r))}t.add(ac)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Es.copy(n.boundingSphere),Es.applyMatrix4(i),Ts.copy(e.ray).recast(e.near),Es.containsPoint(Ts.origin)===!1&&(Ts.intersectSphere(Es,ec)===null||Ts.origin.distanceToSquared(ec)>(e.far-e.near)**2)||(ws.copy(i).invert(),Ts.copy(e.ray).applyMatrix4(ws),(n.boundingBox===null||Ts.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ts)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=uc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=uc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=uc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=uc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function lc(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;sc.copy(s),sc.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(sc);return c<n.near||c>n.far?null:{distance:c,point:sc.clone(),object:e}}function uc(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,tc),e.getVertexPosition(c,nc),e.getVertexPosition(l,rc);let u=lc(e,t,n,r,tc,nc,rc,oc);if(u){let e=new V;ua.getBarycoord(oc,tc,nc,rc,e),i&&(u.uv=ua.getInterpolatedAttribute(i,s,c,l,e,new B)),a&&(u.uv1=ua.getInterpolatedAttribute(a,s,c,l,e,new B)),o&&(u.normal=ua.getInterpolatedAttribute(o,s,c,l,e,new V),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new V,materialIndex:0};ua.getNormal(tc,nc,rc,t.normal),u.face=t,u.barycoord=e}return u}var dc=class extends cr{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},fc=class extends no{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},pc=new mr,mc=new mr,hc=[],gc=new da,_c=new mr,vc=new cc,yc=new lo,bc=class extends cc{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new fc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,_c)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new da),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,pc),gc.copy(e.boundingBox).applyMatrix4(pc),this.boundingBox.union(gc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new lo),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,pc),yc.copy(e.boundingSphere).applyMatrix4(pc),this.boundingSphere.union(yc)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(vc.geometry=this.geometry,vc.material=this.material,vc.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yc.copy(this.boundingSphere),yc.applyMatrix4(n),e.ray.intersectsSphere(yc)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,pc),mc.multiplyMatrices(n,pc),vc.matrixWorld=mc,vc.raycast(e,hc);for(let e=0,n=hc.length;e<n;e++){let n=hc[e];n.instanceId=i,n.object=this,t.push(n)}hc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new fc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new dc(new Float32Array(r*this.count),r,this.count,k,_));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},xc=new lo,Sc=new B(.5,.5),Cc=new V,wc=class{constructor(e=new Eo,t=new Eo,n=new Eo,r=new Eo,i=new Eo,a=new Eo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=bt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),xc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xc)}intersectsSprite(e){return xc.center.set(0,0,0),xc.radius=.7071067811865476+Sc.distanceTo(e.center),xc.applyMatrix4(e.matrixWorld),this.intersectsSphere(xc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Cc.x=r.normal.x>0?e.max.x:e.min.x,Cc.y=r.normal.y>0?e.max.y:e.min.y,Cc.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Cc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Tc=new mr,Ec=class e{constructor(){this.coordinateSystem=bt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Tc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new wc),n[e].setFromProjectionMatrix(Tc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new wc),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},el=class extends cr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},tl=class extends cr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},nl=class extends cr{constructor(e,t,n=g,r,i,o,s=a,c=a,l,u=D,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ir(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},rl=class extends nl{constructor(e,t=g,n=301,r,i,o=a,s=a,c,l=D){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},il=class extends cr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},al=class e extends vo{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ao(c,3)),this.setAttribute(`normal`,new ao(l,3)),this.setAttribute(`uv`,new ao(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ol=class e extends vo{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new V,g=new V;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new ao(o,3)),this.setAttribute(`normal`,new ao(s,3)),this.setAttribute(`uv`,new ao(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},sl=class e extends vo{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new ao(u,3)),this.setAttribute(`normal`,new ao(d,3)),this.setAttribute(`uv`,new ao(f,2));function _(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},cl=class e extends sl{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ll=class e extends vo{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new ao(i,3)),this.setAttribute(`normal`,new ao(i.slice(),3)),this.setAttribute(`uv`,new ao(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},ul=class e extends ll{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},dl=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){L(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new B:new V);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new mr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(z(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(z(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},fl=class extends dl{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},pl=class extends fl{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function ml(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var hl=new V,gl=new V,_l=new ml,vl=new ml,yl=new ml,bl=class extends dl{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(gl.subVectors(r[0],r[1]).add(r[0]),c=gl);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(hl.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=hl),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),_l.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),vl.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),yl.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(_l.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),vl.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),yl.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(_l.calc(s),vl.calc(s),yl.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function xl(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Sl(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function Cl(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var wl=class extends dl{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Cl(e,r.x,i.x,a.x,o.x),Cl(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Tl=class extends dl{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Cl(e,r.x,i.x,a.x,o.x),Cl(e,r.y,i.y,a.y,o.y),Cl(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},El=class extends dl{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},eu=class extends dl{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},tu=class extends dl{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Sl(e,r.x,i.x,a.x),Sl(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nu=class extends dl{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Sl(e,r.x,i.x,a.x),Sl(e,r.y,i.y,a.y),Sl(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ru=class extends dl{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(xl(o,s.x,c.x,l.x,u.x),xl(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}},iu=Object.freeze({__proto__:null,ArcCurve:pl,CatmullRomCurve3:bl,CubicBezierCurve:wl,CubicBezierCurve3:Tl,EllipseCurve:fl,LineCurve:El,LineCurve3:eu,QuadraticBezierCurve:tu,QuadraticBezierCurve3:nu,SplineCurve:ru}),au=class extends dl{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new iu[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new iu[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ou=class extends au{constructor(e){super(),this.type=`Path`,this.currentPoint=new B,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new El(this.currentPoint.clone(),new B(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new tu(this.currentPoint.clone(),new B(e,t),new B(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new wl(this.currentPoint.clone(),new B(e,t),new B(n,r),new B(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new ru([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new fl(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},su=class extends ou{constructor(e){super(e),this.uuid=un(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ou().fromJSON(n))}return this}};function cu(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=lu(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=gu(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return du(a,o,n,s,c,l,0),o}function lu(e,t,n,r,i){let a;if(i===pd(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=ud(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=ud(i/r|0,e[i],e[i+1],a);return a&&nd(a,a.next)&&(dd(a),a=a.next),a}function uu(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(nd(n,n.next)||td(n.prev,n,n.next)===0)){if(dd(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function du(e,t,n,r,i,a,o){if(!e)return;!o&&a&&xu(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?pu(e,r,i,a):fu(e))t.push(c.i,e.i,l.i),dd(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=mu(uu(e),t),du(e,t,n,r,i,a,2)):o===2&&hu(e,t,n,r,i,a):du(uu(e),t,n,r,i,a,1);break}}}function fu(e){let t=e.prev,n=e,r=e.next;if(td(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Eu(i,s,a,c,o,l,m.x,m.y)&&td(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function pu(e,t,n,r){let i=e.prev,a=e,o=e.next;if(td(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=Cu(p,m,t,n,r),v=Cu(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Eu(s,u,c,d,l,f,y.x,y.y)&&td(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Eu(s,u,c,d,l,f,b.x,b.y)&&td(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Eu(s,u,c,d,l,f,y.x,y.y)&&td(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Eu(s,u,c,d,l,f,b.x,b.y)&&td(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function mu(e,t){let n=e;do{let r=n.prev,i=n.next.next;!nd(r,i)&&rd(r,n,n.next,i)&&sd(r,i)&&sd(i,r)&&(t.push(r.i,n.i,i.i),dd(n),dd(n.next),n=e=i),n=n.next}while(n!==e);return uu(n)}function hu(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&ed(o,e)){let s=ld(o,e);o=uu(o,o.next),s=uu(s,s.next),du(o,t,n,r,i,a,0),du(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function gu(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=lu(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(wu(o))}i.sort(_u);for(let e=0;e<i.length;e++)n=vu(i[e],n);return n}function _u(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function vu(e,t){let n=yu(e,t);if(!n)return t;let r=ld(n,e);return uu(r,r.next),uu(n,n.next)}function yu(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(nd(e,n))return n;do{if(nd(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Tu(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);sd(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&bu(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function bu(e,t){return td(e.prev,e,t.prev)<0&&td(t.next,e,e.next)<0}function xu(e,t,n,r){let i=e;do i.z===0&&(i.z=Cu(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Su(i)}function Su(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function Cu(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function wu(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Tu(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Eu(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Tu(e,t,n,r,i,a,o,s)}function ed(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!od(e,t)&&(sd(e,t)&&sd(t,e)&&cd(e,t)&&(td(e.prev,e,t.prev)||td(e,t.prev,t))||nd(e,t)&&td(e.prev,e,e.next)>0&&td(t.prev,t,t.next)>0)}function td(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function nd(e,t){return e.x===t.x&&e.y===t.y}function rd(e,t,n,r){let i=ad(td(e,t,n)),a=ad(td(e,t,r)),o=ad(td(n,r,e)),s=ad(td(n,r,t));return!!(i!==a&&o!==s||i===0&&id(e,n,t)||a===0&&id(e,r,t)||o===0&&id(n,e,r)||s===0&&id(n,t,r))}function id(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function ad(e){return e>0?1:e<0?-1:0}function od(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&rd(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function sd(e,t){return td(e.prev,e,e.next)<0?td(e,t,e.next)>=0&&td(e,e.prev,t)>=0:td(e,t,e.prev)<0||td(e,e.next,t)<0}function cd(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function ld(e,t){let n=fd(e.i,e.x,e.y),r=fd(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function ud(e,t,n,r){let i=fd(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function dd(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function fd(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function pd(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var md=class{static triangulate(e,t,n=2){return cu(e,t,n)}},hd=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];gd(e),_d(n,e);let a=e.length;t.forEach(gd);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,_d(n,t[e]);let o=md.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function gd(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function _d(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var vd=class e extends vo{constructor(e=new su([new B(.5,.5),new B(-.5,.5),new B(-.5,-.5),new B(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new ao(r,3)),this.setAttribute(`uv`,new ao(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?yd:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new V,b=new V,x=new V}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!hd.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];hd.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||R(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new B(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new B(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],te,M=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];te=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),te[e]=A(t[e],t[r],t[i]);ee.push(te),M=M.concat(te)}let ne;if(p===0)ne=hd.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ae(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];te=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],te[e],a);ae(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ne=hd.triangulateShape(e,t)}let N=ne.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],M[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ae(x.x,x.y,x.z)):ae(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],M[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ae(x.x,x.y,x.z)):ae(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ae(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];te=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],te[e],r);_?ae(i.x,i.y+g[s-1].y,g[s-1].x+n):ae(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<N;e++){let n=ne[e];oe(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<N;e++){let n=ne[e];oe(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<N;e++){let t=ne[e];oe(t[2],t[1],t[0])}for(let e=0;e<N;e++){let t=ne[e];oe(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;ie(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ie(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function ie(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);se(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ae(e,t,n){a.push(e),a.push(t),a.push(n)}function oe(e,t,i){ce(e),ce(t),ce(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);le(o[0]),le(o[1]),le(o[2])}function se(e,t,i,a){ce(e),ce(t),ce(a),ce(t),ce(i),ce(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);le(s[0]),le(s[1]),le(s[3]),le(s[1]),le(s[2]),le(s[3])}function ce(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function le(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return bd(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new iu[i.type]().fromJSON(i)),new e(r,t.options)}},yd={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new B(a,o),new B(s,c),new B(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new B(o,1-c),new B(l,1-d),new B(f,1-m),new B(h,1-_)]:[new B(s,1-c),new B(u,1-d),new B(p,1-m),new B(g,1-_)]}};function bd(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var xd=class e extends vo{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=z(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new ao(a,3)),this.setAttribute(`uv`,new ao(o,2)),this.setAttribute(`normal`,new ao(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Sd=class e extends ll{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Cd=class e extends vo{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ao(p,3)),this.setAttribute(`normal`,new ao(m,3)),this.setAttribute(`uv`,new ao(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},wd=class e extends vo{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new V,p=new B;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new ao(s,3)),this.setAttribute(`normal`,new ao(c,3)),this.setAttribute(`uv`,new ao(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Td=class e extends vo{constructor(e=new su([new B(0,.5),new B(-.5,-.5),new B(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new ao(r,3)),this.setAttribute(`normal`,new ao(i,3)),this.setAttribute(`uv`,new ao(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;hd.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];hd.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=hd.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return Ed(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function Ed(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var ef=class e extends vo{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new ao(p,3)),this.setAttribute(`normal`,new ao(m,3)),this.setAttribute(`uv`,new ao(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},tf=class e extends vo{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new ao(c,3)),this.setAttribute(`normal`,new ao(l,3)),this.setAttribute(`uv`,new ao(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},nf=class e extends vo{constructor(e=new nu(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new B,l=new V,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new ao(u,3)),this.setAttribute(`normal`,new ao(d,3)),this.setAttribute(`uv`,new ao(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new iu[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function rf(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(of(i))i.isRenderTargetTexture?(L(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(of(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function af(e){let t={};for(let n=0;n<e.length;n++){let r=rf(e[n]);for(let e in r)t[e]=r[e]}return t}function of(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function sf(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function cf(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Tn.workingColorSpace}var lf={clone:rf,merge:af},uf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,df=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ff=class extends ts{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=uf,this.fragmentShader=df,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=rf(e.uniforms),this.uniformsGroups=sf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new lr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new xn().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new mr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},pf=class extends ff{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},mf=class extends ts{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hf=class extends ts{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wr,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},gf=class extends ts{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=pt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_f=class extends ts{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function vf(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function yf(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var bf=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},xf=class extends bf{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:F,endingEnd:F}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ft:i=e,o=2*t-n;break;case I:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ft:a=e,s=2*n-t;break;case I:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Sf=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Cf=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},wf=class extends bf{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ep(n,t,g,y,r);i[p]=Tf(x,o,_,b,m)}return i}};function Tf(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ef(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ep(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Tf(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ef(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var tp=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=vf(t,this.TimeBufferType),this.values=vf(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:vf(e.times,Array),values:vf(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),yf(e.settings)&&(n.settings={inTangents:vf(e.settings.inTangents,Array),outTangents:vf(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Cf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new wf(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case P:t=this.InterpolantFactoryMethodDiscrete;break;case lt:t=this.InterpolantFactoryMethodLinear;break;case ut:t=this.InterpolantFactoryMethodSmooth;break;case dt:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return L(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return P;case this.InterpolantFactoryMethodLinear:return lt;case this.InterpolantFactoryMethodSmooth:return ut;case this.InterpolantFactoryMethodBezier:return dt}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;yf(this.settings)&&(np(this.settings.inTangents,e),np(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;yf(this.settings)&&(rp(this.settings.inTangents,e),rp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(R(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(R(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){R(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){R(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&St(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){R(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ut,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,yf(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function np(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function rp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}tp.prototype.ValueTypeName=``,tp.prototype.TimeBufferType=Float32Array,tp.prototype.ValueBufferType=Float32Array,tp.prototype.DefaultInterpolation=lt;var ip=class extends tp{constructor(e,t,n){super(e,t,n)}};ip.prototype.ValueTypeName=`bool`,ip.prototype.ValueBufferType=Array,ip.prototype.DefaultInterpolation=P,ip.prototype.InterpolantFactoryMethodLinear=void 0,ip.prototype.InterpolantFactoryMethodSmooth=void 0;var ap=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};ap.prototype.ValueTypeName=`color`;var op=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};op.prototype.ValueTypeName=`number`;var sp=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)vn.slerpFlat(i,0,a,c-o,a,c,s);return i}},cp=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new sp(this.times,this.values,this.getValueSize(),e)}};cp.prototype.ValueTypeName=`quaternion`,cp.prototype.InterpolantFactoryMethodSmooth=void 0;var lp=class extends tp{constructor(e,t,n){super(e,t,n)}};lp.prototype.ValueTypeName=`string`,lp.prototype.ValueBufferType=Array,lp.prototype.DefaultInterpolation=P,lp.prototype.InterpolantFactoryMethodLinear=void 0,lp.prototype.InterpolantFactoryMethodSmooth=void 0;var up=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};up.prototype.ValueTypeName=`vector`;var dp=class extends mi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},fp=class extends dp{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(mi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},pp=new mr,mp=new V,hp=new V,gp=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=d,this.map=null,this.mapPass=null,this.matrix=new mr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new wc,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new lr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;mp.setFromMatrixPosition(e.matrixWorld),t.position.copy(mp),hp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){pp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(pp,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(pp)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},_p=new V,vp=new vn,yp=new V,bp=class extends mi{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new mr,this.projectionMatrix=new mr,this.projectionMatrixInverse=new mr,this.coordinateSystem=bt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(_p,vp,yp),yp.x===1&&yp.y===1&&yp.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_p,vp,yp.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(_p,vp,yp),yp.x===1&&yp.y===1&&yp.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_p,vp,yp.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},xp=new V,Sp=new B,Cp=new B,wp=class extends bp{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ln*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(cn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ln*2*Math.atan(Math.tan(cn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xp.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xp.x,xp.y).multiplyScalar(-e/xp.z),xp.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xp.x,xp.y).multiplyScalar(-e/xp.z)}getViewSize(e,t){return this.getViewBounds(e,Sp,Cp),t.subVectors(Cp,Sp)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(cn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Tp=class extends gp{constructor(){super(new wp(90,1,.5,500)),this.isPointLightShadow=!0}},Ep=class extends dp{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Tp}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},em=class extends bp{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},tm=class extends gp{constructor(){super(new em(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},nm=class extends dp{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(mi.DEFAULT_UP),this.updateMatrix(),this.target=new mi,this.shadow=new tm}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},rm=-90,im=1,am=class extends mi{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new wp(rm,im,e,t);r.layers=this.layers,this.add(r);let i=new wp(rm,im,e,t);i.layers=this.layers,this.add(i);let a=new wp(rm,im,e,t);a.layers=this.layers,this.add(a);let o=new wp(rm,im,e,t);o.layers=this.layers,this.add(o);let s=new wp(rm,im,e,t);s.layers=this.layers,this.add(s);let c=new wp(rm,im,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},om=class extends wp{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},sm=RegExp(`[\\[\\]\\.:\\/]`,`g`),cm=`[^\\[\\]\\.:\\/]`,lm=`((?:WC+[\\/:])*)`.replace(`WC`,cm),um=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,cm),dm=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,cm),fm=RegExp(`^`+lm+`([^\\[\\]:\\/]+)?`+um+dm+`$`),pm=[`material`,`materials`,`bones`,`map`],mm=class{constructor(e,t,n){let r=n||hm.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},hm=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(sm,``)}static parseTrackName(e){let t=fm.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);pm.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){L(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){R(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){R(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){R(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){R(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){R(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){R(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};hm.Composite=mm,hm.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},hm.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},hm.prototype.GetterByBindingType=[hm.prototype._getValue_direct,hm.prototype._getValue_array,hm.prototype._getValue_arrayElement,hm.prototype._getValue_toArray],hm.prototype.SetterByBindingTypeAndVersioning=[[hm.prototype._setValue_direct,hm.prototype._setValue_direct_setNeedsUpdate,hm.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[hm.prototype._setValue_array,hm.prototype._setValue_array_setNeedsUpdate,hm.prototype._setValue_array_setMatrixWorldNeedsUpdate],[hm.prototype._setValue_arrayElement,hm.prototype._setValue_arrayElement_setNeedsUpdate,hm.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[hm.prototype._setValue_fromArray,hm.prototype._setValue_fromArray_setNeedsUpdate,hm.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var gm=new mr,_m=class{constructor(e,t,n=0,r=1/0){this.ray=new Ss(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Tr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):R(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return gm.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(gm),this}intersectObject(e,t=!0,n=[]){return ym(e,this,n,t),n.sort(vm),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)ym(e[r],this,n,t);return n.sort(vm),n}};function vm(e,t){return e.distance-t.distance}function ym(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)ym(r[e],t,n,!0)}}var bm=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=z(this.phi,e,Math.PI-e),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(z(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var xm=class extends an{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Sm(e,t,n,r){let i=Cm(r);switch(n){case w:return e*t;case k:case A:return e*t/i.components*i.byteLength;case j:case ee:return e*t*2/i.components*i.byteLength;case T:return e*t*3/i.components*i.byteLength;case E:case te:return e*t*4/i.components*i.byteLength;case M:case ne:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case N:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ae:case se:return Math.max(e,16)*Math.max(t,8)/4;case ie:case oe:return Math.max(e,8)*Math.max(t,8)/2;case ce:case le:case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ue:case pe:case me:case he:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case _e:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ye:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Se:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ee:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case et:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case tt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case nt:case rt:case it:return Math.ceil(e/4)*Math.ceil(t/4)*16;case at:case ot:return Math.ceil(e/4)*Math.ceil(t/4)*8;case st:case ct:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Cm(e){switch(e){case d:case f:return{byteLength:1,components:1};case m:case p:case v:return{byteLength:2,components:1};case y:case b:return{byteLength:2,components:4};case g:case h:case _:return{byteLength:4,components:1};case S:case C:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?L(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function wm(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Tm(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Em={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},W={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new xn},alphaMap:{value:null},alphaMapTransform:{value:new xn},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xn}},envmap:{envMap:{value:null},envMapRotation:{value:new xn},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xn}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xn}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xn},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xn},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xn},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xn}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xn}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xn}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xn},alphaTest:{value:0},uvTransform:{value:new xn}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xn},alphaMap:{value:null},alphaMapTransform:{value:new xn},alphaTest:{value:0}}},eh={basic:{uniforms:af([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:Em.meshbasic_vert,fragmentShader:Em.meshbasic_frag},lambert:{uniforms:af([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:Em.meshlambert_vert,fragmentShader:Em.meshlambert_frag},phong:{uniforms:af([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Em.meshphong_vert,fragmentShader:Em.meshphong_frag},standard:{uniforms:af([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Em.meshphysical_vert,fragmentShader:Em.meshphysical_frag},toon:{uniforms:af([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new U(0)}}]),vertexShader:Em.meshtoon_vert,fragmentShader:Em.meshtoon_frag},matcap:{uniforms:af([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:Em.meshmatcap_vert,fragmentShader:Em.meshmatcap_frag},points:{uniforms:af([W.points,W.fog]),vertexShader:Em.points_vert,fragmentShader:Em.points_frag},dashed:{uniforms:af([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Em.linedashed_vert,fragmentShader:Em.linedashed_frag},depth:{uniforms:af([W.common,W.displacementmap]),vertexShader:Em.depth_vert,fragmentShader:Em.depth_frag},normal:{uniforms:af([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:Em.meshnormal_vert,fragmentShader:Em.meshnormal_frag},sprite:{uniforms:af([W.sprite,W.fog]),vertexShader:Em.sprite_vert,fragmentShader:Em.sprite_frag},background:{uniforms:{uvTransform:{value:new xn},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Em.background_vert,fragmentShader:Em.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xn}},vertexShader:Em.backgroundCube_vert,fragmentShader:Em.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Em.cube_vert,fragmentShader:Em.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Em.equirect_vert,fragmentShader:Em.equirect_frag},distance:{uniforms:af([W.common,W.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Em.distance_vert,fragmentShader:Em.distance_frag},shadow:{uniforms:af([W.lights,W.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:Em.shadow_vert,fragmentShader:Em.shadow_frag}};eh.physical={uniforms:af([eh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xn},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xn},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xn},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new xn},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xn},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xn},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xn},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xn},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xn},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xn},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xn},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xn},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xn}}]),vertexShader:Em.meshphysical_vert,fragmentShader:Em.meshphysical_frag};var th={r:0,b:0,g:0},nh=new mr,rh=new xn;rh.set(-1,0,0,0,1,0,0,0,1);function ih(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(th,cf(e)),n.buffers.color.setClear(th.r,th.g,th.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new cc(new al(1,1,1),new ff({name:`BackgroundCubeMaterial`,uniforms:rf(eh.backgroundCube.uniforms),vertexShader:eh.backgroundCube.vertexShader,fragmentShader:eh.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(nh.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(rh),l.material.toneMapped=Tn.getTransfer(i.colorSpace)!==_t,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new cc(new Cd(2,2),new ff({name:`BackgroundMaterial`,uniforms:rf(eh.background.uniforms),vertexShader:eh.background.vertexShader,fragmentShader:eh.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Tn.getTransfer(i.colorSpace)!==_t,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function ah(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function oh(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function sh(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(L(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&L(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&L(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function ch(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Eo,s=new xn,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var lh=class extends dr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new el(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new al(5,5,5),i=new ff({name:`CubemapFromEquirect`,uniforms:rf(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new cc(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new am(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},uh=256,dh=3,fh=20,ph=256,mh=16,hh=3,gh=new V,_h=new U,vh=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new am(1,10,null),this._boxMesh=new cc(new al(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=gh}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(_h));let h=new am(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Th(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(uh,pn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?uh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=yh(e,!1,!1),n=Math.log2(e)-dh;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=yh(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Th()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=wh()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=xh(),this._integrationMaterial=Sh());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/mh);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-hh)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(ph*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ch());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function yh(e,t,n){return new lh(e,{minFilter:u,generateMipmaps:t,type:v,colorSpace:ht,depthBuffer:n})}function bh(e,t,n){return new ff({name:e,uniforms:t,vertexShader:Em.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function xh(){return bh(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ph}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Sh(){return bh(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:mh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ch(){return bh(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fh}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function wh(){return bh(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Th(){return bh(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Eh(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new lh(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new vh(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new vh(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function eg(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&tn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function tg(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?io:ro)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function ng(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function rg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:R(`WebGLInfo: Unknown draw mode:`,r)}}}}function ig(e,t,n){let r=new WeakMap,i=new lr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new fr(h,p,m,u);g.type=_,g.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new B(p,m)},r.set(o,d);function y(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function ag(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var og={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function sg(e,t,n,r,i,a){let o=new dr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new vo;u.setAttribute(`position`,new ao([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new ao([0,2,0,0,2,0],2));let d=new pf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new cc(u,d),p=new em(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,y=null,b=[],S=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<b.length;n++){let r=b[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){b=e,S=b.length>0&&b[0].isRenderPass===!0;let t=o.width,n=o.height;b.length>0&&s===null&&(s=new dr(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}),c=new dr(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&b.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new nl(t,n),a===!0&&(l.format=O,l.type=x)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<b.length;e++){let i=b[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&b.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<b.length;i++){let a=b[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Tn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=og[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var cg=new cr,lg=new nl(1,1),ug=new rl(1),dg=new fr,fg=new pr,pg=new el,mg=[],hg=[],gg=new Float32Array(16),_g=new Float32Array(9),vg=new Float32Array(4);function yg(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=mg[i];if(a===void 0&&(a=new Float32Array(i),mg[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function bg(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function xg(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Sg(e,t){let n=hg[t];n===void 0&&(n=new Int32Array(t),hg[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Cg(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function wg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bg(n,t))return;e.uniform2fv(this.addr,t),xg(n,t)}}function Tg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(bg(n,t))return;e.uniform3fv(this.addr,t),xg(n,t)}}function Eg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bg(n,t))return;e.uniform4fv(this.addr,t),xg(n,t)}}function e_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bg(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),xg(n,t)}else{if(bg(n,r))return;vg.set(r),e.uniformMatrix2fv(this.addr,!1,vg),xg(n,r)}}function t_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bg(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),xg(n,t)}else{if(bg(n,r))return;_g.set(r),e.uniformMatrix3fv(this.addr,!1,_g),xg(n,r)}}function n_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bg(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),xg(n,t)}else{if(bg(n,r))return;gg.set(r),e.uniformMatrix4fv(this.addr,!1,gg),xg(n,r)}}function r_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function i_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bg(n,t))return;e.uniform2iv(this.addr,t),xg(n,t)}}function a_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(bg(n,t))return;e.uniform3iv(this.addr,t),xg(n,t)}}function o_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bg(n,t))return;e.uniform4iv(this.addr,t),xg(n,t)}}function s_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function c_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bg(n,t))return;e.uniform2uiv(this.addr,t),xg(n,t)}}function l_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(bg(n,t))return;e.uniform3uiv(this.addr,t),xg(n,t)}}function u_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bg(n,t))return;e.uniform4uiv(this.addr,t),xg(n,t)}}function d_(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function f_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?d_(lg):cg,n.setTexture2D(t||a,i)}function p_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||fg,i)}function m_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?d_(ug):pg,n.setTextureCube(t||a,i)}function h_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||dg,i)}function g_(e){switch(e){case 5126:return Cg;case 35664:return wg;case 35665:return Tg;case 35666:return Eg;case 35674:return e_;case 35675:return t_;case 35676:return n_;case 5124:case 35670:return r_;case 35667:case 35671:return i_;case 35668:case 35672:return a_;case 35669:case 35673:return o_;case 5125:return s_;case 36294:return c_;case 36295:return l_;case 36296:return u_;case 35678:case 36198:case 36298:case 36306:case 35682:return f_;case 35679:case 36299:case 36307:return p_;case 35680:case 36300:case 36308:case 36293:return m_;case 36289:case 36303:case 36311:case 36292:return h_}}function __(e,t){e.uniform1fv(this.addr,t)}function v_(e,t){let n=yg(t,this.size,2);e.uniform2fv(this.addr,n)}function y_(e,t){let n=yg(t,this.size,3);e.uniform3fv(this.addr,n)}function b_(e,t){let n=yg(t,this.size,4);e.uniform4fv(this.addr,n)}function x_(e,t){let n=yg(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function S_(e,t){let n=yg(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function C_(e,t){let n=yg(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function w_(e,t){e.uniform1iv(this.addr,t)}function T_(e,t){e.uniform2iv(this.addr,t)}function E_(e,t){e.uniform3iv(this.addr,t)}function e1(e,t){e.uniform4iv(this.addr,t)}function t1(e,t){e.uniform1uiv(this.addr,t)}function n1(e,t){e.uniform2uiv(this.addr,t)}function r1(e,t){e.uniform3uiv(this.addr,t)}function i1(e,t){e.uniform4uiv(this.addr,t)}function a1(e,t,n){let r=this.cache,i=t.length,a=Sg(n,i),o;bg(r,a)||(e.uniform1iv(this.addr,a),xg(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?d_(lg):cg;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function o1(e,t,n){let r=this.cache,i=t.length,a=Sg(n,i);bg(r,a)||(e.uniform1iv(this.addr,a),xg(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||fg,a[e])}function s1(e,t,n){let r=this.cache,i=t.length,a=Sg(n,i),o;bg(r,a)||(e.uniform1iv(this.addr,a),xg(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?d_(ug):pg;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function c1(e,t,n){let r=this.cache,i=t.length,a=Sg(n,i);bg(r,a)||(e.uniform1iv(this.addr,a),xg(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||dg,a[e])}function l1(e){switch(e){case 5126:return __;case 35664:return v_;case 35665:return y_;case 35666:return b_;case 35674:return x_;case 35675:return S_;case 35676:return C_;case 5124:case 35670:return w_;case 35667:case 35671:return T_;case 35668:case 35672:return E_;case 35669:case 35673:return e1;case 5125:return t1;case 36294:return n1;case 36295:return r1;case 36296:return i1;case 35678:case 36198:case 36298:case 36306:case 35682:return a1;case 35679:case 36299:case 36307:return o1;case 35680:case 36300:case 36308:case 36293:return s1;case 36289:case 36303:case 36311:case 36292:return c1}}var u1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=g_(t.type)}},d1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=l1(t.type)}},f1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},p1=/(\w+)(\])?(\[|\.)?/g;function m1(e,t){e.seq.push(t),e.map[t.id]=t}function h1(e,t,n){let r=e.name,i=r.length;for(p1.lastIndex=0;;){let a=p1.exec(r),o=p1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){m1(n,l===void 0?new u1(s,e,t):new d1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new f1(s),m1(n,e)),n=e}}}var g1=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);h1(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function _1(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var v1=37297,y1=0;function b1(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var x1=new xn;function S1(e){Tn._getMatrix(x1,Tn.workingColorSpace,e);let t=`mat3( ${x1.elements.map(e=>e.toFixed(4))} )`;switch(Tn.getTransfer(e)){case gt:return[t,`LinearTransferOETF`];case _t:return[t,`sRGBTransferOETF`];default:return L(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function C1(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+b1(e.getShaderSource(t),r)}return i}var w1={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},T1=new V;function E1(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function e0(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function t0(e){return e!==``}function n0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function r0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var i0=/^[ \t]*#include +<([\w\d./]+)>/gm;function a0(e){return e.replace(i0,o0)}function o0(e,t){let n=Em[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return a0(n)}var s0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function c0(e){return e.replace(s0,l0)}function l0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function u0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var d0={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},f0={302:`ENVMAP_MODE_REFRACTION`},p0={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function m0(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return d0[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:f0[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:p0[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(t0).join(`
`),p=E1(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(t0).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(t0).join(`
`)).length>0&&(g+=`
`)):(h=[u0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(t0).join(`
`),g=[u0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Em.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=w1[t];return n===void 0?(L(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Em.colorspace_pars_fragment,function(e,t){let n=S1(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(Tn.getLuminanceCoefficients(T1),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${T1.x.toFixed(4)}, ${T1.y.toFixed(4)}, ${T1.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(t0).join(`
`)),o=a0(o),o=n0(o,n),o=r0(o,n),s=a0(s),s=n0(s,n),s=r0(s,n),o=c0(o),s=c0(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=_1(i,i.VERTEX_SHADER,v),x=_1(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=C1(i,b,`vertex`),n=C1(i,x,`fragment`);R(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):L(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new g1(i,m),w=e0(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,v1)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=y1++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var h0=0,g0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new _0(e),t.set(e,n)),n}},_0=class{constructor(e){this.id=h0++,this.code=e,this.usedTimes=0}};function v0(e,t,n,r,i,a){let o=new Tr,s=new g0,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&L(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=eh[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),te=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,ne=!!i.map,N=!!i.matcap,re=!!x,ie=re&&x.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,_e=i.retroreflectivity>0,ve=i.iridescence>0,ye=i.sheen>0,be=i.transmission>0,xe=pe&&!!i.anisotropyMap,Se=me&&!!i.clearcoatMap,Ce=me&&!!i.clearcoatNormalMap,we=me&&!!i.clearcoatRoughnessMap,Te=he&&!!i.diffuseRoughnessMap,Ee=ve&&!!i.iridescenceMap,et=ve&&!!i.iridescenceThicknessMap,tt=ye&&!!i.sheenColorMap,nt=ye&&!!i.sheenRoughnessMap,rt=!!i.specularMap,it=!!i.specularColorMap,at=!!i.specularIntensityMap,ot=be&&!!i.transmissionMap,st=be&&!!i.thicknessMap,ct=!!i.gradientMap,P=!!i.alphaMap,lt=i.alphaTest>0,ut=!!i.alphaHash,dt=!!i.extensions,F=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(F=e.toneMapping);let ft=ie?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,I={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:te,instancingColor:te&&m.instanceColor!==null,instancingMorph:te&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Tn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:N,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:ie,envMapMaxLod:ie?ft.length-1:null,envMapSize:ie?ft[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:xe,clearcoat:me,clearcoatMap:Se,clearcoatNormalMap:Ce,clearcoatRoughnessMap:we,diffuseRoughness:he,diffuseRoughnessMap:Te,dispersion:ge,retroreflection:_e,iridescence:ve,iridescenceMap:Ee,iridescenceThicknessMap:et,sheen:ye,sheenColorMap:tt,sheenRoughnessMap:nt,specularMap:rt,specularColorMap:it,specularIntensityMap:at,transmission:be,transmissionMap:ot,thicknessMap:st,gradientMap:ct,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:P,alphaTest:lt,alphaHash:ut,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:xe&&p(i.anisotropyMap.channel),clearcoatMapUv:Se&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Te&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ee&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:et&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:tt&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:nt&&p(i.sheenRoughnessMap.channel),specularMapUv:rt&&p(i.specularMap.channel),specularColorMapUv:it&&p(i.specularColorMap.channel),specularIntensityMapUv:at&&p(i.specularIntensityMap.channel),transmissionMapUv:ot&&p(i.transmissionMap.channel),thicknessMapUv:st&&p(i.thicknessMap.channel),alphaMapUv:P&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||P),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:F,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&Tn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&Tn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:dt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(dt&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return I.vertexUv1s=c.has(1),I.vertexUv2s=c.has(2),I.vertexUv3s=c.has(3),c.clear(),I},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=eh[t];n=lf.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new m0(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function y0(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function b0(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function x0(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function S0(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||b0),r.length>1&&r.sort(t||x0),i.length>1&&i.sort(t||x0)}}}function C0(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new S0,e.set(t,[i])):n>=r.length?(i=new S0,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function w0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function T0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var E0=0;function ev(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function tv(e){let t=new w0,n=T0(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new V);let i=new V,a=new mr,o=new mr;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(ev);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=E0++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function nv(e){let t=new tv(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function rv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new nv(e),t.set(n,[a])):r>=i.length?(a=new nv(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var iv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,av=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ov=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],sv=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],cv=new mr,lv=new V,uv=new V;function dv(e,t,n){let r=new wc,i=new B,o=new B,s=new lr,l=new gf,u=new _f,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new ff({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:iv,fragmentShader:av}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let y=new vo;y.setAttribute(`position`,new no(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new cc(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(L(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){L(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let y=p.getFrameExtents();i.multiply(y),o.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(o.x=Math.floor(f/y.x),i.x=o.x*y.x,p.mapSize.x=o.x),i.y>f&&(o.y=Math.floor(f/y.y),i.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){L(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new dr(i.x,i.y,{format:j,type:v,minFilter:c,magFilter:c,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new nl(i.x,i.y,_),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=D,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a}else d.isPointLight?(p.map=new lh(i.x),p.map.depthTexture=new rl(i.x,g)):(p.map=new dr(i.x,i.y),p.map.depthTexture=new nl(i.x,i.y,g)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=D,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=c,p.map.depthTexture.magFilter=c):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==i.x||p.map.height!==i.y)&&p.map.setSize(i.x,i.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),lv.setFromMatrixPosition(d.matrixWorld),e.position.copy(lv),uv.copy(e.position),uv.add(ov[t]),e.up.copy(sv[t]),e.lookAt(uv),e.updateMatrixWorld(),n.makeTranslation(-lv.x,-lv.y,-lv.z),cv.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(cv,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let a=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new dr(i.x,i.y,{format:j,type:v}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,b,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function fv(e,t){let n=new function(){let t=!1,n=new lr,r=null,i=new lr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=rn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let te=null,M={},ne=e.getParameter(e.SCISSOR_BOX),N=e.getParameter(e.VIEWPORT),re=new lr().fromArray(ne),ie=new lr().fromArray(N);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),se(e.DEPTH_TEST),r.setFunc(3),fe(!1),pe(1),se(e.CULL_FACE),de(0);function se(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ce(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ce(e.BLEND),p=!1);else if(p===!1&&(se(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:R(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:R(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:R(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:R(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function fe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function pe(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function me(t,n,i){t?(se(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ce(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:se,disable:ce,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:de,setMaterial:function(t,a){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let o=t.side===1;a&&(o=!o),fe(o),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:fe,setCullFace:pe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:me,setScissorTest:function(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),te!==t&&(e.activeTexture(t),te=t)},bindTexture:function(t,n,r){r===void 0&&(r=te===null?e.TEXTURE0+k-1:te);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(te!==r&&(e.activeTexture(r),te=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=M[te];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){R(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){R(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},te=null,M={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function pv(e,t,d,f,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new B,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):Ct(`canvas`)}function D(e,t,n){let r=1,i=it(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),L(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&L(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.generateMipmaps}function A(t){e.generateMipmap(t)}function j(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function ee(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];L(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||L(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?gt:Tn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function te(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,L(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function M(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ne(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function N(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function re(e){ae(e.target)}function ie(e){oe(e.target)}function ae(e){e.removeEventListener(`dispose`,re),N(e),se(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function oe(e){e.removeEventListener(`dispose`,ie),N(e),le(e)}function se(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&ce(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function ce(t){let n=f.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=S.get(r);delete i[n.__cacheKey],h.memory.textures--}function le(t){let n=f.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let r=t.depthTexture;if(r&&r.renderTarget===t&&ae(r),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=f.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),f.remove(i[t])}f.remove(t)}let ue=0;function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function fe(t,n){let r=f.get(t);if(t.isVideoTexture&&function(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)L(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)L(`WebGLRenderer: Texture marked for update but image is incomplete`);else{xe(r,t,n);return}}else t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null);d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}function pe(t,n){let r=f.get(t);t.version>0&&r.__version!==t.version?Se(r,t,n):d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)}let me={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},he={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},ge={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function _e(n,r){if(r.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&L(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,me[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,me[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,me[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,he[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,he[r.minFilter]),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ge[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||f.get(r).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,p.getMaxAnisotropy())),f.get(r).__currentAnisotropy=r.anisotropy}}}function ve(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,re),ne(n));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let o=de(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ce(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function ye(e,t,n){return Math.floor(Math.floor(e/n)/t)}function be(t,n,r,i){let a=t.updateRanges;if(a.length===0)d.texSubImage2D(e.TEXTURE_2D,0,0,0,n.width,n.height,r,i,n.data);else{a.sort((e,t)=>e.start-t.start);let o=0;for(let e=1;e<a.length;e++){let t=a[o],r=a[e],i=t.start+t.count,s=ye(r.start,n.width,4),c=ye(t.start,n.width,4);r.start<=i+1&&s===c&&ye(r.start+r.count-1,n.width,4)===s?t.count=Math.max(t.count,r.start+r.count-t.start):(++o,a[o]=r)}a.length=o+1;let s=d.getParameter(e.UNPACK_ROW_LENGTH),c=d.getParameter(e.UNPACK_SKIP_PIXELS),l=d.getParameter(e.UNPACK_SKIP_ROWS);d.pixelStorei(e.UNPACK_ROW_LENGTH,n.width);for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Math.floor(o.start/4),c=Math.ceil(o.count/4),l=s%n.width,u=Math.floor(s/n.width),f=c;d.pixelStorei(e.UNPACK_SKIP_PIXELS,l),d.pixelStorei(e.UNPACK_SKIP_ROWS,u),d.texSubImage2D(e.TEXTURE_2D,0,l,u,f,1,r,i,n.data)}t.clearUpdateRanges(),d.pixelStorei(e.UNPACK_ROW_LENGTH,s),d.pixelStorei(e.UNPACK_SKIP_PIXELS,c),d.pixelStorei(e.UNPACK_SKIP_ROWS,l)}}function xe(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=ve(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=f.get(o);if(o.version!==s.__version||a===!0){if(d.activeTexture(e.TEXTURE0+r),!(typeof ImageBitmap<`u`&&n.image instanceof ImageBitmap)){let t=Tn.getPrimaries(Tn.workingColorSpace),r=n.colorSpace===``?null:Tn.getPrimaries(n.colorSpace),i=n.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment);let t=D(n.image,!1,p.maxTextureSize);t=rt(n,t);let c=m.convert(n.format,n.colorSpace),l=m.convert(n.type),u=ee(n.internalFormat,c,l,n.normalized,n.colorSpace,n.isVideoTexture);_e(i,n);let f,h=n.mipmaps,g=n.isVideoTexture!==!0,_=s.__version===void 0||a===!0,v=o.dataReady,y=M(n,t);if(n.isDepthTexture)u=te(n.format===O,n.type),_&&(g?d.texStorage2D(e.TEXTURE_2D,1,u,t.width,t.height):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,null));else if(n.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data);n.generateMipmaps=!1}else g?(_&&d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height),v&&be(n,t,c,l)):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,t.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){g&&_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,t.depth);for(let r=0,i=h.length;r<i;r++)if(f=h[r],n.format!==1023){if(c!==null){if(g){if(v){if(n.layerUpdates.size>0){let t=Sm(f.width,f.height,n.format,n.type);for(let i of n.layerUpdates){let n=f.data.subarray(i*t/f.data.BYTES_PER_ELEMENT,(i+1)*t/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,i,f.width,f.height,1,c,n)}}else d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,f.data)}}else d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,f.data,0,0)}else L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,l,f.data):d.texImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,c,l,f.data);n.layerUpdates.size>0&&n.clearLayerUpdates()}else{g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,r=h.length;t<r;t++)f=h[t],n.format===1023?g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data):c===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,f.data):d.compressedTexImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,f.data)}}else if(n.isDataArrayTexture){if(g){if(_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,t.width,t.height,t.depth),v){if(n.layerUpdates.size>0){let r=Sm(t.width,t.height,n.format,n.type);for(let i of n.layerUpdates){let n=t.data.subarray(i*r/t.data.BYTES_PER_ELEMENT,(i+1)*r/t.data.BYTES_PER_ELEMENT);d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,t.width,t.height,1,c,l,n)}n.clearLayerUpdates()}else d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)}}else d.texImage3D(e.TEXTURE_2D_ARRAY,0,u,t.width,t.height,t.depth,0,c,l,t.data)}else if(n.isData3DTexture)g?(_&&d.texStorage3D(e.TEXTURE_3D,y,u,t.width,t.height,t.depth),v&&d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)):d.texImage3D(e.TEXTURE_3D,0,u,t.width,t.height,t.depth,0,c,l,t.data);else if(n.isFramebufferTexture){if(_){if(g)d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height);else{let n=t.width,r=t.height;for(let t=0;t<y;t++)d.texImage2D(e.TEXTURE_2D,t,u,n,r,0,c,l,null),n>>=1,r>>=1}}}else if(n.isHTMLTexture){if(`texElementImage2D`in e){let r=e.canvas;if(r.hasAttribute(`layoutsubtree`)||r.setAttribute(`layoutsubtree`,`true`),t.parentNode!==r){r.appendChild(t),b.add(n),r.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},r.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=it(h[0]);d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height)}for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,c,l,f):d.texImage2D(e.TEXTURE_2D,t,u,c,l,f);n.generateMipmaps=!1}else if(g){if(_){let n=it(t);d.texStorage2D(e.TEXTURE_2D,y,u,n.width,n.height)}v&&d.texSubImage2D(e.TEXTURE_2D,0,0,0,c,l,t)}else d.texImage2D(e.TEXTURE_2D,0,u,c,l,t);k(n)&&n.mipmapsAutoUpdate===!0&&A(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function Se(t,n,r){if(n.image.length!==6)return;let i=ve(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=f.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=Tn.getPrimaries(Tn.workingColorSpace),s=n.colorSpace===``?null:Tn.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=D(n.image[e],!0,p.maxCubemapSize):f[e]=u?n.image[e].image:n.image[e],f[e]=rt(n,f[e]);let h=f[0],g=m.convert(n.format,n.colorSpace),_=m.convert(n.type),v=ee(n.internalFormat,g,_,n.normalized,n.colorSpace),y=n.isVideoTexture!==!0,b=o.__version===void 0||i===!0,x=a.dataReady,S=M(n,h),C;if(_e(e.TEXTURE_CUBE_MAP,n),n.isDepthTexture){if(v=te(n.format===O,n.type),b){if(y)d.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(l){y&&b&&d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=n.mipmaps,y&&b){C.length>0&&S++;let t=it(f[0]);d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(u){y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let n=0;n<C.length;n++){let r=C[n].image[t].image;y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,g,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,r.width,r.height,0,g,_,r.data)}}else{y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let n=0;n<C.length;n++){let r=C[n];y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,g,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,g,_,r.image[t])}}}k(n)&&n.mipmapsAutoUpdate===!0&&A(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function Ce(t,n,r,i,a,o){let s=m.convert(r.format,r.colorSpace),c=m.convert(r.type),l=ee(r.internalFormat,s,c,r.normalized,r.colorSpace),u=f.get(n),p=f.get(r);if(p.__renderTarget=n,!u.__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),nt(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.__webglTexture,0,tt(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function we(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=te(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;nt(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,tt(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,tt(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=ee(a.internalFormat,o,s,a.normalized,a.colorSpace);nt(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,tt(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,tt(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Te(t,n,r){let i=n.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let a=f.get(n.depthTexture);a.__renderTarget=n;let o=i?n.depthTexture.image[0]:n.depthTexture.image;a.__webglTexture&&o.width===n.width&&o.height===n.height||(o.width=n.width,o.height=n.height,n.depthTexture.needsUpdate=!0),i?pe(n.depthTexture,0):fe(n.depthTexture,0);let s=a.__webglTexture,c=tt(n),l=i?e.TEXTURE_CUBE_MAP_POSITIVE_X+r:e.TEXTURE_2D,u=n.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)nt(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else if(n.depthTexture.format===1027)nt(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ee(t){let n=f.get(t),r=t.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),e){let t=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),n.__depthDisposeCallback=t}n.__boundDepthTexture=e}if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let e=0;e<6;e++)Te(n.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Te(n.__webglFramebuffer[0],t,0):Te(n.__webglFramebuffer,t,0)}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=e.createRenderbuffer(),we(n.__webglDepthbuffer[r],t,!1);else{let i=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,i,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[0]):d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=e.createRenderbuffer(),we(n.__webglDepthbuffer,t,!1);else{let r=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,r,e.RENDERBUFFER,i)}d.bindFramebuffer(e.FRAMEBUFFER,null)}let et=[];function tt(e){return Math.min(p.maxSamples,e.samples)}function nt(e){let n=f.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function rt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Tn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&L(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):R(`WebGLTextures: Unsupported texture color space:`,n)),t}function it(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=ue;return e>=p.maxTextures&&L(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),ue+=1,e},this.resetTextureUnits=function(){ue=0},this.getTextureUnits=function(){return ue},this.setTextureUnits=function(e){ue=e},this.setTexture2D=fe,this.setTexture2DArray=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?xe(r,t,n):(t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null),d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n))},this.setTexture3D=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?xe(r,t,n):d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)},this.setTextureCube=pe,this.rebindTextures=function(t,n,r){let i=f.get(t);n!==void 0&&Ce(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&Ee(t)},this.setupRenderTarget=function(t){let n=t.texture,r=f.get(t),i=f.get(n);t.addEventListener(`dispose`,ie),ne(t);let a=t.textures,o=t.isWebGLCubeRenderTarget===!0,s=a.length>1;if(s||(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,h.memory.textures++),o){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(s)for(let t=0,n=a.length;t<n;t++){let n=f.get(a[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&nt(t)===!1){r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<a.length;n++){let i=a[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=m.convert(i.format,i.colorSpace),s=m.convert(i.type),c=ee(i.internalFormat,o,s,i.normalized,i.colorSpace,t.isXRRenderTarget===!0),l=tt(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),we(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(o){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),_e(e.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)Ce(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else Ce(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);k(n)?A(e.TEXTURE_CUBE_MAP):n.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}else if(s){for(let n=0,i=a.length;n<i;n++){let i=a[n],o=f.get(i),s=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(s,o.__webglTexture),_e(s,i),Ce(r.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0+n,s,0),k(i)&&A(s)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(a,i.__webglTexture),_e(a,n),n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)Ce(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else Ce(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);k(n)?A(a):n.mipmaps.length>0&&e.texParameteri(a,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}t.depthBuffer&&Ee(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=j(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(nt(t)===!1){let n=t.textures,r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,s=f.get(t),c=n.length>1;if(c)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let l=0;l<n.length;l++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),c){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,s.__webglColorRenderbuffer[l]);let t=f.get(n[l]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),_===!0&&(et.length=0,et.push(e.COLOR_ATTACHMENT0+l),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&et.push(o),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,et))}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),c)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,s.__webglColorRenderbuffer[t]);let r=f.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=Ee,this.setupFrameBufferTexture=Ce,this.useMultisampledRTT=nt,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?oe(t):ae(t))}C.clear(),b.clear()}}function mv(e,t){return{convert:function(n,r=``){let i,a=Tn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var hv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,gv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_v=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new il(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ff({vertexShader:hv,fragmentShader:gv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new cc(new Cd(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vv=class extends an{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,_=new _v,v={},y=t.getContextAttributes(),b=null,S=null,C=[],w=[],T=new B,k=null,A=null,j=new wp;j.viewport=new lr;let ee=new wp;ee.viewport=new lr;let te=[j,ee],M=new om,ne=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new gi,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new gi,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new gi,C[e]=t),t.getHandSpace()};function re(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,re),r.removeEventListener(`selectstart`,re),r.removeEventListener(`selectend`,re),r.removeEventListener(`squeeze`,re),r.removeEventListener(`squeezestart`,re),r.removeEventListener(`squeezeend`,re),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,ae);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ne=null,N=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(b),p=null,f=null,u=null,r=null,S=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(T.width,T.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,re),r.addEventListener(`selectstart`,re),r.addEventListener(`selectend`,re),r.addEventListener(`squeeze`,re),r.addEventListener(`squeezestart`,re),r.addEventListener(`squeezeend`,re),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,ae),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?O:D,a=y.stencil?x:g);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),f=u.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new dr(f.textureWidth,f.textureHeight,{format:E,type:d,depthTexture:new nl(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new dr(p.framebufferWidth,p.framebufferHeight,{format:E,type:d,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ae(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function oe(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),M.near=ee.near=j.near=t,M.far=ee.far=j.far=n,(ne!==M.near||N!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),ne=M.near,N=M.far),M.layers.mask=e.layers.mask|6,j.layers.mask=M.layers.mask&-5,ee.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;oe(M,i);for(let e=0;e<a.length;e++)oe(a[e],i);M.projectionMatrix.copy(j.projectionMatrix),M.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),se(e,M,i)};function se(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ln*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)},this.getCameraTexture=function(e){return v[e]};let ce=null,le=new wm;le.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=u.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=te[n];o===void 0&&(o=new wp,o.layers.enable(n),o.viewport=new lr,te[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new il,v[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ce&&ce(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){ce=e},this.dispose=function(){}}},yv=new mr,bv=new xn;bv.set(-1,0,0,0,1,0,0,0,1);function xv(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(yv.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(bv),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,cf(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function Sv(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?L(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):L(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var Cv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),wv=null;function Tv(){return wv===null&&(wv=new dc(Cv,16,16,j,v),wv.name=`DFG_LUT`,wv.minFilter=c,wv.magFilter=c,wv.wrapS=r,wv.wrapT=r,wv.generateMipmaps=!1,wv.needsUpdate=!0),wv}var Ev=class{constructor(e={}){let{canvas:t=wt(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=d}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);_=n.getContextAttributes().alpha}else _=a;let S=h,C=new Set([te,ee,A]),w=new Set([d,g,m,x,y,b]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[]},O=null,k=null,j=[],M=[],ne=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,re=!1,ie=null,ae=null,oe=null,se=null;this._outputColorSpace=mt;let ce=0,le=0,ue=null,de=-1,fe=null,pe=new lr,me=new lr,he=null,ge=new U(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,Ce=new lr(0,0,ve,ye),we=new lr(0,0,ve,ye),Te=!1,Ee=new wc,et=new Ec,tt=!1,nt=!1,rt=new mr,it=new V,at=new lr,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},st=!1;function ct(){return ue===null?be:1}let P=n;function lt(e,n){return t.getContext(e,n)}let ut,dt,F,ft,I,pt,ht,gt,_t,vt,yt,xt,St,Ct,Tt,en,tn,rn,an,on,sn,cn,ln;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,dn,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),P===null){let t=`webgl2`;if((P=lt(t,e))===null)throw lt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}un()}catch(e){throw t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),R(`WebGLRenderer: `+e.message),e}function un(){ut=new eg(P),ut.init(),sn=new mv(P,ut),dt=new sh(P,ut,e,sn),F=new fv(P,ut),dt.reversedDepthBuffer&&p&&F.buffers.depth.setReversed(!0),ae=P.createFramebuffer(),oe=P.createFramebuffer(),se=P.createFramebuffer(),ft=new rg(P),I=new y0,pt=new pv(P,ut,F,I,dt,sn,ft),ht=new Eh(N),gt=new Tm(P),cn=new ah(P,gt),_t=new tg(P,gt,ft,cn),vt=new ag(P,_t,gt,cn,ft),rn=new ig(P,dt,pt),Tt=new ch(I),yt=new v0(N,ht,ut,dt,cn,Tt),xt=new xv(N,I),St=new C0,Ct=new rv(ut),tn=new ih(N,ht,F,vt,_,s),en=new dv(N,vt,dt),ln=new Sv(P,ft,dt,F),an=new oh(P,ut,ft),on=new ng(P,ut,ft),ft.programs=yt.programs,N.capabilities=dt,N.extensions=ut,N.properties=I,N.renderLists=St,N.shadowMap=en,N.state=F,N.info=ft}S!==1009&&(ne=new sg(S,t.width,t.height,o,r,i));let z=new vv(N,P);this.xr=z,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=ut.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ut.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){z.isPresenting?L(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ne!==null&&ne.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)R(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){L(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ne.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Ce)},this.setViewport=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),F.viewport(pe.copy(Ce).multiplyScalar(ct()).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),F.scissor(me.copy(we).multiplyScalar(ct()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){F.setScissorTest(Te=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(tn.getClearColor())},this.setClearColor=function(){tn.setClearColor(...arguments)},this.getClearAlpha=function(){return tn.getClearAlpha()},this.setClearAlpha=function(){tn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ue!==null){let t=ue.texture.format;e=C.has(t)}if(e){let e=ue.texture.type,t=w.has(e),n=tn.getClearColor(),r=tn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,P.clearBufferuiv(P.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,P.clearBufferiv(P.COLOR,0,E))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ie=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),tn.dispose(),St.dispose(),Ct.dispose(),pt.dispose(),I.dispose(),ht.dispose(),vt.dispose(),_t.dispose(),cn.dispose(),ln.dispose(),yt.dispose(),z.dispose(),z.removeEventListener(`sessionstart`,_n),z.removeEventListener(`sessionend`,B),vn.stop()};function dn(e){e.preventDefault(),Et(`WebGLRenderer: Context Lost.`),re=!0}function fn(){Et(`WebGLRenderer: Context Restored.`),re=!1;let e=ft.autoReset,t=en.enabled,n=en.autoUpdate,r=en.needsUpdate,i=en.type;un(),ft.autoReset=e,en.enabled=t,en.autoUpdate=n,en.needsUpdate=r,en.type=i}function pn(e){R(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){yt.releaseProgram(e)}),e.isShaderMaterial&&yt.releaseShaderCache(e))})(e),I.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ot);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=rr(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=_t.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;cn.setup(i,r,s,n,c);let h,g=an;if(c!==null&&(h=gt.get(c),(g=on).setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*ct()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*ct()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(ut.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?gt.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function hn(e,t,n,r){ie!==null&&e.isNodeMaterial&&ie.setObject(r,e),tt===!0&&Tt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,En(e,t,r),e.side=0,e.needsUpdate=!0,En(e,t,r),e.side=2):En(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ie!==null&&ie.renderStart(e,t,n),k=Ct.get(n),k.init(t),M.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),ie!==null&&ie.updateLights(k.state.lightsArray),nt=this.localClippingEnabled,(tt=Tt.init(this.clippingPlanes,nt))===!0&&Tt.setGlobalState(this.clippingPlanes,t),ie!==null&&en.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hn(o,n,t,e),r.add(o)}else hn(i,n,t,e),r.add(i)}}),k=M.pop(),ie!==null&&ie.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ut.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let gn=null;function _n(){vn.stop()}function B(){vn.start()}let vn=new wm;vn.setAnimationLoop(function(e){gn&&gn(e)}),typeof self<`u`&&vn.setContext(self),this.setAnimationLoop=function(e){gn=e,z.setAnimationLoop(e),e===null?vn.stop():vn.start()},z.addEventListener(`sessionstart`,_n),z.addEventListener(`sessionend`,B),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){R(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;ie!==null&&ie.renderStart(e,t);let n=z.enabled===!0&&z.isPresenting===!0,r=ne!==null&&(ue===null||n)&&ne.begin(N,ue);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),z.enabled===!0&&z.isPresenting===!0&&(ne===null||ne.isCompositing()===!1)&&(z.cameraAutoUpdate===!0&&z.updateCamera(t),t=z.getCamera()),e.isScene===!0&&e.onBeforeRender(N,e,t,ue),k=Ct.get(e,M.length),k.init(t),k.state.textureUnits=pt.getTextureUnits(),M.push(k),rt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?et.setFromArrayCamera(t):Ee.setFromProjectionMatrix(rt,bt,t.reversedDepth),nt=this.localClippingEnabled,tt=Tt.init(this.clippingPlanes,nt),O=St.get(e,j.length),O.init(),j.push(O),this.info.render.frame++,z.enabled===!0&&z.isPresenting===!0){let e=N.xr.getDepthSensingMesh();e!==null&&yn(e,t,-1/0,N.sortObjects)}yn(e,t,0,N.sortObjects),O.finish(),ie!==null&&ie.updateLights(k.state.lightsArray),N.sortObjects===!0&&O.sort(xe,Se),(st=z.enabled===!1||z.isPresenting===!1||z.hasDepthSensing()===!1)&&tn.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),tt===!0&&Tt.beginShadows();let i=k.state.shadowsArray;if(en.render(i,e,t),tt===!0&&Tt.endShadows(),(r&&ne.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xn(n,r,e,i[t]);st&&tn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bn(O,e,n,n.viewport)}}else r.length>0&&xn(n,r,e,t),st&&tn.render(e),bn(O,e,t)}ue!==null&&le===0&&(pt.updateMultisampleRenderTarget(ue),pt.updateRenderTargetMipmap(ue)),r&&ne.end(N),e.isScene===!0&&e.onAfterRender(N,e,t),cn.resetDefaultState(),de=-1,fe=null,M.pop(),M.length>0?(k=M[M.length-1],pt.setTextureUnits(k.state.textureUnits),tt===!0&&Tt.setGlobalState(N.clippingPlanes,k.state.camera)):k=null,j.pop(),O=j.length>0?j[j.length-1]:null,ie!==null&&ie.renderEnd()};function yn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?et:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&at.setFromMatrixPosition(e.matrixWorld).applyMatrix4(rt);let i=vt.update(e),a=e.material;a.visible&&O.push(e,i,a,n,at.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?et:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=vt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),at.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),at.copy(e.boundingSphere.center)),at.applyMatrix4(e.matrixWorld).applyMatrix4(rt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,at.z,s,t)}}else a.visible&&O.push(e,i,a,n,at.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yn(i[e],t,n,r)}function bn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),tt===!0&&Tt.setGlobalState(N.clippingPlanes,n),r&&F.viewport(pe.copy(r)),i.length>0&&Sn(i,t,n),a.length>0&&Sn(a,t,n),o.length>0&&Sn(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function xn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=ut.has(`EXT_color_buffer_half_float`)||ut.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new dr(1,1,{generateMipmaps:!0,type:e?v:d,minFilter:u,samples:Math.max(4,dt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Tn.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||pe;a.setSize(o.z*N.transmissionResolutionScale,o.w*N.transmissionResolutionScale);let s=N.getRenderTarget(),c=N.getActiveCubeFace(),l=N.getActiveMipmapLevel();N.setRenderTarget(a),N.getClearColor(ge),(_e=N.getClearAlpha())<1&&N.setClearColor(0xffffff,.5),N.clear(),st&&tn.render(n);let f=N.toneMapping;N.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),tt===!0&&Tt.setGlobalState(N.clippingPlanes,r),Sn(e,n,r),pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a),ut.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Cn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a))}N.setRenderTarget(s,c,l),N.setClearColor(ge,_e),p!==void 0&&(r.viewport=p),N.toneMapping=f}function Sn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Cn(o,t,n,s,l,c)}}function Cn(e,t,n,r,i,a){ie!==null&&i.isNodeMaterial&&ie.setObject(e,i),e.onBeforeRender(N,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(N,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=2):N.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(N,t,n,r,i,a)}function wn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function En(e,t,n){t.isScene!==!0&&(t=ot);let r=I.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=yt.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=yt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ht.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return nr(e,s),d}else s.uniforms=yt.getUniforms(e),ie!==null&&e.isNodeMaterial&&ie.build(e,n,s),e.onBeforeCompile(s,N),d=yt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Tt.uniform),nr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wn(k.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function er(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=En(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function tr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=g1.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function nr(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function rr(e,t,n,r,i){t.isScene!==!0&&(t=ot),pt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=ue===null?N.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:Tn.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=ht.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(h=N.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=k.state.lights;if(tt===!0&&(nt===!0||e!==fe)){let t=e===fe&&r.id===de;Tt.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Tt.numPlanes||v.numIntersection!==Tt.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wn(k.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?er(r,t,i,s,h):En(r,t,i),ie&&r.isNodeMaterial&&ie.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(F.useProgram(S.program)&&(T=w=C=!0),r.id!==de&&(de=r.id,w=!0),C||fe!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(P,`projectionMatrix`,e.projectionMatrix),E.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(P,it.setFromMatrixPosition(e.matrixWorld)),dt.logarithmicDepthBuffer&&E.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,T=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(P,`sunShadowMap`,y.state.sunShadowMap,pt),y.state.directionalShadowMap.length>0&&E.setValue(P,`directionalShadowMap`,y.state.directionalShadowMap,pt),y.state.spotShadowMap.length>0&&E.setValue(P,`spotShadowMap`,y.state.spotShadowMap,pt),y.state.pointShadowMap.length>0&&E.setValue(P,`pointShadowMap`,y.state.pointShadowMap,pt)),i.isSkinnedMesh){E.setOptional(P,i,`bindMatrix`),E.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(P,`boneTexture`,e.boneTexture,pt))}i.isBatchedMesh&&(E.setOptional(P,i,`batchingTexture`),E.setValue(P,`batchingTexture`,i._matricesTexture,pt),E.setOptional(P,i,`batchingIdTexture`),E.setValue(P,`batchingIdTexture`,i._indirectTexture,pt),E.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(P,`batchingColorTexture`,i._colorsTexture,pt));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&rn.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=Tv()),w){if(E.setValue(P,`toneMappingExposure`,N.toneMappingExposure),v.needsLights&&ir(O,T),a&&r.fog===!0&&xt.refreshFogUniforms(O,a),xt.refreshMaterialUniforms(O,r,be,ye,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of k.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}g1.upload(P,tr(v),O,pt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(g1.upload(P,tr(v),O,pt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(P,`center`,i.center),E.setValue(P,`modelViewMatrix`,i.modelViewMatrix),E.setValue(P,`normalMatrix`,i.normalMatrix),E.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ln.update(n,S),ln.bind(n,S)}}return S}function ir(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return ue},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ue=e,ce=t,le=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest,F.viewport(pe),F.scissor(me),F.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)pt.setupRenderTarget(e);else if(o.__hasExternalTextures)pt.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);pt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&pt.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest}else pe.copy(Ce).multiplyScalar(be).floor(),me.copy(we).multiplyScalar(be).floor(),he=Te;if(n!==0&&(r=ae),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(pe),F.scissor(me),F.setScissorTest(he),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}de=-1};function ar(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=dt.textureFormatReadable(e.format),t.__typeReadable=dt.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){F.bindFramebuffer(P.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=ar(o);if(u.__formatReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,sn.convert(c),sn.convert(l),a)}finally{let e=ue===null?null:I.get(ue).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(P.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let d=ar(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,sn.convert(l),sn.convert(u),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);let p=ue===null?null:I.get(ue).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,p);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await nn(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(f),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;pt.setTexture2D(e,0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=sn.convert(t.format),_=sn.convert(t.type),v;t.isData3DTexture?(pt.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(pt.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(pt.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,oe),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&pt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?pt.setTextureCube(e,0):e.isData3DTexture?pt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?pt.setTexture2DArray(e,0):pt.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){ce=0,le=0,ue=null,F.reset(),cn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return bt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tn._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tn._getUnpackColorSpace()}},ey={type:`change`},ty={type:`start`},ny={type:`end`},ry=new Ss,iy=new Eo,ay=Math.cos(70*_n.DEG2RAD),oy=new V,sy=2*Math.PI,cy={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ly=1e-6,uy=class extends xm{constructor(n,r=null){super(n,r),this.state=cy.NONE,this.target=new V,this.cursor=new V,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:e.ROTATE,MIDDLE:e.DOLLY,RIGHT:e.PAN},this.touches={ONE:t.ROTATE,TWO:t.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new V,this._lastQuaternion=new vn,this._lastTargetPosition=new V,this._quat=new vn().setFromUnitVectors(n.up,new V(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new bm,this._sphericalDelta=new bm,this._scale=1,this._panOffset=new V,this._rotateStart=new B,this._rotateEnd=new B,this._rotateDelta=new B,this._panStart=new B,this._panEnd=new B,this._panDelta=new B,this._dollyStart=new B,this._dollyEnd=new B,this._dollyDelta=new B,this._dollyDirection=new V,this._mouse=new B,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=fy.bind(this),this._onPointerDown=dy.bind(this),this._onPointerUp=py.bind(this),this._onContextMenu=by.bind(this),this._onMouseWheel=gy.bind(this),this._onKeyDown=_y.bind(this),this._onTouchStart=vy.bind(this),this._onTouchMove=yy.bind(this),this._onMouseDown=my.bind(this),this._onMouseMove=hy.bind(this),this._interceptControlDown=xy.bind(this),this._interceptControlUp=Sy.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=cy.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this.domElement.style.cursor=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ey),this.update(),this.state=cy.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;oy.copy(t).sub(this.target),oy.applyQuaternion(this._quat),this._spherical.setFromVector3(oy),this.autoRotate&&this.state===cy.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=sy:n>Math.PI&&(n-=sy),r<-Math.PI?r+=sy:r>Math.PI&&(r-=sy),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(oy.setFromSpherical(this._spherical),oy.applyQuaternion(this._quatInverse),t.copy(this.target).add(oy),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=oy.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new V(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new V(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=oy.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(ry.origin.copy(this.object.position),ry.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ry.direction))<ay?this.object.lookAt(this.target):(iy.setFromNormalAndCoplanarPoint(this.object.up,this.target),ry.intersectPlane(iy,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>ly||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ly||this._lastTargetPosition.distanceToSquared(this.target)>ly?(this.dispatchEvent(ey),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?sy/60/60*this.autoRotateSpeed:sy/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){oy.setFromMatrixColumn(t,0),oy.multiplyScalar(-e),this._panOffset.add(oy)}_panUp(e,t){this.screenSpacePanning===!0?oy.setFromMatrixColumn(t,1):(oy.setFromMatrixColumn(t,0),oy.crossVectors(this.object.up,oy)),oy.multiplyScalar(e),this._panOffset.add(oy)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;oy.copy(r).sub(this.target);let i=oy.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(sy*this._rotateDelta.x/t.clientHeight),this._rotateUp(sy*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(sy*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-sy*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(sy*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-sy*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(sy*this._rotateDelta.x/t.clientHeight),this._rotateUp(sy*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new B,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function dy(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function fy(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function py(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(ny),this.state=cy.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function my(t){let n;switch(t.button){case 0:n=this.mouseButtons.LEFT;break;case 1:n=this.mouseButtons.MIDDLE;break;case 2:n=this.mouseButtons.RIGHT;break;default:n=-1}switch(n){case e.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=cy.DOLLY;break;case e.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=cy.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=cy.ROTATE}break;case e.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=cy.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=cy.PAN}break;default:this.state=cy.NONE}this.state!==cy.NONE&&this.dispatchEvent(ty)}function hy(e){switch(this.state){case cy.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case cy.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case cy.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function gy(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===cy.NONE&&(e.preventDefault(),this.dispatchEvent(ty),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(ny))}function _y(e){this.enabled!==!1&&this._handleKeyDown(e)}function vy(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case t.ROTATE:if(this.enableRotate===!1){this.state=cy.NONE;break}this._handleTouchStartRotate(e),this.state=cy.TOUCH_ROTATE;break;case t.PAN:if(this.enablePan===!1){this.state=cy.NONE;break}this._handleTouchStartPan(e),this.state=cy.TOUCH_PAN;break;default:this.state=cy.NONE}break;case 2:switch(this.touches.TWO){case t.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=cy.TOUCH_DOLLY_PAN;break;case t.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=cy.TOUCH_DOLLY_ROTATE;break;default:this.state=cy.NONE}break;default:this.state=cy.NONE}this.state!==cy.NONE&&this.dispatchEvent(ty)}function yy(e){switch(this._trackPointer(e),this.state){case cy.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case cy.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case cy.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case cy.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=cy.NONE}}function by(e){this.enabled!==!1&&e.preventDefault()}function xy(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function Sy(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var Cy=class extends Ci{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new al;e.deleteAttribute(`uv`);let t=new mf({side:1}),n=new mf,r=new Ep(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new cc(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new bc(e,n,6),o=new mi;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new cc(e,wy(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new cc(e,wy(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new cc(e,wy(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new cc(e,wy(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new cc(e,wy(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new cc(e,wy(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function wy(e){return new hf({color:0,emissive:0xffffff,emissiveIntensity:e})}var Ty=[`Reservoir`,`Drilling`,`Production`,`Separation`,`Transport`,`Refinery`,`Conversion and blending`,`Distribution`,`Car`],Ey=[18,26,21,14,18,24,20,16,22];Ey.reduce((e,t)=>e+t,0);var e2=-21.4,t2=[-2.216,-23.152,0],n2=201.5,r2=-10.5,i2=[16,10,4,-2,-8,-14],a2=[[149.4,5.9,-3],[153,5.9,-3],[153,5.45,-3],[150.9,5.45,-3],[150.9,4.4,-3],[153.5,4.4,-3],[153.5,3.7,-3],[150.6,3.7,-3],[150.6,3,-3],[153.5,3,-3],[153.5,2.3,-3],[155.4,2.3,-3]],o2=[160.6,0,-2.8],s2=[177,179.9,182.8],c2=[234.75,.31,-2.5],l2=.57,u2=(e,t)=>[c2[0]+e*l2,c2[1]+t*l2,-2.47],d2=e=>Math.PI*(K(8.44,8.52,e)+K(8.52,8.59,e)+K(8.61,8.74,e)+K(8.74,8.8,e)+24*h2((e-8.8)/.2)),G={shoe:7,deep:24.4,r1:.62,r2:.42,packer:20.3,tail:21.1,perfs:[21.8,22.3,22.8,23.3,23.8],reach:1.45},f2=-24.9,p2=[t2,[-2.174,-23.116,0],[-2.15,-23.116,0],[-2.072,-23.086,0],[-2.036,-23.044,0],[-2.024,-22.984,0],[-2,-22.96,0],[-1.952,-22.942,0],[-1.88,-22.864,0],[-1.844,-22.864,0],[-1.748,-22.906,0],[-1.712,-22.906,0],[-1.64,-22.81,0],[-1.556,-22.786,0],[-1.52,-22.786,0]],m2=(e,t,n)=>e+(t-e)*n,h2=e=>Math.max(0,Math.min(1,e)),K=(e,t,n)=>{let r=h2((n-e)/(t-e));return r*r*(3-2*r)},g2=e=>e<1.31?.3+(G.shoe-.3)*v2(1.13,1.3,e):e<1.43?G.shoe-9*K(1.31,1.345,e):e<1.48?-2+9*K(1.43,1.48,e):e<1.76?G.shoe+(G.deep-G.shoe)*v2(1.48,1.75,e):G.deep-27*K(1.76,1.81,e),_2=e=>e<1.1?0:e<1.31?g2(e):e<1.48?G.shoe:e<1.75?g2(e):G.deep,v2=(e,t,n)=>h2((n-e)/(t-e)),y2=e=>m2(93,120,K(4.62,4.9,e)),b2=e=>m2(n2,224,K(7.32,7.6,e)),x2=e=>34*h2((e-8.8)/.2)**2,S2=e=>{let t=0;for(let n=1;n<=e;n++)t+=Math.hypot(p2[n][0]-p2[n-1][0],p2[n][1]-p2[n-1][1]);return t},C2=[{u:0,v:[-5.4,-31.4,0]},{u:.34,v:[-5.4,-31.4,0]},{u:.48,v:[-4.3,-25.6,0]},{u:.62,v:t2},...p2.map((e,t,n)=>({u:2.36+.1*S2(t)/S2(n.length-1),v:e})),{u:2.49,v:[-.5,-22.8,0]},{u:2.52,v:[-.1,-22.62,0]},{u:2.56,v:[0,-21.4,0]},{u:2.8,v:[0,1.62,0]},{u:2.85,v:[1.24,1.62,0]},{u:2.89,v:[1.24,.45,0]},{u:2.93,v:[2.4,.45,-.6]},{u:3.1,v:[12.6,.45,-2.6]},{u:3.16,v:[12.6,2.9,-2.6]},{u:3.24,v:[14.2,2.9,-2.6]},{u:3.32,v:[14.9,2.35,-2.5]},{u:3.6,v:[19.15,2.42,-2.5]},{u:3.63,v:[19.5,2.47,-2.5]},{u:3.65,v:[19.62,2.2,-2.5]},{u:3.67,v:[19.66,1.7,-2.5]},{u:3.72,v:[20.4,1.4,-2.5]},{u:3.78,v:[20.6,.45,-2.5]},{u:3.95,v:[30,.45,-2.6]},{u:4.06,v:[38.9,.45,-2.6]},{u:4.075,v:[39.6,.45,-1.6]},{u:4.095,v:[41,.45,-1.6]},{u:4.105,v:[41,.95,-1.6]},{u:4.12,v:[41,.95,-2.5]},{u:4.13,v:[40.75,.62,-2.55]},{u:4.137,v:[40.42,.9,-2.55]},{u:4.143,v:[40.56,1.35,-2.55]},{u:4.15,v:[41,1.55,-2.55]},{u:4.17,v:[42.6,1.53,-2.55]},{u:4.185,v:[43.4,.45,-2.6]},{u:4.27,v:[58.6,.45,-2.6]},{u:4.29,v:[59.4,.45,-5.5]},{u:4.32,v:[61.6,.6,-5.5]},{u:4.36,v:[62.6,1.5,-5.5]},{u:4.4,v:[65.2,.45,-5.5]},{u:4.42,v:[66.6,.45,-2.6]},{u:4.49,v:[77.6,.45,-2.6]},{u:4.492,v:[78,.45,-2.6]},{u:4.5,v:[79.4,.95,-2.6]},{u:4.55,v:[93,.95,-2.6]},{u:4.565,v:[93,3.2,-2.6]},{u:4.585,v:[93,3,-5]},{u:4.6,v:[93,1.4,-5.2]},{u:4.62,v:[93,0,-4.6]},{u:4.9,v:[120,0,-4.6]},{u:4.92,v:[120,1.4,-5.2]},{u:4.935,v:[120,3,-5]},{u:4.95,v:[120,3.2,-2.6]},{u:4.965,v:[120,.95,-2.6]},{u:5.03,v:[133.6,.95,-2.6]},{u:5.045,v:[135.4,.45,-2.6]},{u:5.09,v:[143,.45,-2.55]},{u:5.11,v:[143,1.72,-2.55]},{u:5.13,v:[144,1.76,-2.55]},{u:5.18,v:[146.4,2.75,-2.55]},{u:5.2,v:[146.6,3.8,-2.6]},{u:5.215,v:[148.2,3.8,-3]},{u:5.23,v:[148.8,5.9,-3]},...a2.map((e,t)=>({u:5.24+.012*t,v:e})),{u:5.39,v:[156.8,2.3,-3]},{u:5.41,v:[156.8,4.1,-2.8]},{u:5.45,v:[159.2,4.1,-2.7]},{u:5.49,v:[160.4,4.4,-2.7]},{u:5.74,v:[160.6,16,-2.7]},{u:5.76,v:[160.6,17.2,-2.8]},{u:5.79,v:[164.6,17.2,-5.4]},{u:5.815,v:[164.6,11.4,-5.4]},{u:5.822,v:[166.2,11.4,-5.4]},{u:5.832,v:[166.2,9.6,-5.4]},{u:5.836,v:[165.6,9.6,-5.4]},{u:5.845,v:[165.6,8.4,-5.4]},{u:5.85,v:[166.2,8.4,-5.4]},{u:5.87,v:[166.2,5.2,-5.4]},{u:5.9,v:[168.4,5.2,-2.7]},{u:5.96,v:[168.9,1.2,-2.7]},{u:5.968,v:[168.9,.5,-2.7]},{u:5.984,v:[170.6,.5,-2.7]},{u:6.02,v:[170.6,6.5,-2.7]},{u:6.05,v:[172,6.5,-2.7]},{u:6.2,v:[172,1.2,-2.7]},{u:6.212,v:[172,.5,-2.7]},{u:6.25,v:[174.7,.5,-2.7]},...s2.flatMap((e,t)=>[{u:6.27+.11*t,v:[e-1.4,.6,-6.2]},{u:6.285+.11*t,v:[e-1.4,3.3,-6.2]},{u:6.29+.11*t,v:[e-.85,3.8,-5.8]},{u:6.304+.11*t,v:[e-.85,6.3,-5.4]},{u:6.312+.11*t,v:[e,6.3,-4.4]},{u:6.32+.11*t,v:[e,6.3,-2.7]},{u:6.365+.11*t,v:[e,.5,-2.7]}]),{u:6.64,v:[185.2,.6,-2.6]},{u:6.72,v:[187,.6,-2.6]},{u:6.76,v:[188.4,.7,-3.1]},{u:6.86,v:[189.6,1.6,-3.1]},{u:6.93,v:[191.2,.5,-3.1]},{u:6.96,v:[192.2,.45,-3.1]},{u:7,v:[194,.45,-5.6]},{u:7.06,v:[195.6,1.2,-6]},{u:7.1,v:[198.4,.45,-6]},{u:7.13,v:[199.2,.45,-5.2]},{u:7.16,v:[199.2,4.3,-5.2]},{u:7.19,v:[199.2,4.3,-.9]},{u:7.21,v:[200.9,4.3,-.9]},{u:7.24,v:[200.9,.62,-.92]},{u:7.248,v:[200.9,.5,-1.8]},{u:7.26,v:[200.9,.72,-2.3]},{u:7.3,v:[200.6,1.5,-2.6]},{u:7.32,v:[200.6,1.5,-2.6]},{u:7.6,v:[223.1,1.5,-2.6]},{u:7.63,v:[223.4,.72,-2.3]},{u:7.66,v:[224.3,.1,-1.1]},{u:7.7,v:[224.3,-2.75,-1.1]},{u:7.8,v:[227.9,-2.7,-1.1]},{u:7.85,v:[227.9,-.35,-1.1]},{u:7.88,v:[229.9,-.3,-1.6]},{u:7.92,v:[230.1,1.6,-1.6]},{u:7.93,v:[230.4,1.7,-1.5]},{u:7.96,v:[230.7,.55,-1.5]},{u:7.985,v:[231.25,.95,-1.72]},{u:8,v:[231.55,.9,-1.9]},{u:8.05,v:[231.68,.58,-2.4]},{u:8.08,v:[231.8,.46,-2.45]},{u:8.18,v:[232.16,.42,-2.45]},{u:8.21,v:[232.16,.64,-2.45]},{u:8.24,v:[232.45,.64,-2.45]},{u:8.26,v:[232.5,.24,-2.45]},{u:8.37,v:[234.1,.24,-2.45]},{u:8.4,v:[234.2,.76,-2.45]},{u:8.42,v:[234.5,.76,-2.45]},{u:8.43,v:u2(-.34,.77)},{u:8.455,v:u2(-.19,.665)},{u:8.52,v:u2(-.02,.54)},{u:8.59,v:u2(0,.665)},{u:9,v:u2(0,.665)}];function w2(e,t,n=!1){if(t<=e[0].u)return[...e[0].v];for(let r=1;r<e.length;r++)if(t<=e[r].u){let i=e[r-1],a=e[r],o=(t-i.u)/(a.u-i.u||1),s=n?o*o*(3-2*o):o;return[m2(i.v[0],a.v[0],s),m2(i.v[1],a.v[1],s),m2(i.v[2],a.v[2],s)]}return[...e[e.length-1].v]}var T2=e=>{let t=w2(C2,e);return e>8.8&&(t[0]+=x2(e)),t},E2={pos:[118,78,232],look:[121,-8,-6]},e4=[{u:0,...E2},{u:.09,...E2},{u:.36,pos:[3,-15,34],look:[-1,-25,0]},{u:.6,pos:[0,-18,24],look:[-1.6,-23.6,0]},{u:.76,pos:[-2,-22.75,3.2],look:[-2.2,-23.12,0]},{u:1,pos:[-1.95,-22.9,2.3],look:[-2.15,-23.1,0]},{u:1.12,pos:[13,6.2,25],look:[-1.6,5,0]},{u:1.2,pos:[6.5,.6,14],look:[-.2,-1.6,0]},{u:1.31,pos:[4,-3.4,10.5],look:[0,-4.6,0]},{u:1.42,pos:[4.6,1.3,10.5],look:[0,-.3,0]},{u:1.51,pos:[3.4,-5.6,9],look:[0,-7,0]},{u:1.6,pos:[3,-11,9],look:[0,-12.7,0]},{u:1.74,pos:[2.2,-22,6],look:[0,-23.3,0]},{u:1.9,pos:[2.2,-20.6,5.8],look:[0,-21.9,0]},{u:1.95,pos:[2.2,-19.4,5.8],look:[0,-20.6,0]},{u:2.04,pos:[9,4.6,17],look:[.2,2.6,0]},{u:2.14,pos:[5.4,3.2,10],look:[.4,1.3,0]},{u:2.23,pos:[1.2,-21.4,5.4],look:[-.4,-22.5,0]},{u:2.36,pos:[-.9,-22.2,3.6],look:[-1.5,-22.8,0]},{u:2.5,pos:[.3,-21.8,4.2],look:[-.4,-22.4,0]},{u:2.56,pos:[1.4,-20.2,5],look:[0,-21.3,0]},{u:2.74,pos:[2.8,-2.2,7],look:[.1,-3.6,0]},{u:2.81,pos:[3.2,2.9,6.4],look:[.6,1.3,0]},{u:3,pos:[10,5,13],look:[8,1,-2]},{u:3.22,pos:[16.4,3.7,6.4],look:[16.9,1.85,-2.6]},{u:3.7,pos:[19.2,3.5,5.6],look:[18.6,1.7,-2.6]},{u:3.9,pos:[28,7,16],look:[31,1,-3]},{u:4.08,pos:[42.4,2.9,5],look:[41.4,.8,-2.8]},{u:4.17,pos:[43.8,3,5.6],look:[42.2,.8,-2.8]},{u:4.34,pos:[65,6.6,13],look:[64.8,1.2,-5]},{u:4.55,pos:[90,6.4,18],look:[92.4,.6,-4.4]},{u:4.76,pos:[104,9,27],look:[107,-.2,-4]},{u:4.95,pos:[126,7.5,19],look:[126,.8,-3.6]},{u:5.1,pos:[145,3.9,6.4],look:[145,1.75,-2.6]},{u:5.2,pos:[147,4.4,8],look:[147.4,2.6,-2.8]},{u:5.33,pos:[153,4.8,9.4],look:[153,3.4,-3]},{u:5.5,pos:[161.6,6,13],look:[160.9,4.6,-3]},{u:5.68,pos:[163.6,10,20],look:[161.9,8.8,-3]},{u:5.8,pos:[166,12,20],look:[163.4,10.4,-4]},{u:5.93,pos:[169,6.4,12],look:[167.8,4.8,-3.4]},{u:6.12,pos:[173,4.8,8.4],look:[172.4,3,-3]},{u:6.28,pos:[177.6,7,13],look:[178,3,-4]},{u:6.5,pos:[182,7,13],look:[181,3,-4]},{u:6.72,pos:[187.8,3.8,7],look:[187.6,1.3,-3]},{u:6.88,pos:[190.4,4,8],look:[189.6,1.4,-3.2]},{u:7.02,pos:[197,6.6,14],look:[197,1.6,-4]},{u:7.24,pos:[203.4,3.8,9.4],look:[201.6,1.5,-2.6]},{u:7.46,pos:[213,5,14],look:[213,1,-3]},{u:7.64,pos:[225.8,2.6,10.4],look:[225.4,-.5,-1.4]},{u:7.78,pos:[227,.8,8.6],look:[226.6,-1.2,-1.2]},{u:7.92,pos:[231.2,2.3,6.6],look:[231,.7,-1.9]},{u:8.04,pos:[232.2,1.9,4.2],look:[232.2,.65,-2.2]},{u:8.24,pos:[233,1.45,1.7],look:[233,.55,-2.5]},{u:8.4,pos:[234.92,.86,-.75],look:[234.75,.52,-2.5]},{u:8.76,pos:[234.98,.82,-.95],look:[234.78,.52,-2.5]},{u:8.88,pos:[239,3.4,9],look:[238.4,.8,-2.4]},{u:9,pos:[250,7,22],look:[257,1,-3]}];function t4(e,t){let n=e.map(e=>e.u),r=e.map(t),i=n.length,a=r.slice(1).map((e,t)=>(e-r[t])/(n[t+1]-n[t])),o=r.map(()=>0);for(let e=1;e<i-1;e++)o[e]=a[e-1]*a[e]<=0?0:3*(n[e+1]-n[e-1])/((2*(n[e+1]-n[e])+n[e]-n[e-1])/a[e-1]+(n[e+1]-n[e]+2*(n[e]-n[e-1]))/a[e]);return e=>{if(e<=n[0])return r[0];if(e>=n[i-1])return r[i-1];let t=0;for(;e>n[t+1];)t++;let a=n[t+1]-n[t],s=(e-n[t])/a,c=s*s,l=c*s;return(2*l-3*c+1)*r[t]+(l-2*c+s)*a*o[t]+(-2*l+3*c)*r[t+1]+(l-c)*a*o[t+1]}}function n4(e){let t=[0,1,2].map(t=>t4(e,e=>e.pos[t])),n=[0,1,2].map(t=>t4(e,e=>e.look[t]));return e=>({pos:t.map(t=>t(e)),look:n.map(t=>t(e))})}n4(e4);var r4=[.88,1.62,2.84,3.55,4.55,5.62,6.46,7.72,8.66],i4=[{u:0,text:`This is the whole route: from rock deep underground to a car engine.`},{u:.28,text:`Buried deep, the source rock warms up. Some of the remains of tiny sea life in it turn into oil.`},{u:.45,text:`Oil is lighter than water, so it rises until the cap rock stops it.`},{u:.7,text:`It sits in tiny pores between sand grains, not in an underground lake.`},{u:1.03,text:`A rig turns a long steel pipe with a drill bit at its end.`},{u:1.17,text:`Mud goes down inside the pipe and comes back up around it, carrying the rock chips.`},{u:1.315,text:`Surface casing, a wide steel pipe, is cemented in. It protects fresh water near the surface.`},{u:1.4,text:`Large valves go on top: the blowout preventer. It can shut the well in.`},{u:1.49,text:`A smaller bit goes through the casing and drills on, down into the reservoir.`},{u:1.77,text:`A longer, narrower casing is cemented in, so the hole stays open and sealed.`},{u:1.895,text:`A thinner pipe goes inside: the tubing. The oil will travel up through it.`},{u:2,text:`The rig moves on. A set of valves, the Christmas tree, now controls the well.`},{u:2.2,text:`Small charges, lowered on a cable through the tubing, shoot holes into the rock: perforations.`},{u:2.36,text:`The pressure in the rock pushes the oil through the pores into the well.`},{u:2.56,text:`The oil rises up the tubing to the surface.`},{u:2.8,text:`The tree’s valves open or shut the well. The choke sets how fast it flows.`},{u:3,text:`What comes up is a mix of oil, gas and water.`},{u:3.22,text:`The mix slows down in the separator. Gas rises and water sinks.`},{u:3.5,text:`The oil floats on the water, spills over a wall and leaves on its own.`},{u:3.84,text:`A pipeline carries the oil away.`},{u:4.03,text:`Pumps keep it moving. A spinning wheel throws the oil outward and raises its pressure.`},{u:4.24,text:`Tanks hold it until a ship is ready. The roof floats on the oil, so little vapour escapes.`},{u:4.48,text:`At the terminal, loading arms fill a crude oil tanker.`},{u:4.66,text:`The tanker takes the crude oil across the sea.`},{u:5,text:`At the refinery, water washes the salt out. An electric field helps the water settle.`},{u:5.21,text:`A furnace heats the oil until much of it turns to vapour.`},{u:5.45,text:`In the tall column the vapour rises and cools. Each part turns liquid at its own height.`},{u:5.56,text:`The parcel splits here. Only part of each barrel becomes gasoline.`},{u:5.82,text:`The lightest part leaves at the top and is cooled to a liquid. Then the LPG is taken out.`},{u:5.97,text:`We follow the rest, the naphtha. With hydrogen, a catalyst takes its sulphur out.`},{u:6.25,text:`The reformer rearranges its molecules to raise the octane. Heaters keep it hot on the way.`},{u:6.6,text:`Then it is blended with other streams into gasoline.`},{u:6.95,text:`A depot stores the gasoline and fills road tankers.`},{u:7.32,text:`The road tanker drives to a filling station.`},{u:7.6,text:`It empties into a tank under the ground.`},{u:7.79,text:`A pump in the tank pushes the gasoline up to the nozzle.`},{u:8.02,text:`Now it is in the car’s fuel tank.`},{u:8.2,text:`A small pump sends it along the fuel line to the engine.`},{u:8.41,text:`The injector sprays it into the cylinder, where it mixes with air.`},{u:8.52,text:`The piston squeezes the mix, and a spark lights it.`},{u:8.62,text:`It burns and pushes the piston down. That turns the crankshaft.`},{u:8.735,text:`Then the piston pushes the burnt gas out, and the cycle starts again.`},{u:8.86,text:`And the car drives away: from the drill to the car.`}],a4=(e,t)=>{let n=e[0].text;for(let r of e)t>=r.u&&(n=r.text);return n},o4=[{text:`Cap rock`,at:[5.5,-20.9,0],from:.3,to:.7,note:`cap`},{text:`Reservoir rock`,at:[-8.2,-24.6,0],from:.3,to:.7,note:`reservoir`},{text:`Source rock`,at:[5.5,-31.4,0],from:.24,to:.66,note:`source`},{text:`Water below the oil`,at:[9.6,-25.6,0],from:.56,to:.69,water:!0,note:`contact`},{text:`Sand grain`,at:[-2.5,-22.86,0],from:.78,to:1.02,note:`pore`},{text:`Water film`,at:[-2.42,-23.4,0],from:.8,to:1.02,water:!0,note:`film`},{text:`Derrick`,at:[.9,9.6,0],from:1.05,to:1.17,note:`derrick`},{text:`Mud tanks`,at:[-7.4,1.5,-3],from:1.07,to:1.16,note:`mud`},{text:`Fresh water layer`,at:[1.6,-3.4,0],from:1.2,to:1.38,water:!0},{text:`Mud goes down`,at:[.02,-1.9,0],from:1.2,to:1.3,water:!0,note:`mud`},{text:`Mud and rock chips rise`,at:[.42,-4.6,0],from:1.23,to:1.31,water:!0,note:`mud`},{text:`Surface casing`,at:[.5,-4.4,0],from:1.36,to:1.54,note:`casing`},{text:`Blowout preventer`,at:[.42,.95,.1],from:1.375,to:1.45,note:`bop`},{text:`Drill pipe`,at:[.1,0,0],bit:3.75,from:1.55,to:1.65,note:`pipe`},{text:`Annulus: the gap around the pipe`,at:[.3,0,0],bit:1.9,from:1.55,to:1.7,water:!0,note:`mud`},{text:`Drill collar`,at:[.18,-22.2,0],from:1.735,to:1.758,note:`collar`},{text:`Bit`,at:[.2,0,.3],bit:.35,from:1.735,to:1.762,note:`bit`},{text:`Casing`,at:[.32,-21.3,0],from:1.835,to:1.99,note:`casing`},{text:`Cement`,at:[.39,-22.5,0],from:1.86,to:1.99,note:`cement`},{text:`Tubing`,at:[.13,-19.9,0],from:1.915,to:1.98,note:`tubing`},{text:`Christmas tree`,at:[.35,2.1,0],from:2.03,to:2.18,note:`tree`},{text:`Packer`,at:[.25,-20.3,0],from:1.935,to:1.98,note:`packer`},{text:`Packer`,at:[.25,-20.3,0],from:2.21,to:2.33,note:`packer`},{text:`Perforations`,at:[-.95,-22.3,0],from:2.26,to:2.5,note:`perforations`},{text:`Grains drawn far larger than real`,at:[-2.3,-22.3,0],from:2.2,to:2.55,note:`pore`},{text:`Tubing`,at:[.12,-17,0],from:2.57,to:2.66,note:`tubing`},{text:`Christmas tree`,at:[.2,2.5,0],from:2.75,to:2.97,note:`tree`},{text:`Choke`,at:[1.36,1.86,.1],from:2.79,to:2.95,note:`choke`},{text:`Gas`,at:[17.4,2.95,-2.6],from:3.2,to:3.82,note:`separator`},{text:`Oil`,at:[17,2.12,-2.6],from:3.2,to:3.82,note:`separator`},{text:`Water`,at:[16.4,1.4,-2.6],from:3.2,to:3.82,water:!0,note:`separator`},{text:`Weir`,at:[19.45,1.6,-2.5],from:3.4,to:3.82,note:`weir`},{text:`Mist extractor`,at:[20.7,3,-2.6],from:3.3,to:3.82,note:`mist`},{text:`Pipeline`,at:[33,.6,-2.6],from:3.86,to:4.02,note:`pipeline`},{text:`Impeller`,at:[41.2,.8,-2.5],from:4.05,to:4.2,note:`pump`},{text:`Electric motor`,at:[41.1,1.6,-4.4],from:4.05,to:4.2,note:`pump`},{text:`Floating roof`,at:[63.4,2.5,-5.6],from:4.26,to:4.45,note:`tank`},{text:`Loading arms`,at:[93.9,3.3,-3.4],from:4.49,to:4.63,note:`arms`},{text:`Crude oil tanker`,at:[88,1.1,-4],from:4.5,to:4.62,note:`ship`},{text:`Desalter`,at:[144.4,3,-2.8],from:5.03,to:5.2,note:`desalter`},{text:`Electric grids`,at:[145.6,2.4,-2.6],from:5.05,to:5.2,note:`desalter`},{text:`Salty water`,at:[144.6,1.3,-2.6],from:5.05,to:5.2,water:!0,note:`desalter`},{text:`Heat exchangers`,at:[148.4,4.4,-3.4],from:5.17,to:5.27,note:`exchanger`},{text:`Furnace`,at:[154.2,4.9,-3],from:5.22,to:5.44,note:`furnace`},{text:`Burners`,at:[153.2,1.1,-3.4],from:5.24,to:5.42,note:`furnace`},{text:`Trays`,at:[159.2,6.2,-2.8],from:5.47,to:5.74,note:`column`},{text:`Kerosene`,at:[161.2,9.35,-2.8],from:5.62,to:5.84,note:`cuts`},{text:`Diesel`,at:[161.2,7.6,-2.8],from:5.56,to:5.84,note:`cuts`},{text:`Residue`,at:[162.4,1,-2.8],from:5.48,to:5.62,note:`cuts`},{text:`Condenser`,at:[165.6,11.8,-5.4],from:5.74,to:5.88,note:`condenser`},{text:`Stabiliser`,at:[169.35,5.6,-2.8],from:5.84,to:5.99,note:`stabiliser`},{text:`LPG`,at:[168.95,9.4,-2.8],from:5.84,to:5.99,note:`cuts`},{text:`Naphtha: goes here`,at:[169.2,1.3,-2.8],from:5.88,to:5.99,note:`cuts`},{text:`Hydrotreater`,at:[172.8,5.8,-2.8],from:6.02,to:6.26,note:`hydrotreater`},{text:`Hydrogen`,at:[171,7.2,-2.9],from:6.03,to:6.24,water:!0,note:`hydrotreater`},{text:`Catalyst`,at:[172.5,2.7,-2.7],from:6.06,to:6.24,note:`catalyst`},{text:`Reformer`,at:[s2[1]+.7,5,-2.8],from:6.28,to:6.62,note:`reformer`},{text:`Heaters`,at:[s2[2]-1,6.9,-6.2],from:6.28,to:6.6,note:`reformer`},{text:`Other streams`,at:[186.2,1.9,-4.4],from:6.63,to:6.86,note:`blend`},{text:`Gasoline`,at:[189.8,1.1,-3.1],from:6.76,to:6.97,note:`blend`},{text:`Product depot`,at:[195.6,3.4,-6],from:6.99,to:7.16,note:`depot`},{text:`Road tanker`,at:[201.9,2.2,-2.6],from:7.15,to:7.32,note:`truck`},{text:`Underground tank`,at:[225.4,-1.3,-1.2],from:7.6,to:7.88,note:`ust`},{text:`Pump`,at:[228,-2.4,-1.1],from:7.7,to:7.88,note:`ust`},{text:`Dispenser`,at:[230.2,1.7,-1.5],from:7.84,to:8.02,note:`dispenser`},{text:`Fuel tank`,at:[231.7,.66,-2.4],from:8.08,to:8.3,note:`fueltank`},{text:`Fuel line`,at:[233.2,.24,-2.45],from:8.18,to:8.4,note:`fueltank`},{text:`Injector`,at:[234.33,.83,-2.47],from:8.4,to:8.56,note:`injector`},{text:`Spark plug`,at:[234.76,.85,-2.47],from:8.5,to:8.72,note:`spark`},{text:`Piston`,at:[234.85,.54,-2.47],from:8.44,to:8.8,note:`piston`},{text:`Crankshaft`,at:[234.82,.31,-2.47],from:8.56,to:8.8,note:`piston`}],s4=[[`cap`,[-16,-21.6,-.1],[16,-19.2,0],.3,.72],[`reservoir`,[-14,-25,-.1],[14,-21.6,0],.3,.68],[`source`,[-14,-34,-.1],[14,-29.2,0],.24,.68],[`pore`,[-6,-25,-.1],[4,-21.4,0],.76,1.02],[`derrick`,[-1.2,2.4,-1.2],[1.2,13.6,1.2],1.03,2.06],[`mud`,[-13,0,-4.8],[-4,2,-2.4],1.03,2.03],[`bop`,[-1.1,.4,-.5],[1.1,1.7,.6],1.39,1.97],[`mud`,[-.4,-24,-.3],[.4,0,.01],1.16,1.76],[`pipe`,[-.13,-2,0],[.13,0,.05],1.27,1.31],[`pipe`,[-.13,-4.5,0],[.13,0,.05],1.5,1.7],[`casing`,[-.5,-6.8,-.4],[.5,0,.02],1.36,1.52],[`collar`,[-.2,-23.8,0],[.2,-21,.05],1.735,1.76],[`bit`,[-.45,-24.6,0],[.45,-23.7,.45],1.735,1.76],[`cement`,[-.43,-24.4,-.4],[.43,-6,0],1.88,2.5],[`casing`,[-.33,-24.4,-.3],[.33,-7,.01],1.84,2.5],[`tubing`,[-.15,-21,-.1],[.15,0,.02],1.95,2.72],[`packer`,[-.3,-21,-.2],[.3,-20.2,.03],1.96,2.5],[`perforations`,[-1.45,-23.95,-.1],[-.42,-21.7,.02],2.26,2.52],[`perforations`,[.42,-23.95,-.1],[1.45,-21.7,.02],2.26,2.52],[`tree`,[-.9,.4,-.3],[.85,2.7,.6],2.02,3.02],[`choke`,[1,1.2,-.25],[1.5,2.1,.25],2.02,3.02],[`separator`,[13.8,.85,-3.8],[21.8,3.4,-2.6],3.12,3.95],[`pipeline`,[22,.25,-2.8],[38.6,.65,-2.4],3.7,4.1],[`pump`,[40.2,.1,-5.2],[42,1.9,-1.5],3.95,4.26],[`tank`,[59.8,0,-8.3],[72.7,3.4,-2.9],4.2,4.56],[`arms`,[92.2,.8,-4],[94.8,3.6,-2.2],4.45,4.62],[`ship`,[83,0,-7.4],[104,2.6,-3.8],4.45,4.62],[`desalter`,[141.8,1,-3.6],[147.4,3,-2.6],5,5.26],[`exchanger`,[148.1,3.2,-4.6],[149.3,4.4,-2.2],5.12,5.3],[`furnace`,[150,.4,-4.6],[154.2,9,-2.6],5.16,5.5],[`column`,[159,.3,-4.4],[162.2,16.8,-2.8],5.36,5.9],[`condenser`,[163,10.8,-6.8],[166.6,12,-4],5.68,5.92],[`condenser`,[163.4,8,-6],[166.6,9.2,-4.8],5.72,5.94],[`stabiliser`,[168.3,.3,-3.4],[169.5,9.4,-2.8],5.8,6.1],[`hydrotreater`,[171.1,.6,-3.7],[172.9,6.2,-2.8],5.98,6.32],[`reformer`,[176.2,.4,-3.6],[183.6,6,-2.8],6.2,6.7],[`reformer`,[174.8,.2,-7.4],[182.6,7.4,-5.2],6.2,6.7],[`blend`,[187.6,0,-5],[191.2,3.4,-3.2],6.58,7.02],[`depot`,[193.6,0,-8],[197.6,3,-4],6.9,7.3],[`truck`,[197.5,0,-4],[204.9,2.4,-2.2],7.06,7.32],[`ust`,[223.2,-3.1,-2],[228.8,-1,-1.2],7.56,7.94],[`dispenser`,[229.5,0,-1.9],[230.3,1.9,-1.3],7.76,8.1],[`fueltank`,[231.4,.3,-2.9],[232.4,.7,-2.4],8.06,8.36],[`injector`,[234.4,.7,-2.7],[234.66,.9,-2.45],8.38,8.56],[`piston`,[234.6,.2,-2.7],[234.9,.78,-2.45],8.42,8.8],[`spark`,[234.68,.78,-2.7],[234.82,1,-2.45],8.48,8.76]],c4=[`Out of the separator`,`Acid gas out`,`Drying`,`The cold box`,`Compressor station`,`Pipeline`,`City gate`,`The flame`],l4=[20,18,18,28,23,20,20,24],q=-2.6,u4=-24.6,d4=-35.4,f4=[-38.2,1.5,q],p4=-41.8,m4=1.9,h4=[-46.9,-47.85,-48.8],g4=-53.2,_4={y:-1.2,r:.3,a:-59.6,b:-103.4},v4={y:-.8,r:.16,a:-109.4,b:-122.2},y4=[-105.4,1.15,q],b4={x0:-132.4,x1:-123.2},x4=[-127.2,.98,-2],S4=e=>_4.a-4+(_4.b-_4.a+4.4)*Math.max(0,Math.min(1,(e-4.96)/.99)),C4=(e,t)=>[f4[0]+t*Math.cos(e*Math.PI/180),f4[1]+t*Math.sin(e*Math.PI/180),-2.5500000000000003],w4=[{u:0,v:[14.2,2.9,q]},{u:.2,v:[14.9,2.3,-2.5]},{u:.36,v:[16.4,2.2,-2.5]},{u:.44,v:[17.1,2.6,-2.5]},{u:.55,v:[19.2,2.85,-2.5]},{u:.62,v:[20.55,2.95,-2.5]},{u:.66,v:[21.15,3,-2.7]},{u:.68,v:[21.15,3.4,-2.9]},{u:.71,v:[21.15,4.3,-2.9]},{u:.76,v:[21.15,4.3,r2]},{u:.97,v:[-18.6,4.3,r2]},{u:1.03,v:[-18.6,4.3,q]},{u:1.07,v:[-18.6,2,q]},{u:1.13,v:[-20.1,2,q]},{u:1.18,v:[-20.8,2.15,-2.55]},{u:1.28,v:[-21.35,3.2,-2.55]},{u:1.38,v:[-20.7,4.4,-2.55]},{u:1.48,v:[-21.3,5.6,-2.55]},{u:1.58,v:[-20.9,6.8,-2.55]},{u:1.63,v:[-21,8.1,q]},{u:1.66,v:[-21,8.9,q]},{u:1.93,v:[-27.4,8.9,q]},{u:2.07,v:[-27.4,1.9,q]},{u:2.11,v:[-28.3,1.9,q]},{u:2.17,v:[-28.9,2.1,-2.55]},{u:2.3,v:[-29.15,3.3,-2.55]},{u:2.42,v:[-28.8,4.6,-2.55]},{u:2.54,v:[-29.1,5.9,-2.55]},{u:2.62,v:[-29,7.4,q]},{u:2.66,v:[-29,8.3,q]},{u:2.92,v:[-34.9,8.3,q]},{u:3.06,v:[-34.9,5.1,-2.55]},{u:3.25,v:[-34.9,.95,-2.55]},{u:3.27,v:[-34.9,.45,q]},{u:3.32,v:[-36.7,.45,q]},{u:3.35,v:[-36.7,1.95,q]},{u:3.385,v:[-37.8,1.97,q]},{u:3.4,v:C4(75,.5)},{u:3.415,v:C4(130,.44)},{u:3.43,v:C4(190,.36)},{u:3.445,v:C4(250,.26)},{u:3.46,v:C4(320,.14)},{u:3.475,v:C4(0,0)},{u:3.49,v:[-38.2,1.5,-1.7]},{u:3.52,v:[-39.9,1.5,-1.7]},{u:3.54,v:[-39.9,1.5,q]},{u:3.6,v:[-39.9,5.6,q]},{u:3.63,v:[-41,5.6,q]},{u:3.67,v:[-41.7,5.8,-2.55]},{u:3.73,v:[-41.8,7.2,-2.55]},{u:3.75,v:[-41.8,8.3,q]},{u:3.77,v:[-41.8,8.3,-4.4]},{u:3.82,v:[-37,8.3,-4.4]},{u:3.86,v:[-37,.45,-4.4]},{u:3.875,v:[-35.9,.45,q]},{u:3.885,v:[-35.9,.95,-2.55]},{u:3.96,v:[-35.9,5.1,-2.55]},{u:3.98,v:[-35.9,5.9,q]},{u:4,v:[-35.9,5.9,-5]},{u:4.1,v:[-46.45,5.9,-5]},{u:4.13,v:[-46.45,5.9,q]},{u:4.18,v:[-46.45,3.1,q]},{u:4.21,v:[-46.55,2.4,-2.55]},...h4.flatMap((e,t)=>[{u:4.24+.1*t,v:[e,2.32,-2.55]},{u:4.27+.1*t,v:[e-.1,2.88,-2.55]},{u:4.29+.1*t,v:[e-.42,2.88,-2.55]},...t<2?[{u:4.32+.1*t,v:[e-.5,2.36,-2.55]}]:[]]),{u:4.51,v:[-49.4,2.8,-2.55]},{u:4.54,v:[-49.4,3.2,q]},{u:4.6,v:[-49.4,4.9,q]},{u:4.7,v:[-49.4,4.9,-8.5]},{u:4.74,v:[-49.4,3,-8.5]},{u:4.76,v:[-50.6,3,-8.5]},{u:4.87,v:[-56.4,3,-8.5]},{u:4.9,v:[-57.6,3,-8.5]},{u:4.92,v:[-57.6,.5,-8.5]},{u:4.96,v:[-57.6,.5,-.9]},{u:4.98,v:[_4.a,.5,-.05]},{u:5.03,v:[_4.a,_4.y,0]},{u:5.96,v:[_4.b,_4.y,0]},{u:6.01,v:[_4.b,1.15,0]},{u:6.05,v:[_4.b,1.15,q]},{u:6.2,v:[-104.75,1.12,q]},{u:6.27,v:[-105.15,.9,-2.55]},{u:6.34,v:[-105.4,.98,-2.55]},{u:6.4,v:[-105.5,1.3,-2.55]},{u:6.47,v:[-105.9,1.25,-2.55]},{u:6.52,v:[-106.3,1.15,q]},{u:6.72,v:[v4.a,1.15,q]},{u:6.76,v:[v4.a,1.15,0]},{u:6.8,v:[v4.a,v4.y,0]},{u:7.04,v:[v4.b,v4.y,0]},{u:7.08,v:[v4.b,1,0]},{u:7.12,v:[v4.b,1,-1.4]},{u:7.18,v:[-123.4,1,-1.9]},{u:7.22,v:[-123.7,.34,-1.95]},{u:7.31,v:[-126.5,.34,-1.95]},{u:7.35,v:[-126.5,.86,-1.98]},{u:7.4,v:[-126.68,.86,-1.98]},{u:7.47,v:[-127.05,.86,-1.98]},{u:7.5,v:[-127.2,.88,-1.98]},{u:7.53,v:[-127.2,.985,-1.98]},{u:7.56,v:[-127.08,.985,-1.98]},{u:7.59,v:[-127.04,1.05,-1.98]},{u:8,v:[-127.04,1.05,-1.98]}],T4=[{u:0,pos:[15.6,3.7,6.4],look:[16.1,1.95,q]},{u:.34,pos:[17,3.7,6],look:[17.2,1.95,q]},{u:.62,pos:[20.4,4.1,6.2],look:[19.6,2.3,q]},{u:.74,pos:[15,6.4,13],look:[13,3,-7]},{u:.92,pos:[-10,7,15],look:[-12,4,-9]},{u:1.12,pos:[-19.2,4.2,8.4],look:[-20.8,3,q]},{u:1.36,pos:[-20.6,5,10.6],look:[-21.5,4,q]},{u:1.62,pos:[-22,6.2,13],look:[-22.8,4.6,q]},{u:1.86,pos:[-23.6,5.4,12.6],look:[-24,4.2,q]},{u:2.14,pos:[-28.2,4,8],look:[-28.8,3.4,q]},{u:2.5,pos:[-28.8,5.2,9.8],look:[-29.5,4.2,q]},{u:2.74,pos:[-30.4,5.8,14.4],look:[-30.8,5.7,-3]},{u:3,pos:[-34.6,5.8,12],look:[-36,4,q]},{u:3.2,pos:[-35,3.8,7.8],look:[-35.9,2.8,q]},{u:3.38,pos:[-37.2,2.8,4.4],look:[-37.7,1.6,q]},{u:3.5,pos:[-38,2.8,4.6],look:[-38.5,1.7,q]},{u:3.7,pos:[-41,5.2,10.4],look:[-41.2,4.2,q]},{u:3.88,pos:[-38,5.6,13],look:[-38.6,4.2,-3]},{u:4,pos:[-39,6,13],look:[-40.4,4,-3]},{u:4.2,pos:[-46.8,3.4,3.8],look:[-47.7,2.1,q]},{u:4.5,pos:[-48,3.3,4],look:[-48.4,2.1,q]},{u:4.64,pos:[-51.6,3.8,6.4],look:[-52,2,q]},{u:4.84,pos:[-53.4,7.4,9],look:[-53.6,2.4,-6]},{u:5.02,pos:[-61.4,2.6,9.4],look:[-61.8,-.5,-1]},{u:5.3,pos:[-72,1.4,7.6],look:[-73,-.7,0]},{u:5.52,pos:[-81,1.8,9],look:[-81.6,-.2,-1]},{u:5.74,pos:[-89,5,15],look:[-88.6,.6,-5]},{u:5.95,pos:[-101.6,3.2,9.6],look:[-102.6,.1,-1.4]},{u:6.18,pos:[-104.7,2.1,1.7],look:[-105.3,1.35,q]},{u:6.46,pos:[-105.2,2.1,1.6],look:[-105.6,1.35,q]},{u:6.66,pos:[-107.6,2.6,4.4],look:[-107.8,1.2,q]},{u:6.86,pos:[-114,3.4,11.6],look:[-114.6,.6,-2]},{u:7.06,pos:[-122.6,2.6,8],look:[-123.6,.8,-1.4]},{u:7.24,pos:[-125.4,1.9,4.2],look:[-125.8,.95,-2]},{u:7.38,pos:[-126.8,1.2,-.45],look:[-126.95,.96,-2]},{u:7.8,pos:[-126.95,1.24,-.35],look:[-127.12,1.03,-2]},{u:7.9,pos:[-126.6,2.2,5.2],look:[-126.9,1.35,-2.2]},{u:8,pos:[-126,4,13],look:[-125.6,1.8,-2.6]}],E4=[.5,1.62,2.5,3.5,4.4,5.35,6.4,7.6],e3=[{u:0,text:`The same separator, but now we follow the gas. Here it is still mixed with oil and water.`},{u:.28,text:`The flow slows down. Gas is by far the lightest part, so it bubbles up out of the oil.`},{u:.55,text:`A mesh catches the last small drops, and the gas leaves at the top.`},{u:.76,text:`Where there is no pipeline, such gas is often burnt in a flare, or put back underground.`},{u:1.03,text:`Raw gas can hold two acid gases: carbon dioxide and hydrogen sulphide, which is poisonous.`},{u:1.26,text:`The gas rises in this tower. A liquid with amine runs down and takes the acid gases out.`},{u:1.66,text:`A second tower heats the liquid, and it lets the acid gases go. Then it is used again.`},{u:2.02,text:`Wet gas can form hydrate in a cold pipe: a solid like ice that can block the flow.`},{u:2.29,text:`So a second liquid, glycol, runs down over the packing and takes the water out.`},{u:2.66,text:`The glycol is heated, loses its water as steam and goes round again.`},{u:2.98,text:`Ethane, propane and butane are still in the gas. They are worth more on their own.`},{u:3.14,text:`To take them out, the gas must get very cold. First, cold gas on its way out chills it.`},{u:3.35,text:`Then it turns a small turbine, the expander. It loses pressure and energy, and turns far colder.`},{u:3.62,text:`The heavier gases turn liquid and run down. Methane stays a gas and leaves at the top.`},{u:3.79,text:`On its way out, the cold methane chills the gas that comes in.`},{u:4.04,text:`To travel far, the gas needs pressure. This is a compressor.`},{u:4.22,text:`Spinning wheels throw the gas outward, one after the other. Each wheel adds pressure.`},{u:4.55,text:`A gas turbine turns the shaft. It burns a little of the same gas.`},{u:4.72,text:`Squeezing makes the gas hot, so fans cool it before it enters the pipeline.`},{u:5,text:`Now it travels under the ground, in a long pipe of welded steel.`},{u:5.24,text:`The gas pushes a cleaning tool along the pipe. It is called a pig.`},{u:5.44,text:`Valves along the way can shut off one section of the pipe.`},{u:5.64,text:`Some of the gas leaves here. A power station burns it to make electricity.`},{u:5.98,text:`At the edge of the city, the pressure has to come down.`},{u:6.2,text:`A regulator does this. The gas squeezes through a gap that opens and closes by itself.`},{u:6.55,text:`Natural gas has almost no smell. A strong smell is added, so that people notice a leak.`},{u:6.8,text:`Smaller plastic pipes carry it under the streets.`},{u:7.04,text:`A thin pipe brings it to the house. The meter measures how much is used.`},{u:7.33,text:`In the burner, the jet of gas pulls air in with it.`},{u:7.52,text:`The mix burns with a blue flame. Methane and oxygen turn into carbon dioxide and water.`},{u:7.85,text:`From the well to the kitchen: this was the way of the gas.`}],t3=[{text:`Gas`,at:[17.4,2.95,q],from:0,to:.66,note:`separator`},{text:`Oil`,at:[17,2.12,q],from:0,to:.62,note:`separator`},{text:`Water`,at:[16.4,1.4,q],from:0,to:.62,water:!0,note:`separator`},{text:`Mist extractor`,at:[20.7,3,q],from:.42,to:.72,note:`mist`},{text:`Flare`,at:[-13,9.2,-24],from:.78,to:1.02,note:`flare`},{text:`Amine tower`,at:[-20.2,7.4,q],from:1.1,to:1.96,note:`amine`},{text:`Trays`,at:[-20.4,4.2,q],from:1.2,to:1.6,note:`amine`},{text:`Clean amine in`,at:[-21.8,7.1,-2.8],from:1.3,to:1.96,water:!0,note:`amine`},{text:`Regenerator`,at:[-24.2,5.9,q],from:1.62,to:1.98,note:`regenerator`},{text:`Acid gas out`,at:[-24.6,7,-3.6],from:1.66,to:1.96,note:`regenerator`},{text:`Sulphur unit`,at:[-25,2,-17],from:1.72,to:1.99,note:`regenerator`},{text:`Glycol tower`,at:[-28.4,6.9,q],from:2.12,to:2.92,note:`glycol`},{text:`Packing`,at:[-28.5,4.4,q],from:2.22,to:2.62,note:`glycol`},{text:`Glycol heater`,at:[-31.4,2.2,-4.8],from:2.62,to:2.96,note:`reboiler`},{text:`Cold box`,at:[-34.4,4.6,q],from:2.98,to:3.34,note:`coldbox`},{text:`Expander`,at:[-37.7,1.2,q],from:3.32,to:3.56,note:`expander`},{text:`Demethaniser`,at:[-41.1,6.7,q],from:3.56,to:3.99,note:`demethaniser`},{text:`Ethane, propane, butane`,at:[-41.6,1.9,q],from:3.6,to:3.99,note:`ngl`},{text:`Cold box`,at:[-34.6,4.6,q],from:3.78,to:4,note:`coldbox`},{text:`Compressor`,at:[-46.4,2.9,q],from:4.1,to:4.6,note:`compressor`},{text:`Impeller`,at:[h4[1],2.5,-2.5],from:4.2,to:4.54,note:`compressor`},{text:`Gas turbine`,at:[-53.6,2.9,q],from:4.54,to:4.78,note:`turbine`},{text:`Burner`,at:[-53.1,2.45,-2.5],from:4.56,to:4.76,note:`turbine`},{text:`Cooling fans`,at:[-53,3.6,-8],from:4.72,to:4.96,note:`cooler`},{text:`Pipeline`,at:[-63.4,_4.y+.2,.1],from:5,to:5.24,note:`gasline`},{text:`Pig`,at:[0,_4.y+.1,.1],pig:!0,from:5.2,to:5.5,note:`pig`},{text:`Block valve`,at:[-80,.9,-.6],from:5.38,to:5.62,note:`blockvalve`},{text:`Power station`,at:[-91,3.8,-13],from:5.6,to:5.86,note:`powerplant`},{text:`Regulator`,at:[-105.2,2.05,q],from:6.06,to:6.56,note:`regulator`},{text:`Plug and seat`,at:[-105.3,1.12,-2.5],from:6.18,to:6.5,note:`regulator`},{text:`Diaphragm`,at:[-105.05,1.78,-2.5],from:6.18,to:6.5,note:`regulator`},{text:`Odorant`,at:[-107.6,2.3,-3.3],from:6.54,to:6.76,note:`odorant`},{text:`Gas main`,at:[-113.4,v4.y+.1,.1],from:6.78,to:7.04,note:`gasmain`},{text:`Gas meter`,at:[-122,1.25,-1.5],from:7.03,to:7.24,note:`meter`},{text:`Air goes in`,at:[-126.72,.8,-1.96],from:7.37,to:7.82,water:!0,note:`burner`},{text:`Burner`,at:[-127.36,.93,-1.96],from:7.37,to:7.82,note:`burner`},{text:`Flame`,at:[-127.02,1.06,-1.96],from:7.56,to:7.82,note:`flame`}],n3=[[`separator`,[13.8,.85,-3.8],[21.8,3.4,q],0,.74],[`flare`,[-13.8,0,-24.8],[-12.2,11,-23.2],.74,1.04],[`amine`,[-22,.8,-3.6],[-20,8.3,q],1.02,2],[`regenerator`,[-26.8,.4,-5],[-23.9,6.8,q],1.5,2.04],[`glycol`,[-29.8,.8,-3.4],[-28.2,7.7,q],2.04,2.98],[`reboiler`,[-33,.4,-5.6],[-30.2,3.4,-4],2.4,2.98],[`coldbox`,[-36.4,.8,-3.6],[-34.4,5.2,-2.5],2.9,4.02],[`expander`,[-38.9,.7,-4],[-37.5,2.3,-2.4],3.24,4],[`demethaniser`,[-42.7,2,-3.5],[-40.9,7.8,q],3.4,4.02],[`ngl`,[-42.7,.9,-3.5],[-40.9,2,q],3.4,4.02],[`ngl`,[-46,.2,-11],[-39,2.4,-7.6],3.6,4.02],[`compressor`,[-49.9,.6,-4],[-46.1,3.2,-2.5],4.04,4.96],[`turbine`,[-55.4,.8,-3.8],[-51.3,3,-2.5],4.4,4.98],[`cooler`,[-56.4,.4,-10],[-50.6,3.8,-7],4.62,4.98],[`gasline`,[_4.b,_4.y-.3,-.3],[_4.a,_4.y+.3,.05],4.96,6.04],[`blockvalve`,[-80.8,0,-1.4],[-79.2,1.4,.1],5.3,5.74],[`powerplant`,[-94,0,-17],[-83.6,6.4,-11],5.5,5.92],[`regulator`,[-106.2,.6,-3.3],[-104.6,2.3,-2.5],6.02,6.72],[`odorant`,[-108.4,.4,-4],[-107.2,2.4,-3],6.4,6.84],[`gasmain`,[v4.b,v4.y-.16,-.2],[v4.a,v4.y+.16,.05],6.76,7.1],[`meter`,[-122.6,.6,-1.9],[-121.8,1.4,-1.2],7,7.28],[`burner`,[-127.4,.8,-2.2],[-126.6,1.02,-1.95],7.34,7.84],[`flame`,[-127.4,1.02,-2.2],[-126.98,1.12,-1.95],7.5,7.84]],r3=[`Spun clean`,`The last drops`,`Back underground`],i3=[24,18,24],a3={x0:11.2,x1:7.4,y:1.3,z:-6},o3=[3.4,1.6,-7],s3=[-4.2,.6,-7],c3={x:-12,shoe:7,deep:27,packer:24.2,tail:24.9,r1:.62,r2:.42,perfs:[25.7,26.15,26.6]},l3=[{u:0,v:[14.2,2.9,-2.6]},{u:.12,v:[14.9,2.3,-2.5]},{u:.26,v:[16.6,1.5,-2.5]},{u:.4,v:[18.6,1.15,-2.5]},{u:.43,v:[18.7,.95,-2.9]},{u:.45,v:[18.7,.4,-2.9]},{u:.49,v:[18.7,.4,-6]},{u:.56,v:[11.7,.4,-6]},{u:.58,v:[11,.4,-5.6]},{u:.6,v:[11,1.55,-5.8]},...Array.from({length:33},(e,t)=>{let n=t/32,r=a3.x0-.3-2.9*n,i=.26-.17*Math.min(1,n*1.6),a=Math.PI/2-n*Math.PI*9;return{u:.62+.3*n,v:[r,a3.y+i*Math.sin(a),a3.z+.03+.12*Math.max(0,Math.cos(a))]}}),{u:.96,v:[7.2,1.3,-6]},{u:.98,v:[6.4,1.3,-6]},{u:1.02,v:[6,1.9,-7]},{u:1.08,v:[5.2,1.9,-7]},{u:1.2,v:[4.7,1.9,-6.95]},{u:1.4,v:[3.8,1.35,-6.95]},{u:1.58,v:[2.8,1,-6.95]},{u:1.62,v:[2.78,.7,-7]},{u:1.64,v:[2.78,.4,-7]},{u:1.72,v:[-3.2,.4,-7]},{u:1.76,v:[-3.7,.6,-7]},{u:1.8,v:[-4.8,.6,-7]},{u:1.82,v:[-4.8,1.2,-7]},{u:1.835,v:[-4.8,1.2,-6.1]},{u:1.85,v:[-4.8,.45,-6.1]},{u:1.87,v:[-5.8,.45,-6.1]},{u:1.91,v:[-9,.45,-7]},{u:1.96,v:[c3.x,.45,-7]},{u:2,v:[c3.x,.45,-3]},{u:2.03,v:[c3.x,1.3,-3]},{u:2.07,v:[c3.x,1.3,0]},{u:2.42,v:[c3.x,-24.9,0]},{u:2.47,v:[c3.x,-26.1,0]},{u:2.5,v:[-11.5,-26.15,0]},{u:2.54,v:[-10.8,-26.15,0]},{u:2.72,v:[-7.6,-25.6,0]},{u:2.9,v:[-5,-25.15,0]},{u:3,v:[-4.4,-25.08,0]}],u3=[{u:0,pos:[15.6,3.7,6.4],look:[16.1,1.95,-2.6]},{u:.34,pos:[17.4,3.1,6],look:[17.4,1.6,-2.6]},{u:.5,pos:[13.6,4.4,5],look:[13.4,1.2,-4.6]},{u:.64,pos:[9.4,2.9,-.6],look:[9.5,1.25,-6]},{u:.9,pos:[8.6,2.8,-.4],look:[8.9,1.25,-6]},{u:1.12,pos:[4.2,3.4,-.6],look:[4,1.6,-7]},{u:1.52,pos:[3,3.2,-.4],look:[3.2,1.5,-7]},{u:1.74,pos:[-2.6,3,1.4],look:[-3.8,.8,-7]},{u:1.9,pos:[-8.6,4,6],look:[-9.6,.8,-4]},{u:2.04,pos:[-10.4,3.2,8],look:[-11.8,.4,-.6]},{u:2.2,pos:[-9.6,-8,9],look:[-11.6,-9.6,0]},{u:2.4,pos:[-9.4,-22.8,8],look:[-11.2,-24.6,0]},{u:2.54,pos:[-9.2,-23.8,7.4],look:[-10.4,-25.4,0]},{u:2.76,pos:[-5.6,-22.6,17],look:[-6,-24.8,0]},{u:3,pos:[-5.4,-18,34],look:[-5.6,-20.4,0]}],d3=[.76,1.4,2.8],f3=[{u:0,text:`The same separator, but now we follow the water. It is the heaviest part, so it sinks.`},{u:.36,text:`It leaves at the bottom. It is salty and still carries small drops of oil.`},{u:.58,text:`In a hydrocyclone it spins very fast. The water is flung to the wall and moves on.`},{u:.78,text:`The lighter oil gathers in the middle and leaves at the wide end.`},{u:1,text:`Next, small gas bubbles rise through the water. The last oil drops stick to them.`},{u:1.36,text:`They float up together as a foam, and the foam is skimmed off.`},{u:1.66,text:`A strong pump raises the pressure of the clean water.`},{u:2,text:`This is an injection well. Here the flow goes down, not up.`},{u:2.3,text:`It ends below the oil, in the part of the rock that already holds water.`},{u:2.54,text:`The water keeps the pressure in the rock up and pushes oil toward the other well.`},{u:2.84,text:`So the water goes back to the kind of rock it came from.`}],p3=[{text:`Gas`,at:[17.4,2.95,-2.6],from:0,to:.44,note:`separator`},{text:`Oil`,at:[17,2.12,-2.6],from:0,to:.46,note:`separator`},{text:`Water`,at:[16.4,1.4,-2.6],from:0,to:.46,water:!0,note:`producedwater`},{text:`Weir`,at:[19.45,1.6,-2.5],from:.16,to:.46,note:`weir`},{text:`Hydrocyclone`,at:[10.2,1.7,-6],from:.56,to:.98,note:`hydrocyclone`},{text:`Oil goes this way`,at:[11.5,1.3,-5.9],from:.7,to:.98,note:`hydrocyclone`},{text:`Cleaner water out`,at:[7.5,1.1,-5.9],from:.7,to:.98,water:!0,note:`hydrocyclone`},{text:`Flotation tank`,at:[4.8,2.5,-7],from:1.02,to:1.66,note:`flotation`},{text:`Gas bubbles`,at:[3.8,1.3,-6.9],from:1.08,to:1.6,note:`flotation`},{text:`Oily foam`,at:[2.4,2.24,-6.9],from:1.3,to:1.64,note:`flotation`},{text:`Injection pump`,at:[-4.2,1.5,-7],from:1.66,to:1.94,note:`injpump`},{text:`Injection well`,at:[-11.7,1.7,0],from:1.96,to:2.14,note:`injwell`},{text:`Tubing`,at:[-11.9,-10,0],from:2.14,to:2.3,note:`injtubing`},{text:`Packer`,at:[-11.75,-24.3,0],from:2.34,to:2.6,note:`injpacker`},{text:`Oil`,at:[-5.4,-23.2,0],from:2.56,to:2.94,note:`waterflood`},{text:`Water`,at:[-8.6,-26,0],from:2.5,to:2.94,water:!0,note:`waterflood`},{text:`Injection well`,at:[-11.7,-17,0],from:2.84,to:3,note:`injwell`},{text:`Oil well`,at:[.4,-17,0],from:2.84,to:3,note:`tubing`}],m3=[[`separator`,[13.8,1.85,-3.8],[21.8,3.4,-2.6],0,.5],[`producedwater`,[13.8,.85,-3.8],[19.4,1.85,-2.6],0,.5],[`hydrocyclone`,[7.4,.8,-6.4],[11.4,1.8,-5.8],.48,1],[`flotation`,[1.5,.6,-8],[5.4,2.6,-6.9],.94,1.7],[`injpump`,[-5.4,0,-8],[-2.6,1.6,-6.4],1.6,1.98],[`injwell`,[-12.6,0,-.6],[-11.4,2.2,.6],1.86,2.2],[`injwell`,[-12.42,-27,-.3],[-11.58,0,.02],2.04,3],[`waterflood`,[-11.5,-26.9,-.1],[-1,-22.4,0],2.46,3]],h3=[160.4,4.4,-2.7],g3=[`Kerosene cut`,`Tank and tests`,`To the airport`,`Into the wing`,`Jet engine`],_3=[22,18,16,20,26],v3={a:262,b:163.6,y:-4.2,r:.24,top:-.7},y3=[268,0,-9.5],b3={x:270.1,y:1.3,z:-4.9},x3=e=>{let t=K(4.72,5.06,e),n=K(4.8,5.1,e);return[60*t*t,24*n*n,0]},S3=(e,t=0,n=.12)=>[b3.x+e,b3.y+t,b3.z+n],C3=[{u:0,v:h3},{u:.42,v:[160.2,9.9,-2.7]},{u:.5,v:[161.8,9.9,-2.7]},{u:.54,v:[162.05,9.35,-2.8]},{u:.6,v:[162.9,9.35,-2.8]},{u:.84,v:[162.9,.7,-2.8]},{u:1.06,v:[162.9,.4,-12.4]},{u:1.12,v:[162.7,.5,-13.7]},{u:1.3,v:[162.2,1.1,-14.6]},{u:1.7,v:[163.2,1,-14.4]},{u:1.84,v:[163.6,.4,-13.4]},{u:1.94,v:[163.6,-4.2,-12.6]},{u:2.06,v:[163.6,-4.2,0]},{u:2.8,v:[262,-4.2,0]},{u:2.88,v:[262,-.7,0]},{u:2.96,v:[262,-.6,-3.4]},{u:3.02,v:[262,.3,-3.4]},{u:3.1,v:[263,.4,-3.6]},{u:3.18,v:[263.6,.95,-4.4]},{u:3.34,v:[264.6,.95,-4.4]},{u:3.42,v:[265.4,.9,-4.2]},{u:3.52,v:[266.6,2.3,-4.4]},{u:3.6,v:[266.8,2.5,-4.1]},{u:3.86,v:[267.5,2.52,-4.05]},{u:4,v:[268.5,2.5,-4.4]},{u:4.08,v:S3(-.2,1,0)},{u:4.16,v:S3(.05,.62)},{u:4.24,v:S3(.02,.36)},{u:4.4,v:S3(-.12,.34)},{u:4.48,v:S3(-.5,.36)},{u:4.6,v:S3(-1.2,.3)},{u:5,v:S3(-1.25,.3)}],w3=(e,t)=>{let n=x3(e);return[t[0]+n[0],t[1]+n[1],t[2]+n[2]]},T3=[{u:0,pos:[162.4,7.6,11.4],look:[161,6.8,-3]},{u:.4,pos:[162.4,10,9.6],look:[161,9,-3]},{u:.62,pos:[164.4,9.4,11],look:[162.4,7.4,-3]},{u:.88,pos:[162,9.4,6],look:[162.4,2,-8]},{u:1.14,pos:[159.6,5.4,-7],look:[161.6,1.1,-14.8]},{u:1.66,pos:[158.6,4.2,-7.6],look:[161.8,1.2,-14.8]},{u:1.84,pos:[164,7,4],look:[163.2,-.5,-9]},{u:2.08,pos:[168,1,12],look:[167.4,-2.6,-1]},{u:2.42,pos:[212,4.4,20],look:[212,-.6,-2]},{u:2.72,pos:[253,5.4,18],look:[256.4,.4,-4]},{u:2.96,pos:[264.4,5,12.4],look:[265.6,1.4,-5]},{u:3.16,pos:[264,2.9,5.4],look:[264.6,1.3,-4.4]},{u:3.5,pos:[266.6,3.4,5],look:[267,2.1,-4.4]},{u:3.84,pos:[268.4,3.3,4.6],look:[268.6,2.1,-4.4]},{u:4.12,pos:[270.3,2.1,1.3],look:[270.1,1.45,-4.9]},{u:4.5,pos:[269.6,1.9,1.6],look:[269.8,1.4,-4.9]},{u:4.68,pos:[274,4.4,15],look:[268.6,3,-8]},...[4.76,4.82,4.88,4.94,5].map(e=>({u:e,pos:w3(e,[276+6*(e-4.76),4-14*(e-4.76),17+26*(e-4.76)]),look:w3(e,[268,3.2,-8.5])}))],E3=[.42,1.5,2.4,3.6,4.4],e6=[{u:0,text:`Back in the column. This time we follow the kerosene, one of the middle parts of the oil.`},{u:.36,text:`It turns liquid on these trays: heavier than gasoline, lighter than diesel.`},{u:.6,text:`A pipe draws it off at the side. Cooled and cleaned, it becomes jet fuel.`},{u:1.02,text:`It rests in a tank, so that water and dirt can sink to the bottom.`},{u:1.3,text:`Every batch is tested. At flying height the air is bitterly cold, and the fuel must not freeze.`},{u:1.94,text:`A buried pipeline takes it to the airport. Elsewhere, trains, ships or trucks do.`},{u:2.62,text:`At a large airport it flows on, under the ground, to where the aircraft are parked.`},{u:3.02,text:`A hydrant in the ground gives it out. This vehicle filters it once more and measures it.`},{u:3.46,text:`A hose brings it up into the wing. The hollow wing itself is the fuel tank.`},{u:3.98,text:`The fan at the front pulls in air. Most of it flows around the core and pushes the aircraft.`},{u:4.22,text:`The rest is squeezed, mixed with fuel and burnt. The hot gas turns the turbine.`},{u:4.5,text:`The turbine drives the fan and the compressor through shafts in the middle.`},{u:4.74,text:`And the aircraft takes off: from the drill to the sky.`}],t6=[{text:`Kerosene`,at:[162.2,9.7,-2.6],from:.3,to:.84,note:`kerosene`},{text:`Diesel`,at:[162.1,7.9,-2.6],from:.05,to:.6,note:`cuts`},{text:`Trays`,at:[159.6,5.9,-2.6],from:.04,to:.5,note:`column`},{text:`Jet fuel tank`,at:[161.4,2.5,-14.2],from:1.1,to:1.86,note:`jettank`},{text:`Buried pipeline`,at:[170,-3.9,.1],from:2,to:2.26,note:`jetline`},{text:`Buried pipeline`,at:[214,-3.9,.1],from:2.3,to:2.56,note:`jetline`},{text:`Hydrant`,at:[262,.3,-3.3],from:2.84,to:3.3,note:`hydrant`},{text:`Filter and meter`,at:[264,1.6,-4],from:2.98,to:3.44,note:`dispenserjet`},{text:`Fuel in the wing`,at:[267.6,2.62,-3.8],from:3.44,to:4.02,note:`wingtank`},{text:`Fan`,at:S3(1.35,.55,.05),from:4.02,to:4.7,note:`turbofan`},{text:`Compressor`,at:S3(.62,-.32,.05),from:4.04,to:4.7,note:`turbofan`},{text:`Combustor`,at:S3(-.1,.42,.05),from:4.16,to:4.7,note:`combustor`},{text:`Turbine`,at:S3(-.72,-.3,.05),from:4.24,to:4.7,note:`turbofan`},{text:`Bypass air`,at:S3(-.3,.72,.05),from:4.02,to:4.42,water:!0,note:`bypass`}],n6=[[`column`,[159,.4,-4.4],[162.2,16.6,-2.7],0,.95],[`jettank`,[160.4,0,-17.6],[164.4,2.6,-13.6],1,1.95],[`jetline`,[v3.b,v3.y-.3,-.3],[v3.a,v3.y+.3,.05],1.98,2.9],[`dispenserjet`,[262.4,0,-5.4],[265.2,1.8,-3.8],2.8,3.5],[`wingtank`,[266,2.2,-4.6],[269.2,2.8,-3.8],3.4,4.04],[`turbofan`,[268.4,.4,-5.8],[272,2.2,-4.8],3.4,4.72],[`aircraft`,[257,1.4,-11],[279.4,6.5,-8],2.7,4.72]],r6=[`Diesel cut`,`Sulphur out`,`To the ship`,`Ship engine`,`At sea`],i6=[22,24,18,28,16],a6={x:138.2,z:-4.4,r:.78},o6={z:-7,bow:92.4,stern:114.4,half:2.5,deck:1.7,cyl:[105.2,106.05,106.9,107.75,108.6],crank:.42,stroke:.33,top:3.05,bore:.31},s6=e=>-11*K(4.12,5.1,e),c6=(e,t)=>e<3.2?0:t*1.5,l6=o6.z+.55,u6=o6.cyl[1],d6=[{u:0,v:h3},{u:.4,v:[161,8.2,-2.7]},{u:.48,v:[161.8,8.2,-2.7]},{u:.52,v:[162.05,7.6,-2.8]},{u:.58,v:[162.5,7.6,-2.8]},{u:.78,v:[162.5,.7,-2.8]},{u:.9,v:[162.5,.45,-11.4]},{u:1.14,v:[141.7,.45,-11.4]},{u:1.24,v:[141.7,.45,-4.6]},{u:1.34,v:[141.7,6.9,-4.5]},{u:1.42,v:[138.2,6.9,-4.45]},{u:1.47,v:[138.2,5.7,-4.3]},{u:1.86,v:[138.2,1.4,-4.3]},{u:1.91,v:[138.2,.45,-4.4]},{u:2,v:[135.2,.45,-4.4]},{u:2.06,v:[133.8,.95,-3.1]},{u:2.4,v:[118.6,.95,-3.1]},{u:2.46,v:[118.2,1.9,-3.2]},{u:2.58,v:[116,2.5,-3.9]},{u:2.7,v:[113.8,1.9,-5]},{u:2.77,v:[112.6,1.9,-5.2]},{u:2.81,v:[112.6,.08,-5.1]},{u:2.96,v:[103.4,.08,-5.1]},{u:3,v:[103.4,.08,l6]},{u:3.1,v:[103.4,.1,l6]},{u:3.2,v:[104.4,0,l6+.1]},{u:3.3,v:[104.5,3.4,l6+.1]},{u:3.38,v:[u6-.3,3.4,l6+.1]},{u:3.42,v:[u6-.2,3.1,l6+.1]},{u:3.46,v:[u6-.02,2.92,l6+.1]},{u:5,v:[u6-.02,2.92,l6+.1]}],f6=[{u:0,pos:[162.4,7,11.4],look:[161,6.2,-3]},{u:.4,pos:[162.8,8.4,9.4],look:[161,7.4,-3]},{u:.6,pos:[164,7.6,11],look:[162,5.4,-3]},{u:.82,pos:[160,7,13],look:[158.4,2.6,-8]},{u:1.04,pos:[147,11,12],look:[146,2,-7]},{u:1.28,pos:[139.8,4.8,9],look:[139.2,3.8,-4.4]},{u:1.5,pos:[138.4,4.4,6.4],look:[138.3,3.6,-4.4]},{u:1.84,pos:[138.2,3.2,6.6],look:[137.8,2.6,-4.4]},{u:2.08,pos:[131,4.4,11],look:[129.4,1,-4]},{u:2.36,pos:[116.6,5.2,14.4],look:[112.6,1.4,-6]},{u:2.7,pos:[111.6,5.2,14],look:[108.6,1.6,-6.6]},{u:2.96,pos:[105.6,2.9,4.8],look:[105.8,1.5,-7]},{u:3.3,pos:[106,2.9,2.2],look:[106.2,1.8,-7]},{u:3.5,pos:[106.7,2.7,.2],look:[106.6,2,-7]},{u:3.84,pos:[107.2,2.5,1.4],look:[107.2,1.6,-7]},{u:4.06,pos:[106,4.2,11],look:[104.6,1.7,-7]},{u:4.4,pos:[98,7,21],look:[99,1.6,-8]},{u:5,pos:[86,8.6,25],look:[92,1.2,-10]}],p6=[.4,1.6,2.5,3.6,4.6],m6=[{u:0,text:`Back in the column. This time we follow the diesel, a heavier part of the oil.`},{u:.36,text:`It turns liquid lower down, below the kerosene, where the column is hotter.`},{u:.6,text:`A pipe draws it off at the side. It still holds much of the sulphur from the crude oil.`},{u:1.14,text:`Hydrogen and a hot catalyst take the sulphur out. Sulphur in the exhaust makes acid rain.`},{u:1.52,text:`The clean diesel runs down through the bed and leaves at the bottom.`},{u:1.94,text:`A pipe takes it to the harbour. In many ports a small tanker brings fuel to the ship.`},{u:2.42,text:`A hose fills the ship’s own tanks. Filling up a ship is called bunkering.`},{u:2.9,text:`Many big ships burn heavy fuel oil, and change to cleaner fuel near many coasts.`},{u:3.18,text:`A pump sends the fuel to the top of the engine.`},{u:3.42,text:`The rising piston squeezes the air until it is very hot. The fuel is sprayed in and lights itself.`},{u:3.68,text:`Each push goes down a long rod to the crankshaft. It turns the propeller directly.`},{u:4.08,text:`The propeller pushes water back, and the ship moves forward.`},{u:4.5,text:`Ships like this one carry goods between countries all over the world.`}],h6=[{text:`Diesel`,at:[162.1,7.9,-2.6],from:.2,to:.82,note:`dieselcut`},{text:`Kerosene`,at:[162.2,9.7,-2.6],from:.05,to:.6,note:`cuts`},{text:`Trays`,at:[159.6,5.9,-2.6],from:.04,to:.5,note:`column`},{text:`Diesel hydrotreater`,at:[138.9,5.2,-4.3],from:1.2,to:2,note:`dht`},{text:`Hose`,at:[116.4,2.5,-3.7],from:2.3,to:2.86,note:`bunkering`},{text:`Container ship`,at:[97,3.4,-5],from:2.2,to:2.8,note:`cargo`},{text:`Fuel tank`,at:[103,.9,l6],from:2.86,to:3.32,note:`shipfuel`},{text:`Injector`,at:[u6+.12,3.12,l6+.1],from:3.36,to:4,note:`shipinjector`},{text:`Piston`,at:[o6.cyl[2]+.2,2.3,l6+.1],from:3.4,to:4.02,note:`twostroke`},{text:`Crosshead`,at:[o6.cyl[3]+.16,1.3,l6+.1],from:3.6,to:4.02,note:`crosshead`},{text:`Crankshaft`,at:[o6.cyl[4]+.3,.42,l6+.1],from:3.6,to:4.06,note:`crosshead`}],g6=[[`column`,[159,.4,-4.4],[162.2,16.6,-2.7],0,.95],[`dht`,[137.4,.6,-5.2],[139,6.4,-4.3],1.1,2.06],[`bunkering`,[114,1,-5],[118.4,2.8,-3],2.2,2.9],[`shipfuel`,[102.6,-.2,-7],[104.1,1.3,l6],2.86,4.04],[`twostroke`,[104.8,1.75,-7],[109,3.3,l6+.1],2.9,4.06],[`crosshead`,[104.8,-.1,-7],[109,1.75,l6+.1],2.9,4.06],[`cargo`,[92.4,-.3,-9.5],[114.4,5,-4.5],2.1,4.02]],_6=.28,v6=200,y6=14;function b6(e){let t=e.seconds.length,n=e.captions,r=t*v6,i=new Float64Array(r+1),a=n.map(()=>1),o=n.map(e=>Math.round(e.u*v6)),s=e=>{let t=e*v6,n=Math.min(r-1,Math.floor(t));return i[n]+(t-n)*(i[n+1]-i[n])};for(let c=0;c<60;c++){let c=Array.from({length:r},(t,n)=>e.seconds[Math.floor(n/v6)]/v6*a[o.filter(e=>e<=n).length-1]);for(let e=0;e<r;e++){let t=0,n=0;for(let i=-14;i<=y6;i++){let a=15-Math.abs(i);t+=a*c[Math.max(0,Math.min(r-1,e+i))],n+=a}i[e+1]=i[e]+t/n}n.forEach((e,r)=>{a[r]*=Math.max(1,e.text.split(` `).length*_6/(s(n[r+1]?.u??t)-s(e.u)))})}let c=i[r],l=t=>w2(e.parcel,t);return{...e,n:t,total:c,parcelAt:l,cameraAt:n4(e.shots),captionAt:t=>a4(e.captions,t),world:()=>3.55,uAt:e=>{let t=0,n=r;for(;n-t>1;){let r=t+n>>1;i[r]<=e?t=r:n=r}return(t+Math.max(0,Math.min(1,(e-i[t])/(i[n]-i[t]))))/v6},secondsAt:s,followAt:t=>{let n=l(t),r=e.near(t);return{pos:[n[0]+r*.28,n[1]+r*.3,n[2]+r],look:n}}}}var x6=K,S6={...b6({id:`oil`,stops:Ty,seconds:Ey,stills:r4,parcel:C2,captions:i4,tags:o4,parts:s4,shots:e4,ends:8.6,size:e=>e>8?.012:.02,colour:0xff7a24,near:()=>5}),parcelAt:T2,followAt:function(e){let t=T2(e),n=e<.6?12:e<1?12-9.6*K(.6,.8,e):e<2.5?2.4:e<2.9?2.4+2.6*K(2.5,2.6,e):e<4.45?5.5:e<5.03?5.5+5*K(4.45,4.6,e):e<7.95?5.5+5*(1-K(5.03,5.1,e)):5.5-3.7*K(7.95,8.4,e);return{pos:[t[0]+n*.28,t[1]+n*.3,t[2]+n],look:t}},world:e=>e},C6=b6({id:`gas`,stops:c4,seconds:l4,stills:E4,parcel:w4,captions:e3,tags:t3,parts:n3,shots:T4,ends:7.6,size:e=>e>7.2?.01:.02,colour:0xffcf7a,near:e=>5.5-2.3*x6(6.05,6.2,e)+2.3*x6(6.5,6.7,e)-4.1*x6(7.15,7.36,e)}),w6=b6({id:`water`,stops:r3,seconds:i3,stills:d3,parcel:l3,captions:f3,tags:p3,parts:m3,shots:u3,ends:9,size:()=>.02,colour:9426687,near:e=>5.5-1.5*x6(.5,.6,e)+1.5*x6(1.6,1.8,e)}),T6=b6({id:`jet`,stops:g3,seconds:_3,stills:E3,parcel:C3,captions:e6,tags:t6,parts:n6,shots:T3,ends:4.52,size:e=>e>4.05?.014:.02,colour:0xe9b46c,near:e=>5.5-2.6*x6(3.9,4.1,e)}),E6=b6({id:`diesel`,stops:r6,seconds:i6,stills:p6,parcel:d6,captions:m6,tags:h6,parts:g6,shots:f6,ends:3.5,size:e=>e>3.2?.014:.02,colour:0xd7955a,near:e=>5.5-2.4*x6(3.2,3.4,e)}),eb={oil:S6,gas:C6,water:w6,jet:T6,diesel:E6},tb=`https://www.kerogenix.site/`,nb=(e,t,n)=>[`Book ${t}: ${n}`,`book/ch${e}.html#s${t}`],rb=(e,t)=>[`SLB Energy Glossary, “${e}”`,`https://glossary.slb.com/en/terms/${t}`],ib=[`SLB Oilfield Review, “Overview of Drilling Operations”, 2011`,`https://www.slb.com/resource-library/oilfield-review/defining-series/defining-drilling`],J=[`Midstream, processing and refining`,`specialties/midstream.html`],ab=[`Production engineering`,`specialties/production.html`],ob=[`US Department of Energy, “Energy Bandwidth for Petroleum Refining Processes”, 2006`,`https://www.energy.gov/documents/bandwidthpdf`],sb=[`OSHA Technical Manual, section IV, chapter 2`,`https://www.osha.gov/otm/section-4-safety-hazards/chapter-2`],cb=[`US Energy Information Administration, “Refining crude oil: inputs and outputs”`,`https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-inputs-and-outputs.php`],lb=[`Bosch Mobility, “Gasoline direct injection”`,`https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-direct-injection`],ub=[`Reservoir engineering`,`specialties/reservoir.html`],db=[`NaturalGas.org, “Processing Natural Gas”`,`https://naturalgas.org/naturalgas/processing-ng/`],fb=[`NaturalGas.org, “Natural Gas Distribution”`,`https://naturalgas.org/naturalgas/distribution/`],pb=[`eProcess Technologies, “Deoiler Misconceptions”, 2022`,`https://eprocess-tech.com/wp-content/uploads/2022/08/Whitepaper_Deoiler-Misconceptions_31Aug22.pdf`],mb={source:{name:`Source rock`,what:`Fine-grained rock rich in organic matter. Buried deep enough and for long enough, it warms up and part of that matter turns into oil and gas.`,value:[`Maturity for oil, one published range`,`0.60 to 1.35 % vitrinite reflectance`],source:[`Kerogenix book, section 3.3`,tb+`book/ch03.html#s3.3`],lesson:nb(`03`,`3.3`,`the oil and gas windows`)},reservoir:{name:`Reservoir rock`,what:`Rock with pores that hold fluid and are connected, so the fluid can move. Here it is a sandstone.`,value:[`Porosity of most producing sandstones`,`about 5 to 35 % of the rock`],source:[`Kerogenix book, section 5.1`,tb+`book/ch05.html#s5.1.1`],lesson:nb(`05`,`5.1`,`clastic reservoir rocks`)},cap:{name:`Cap rock`,what:`Rock with pores so fine that oil cannot push its way in, such as shale or salt. Bent into an arch, it holds the oil under it.`,lesson:nb(`08`,`8.8`,`top seals`)},contact:{name:`Oil-water contact`,what:`Water filled the pores first. Oil is lighter and gathers above it, so the change from oil to water is close to level here.`,lesson:nb(`09`,`9.2`,`buoyancy and capillary resistance`)},pore:{name:`Pore space`,what:`The gaps between the grains. Pores differ from pore throats, the narrow passages that join them and control how easily oil flows. This view is greatly magnified.`,value:[`Pore space of equal, loosely stacked spheres`,`47.6 %; real sandstone has less`],source:[`Kerogenix book, section 5.1`,tb+`book/ch05.html#s5.1.1`],lesson:nb(`05`,`5.1.2`,`porosity and permeability`)},film:{name:`Water film`,what:`In many sandstones a thin film of water still clings to the grains. The oil fills the middle of the pores. So an oil reservoir always holds some water too.`},derrick:{name:`Derrick`,what:`The tower that carries the weight of the pipe. It must be tall enough to lift the pipe out in long pieces, called stands.`,value:[`A stand on most rigs`,`3 joints of drill pipe`],source:ib,lesson:[`Drilling engineering`,`specialties/drilling.html`]},bop:{name:`Blowout preventer`,what:`A stack of large valves on top of the well. It can close around the pipe, or shut the open hole, if fluid from the rock pushes into the well.`,lesson:nb(`15`,`15.5`,`well control`)},kick:{name:`Kick`,what:`Fluid from the rock that pushes into the well because the mud does not press hard enough. Gas is the most dangerous: it takes more and more room as it rises and the pressure on it falls.`,value:[`Extra mud density that controls an average kick`,`about 60 kg per cubic metre (0.5 lb per gallon), or less`],source:[`Society of Petroleum Engineers, “Kicks”`,`https://onepetro.org/spe/general-information/1763/Kicks`],lesson:nb(`15`,`15.5`,`well control`)},pitgain:{name:`Mud tanks as an alarm`,what:`The mud goes round in a closed loop, so the level in the tanks should hardly change. If it rises on its own, something is pushing mud out of the well. This is one of the main signs of a kick.`,lesson:nb(`15`,`15.5`,`well control`)},annular:{name:`Annular preventer`,what:`A thick ring of rubber and steel at the top of the stack. Oil pressure squeezes it inward until it seals around the pipe, whatever the shape of the pipe. It is usually the first one to be closed.`,lesson:nb(`15`,`15.5`,`well control`)},chokeline:{name:`Choke line and choke`,what:`A pipe from the side of the stack. With the preventer closed, the gas and mud leave through it to an adjustable valve, the choke. The crew uses the choke to keep enough pressure on the rock while the gas comes out. The gas then goes to a separator and is burnt or vented far from the rig.`,lesson:nb(`15`,`15.5`,`well control`)},kerosene:{name:`Kerosene`,what:`A middle part of the crude oil. After cleaning and tests it becomes jet fuel. It burns well, does not catch fire as easily as gasoline and stays liquid in deep cold.`,value:[`Jet fuel from a 42-gallon barrel, US refineries, 2023`,`4.4 gallons, of 44.7 gallons of products in all`],source:cb,lesson:J},jettank:{name:`Jet fuel tank`,what:`The fuel rests here until water and dirt have settled, and samples go to a laboratory. Two of the tests: at which cold do the first crystals form, and at which heat can its vapour catch fire.`,value:[`Limits for Jet A-1`,`freezing point −47 °C at the highest, flash point 38 °C at the lowest`],source:[`Canadian General Standards Board, aviation turbine fuel standard`,`https://publications.gc.ca/collections/collection_2026/ongc-cgsb/P29-003-023-2026-eng.pdf`],lesson:J},jetline:{name:`Buried product pipeline`,what:`One line can carry several fuels, one after the other, in batches. Where the airport has no pipeline, trains, barges or road tankers bring the fuel.`,lesson:J},hydrant:{name:`Hydrant`,what:`Pipes under the parking area keep fuel ready under pressure at every stand. A valve in a small pit opens when the vehicle is connected, so no large tanker has to drive between the aircraft.`,lesson:J},dispenserjet:{name:`Hydrant dispenser`,what:`This vehicle carries no fuel. It takes it from the hydrant, holds back the last water and dirt in its filters, lowers the pressure and counts the volume.`,lesson:J},wingtank:{name:`Fuel in the wing`,what:`The sealed space between the front and rear beam of the wing is the main tank. The weight of the fuel there also helps the wing, because it works against the lift that bends it upward.`,lesson:J},turbofan:{name:`Turbofan engine`,what:`Shown cut open. The fan pulls the air in. The compressor squeezes the part that goes through the core, fuel burns in it, and the hot gas turns the turbine. Shafts pass that power forward to the compressor and the fan.`},bypass:{name:`Bypass air`,what:`Air that goes through the fan but around the core. It is pushed back a little slower than the gas from the core, but there is much more of it. That gives strong thrust for less fuel.`},combustor:{name:`Combustor`,what:`A ring-shaped chamber. Nozzles spray the fuel into the squeezed air, and it burns without a break. Cooler air along the walls keeps the metal from melting.`,value:[`Average temperature of the gas that leaves it`,`about 980 to 1,540 °C, or higher`],source:[`Encyclopaedia Britannica, “Jet engine”`,`https://www.britannica.com/technology/jet-engine`]},aircraft:{name:`Aircraft`,what:`A passenger aircraft at its stand. The model is simplified and shows no real type.`},dieselcut:{name:`Diesel`,what:`A heavier part of the crude oil than kerosene. It feeds trucks, trains, farm machines and ships, and close relatives of it heat homes.`,value:[`Diesel and heating oil from a 42-gallon barrel, US refineries, 2023`,`12.5 gallons, of 44.7 gallons of products in all`],source:cb,lesson:J},dht:{name:`Diesel hydrotreater`,what:`Hot diesel and hydrogen flow down through beds of catalyst. The hydrogen takes hold of the sulphur and leaves with it as hydrogen sulphide, which becomes solid sulphur in another unit.`,value:[`Usual conditions in industry`,`300 to 400 °C and 40 to 70 bar`],source:[`Thermodynamic analysis of diesel hydrotreating reactions, Fuel, 2018`,`https://www.sciencedirect.com/science/article/abs/pii/S0016236117312607`],lesson:J},bunkering:{name:`Bunkering`,what:`Filling a ship with its own fuel. The word comes from the coal bunkers of steam ships. Most often a small tanker comes alongside; here a pipe and a hose do it.`,lesson:J},cargo:{name:`Container ship`,what:`A cargo ship with its engine near the stern. Its near side is cut open so that you can see the engine. Real engine rooms lie lower in the hull.`},shipfuel:{name:`Ship fuel`,what:`Many large ships run on heavy fuel oil, a thick rest of refining. Near many coasts the rules ask for far less sulphur, and ships there often change to a light fuel like this one, called marine gas oil.`,value:[`Most sulphur allowed in ship fuel`,`0.50 % at sea since 2020, 0.10 % in emission control areas`],source:[`International Maritime Organization, “IMO 2020”`,`https://www.imo.org/en/MediaCentre/HotTopics/Pages/Sulphur-2020.aspx`],lesson:J},shipinjector:{name:`Injector`,what:`It sprays the fuel in as a fine mist when the piston is near the top. There is no spark plug: the squeezed air is so hot that the fuel lights itself.`,value:[`Injection pressure in one published engine`,`350 bar`],source:[`Scientific Reports, 2024, marine two-stroke engine`,`https://pmc.ncbi.nlm.nih.gov/articles/PMC11233546`]},twostroke:{name:`Slow two-stroke engine`,what:`Every downward stroke is a power stroke. At the bottom the piston opens ports in the wall, fresh air sweeps in, and the burnt gas leaves through one large valve at the top.`,value:[`Share of the fuel’s energy turned into work`,`about 50 to 55 %`],source:[`Curran et al., International Journal of Engine Research, 2024`,`https://journals.sagepub.com/doi/10.1177/14680874231187954`]},crosshead:{name:`Crosshead and crankshaft`,what:`The piston rod only moves up and down. The crosshead slides between guides and passes the push to a second rod, which turns the crankshaft. The propeller turns with it, without a gearbox.`,value:[`Speed of one such engine at full power`,`127 turns a minute`],source:[`Machines, Technologies, Materials, 2017, engine 6S50MC`,`https://stumejournals.com/journals/mtm/2017/10/481.full.pdf`]},mud:{name:`Drilling mud`,what:`A dense fluid pumped down the pipe and out through the bit. It cools the bit, lifts the rock chips up the annulus and holds back the fluids in the rock. At the surface a vibrating screen takes the chips out.`,lesson:nb(`15`,`15.3`,`drilling fluids`)},pipe:{name:`Drill pipe`,what:`Steel pipe screwed together piece by piece. It turns the bit and carries the mud down to it.`,value:[`Most common length of one joint`,`about 9 m (30 ft)`],source:rb(`joint`,`j/joint`),lesson:nb(`15`,`15.2`,`drill string and bits`)},collar:{name:`Drill collar`,what:`Thick, heavy pipe just above the bit. Its weight presses the bit into the rock and keeps the thinner pipe above it from bending.`,lesson:nb(`15`,`15.2`,`drill string and bits`)},bit:{name:`Drill bit`,what:`This one has three rolling cones with teeth that crush the rock. Another common type, the PDC bit, shears the rock with fixed cutters.`,lesson:nb(`15`,`15.2`,`drill string and bits`)},casing:{name:`Casing`,what:`Steel pipe that lines the hole. It keeps the wall from falling in and keeps the fluids of different layers apart. Each new string is narrower than the one before.`,value:[`Most common length of one joint`,`about 12 m (40 ft)`],source:rb(`joint`,`j/joint`),lesson:nb(`15`,`15.4`,`casing and cementing`)},cement:{name:`Cement`,what:`Pumped down inside the casing, out at the bottom and up around the outside, where it sets. It holds the steel and seals the gap to the rock.`,lesson:nb(`15`,`15.4`,`casing and cementing`)},tubing:{name:`Tubing`,what:`The pipe the oil travels in. Unlike the casing it is not cemented, so it can be pulled out and replaced.`,lesson:[`Completions`,`specialties/completions.html`]},packer:{name:`Packer`,what:`A seal between the tubing and the casing. It makes the oil go up the tubing and keeps it away from the casing above.`,lesson:[`Completions`,`specialties/completions.html`]},perforations:{name:`Perforations`,what:`Holes shot by shaped charges through the casing and the cement into the rock. Without them the well would be sealed off from the oil.`,value:[`Entrance hole of a deep-penetrating charge`,`8 to 13 mm across`],source:[`SLB Oilfield Review, “Choosing a Perforation Strategy”`,`https://www.slb.com/-/media/files/oilfield-review/p54-69`],lesson:[`Completions`,`specialties/completions.html`]},tree:{name:`Christmas tree`,what:`The valves on top of a finished well. The master valves open and close the well; the wing valve sends the oil to the side, into the flowline.`,lesson:[`Production engineering`,`specialties/production.html`]},choke:{name:`Choke`,what:`A narrow opening that holds back the flow. A smaller opening gives a slower flow and keeps more pressure in the well.`,lesson:[`Production engineering`,`specialties/production.html`]},separator:{name:`Three-phase separator`,what:`A pressure vessel in which the flow slows down. Gas rises to the top, water sinks to the bottom, and oil forms a layer between them. Each one has its own way out. Real fields often use several separators in a row, then take out the last water and gas before the oil is sent away.`,value:[`Pressure of a low-pressure unit`,`10 to 180 psi (69 to 1,241 kPa)`],source:rb(`oil and gas separator`,`o/oil_and_gas_separator`),lesson:ab},weir:{name:`Weir`,what:`A wall across the lower part of the vessel. Oil floats high enough to spill over it. Water stays behind it and is drained before it reaches the top.`,lesson:ab},mist:{name:`Mist extractor`,what:`A pad, often of fine wire mesh, in front of the gas outlet. Small drops of liquid carried by the gas hit it, join together and fall back.`,lesson:ab},pipeline:{name:`Pipeline`,what:`Steel pipe, buried for most of its length on real lines. It is shown above the ground here so that you can follow it.`,value:[`Usual speed of oil in a pipeline`,`3 to 8 miles per hour (5 to 13 km/h)`],source:[`Allegro Energy Group, “How Pipelines Make the Oil Market Work”`,`https://www.iatp.org/files/451_2_31375.pdf`],lesson:J},pump:{name:`Centrifugal pump`,what:`An electric motor turns the impeller. Oil enters at its centre, the eye. The curved vanes throw it outward into a widening channel, where the speed turns into pressure.`,value:[`Distance between pump stations`,`about 20 to 100 miles (30 to 160 km)`],source:[`US pipeline regulator PHMSA, “Pump and Compressor Stations”`,`https://primis.phmsa.dot.gov/stakeholder-comms/factsheets/fspumpstations`],lesson:J},tank:{name:`Floating-roof tank`,what:`The roof rests on the oil and moves up and down with it. With almost no space above the oil, little of it can evaporate.`,lesson:J},arms:{name:`Loading arms`,what:`Jointed steel pipes that connect the jetty to the ship’s manifold. The joints let the ship move a little with the waves and as it sinks deeper under its load.`,lesson:J},ship:{name:`Crude oil tanker`,what:`The hull is divided into many tanks. Modern tankers have a double hull: a second steel wall between the oil and the sea.`,value:[`Cargo of a very large crude carrier (VLCC)`,`1.9 to 2.2 million barrels`],source:[`US Energy Information Administration, “Oil tanker sizes”, 2014`,`https://www.eia.gov/todayinenergy/detail.php?id=17991`],lesson:J},desalter:{name:`Desalter`,what:`Fresh water is mixed into the crude and takes up its salt. In the vessel, an electric field makes the small water drops join. They grow heavy and settle. Salt left in the oil would corrode the equipment that follows. The crude is warmed first, in other heat exchangers that are not drawn here.`,value:[`Temperature of the crude as it leaves`,`115 to 150 °C`],source:ob,lesson:J},exchanger:{name:`Heat exchangers`,what:`Hot products from the column flow on one side of a metal wall and cooler crude on the other. The crude is warmed with heat that would otherwise be lost, so the furnace burns less fuel. The pipes with the hot products are not drawn.`,value:[`Crude after this preheating`,`about 290 °C`],source:ob,lesson:J},furnace:{name:`Furnace`,what:`Burners heat a long coil of pipe. The oil first passes through the warm gases near the top, then through the hot box beside the flames. The temperature has a limit: hotter oil would start to break down into coke.`,value:[`Oil temperature at the column inlet`,`650 to 700 °F (about 340 to 370 °C)`],source:sb,lesson:J},column:{name:`Distillation column`,what:`Hottest at the bottom and coolest at the top. Vapour bubbles up through liquid on each tray; heavier parts turn liquid low down, lighter parts higher up. It works close to the pressure of the air outside. Steam blown in at the bottom, small side columns and a heavier gas oil draw are left out here.`,value:[`Trays in a real column`,`30 to 50 (fewer are drawn here)`],source:ob,lesson:J},cuts:{name:`The cuts`,what:`From light to heavy: LPG, naphtha, kerosene, diesel and residue. Kerosene goes into jet fuel. The residue is refined further. Part of the heavy cuts is later cracked into more gasoline, which is why the final share is larger than the naphtha alone. The products fill more than the barrel because they are less dense than the crude.`,value:[`Gasoline from a 42-gallon barrel, US refineries, 2023`,`19.6 gallons, of 44.7 gallons of products in all`],source:cb,lesson:J},condenser:{name:`Condenser and drum`,what:`Fans blow air over finned tubes, and the vapour from the top of the column turns liquid. Part of that liquid goes back to the top tray to keep it cool. This is called reflux.`,lesson:J},stabiliser:{name:`Stabiliser`,what:`A smaller distillation column. The lightest part, LPG, leaves at its top as vapour. It is then cooled to a liquid and stored under pressure. The naphtha leaves at the bottom. The heater at the bottom and the cooler at the top are not drawn.`,lesson:J},hydrotreater:{name:`Hydrotreater`,what:`Hot naphtha and hydrogen flow down through beds of catalyst. The sulphur joins the hydrogen and leaves as a gas, hydrogen sulphide. Sulphur would spoil the catalyst of the next unit. The heater before the reactor is not drawn.`,value:[`One published example for naphtha`,`reactor held at 315 °C`],source:[`AIChE, “An Overview of Hydrotreating”, 2021`,`https://www.aiche.org/resources/publications/cep/2021/october/overview-hydrotreating`],lesson:J},catalyst:{name:`Catalyst`,what:`Small porous pellets that make a reaction go faster without being used up in it. For taking out sulphur they often hold cobalt and molybdenum. The pellets are drawn far larger than real.`,lesson:J},reformer:{name:`Catalytic reformer`,what:`Over a platinum catalyst, molecules change shape into ones with a higher octane number. The reactions take in heat, so the stream goes back through a heater before each reactor. They also give off hydrogen, which the hydrotreater can use. After the last reactor the product is cooled and the hydrogen is separated; this is not drawn.`,value:[`Temperature of the feed`,`500 to 540 °C`],source:[`Britannica, “Petroleum refining: naphtha reforming”`,`https://www.britannica.com/technology/petroleum-refining/Naphtha-reforming`],lesson:J},blend:{name:`Gasoline blending`,what:`No single unit makes finished gasoline. Reformate is mixed with other streams, such as gasoline from the cracker, until the mix meets the rules for octane, vapour pressure and sulphur. In many countries ethanol is added later, at the depot.`,lesson:J},depot:{name:`Product depot`,what:`Also called a terminal. It receives products in bulk, stores them and loads them into road tankers. Additives, and often ethanol, are mixed in during loading.`,lesson:J},truck:{name:`Road tanker`,what:`The tank is divided into compartments, so one trip can carry different fuels. It is filled from below, which keeps the driver on the ground and makes less vapour.`,value:[`Typical load, United States`,`8,000 to 10,000 gallons (30,000 to 38,000 litres)`],source:[`US Environmental Protection Agency, gasoline distribution analysis, 2024`,`https://www.epa.gov/system/files/documents/2024-03/ria_-gas-distribution_final_2024_eo12866vffv_final.pdf`],lesson:J},ust:{name:`Underground tank`,what:`Fuel runs in from the road tanker under its own weight, through a pipe that ends near the bottom. A pump inside the tank pushes it to the dispensers. Many modern tanks have two walls, so that a leak can be found before it reaches the soil.`},dispenser:{name:`Dispenser`,what:`It measures the fuel and shows the price. The nozzle shuts itself off when the car’s tank is full.`},fueltank:{name:`Fuel tank and line`,what:`The tank sits low, in front of the rear axle. An electric pump inside it sends the gasoline forward through a thin line under the floor.`},injector:{name:`Injector`,what:`An electric valve with tiny holes. In this engine it sprays straight into the cylinder; in others it sprays into the air pipe just before the valve. A second pump on the engine, not drawn, raises the pressure.`,value:[`Fuel pressure, direct injection`,`up to 350 bar`],source:lb},spark:{name:`Spark plug`,what:`A short electric spark between two metal tips lights the squeezed mix of fuel and air.`},piston:{name:`Piston and crankshaft`,what:`The burning gas expands and pushes the piston down. The rod turns the crankshaft, which drives the wheels through the gearbox. Only one of the four strokes gives power: the others draw in air, squeeze the mix and push out the burnt gas. One cylinder is drawn; most car engines have several.`},flare:{name:`Flare`,what:`A tall pipe with a flame at the top. It burns gas that cannot be used or must be let out quickly for safety. Burning is better than letting methane escape, because methane warms the climate far more than carbon dioxide does.`,value:[`Gas flared in the world, 2025`,`167 billion cubic metres`],source:[`World Bank, “2026 Global Gas Flaring Tracker Report”`,`https://www.worldbank.org/en/programs/gasflaringreduction/publication/2026-global-gas-flaring-tracker-report`],lesson:ab},amine:{name:`Amine tower`,what:`Also called the absorber or contactor. Water with an amine dissolved in it runs down over the trays while the gas bubbles up through it. The amine binds the hydrogen sulphide and the carbon dioxide. Gas from the field is often compressed a little before this step; that is not drawn.`,value:[`Gas is called sour above`,`5.7 mg of hydrogen sulphide per normal cubic metre`],source:[`US EPA, AP-42, section 5.3, “Natural Gas Processing”`,`https://www.epa.gov/sites/default/files/2020-09/documents/5.3_natural_gas_processing.pdf`],lesson:J},regenerator:{name:`Amine regenerator`,what:`Heat breaks the bond between the amine and the acid gases. They leave at the top. The hydrogen sulphide usually goes to a unit that turns it into solid sulphur; it stands behind, much simplified. The clean amine is cooled and pumped back to the first tower.`,lesson:J},glycol:{name:`Glycol tower`,what:`Glycol takes up water vapour from the gas. Structured packing, folded metal sheets, spreads it into a thin film so that gas and liquid touch over a large area. Ahead of a very cold step, a second dryer with solid grains takes out the last traces of water; it is not drawn.`,value:[`Water allowed in a sales pipeline, United States`,`4 to 7 lb per million cubic feet (about 64 to 112 mg per cubic metre)`],source:[`US EPA, Natural Gas STAR, “Replacing Glycol Dehydrators with Desiccant Dehydrators”`,`https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1004FE5.txt`],lesson:J},reboiler:{name:`Glycol heater`,what:`Water boils at a much lower temperature than glycol. So the right heat drives the water off as steam and leaves the glycol behind, ready to be used again.`,value:[`Boiling point of water`,`212 °F (100 °C); glycol boils far higher`],source:db,lesson:J},coldbox:{name:`Cold box`,what:`A heat exchanger made of many thin metal plates inside an insulated box. Warm gas goes one way, cold gas the other. They never mix; only heat passes through the metal.`,lesson:J},expander:{name:`Expander`,what:`The gas pushes a small wheel round and does work. That energy comes out of the gas, so the gas gets much colder than it would by passing a valve. The shaft often drives a small compressor on the other side. Ahead of it, a vessel takes out liquid that has already formed; it is not drawn.`,value:[`Temperature reached`,`about −120 °F (about −84 °C)`],source:db,lesson:J},demethaniser:{name:`Demethaniser`,what:`A cold distillation column. Methane leaves at the top as a gas. Ethane and everything heavier collects at the bottom as a liquid. A heater at the bottom, not drawn, drives the last methane out of that liquid.`,value:[`Ethane taken out of the gas by this process`,`90 to 95 %`],source:db,lesson:J},ngl:{name:`Natural gas liquids`,what:`Ethane, propane, butane and a little natural gasoline. Ethane is a raw material for plastics. Propane and butane are sold in bottles as LPG. They stay liquid because the tanks hold them under pressure.`,lesson:J},compressor:{name:`Centrifugal compressor`,what:`Gas enters each wheel near the shaft and is thrown outward. In the narrow channel around the wheel it slows down, and speed turns into pressure. The next wheel does the same again. Compressor stations stand along the pipeline too, because friction uses up the pressure.`,value:[`Distance between stations on a gas pipeline`,`about 40 to 100 miles (65 to 160 km)`],source:[`US pipeline regulator PHMSA, “Pump and Compressor Stations”`,`https://primis.phmsa.dot.gov/stakeholder-comms/factsheets/fspumpstations/`],lesson:J},turbine:{name:`Gas turbine`,what:`It works like a jet engine. Air is squeezed, gas is burnt in it, and the hot stream turns blades on a shaft. The shaft drives the compressor. Other stations use a piston engine or an electric motor.`,lesson:J},cooler:{name:`Gas cooler`,what:`Fans pull outside air past finned tubes that carry the gas. Cool gas takes up less space, so more of it fits through the pipe, and the coating of the pipe is not harmed by heat.`,lesson:J},gasline:{name:`Gas pipeline`,what:`Welded steel pipe with a coating against rust, laid in a trench and covered with soil. A weak electric current gives it extra protection. The trench is drawn open here, and the way is far shorter than in reality.`,value:[`Pressure in long-distance lines`,`200 to 1,500 psi (about 14 to 103 bar)`],source:[`US National Energy Technology Laboratory, gas compressor overview, 2017`,`https://www.netl.doe.gov/projects/files/NGCompressorsandProcessors%E2%80%93OverviewandPotentialImpactonPowerSystemReliability_071817.pdf`],lesson:J},pig:{name:`Pig`,what:`Rubber discs seal against the wall, so the gas behind pushes the tool forward. Simple pigs sweep out liquid and dirt. Smart pigs carry sensors that look for rust, dents and thin spots.`,lesson:J},blockvalve:{name:`Block valve`,what:`If the pipe is damaged or needs repair, the valves on both sides close. Then only the gas between them can be lost. The big valve sits underground and its handle or motor stands above.`,lesson:J},powerplant:{name:`Gas-fired power station`,what:`A gas turbine turns a generator. In many stations its hot exhaust also makes steam, and the steam turns a second turbine. That gives more electricity from the same gas.`,value:[`Share of electricity from large US power stations made with natural gas, 2025`,`about 41 %`],source:[`US Energy Information Administration, “Electricity in the United States”`,`https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php`],lesson:J},regulator:{name:`Pressure regulator`,what:`A spring pushes the plug open and the outlet pressure, acting on a rubber disc called the diaphragm, pushes it closed. If people use more gas, the outlet pressure drops, the plug opens wider and more gas flows. Gas gets colder when its pressure drops, so large stations warm it first; the heater is not drawn.`,value:[`Pressure in some distribution networks`,`as low as 3 psi (about 0.2 bar)`],source:fb,lesson:J},odorant:{name:`Odorant`,what:`A liquid with a very strong smell, usually a sulphur compound called a mercaptan. A few drops are enough. It burns with the gas.`,value:[`US rule: people must be able to smell gas in air`,`at one fifth of the level at which it can burn`],source:[`US Code of Federal Regulations, 49 CFR 192.625`,`https://www.ecfr.gov/current/title-49/subtitle-B/chapter-I/subchapter-D/part-192/subpart-L/section-192.625`],lesson:J},gasmain:{name:`Gas main`,what:`The pipe under the street that serves many houses. New ones are often made of polyethylene, a tough yellow or black plastic that does not rust. It can only be used where the pressure is low.`,lesson:J},meter:{name:`Gas meter`,what:`It measures the volume of gas that passes, so that the user pays for what is used. A small regulator beside it brings the pressure down one last time.`,value:[`Pressure at the customer’s meter`,`as low as ¼ psi (about 0.02 bar)`],source:fb},burner:{name:`Burner`,what:`Gas leaves a tiny hole as a fast jet and pulls air into the tube with it. They mix on the way to the ring of small holes. More air flows in around the flames. The front half of the burner is cut away.`},flame:{name:`Blue flame`,what:`Blue means that the gas has enough air and burns completely. A yellow flame has too little air: it makes soot and can make carbon monoxide, a poisonous gas without smell. That is why a yellow flame should be checked.`},producedwater:{name:`Produced water`,what:`Water that comes up with the oil. It lay in the rock with the oil, or was pumped down earlier. It holds dissolved salt, so it cannot simply be poured away. Old fields often produce more water than oil.`,value:[`Salt content`,`brine, often saltier than sea water`],source:[`US EPA, “Class II Oil and Gas Related Injection Wells”`,`https://www.epa.gov/uic/class-ii-oil-and-gas-related-injection-wells`],lesson:ab},hydrocyclone:{name:`Hydrocyclone`,what:`Water enters from the side and spins, like water in a drain but much faster. Heavy water is forced to the wall and light oil to the centre. It has no moving parts. A real unit holds many thin tubes side by side; one is drawn, much enlarged.`,value:[`A plain gravity separator leaves oil drops smaller than`,`about 50 microns`],source:pb,lesson:ab},flotation:{name:`Gas flotation`,what:`Very small oil drops rise too slowly on their own. A gas bubble that sticks to a drop lifts it much faster. Some modern hydrocyclones reach the same small size. The foam flows over a wall into its own space. Filters often follow, because sand and dirt could block the rock; they are not drawn.`,value:[`Oil drops removed down to`,`about 10 microns`],source:pb,lesson:ab},injpump:{name:`Injection pump`,what:`Several impellers in a row, each adding pressure. The water must enter the rock against the pressure that is already there, but not so hard that the rock above cracks.`,lesson:ab},injwell:{name:`Injection well`,what:`Built like the oil well, with casing, cement, tubing and a packer, but the flow goes down. The steel and the cement keep the salt water away from fresh water near the surface. In some fields, mainly at sea, the clean water is released instead, under strict limits.`,value:[`Fluids injected in oil and gas injection wells, United States`,`over 2 billion gallons a day (over 7.5 million cubic metres)`],source:[`US EPA, “Class II Oil and Gas Related Injection Wells”`,`https://www.epa.gov/uic/class-ii-oil-and-gas-related-injection-wells`],lesson:ub},injtubing:{name:`Injection tubing`,what:`The pipe the water goes down in. It is not cemented, so it can be pulled out and replaced, for example when salt water has corroded it.`,lesson:[`Completions`,`specialties/completions.html`]},injpacker:{name:`Packer`,what:`A seal between the tubing and the casing. It keeps the pumped water below it, so the water goes into the rock and not up around the tubing.`,lesson:[`Completions`,`specialties/completions.html`]},waterflood:{name:`Water injection`,what:`Taking oil out lowers the pressure in the rock, and the flow slows down. Water pumped in below the oil holds the pressure up and sweeps oil toward the producing wells. Some oil always stays behind in the pores.`,lesson:ub}};function hb(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new vo;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=gb(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=gb(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function gb(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new no(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var _b=`
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*vn(p)+.25*vn(p*2.03+7.1)+.125*vn(p*4.1+3.7)+.0625*vn(p*8.3+1.9)+.03; }
`;function vb(e,t,n,r,i=!1){return e.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWP;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWP=`+(i?`wq.xyz;`:`(modelMatrix*wq).xyz;`)),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vWP;${_b}${n}`).replace(`#include <color_fragment>`,`#include <color_fragment>
float hgt=0.,rgh=1.; vec3 P=vWP;
${r}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor*rgh,.04,1.);`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
{ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2); normal=normalize(abs(dt)*normal-gr); }`)},e.customProgramCacheKey=()=>n+r+i,e}var Y=class{parts=new Map;put(e,t,n=[0,0,0],r=[0,0,0],i=[1,1,1]){let a=e.index?e.toNonIndexed():e;for(let e of Object.keys(a.attributes))e!==`position`&&e!==`normal`&&a.deleteAttribute(e);a.applyMatrix4(new mr().compose(new V(...n),new vn().setFromEuler(new wr(...r)),new V(...i)));let o=this.parts.get(t);return o?o.push(a):this.parts.set(t,[a]),this}box(e,t,n,r,i,a){return this.put(new al(t,n,r),e,i,a)}cyl(e,t,n,r,i,a=24){let[o,s]=typeof t==`number`?[t,t]:t;return this.put(new sl(o,s,n,a),e,r,i)}rod(e,t,n,r,i=6){let a=new V(...t),o=new V(...n),s=new sl(r,r,a.distanceTo(o),i,1,i<7);return s.applyQuaternion(new vn().setFromUnitVectors(new V(0,1,0),o.clone().sub(a).normalize())),this.put(s,e,a.add(o).multiplyScalar(.5).toArray())}pipe(e,t,n,r=n*3,i=14){let a=new au,o=t.map(e=>new V(...e)),s=o[0];for(let e=1;e<o.length-1;e++){let t=Math.min(r,o[e].distanceTo(o[e-1])*.45,o[e].distanceTo(o[e+1])*.45),n=o[e].clone().add(o[e-1].clone().sub(o[e]).setLength(t)),i=o[e].clone().add(o[e+1].clone().sub(o[e]).setLength(t));a.add(new eu(s,n)),a.add(new nu(n,o[e],i)),s=i}a.add(new eu(s,o[o.length-1]));for(let t of a.curves)this.put(new nf(t,t instanceof eu?1:7,n,i),e);return this}flange(e,t,n,r,i,a=`y`){let o=a===`x`?[0,0,Math.PI/2]:a===`z`?[Math.PI/2,0,0]:[0,0,0];this.cyl(e,n,r,i,o,28);for(let e=0;e<8;e++){let s=e/8*Math.PI*2+.2,c=Math.cos(s)*n*.82,l=Math.sin(s)*n*.82,u=a===`y`?[i[0]+c,i[1],i[2]+l]:a===`x`?[i[0],i[1]+c,i[2]+l]:[i[0]+c,i[1]+l,i[2]];this.cyl(t,n*.09,r*1.7,u,o,6)}return this}vessel(e,t,n,r,i,a,o,s=!1){let c=(e,t,n)=>{let r=[];for(let i=0;i<=9;i++){let a=i/9*Math.PI/2;r.push(new B(e*Math.sin(a),-t-n*Math.cos(a)))}return[...r,...r.map(e=>new B(e.x,-e.y)).reverse()]},l=c(n,r/2,Math.max(a,.001)),u=c(n-i,r/2-(a?0:i),Math.max(a-i,.001)),d=s?[0,0,-Math.PI/2]:[0,0,0];this.put(new xd(l,30,Math.PI/2,Math.PI),e,o,d),this.put(new xd([...u].reverse(),30,Math.PI/2,Math.PI),e,o,d);let f=e=>[...e,...e.slice(1,-1).map(e=>new B(-e.x,e.y)).reverse()],p=new su(f(l));return p.holes.push(new ou(f(u))),this.put(new Td(p),t,o,d)}flush(e,t=!0){for(let[n,r]of this.parts){let i=new cc(hb(r),n);i.castShadow=t,i.receiveShadow=!0,e.add(i)}this.parts.clear()}};function yb(e,t,n,r=28){let i=new su,a=Math.PI,o=Math.PI*2;return i.absarc(0,0,t,a,o,!1),e>0&&i.absarc(0,0,e,o,a,!0),i.closePath(),new vd(i,{depth:n,bevelEnabled:!1,curveSegments:r}).rotateX(Math.PI/2)}var bb=e=>()=>(e=e*16807%0x7fffffff)/0x7fffffff,xb=1.708,Sb=_2(xb),Cb=.1,wb=.7,Tb=.86,Eb=e=>(Math.max(0,e)+wb)/(Sb+wb),e8=e=>Math.min(Tb,Cb/Eb(e));function t8(e,t){let n=(t-e)/60;if(n<=0)return 0;let r=0;for(let t=0;t<60;t++)r+=e8(e+(t+.5)*n)*n;return r}var n8=t8(0,Sb),r8=class e{phase=`enter`;t=0;top=Sb;foot=Sb;pump=1;closed=0;lift=0;down=0;up=0;mud=0;late=0;get choices(){return this.phase===`choose`?[`shut`,`wait`]:this.phase===`wait`?[`shut`]:this.phase===`blowout`?[`shut`,`again`]:this.phase===`safe`?[`again`]:[]}act(t){this.choices.includes(t)&&(t===`again`?Object.assign(this,new e):this.go(t===`shut`?`shut`:`wait`))}go(e){this.phase=e,this.t=0,e===`shut`&&(this.late=this.gain)}get gain(){return h2(t8(this.top,this.foot)/n8)}get flow(){return this.phase===`blowout`?1:this.phase===`kill`?.2+.25*h2(1-this.top/Sb):this.phase===`heavy`?.2:(1-this.closed)*(.3*this.pump+(this.phase===`safe`?0:.12+.5*this.gain)*K(0,3,this.phase===`enter`?this.t:9))}get pressure(){let e=.3+.45*this.late;return this.phase===`shut`?e*K(3.4,6,this.t):this.phase===`kill`?this.foot<Sb-.01?.18+(e+.25*(1-this.top/Sb)-.18)*h2(this.foot/9):e+.25*(1-this.top/Sb):this.phase===`heavy`?.18*(1-this.up):0}step(e){this.t+=e;let t=this.t,n=.95+2.2*(1-this.top/Sb)**2;if((this.closed<1||this.phase===`kill`||this.phase===`heavy`)&&(this.mud+=e*(this.phase===`kill`||this.phase===`heavy`?.7:1)*(.25+.75*this.pump)),(this.phase===`choose`||this.phase===`blowout`)&&t>30)return this.act(`shut`);if(this.phase===`enter`)this.top=Math.max(Sb-3.2,this.top-.36*e*K(1,3,t)),t>11&&this.go(`choose`);else if(this.phase===`wait`)this.top=Math.max(0,this.top-n*e),this.top<=0&&this.go(`blowout`);else if(this.phase===`shut`)this.lift=Math.max(this.lift,K(0,1.1,t)),this.pump=Math.min(this.pump,1-K(1.1,2,t)),this.closed=Math.max(this.closed,K(2,3.4,t)),this.closed<1&&(this.top=Math.max(0,this.top-.3*e)),t>10.5&&this.go(`kill`);else if(this.phase===`kill`){this.pump=K(0,1,t)*.6;let n=1.9*K(0,1.5,t);this.foot=Math.max(0,this.foot-n*e),this.top=Math.max(0,this.top-n*1.12*e),this.foot<=0&&this.go(`heavy`)}else this.phase===`heavy`?(this.down=h2(t/4),this.up=h2((t-4)/5.5),t>10.5&&this.go(`safe`)):this.phase===`safe`&&(this.closed=1-K(1,2.5,t),this.pump=Math.max(.6,K(2,3,t)),this.lift=1-K(3,4,t))}settle(){if(this.phase===`choose`||this.phase===`blowout`)return;let e=this.phase;for(let t=0;t<900&&this.phase===e;t++)this.step(.05)}get text(){let e=this.t;switch(this.phase){case`enter`:return e<5.5?`What if the mud were too light? Gas from the rock pushes into the well: a kick.`:`The gas pushes mud out at the top, so the mud tanks rise. You are the driller now.`;case`choose`:return`More mud comes out than goes in. What do you do?`;case`wait`:return this.top>Sb*.5?`The gas climbs. Less mud lies above it, so the pressure falls and the gas expands.`:`It takes more and more room. The mud left in the well weighs less, so more gas comes in.`;case`blowout`:return`Gas reaches the rig floor: a blowout. One spark can light it. A real crew never waits.`;case`shut`:return e<4.6?`You lift the bit, stop the pumps and close the preventer around the pipe.`:`The flow stops. The gauges now show how hard the rock pushes, and the crew writes it down.`;case`kill`:return`The gas is pumped out slowly through the choke, a valve that keeps pressure on the well.`;case`heavy`:return`Heavier mud then fills the well. Its weight alone holds the gas back again.`;case`safe`:return`The well is safe. The preventer opens, and drilling can go on.`}}get view(){let e=this.t,t=e=>({pos:[1.9,-e+.6,7.6],look:[0,-e-1.5,0]}),n={pos:[-1.6,3.4,13.5],look:[-2.3,.9,-1]},r={pos:[1.4,1.9,6.2],look:[.1,.7,0]};return this.phase===`enter`?e<5.5?t(Sb-1.2):n:this.phase===`choose`||this.phase===`blowout`?n:this.phase===`wait`?this.top>3?t(this.top+1.2):n:this.phase===`shut`?r:this.phase===`kill`&&this.top>3?t(this.top+1.2):r}},i8=.55,a8=[{text:`Gas`,at:[.3,-Sb+.5,0],from:0,to:9,note:`kick`,on:[`enter`]},{text:`Mud tanks`,at:[-6.6,1.35,-2.5],from:0,to:9,water:!0,note:`pitgain`,on:[`enter`,`choose`,`wait`,`blowout`]},{text:`Blowout preventer`,at:[.6,.9,.1],from:0,to:9,note:`bop`,on:[`choose`,`blowout`]},{text:`Annular preventer`,at:[.5,1.4,.1],from:0,to:9,note:`annular`,on:[`shut`,`kill`,`heavy`,`safe`]},{text:`Pipe rams, a second barrier`,at:[1,.55,.1],from:0,to:9,note:`bop`,on:[`shut`,`heavy`]},{text:`Choke line`,at:[1.35,.76,.1],from:0,to:9,note:`chokeline`,on:[`kill`,`heavy`]}],o8=.17,s8=.3,c8=`
uvec2 pcg(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
vec2 gc(ivec2 c){ return vec2(c)+.5+(vec2(pcg(uvec2(c+32768)))/4294967295.-.5)*.72; }
float smn(float a,float b){ float h=max(${s8}-abs(a-b),0.)/${s8}; return min(a,b)-h*h*${s8}*.25; }
/** x: distance from the cell edge, y: a number that belongs to the grain. */
vec2 grain(vec2 P){ vec2 x=P/${o8}; ivec2 ip=ivec2(floor(x)),mc=ip; float best=9.; vec2 m=vec2(0);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ ivec2 c=ip+ivec2(i,j); vec2 r=gc(c)-x; float d=dot(r,r); if(d<best){best=d;m=r;mc=c;} }
 float e=1.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ if(i==0&&j==0)continue; vec2 r=gc(mc+ivec2(i,j))-x; e=smn(e,dot(.5*(m+r),normalize(r-m))); }
 return vec2(e,float(pcg(uvec2(mc+9000)).x)/4294967295.); }
`,l8=e=>{let t=String(e);return/[.e]/.test(t)?t:t+`.`},u8=e=>{let t=new U(e);return`vec3(${t.r.toFixed(4)},${t.g.toFixed(4)},${t.b.toFixed(4)})`},d8={uD:{value:new B},uPore:{value:0},uPerf:{value:0},uFlow:{value:0},uT:{value:0},uOWC:{value:e2},uExtra:{value:0},uJet:{value:0}},f8=`
uniform float uPerf;
/** Depth into a perforation tunnel: 0 outside, 1 on its axis. The tunnels open one after the other. */
float tunnel(vec3 P){ if(uPerf<=0.) return 0.; float o=0.; ${G.perfs.map((e,t)=>`{ float k=clamp(uPerf*${G.perfs.length}.-${t}.,0.,1.); float l=.3+(${l8(G.reach)}-.3)*k; float r=.085*sqrt(clamp(1.-(abs(P.x)-.28)/(l-.27),0.,1.)); if(k>0.&&r>0.) o=max(o,1.-abs(P.y+${l8(e)})/r); }`).join(` `)} return max(o,0.); }
`,p8=`${f8}${c8}
uniform vec2 uD; uniform float uPore,uFlow,uT,uOWC,uExtra,uJet;
float ar(float x){ return -5.632*(1.-exp(-x*x/256.)); }
float landY(float x){ return x<78.?0.: x<86.?-(x-78.)*.75: x<128.?-6.: x<134.?x-134.:0.; }
float bore(float y){ return y>-min(uD.x,${l8(G.shoe)})?${l8(G.r1)}: y>-uD.x?${l8(G.r2)}:0.; }
/** The second well and the buried gas pipes: open in the rock, so that their own models can sit there. */
bool buried(vec3 P,float a,float b,float y,float r){ return (P.x<a&&P.x>b&&length(vec2(P.y-y,P.z))<r)||(P.y>y&&min(length(vec2(P.x-a,P.z)),length(vec2(P.x-b,P.z)))<r); }
bool jet(vec3 P){ float a=${l8(v3.a)},y=${l8(v3.y)}; return uJet>.5&&P.z>-1.&&((P.x<a&&P.x>${l8(v3.b)}&&length(vec2(P.y-y,P.z))<${l8(v3.r)})||(P.y>y&&P.y<${l8(v3.top)}&&length(vec2(P.x-a,P.z))<${l8(v3.r)})); }
bool extra(vec3 P){ if(uExtra<.5||P.z<-1.||P.x>-11.) return false; if(P.x>-13.) return P.y>-${l8(c3.deep)}&&length(vec2(P.x-(${l8(c3.x)}),P.z))<(P.y>-${l8(c3.shoe)}?${l8(c3.r1)}:${l8(c3.r2)}); return buried(P,${l8(_4.a)},${l8(_4.b)},${l8(_4.y)},${l8(_4.r)})||buried(P,${l8(v4.a)},${l8(v4.b)},${l8(v4.y)},${l8(v4.r)}); }
`,m8=`
 float fw=length(fwidth(P)),A=ar(P.x),dep=landY(P.x)-P.y, wob=(vn(vec3(P.x*.32,P.y*.5,P.z*.32))-.5);
 float s=P.y-A*smoothstep(0.,19.,-P.y)+wob*.28, big=vn(vec3(P.x*.05,s*1.15,3.1)), lam=vn(vec3(P.x*.22+wob,s*8.,P.z*.22)), fin=vn(vec3(P.x*1.3,s*26.,P.z*1.3)), g=fbm(P*5.); g=mix(g,fbm(P*31.),.38*(1.-smoothstep(.006,.03,fw)));
 float near1=1.-smoothstep(.02,.09,fw), nearF=1.-smoothstep(.004,.02,fw);
 float cap=${l8(e2+2.6)}+A, res=${l8(e2)}+A, low=${l8(e2-3.6)}+A, src=${l8(e2-7.6)}+A, y=P.y+wob*.1;
 vec3 c; float rel=0.;
 if(dep<.03+.02*wob){ // the desert floor
   float dune=vn(vec3(P.x*.12,1.7,P.z*.12)), rip=sin((P.z*1.1+P.x*.35+3.*vn(vec3(P.xz*.5,2.)))*9.);
   c=mix(${u8(0xd8c39b)},${u8(0xe6d6b4)},dune)*(.93+.12*g); c=mix(c,${u8(0xb99f78)},smoothstep(.62,.8,vn(vec3(P.xz*.4,9.)))*.4); rel=(rip*.006+g*.05)*near1; if(P.x>78.&&P.x<134.) c*=.7;
 } else if(dep<.5+.12*wob){ c=mix(${u8(0xcdb588)},${u8(0xb89c70)},smoothstep(0.,.5,dep))*(.86+.25*g); rel=g*.05*near1;
 } else if(y>-12.){ c=mix(${u8(0xb59b78)},${u8(9928799)},smoothstep(.35,.65,big)); c=mix(c,${u8(8352612)},smoothstep(.62,.7,vn(vec3(P.x*.03,s*.8,8.)))*.7);
   float aq=smoothstep(-4.55,-4.45,s)*(1.-smoothstep(-2.75,-2.65,s)); c=mix(c,${u8(0xa9b0a4)},aq*.62); c*=.84+.2*lam*near1+.1*g+.12*(1.-near1); rel=(lam*.05+g*.035)*near1;
 } else if(y>cap){ c=mix(${u8(0xc2ad8b)},${u8(0xa48b69)},smoothstep(.3,.7,big)); c=mix(c,${u8(9143159)},smoothstep(.6,.72,vn(vec3(P.x*.03,s*.9,5.)))*.75); c*=.86+.2*lam*near1+.08*g; rel=(lam*.05+g*.03)*near1;
 } else if(y>res){ c=mix(${u8(6121582)},${u8(4805465)},lam)*(.86+.2*fin*nearF+.14*g); rel=(lam*.028+fin*.012)*near1; // tight shale: fine, even layers
 } else if(y>low){ // sandstone: oil above the contact, water below it
   float cross=vn(vec3((P.x+s*2.2)*.7,s*5.,P.z*.7)); c=${u8(0xd9bf8c)}*(.84+.18*cross*near1+.16*g); rel=(cross*.03+g*.04)*near1; float oil=smoothstep(uOWC-.05,uOWC+.05,P.y+wob*.04);
   vec3 wet=mix(${u8(0xc3c8c6)},${u8(9404790)},oil); c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),mix(.45,.3,oil)); c*=wet*mix(1.35,1.5,oil);
   if(uPore>0.){ vec2 q=grain(P.xy); float px=fw/${l8(o8)}, d=q.x-${l8(.045)}, k=smoothstep(-px,px,d), film=smoothstep(-px,px,d+.028);
     vec3 rock=mix(${u8(0xe3cfa2)},${u8(0xc7a673)},fract(q.y*7.3)); rock=mix(rock,${u8(0xd8d3c8)},step(.72,q.y)); rock=mix(rock,${u8(0xb58a6b)},step(q.y,.1)); rock*=.8+.34*fbm(P*22.+q.y*40.);
     float way=length(vec2(abs(P.x)-1.45,P.y+22.8)), pulse=.5+.5*sin(way*16.+uT*3.4); vec3 fl=mix(${u8(8366520)},${u8(3809556)}*(1.+uFlow*1.1*pulse),oil);
     vec3 pc=mix(mix(fl,${u8(0x9cc4d2)},film),rock*mix(.62,1.,smoothstep(0.,.16,d)),k); float dome=sqrt(clamp(d/.34,0.,1.));
     c=mix(c,pc,uPore); rel=mix(rel,dome*k*.055+k*.004*fbm(P*30.),uPore); rgh=mix(1.,mix(.3,1.,k),uPore); }
 } else if(y>src){ c=mix(${u8(0xa89a84)},${u8(9273712)},big)*(.86+.2*lam*near1+.1*g); rel=(lam*.045+g*.03)*near1;
 } else { c=mix(${u8(3879990)},${u8(2630437)},lam)*(.8+.5*fin*nearF+.2*g); c=mix(c,${u8(6179384)},smoothstep(.74,.86,vn(vec3(P.x*2.2,s*22.,P.z*2.)))*near1*.8); rel=(lam*.03+fin*.014)*near1; }
 float ed=min(min(abs(y-cap),abs(y-res)),min(abs(y-low),abs(y-src))); if(dep>.6) c*=mix(1.,.72,(1.-smoothstep(.0,.03+fw,ed)));
`,h8=`
 float tn=tunnel(P); if(tn>0.){ c=mix(${u8(3811872)},${u8(5910548)}*(1.+.5*sin(abs(P.x)*14.+uT*5.)),uFlow)*(.5+.5*tn); rel=-sqrt(1.-(1.-tn)*(1.-tn))*.08; rgh=mix(1.,.3,uFlow); }`,g8=` if(uExtra>.5&&dep>.03){ float in1=step(${l8(_4.b)}-.5,P.x)*step(P.x,${l8(_4.a)}+.5)*smoothstep(${l8(_4.y)}-.54,${l8(_4.y)}-.44,P.y), in2=step(${l8(v4.b)}-.4,P.x)*step(P.x,${l8(v4.a)}+.4)*smoothstep(${l8(v4.y)}-.38,${l8(v4.y)}-.28,P.y); float k=max(in1,in2); c=mix(c,${u8(0xc9b189)}*(.7+.45*fbm(P*7.)),k*.8); rel+=k*.01*vn(P*16.)*near1; }`;function _8(){let e=e=>vb(new mf({roughness:.96,side:+!e}),d8,p8,`${e?` if(P.z>-1.&&length(P.xz)<bore(P.y)) discard; if(extra(P)||jet(P)) discard; if(P.x>222.9&&P.x<229.2&&P.y<-.55&&P.y>-3.4&&P.z>-1.) discard;`:``}${m8}${e?g8+h8:` c*=.62; rel+=.012*sin(P.y*34.);`} diffuseColor.rgb=c; hgt=rel;`);return{rock:e(!0),wall:e(!1)}}var v8=`
const vec3 HEAVY=vec3(.30,.20,.13);
float cells(vec2 p,float s,float r){ p/=s; vec2 i=floor(p),f=fract(p)-.5; float a=h31(vec3(i,3.)),b=h31(vec3(i,8.)); return (1.-smoothstep(r*.8,r,length(f-(vec2(a,b)-.5)*(1.-2.*r)*.9)))*step(h31(vec3(i,5.)),.92); }
vec3 gassy(vec3 c,vec2 p){ float y=-p.y; if(uGas.y<=uGas.x||y<uGas.x-.25||y>uGas.y+.05) return c;
 float edge=smoothstep(uGas.x-.25,uGas.x+.35,y), k=min(.86,uGas.z*(uGas.w+uD.x)/(max(y,0.)+uGas.w)), r=.5*sqrt(k)*edge, up=uM*1.1;
 float a=max(cells(vec2(p.x+.02*sin(y*3.),p.y-up),.1,min(.47,r*1.25)),cells(vec2(p.x+.07,p.y-up*1.25),.17,min(.47,r*1.15)*smoothstep(.12,.3,k)));
 return mix(c,vec3(.93,.64,.30),a*.92); }
`,y8=2.3,b8=13.4,x8=[.075,.12],S8=[.06,.2],C8=[.45,.5],w8=[.29,.335],T8=[.1,.145],E8=class{shell;root=new H;rig=new H;block=new H;bop=new H;diverter=new H;tree=new H;line=new H;head=new H;bit=new H;collars;wall1;wall2;floor1;string;joints;above;aboveJoints;fluid;plug;cas1;cem1;cas2;cem2;tub;pack;drops;seeds=[];F={uD:d8.uD,uT:d8.uT,uBit:{value:0},uBase:{value:.6},uState:{value:new lr},uRise:{value:-30},uIn:{value:0},uM:{value:0},uPump:{value:1},uGas:{value:new lr},uHeavy:{value:new B}};kick=null;steel;m;constructor(e){this.shell=e;let t=(t,n=.62,r=.1)=>e(vb(new mf({color:t,roughness:n,metalness:r}),{},``,` float n=fbm(P*2.6),e=fbm(P*11.); diffuseColor.rgb*=.86+.2*n; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.29,.2),smoothstep(.5,.75,n)*.22*smoothstep(3.,.0,P.y)); rgh=.8+.5*e;`));this.m={white:t(0xdfe1dc),blue:t(5074816),dark:t(3753035,.7),zinc:t(0xa7adad,.5,.55),sand:t(0xb9a988,.8),red:t(9194048),rubber:t(2303786,.9,0),pipe:t(7172982,.42,.75),concrete:t(0xb4aea2,.95,0),deck:t(6975860,.8,.2)},this.steel=new mf({color:0xb9c0c3,roughness:.36,metalness:.75}),vb(this.steel,{uPerf:d8.uPerf},f8,` float n=fbm(vec3(P.x*9.,P.y*1.2,P.z*9.)); diffuseColor.rgb*=.8+.3*n; float tn=tunnel(P); if(tn>0.&&abs(P.x)>.28&&abs(P.x)<.34){ diffuseColor.rgb=vec3(.02,.013,.008); rgh=2.5; } else rgh=.8+.5*n;`),this.ground(),this.section(),this.rigging(),this.wellhead(),this.christmasTree(),this.migration(),this.desert()}mesh(e,t,n=this.root){let r=new cc(e,t);return r.castShadow=r.receiveShadow=!0,n.add(r),r}ground(){let e=-152,t=e=>e<78?0:e<86?-(e-78)*.75:e<128?-6:e<134?e-134:0,{rock:n,wall:r}=_8();this.shell(n);let i=new su;i.moveTo(e,-36),i.lineTo(e,0);for(let e of[78,86,128,134,400])i.lineTo(e,t(e));i.lineTo(400,-36),i.closePath();let a=this.mesh(new vd(i,{depth:34,bevelEnabled:!1}).translate(0,0,-34),n);a.castShadow=!1;let o=e=>this.mesh(new sl(e,e,1,40,1,!0,Math.PI/2,Math.PI).translate(0,-.5,0),r);this.wall1=o(G.r1),this.wall2=o(G.r2),this.floor1=this.mesh(new wd(.01,G.r1,32,1,0,Math.PI).rotateX(-Math.PI/2),tx());let s=new Cd(900,420,450,84).rotateX(-Math.PI/2).translate(115,0,-244),c=s.attributes.position;for(let e=0;e<c.count;e++){let t=c.getX(e),n=c.getZ(e),r=h2((-n-34)/60),i=K(77,88+3*Math.sin(n*.05),t)*(1-K(126+3*Math.sin(n*.07),136,t)),a=Math.max(0,Math.sin(t*.045+Math.sin(n*.03)*1.6)*Math.sin(n*.05+t*.012))*7+Math.max(0,Math.sin(t*.017+1)*Math.cos(n*.021))*13;c.setY(e,r*a*(1-i)-.02-i*(n>-42?6:7))}s.computeVertexNormals(),this.mesh(s,this.shell(vb(new mf({color:0xdcc9a3,roughness:1}),{},``,` float n=fbm(P*.35); diffuseColor.rgb*=.86+.25*n; hgt=.25*n*(1.-smoothstep(.05,.4,length(fwidth(P))));`))).castShadow=!1;let l=new cc(new Cd(75,420).rotateX(-Math.PI/2).translate(107,-.32,-244),this.shell(new mf({color:6001818,roughness:.35})));this.root.add(l)}section(){let e=vb(new mf({color:0xa9a9a4,roughness:.95}),{uPerf:d8.uPerf},f8,` float n=fbm(P*14.); diffuseColor.rgb*=.8+.34*n; hgt=n*.02; float tn=tunnel(P); if(tn>0.) diffuseColor.rgb=vec3(.03,.018,.01);`);this.cas1=this.mesh(yb(C8[0],C8[1],1),this.steel),this.cem1=this.mesh(yb(C8[1],G.r1,1),e),this.cas2=this.mesh(yb(w8[0],w8[1],1),this.steel),this.cem2=this.mesh(yb(w8[1],G.r2,1),e),this.plug=this.mesh(yb(.001,w8[0],1),e),this.string=this.mesh(yb(x8[0],x8[1],1,20),this.steel),this.tub=this.mesh(yb(T8[0],T8[1],1,20),this.steel),this.joints=new bc(yb(x8[0],x8[1]+.035,.26,18),this.steel,12),this.joints.frustumCulled=!1,this.root.add(this.joints),this.above=this.mesh(new sl(x8[1],x8[1],1,20).translate(0,.5,0),this.steel),this.aboveJoints=new bc(new sl(x8[1]+.035,x8[1]+.035,.26,20),this.steel,5),this.aboveJoints.frustumCulled=!1,this.root.add(this.aboveJoints),this.collars=this.mesh(yb(S8[0],S8[1],2.7,20),this.steel);let t=new Y,n=this.m.zinc,r=this.steel;t.cyl(this.m.dark,[.4,.5],.3,[0,1.35,0]),t.cyl(n,[.5,.86],.34,[0,1.05,0],void 0,30);for(let e=0;e<3;e++){let i=e/3*Math.PI*2+.5,a=Math.cos(i),o=Math.sin(i),s=new V(-a,-.42,-o).normalize(),c=new vn().setFromUnitVectors(new V(0,1,0),s),l=[],u=new xd([[0,-.36],[.4,-.36],[.44,-.2],[.33,.06],[.2,.26],[0,.34]].map(e=>new B(e[0],e[1])),26).toNonIndexed();for(let[t,n,r]of[[-.24,.43,15],[0,.34,11],[.22,.2,7]])for(let i=0;i<r;i++)l.push(new sl(.018,.06,.15,4).toNonIndexed().rotateZ(-Math.PI/2+.35).translate(n+.05,t,0).rotateY((i+e*.3)/r*Math.PI*2));let d=(e,n)=>t.put(e.applyQuaternion(c).translate(a*.52,.5,o*.52),n);d(u,this.m.dark),d(hb(l),r),t.put(new al(.3,.8,.46),n,[a*.8,.72,o*.8],[0,-i,0]),t.cyl(this.m.dark,.09,.2,[Math.cos(i+1.05)*.5,.84,Math.sin(i+1.05)*.5])}t.flush(this.bit),this.bit.traverse(e=>{e.castShadow=!1}),this.root.add(this.bit);let i=vb(new mf({roughness:.55}),this.F,`
uniform vec2 uD,uHeavy; uniform float uT,uBit,uRise,uBase,uIn,uM,uPump; uniform vec4 uGas; // gas: top, foot, share at the bottom, height of the air
 uniform vec4 uState; // string in, casing 1 depth, casing 2 depth, tubing depth
float chev(float x,float y){ float v=fract(y*1.5-abs(x)*2.6); return smoothstep(.0,.04,v)*(1.-smoothstep(.1,.16,v)); }
${v8}`,`
 float ax=abs(P.x), wall=P.y>-min(uD.x,${G.shoe}.)?${G.r1}:${G.r2}; if(-P.y<uState.y) wall=${C8[0]}; if(-P.y<uState.z) wall=${w8[0]};
 if(ax>wall||-P.y>uD.x) discard;
 vec3 c=vec3(.115,.092,.066); float n=fbm(vec3(P.x*6.,P.y*3.,uT*.2));
 float below=P.y+uBit; bool col=below<uBase+2.7&&below>uBase; float ro=col?${S8[1]}:${x8[1]}, ri=col?${S8[0]}:${x8[0]};
 if(uState.x>.5&&P.y>-uBit){ if(ax<ri){ float a=chev(P.x*1.6,-(-P.y*1.-uM*1.3)); c=mix(c*1.15,vec3(.3,.5,.6),a*.8*uPump); if(-P.y<uHeavy.x*uD.x) c=mix(HEAVY,vec3(.3,.5,.6),a*.6*uPump); } else if(ax<ro&&below>uBase) discard;
   else { float mid=(ro+wall)*.5, a=chev(ax-mid,-P.y+uM*.55); c=mix(c,vec3(.34,.55,.66),a*.4*uPump*step(abs(ax-mid),(wall-ro)*.42)); vec2 q=vec2(P.x,P.y-uM*.55*.67)/.075, id=floor(q); vec2 h=vec2(h31(vec3(id,1.)),h31(vec3(id,7.))); float d=length((fract(q)-.5-(h-.5)*.5)*vec2(1.,1.35)); c=mix(c,mix(vec3(.5,.4,.27),vec3(.13,.15,.16),step(.55,h.y)),step(.5,h.x)*(1.-smoothstep(.2+.1*h.y,.26+.1*h.y,d))); if(uHeavy.y>0.&&-P.y>uD.x*(1.-uHeavy.y)) c=HEAVY*(.9+.3*fbm(vec3(P.x*9.,P.y*3.-uM,2.))); c=gassy(c,P.xy); } }
 if(uState.x>.5&&P.y<=-uBit) c=gassy(c,P.xy);
 if(uState.w>0.){ c=mix(c,vec3(.23,.3,.33),.8); if(ax<${T8[1]}&&-P.y<uState.w){ if(ax>${T8[0]}) discard; } bool inTub=ax<${T8[0]}&&-P.y<uState.w, sump=-P.y>${G.packer}; float way=sump&&!inTub?smoothstep(-.06,.06,uIn*1.25-.12-fbm(vec3(P.x*7.,(P.y-uT*1.1)*1.6,3.)))*step(-23.92,P.y):step(P.y+.5*fbm(vec3(P.x*9.,uT*2.,5.)),uRise); if((inTub||sump)&&way>0.){ vec3 oil=vec3(.052,.024,.010)*(1.+1.1*fbm(vec3(P.x*22.,(P.y-uT*1.6)*4.,2.))); c=mix(c,oil,way); rgh=.5; } }
 else if(uState.z>${G.deep}.-.5) c=mix(c,vec3(.23,.3,.33),.6);
 diffuseColor.rgb=c*(.8+.4*n)*mix(1.,.72,smoothstep(.6,1.,ax/wall));`.replace(/24\.4\./g,`24.4`));this.fluid=this.mesh(new Cd(2*G.r1,G.deep+.2).translate(0,-(G.deep+.2)/2,-.012),i),this.fluid.castShadow=!1,this.pack=new H;let a=new Y;for(let[e,t,n]of[[.1,.2,this.steel],[-.1,.17,this.m.rubber],[-.27,.05,this.steel],[-.32,.17,this.m.rubber],[-.49,.2,this.steel]])a.put(yb(T8[1],n===this.steel?w8[0]-.018:w8[0],t,20),n,[0,e,.004]);a.flush(this.pack),this.root.add(this.pack)}rigging(){let e=new Y,{white:t,blue:n,dark:r,zinc:i,sand:a,red:o,rubber:s,pipe:c,deck:l}=this.m,u=e=>1.15-(e-y8)/11.100000000000001*.78,d=[y8];for(let e=0;e<9;e++)d.push(d[e]+1.58-e*.085);let f=11.100000000000001/(d[9]-y8),p=d.map(e=>y8+(e-y8)*f);for(let n of[-1,1])for(let r of[-1,1])e.rod(t,[n*u(y8),y8,r*u(y8)],[n*u(b8),b8,r*u(b8)],.065,8);for(let n=0;n<9;n++){let r=u(p[n]),i=u(p[n+1]),a=p[n],o=p[n+1];for(let s of[-1,1])e.rod(t,[-i,o,s*i],[i,o,s*i],.035),e.rod(t,[s*i,o,-i],[s*i,o,i],.035),(n>0||s<0)&&(e.rod(t,[-r,a,s*r],[i,o,s*i],.028),e.rod(t,[r,a,s*r],[-i,o,s*i],.028)),(n>0||s<0)&&(e.rod(t,[s*r,a,-r],[s*i,o,i],.028),e.rod(t,[s*r,a,r],[s*i,o,-i],.028))}e.box(r,1.15,.14,1.15,[0,13.450000000000001,0]),e.box(n,.8,.3,.34,[0,13.68,0]);for(let t=0;t<4;t++)e.cyl(i,.2,.05,[-.24+t*.16,13.82,0],[0,0,Math.PI/2],20);e.rod(o,[0,13.8,0],[0,14.9,0],.02),e.box(l,1.5,.06,.5,[0,9.6,-u(9.6)-.1]);for(let t=0;t<5;t++)e.rod(i,[-.6+t*.3,9.66,-u(9.6)+.1],[-.6+t*.3,9.66,-.12],.018);for(let t=0;t<7;t++)for(let n=0;n<2;n++){let r=t<4?-1:1;e.rod(c,[r*(.5+t%4*.12),2.3499999999999996,-.78+n*.16],[r*(.34+t%4*.09),10,-.56+n*.13],.045,8)}e.box(l,5.2,.2,5.2,[0,2.1999999999999997,-1.3]),e.box(n,5.2,.22,.14,[0,2.0199999999999996,1.22]),e.box(n,5.2,.22,.14,[0,2.0199999999999996,-.6]);for(let t of[-2.4,2.4]){e.box(n,.2,.2,3.4,[t,.1,-2.1]),e.box(n,.2,.2,5,[t,1.9999999999999998,-1.3]);for(let r of[-.6,-2.1,-3.7])e.box(n,.18,1.9999999999999998,.18,[t,.9999999999999999,r]);e.rod(n,[t,.2,-.6],[t,1.9,-2.1],.05),e.rod(n,[t,.2,-3.7],[t,1.9,-2.1],.05),e.rod(n,[t,.9,-.6],[t,1.9999999999999998,1.1],.06)}let m=(t,n,r)=>{for(let r of[.28,.55])e.rod(a,[t[0],t[1]+r,t[2]],[n[0],n[1]+r,n[2]],.018);for(let i=0;i<=r;i++){let o=i/r,s=t[0]+(n[0]-t[0])*o,c=t[1]+(n[1]-t[1])*o,l=t[2]+(n[2]-t[2])*o;e.rod(a,[s,c,l],[s,c+.55,l],.018)}};m([-2.55,y8,1.25],[2.55,y8,1.25],10),m([-2.55,y8,1.25],[-2.55,y8,-3.8],9),m([2.55,y8,1.25],[2.55,y8,-1.4],5),m([2.55,y8,-2.4],[2.55,y8,-3.8],3),e.box(a,1.5,1.15,1.3,[-1.7,2.88,-3]),e.box(r,1.1,.5,.04,[-1.7,3.0199999999999996,-2.34]),e.box(t,1.7,.08,1.5,[-1.7,3.5,-3]),e.cyl(n,.42,1.3,[.9,2.8,-2.7],[0,0,Math.PI/2]);for(let t of[.25,1.55])e.cyl(r,.56,.08,[t,2.86,-2.7],[0,0,Math.PI/2]);e.box(r,1.7,.2,.9,[.9,2.4,-2.7]),e.rod(i,[.6,3.1999999999999997,-2.6],[.1,13.8,-.1],.012),e.cyl(r,.42,.1,[0,2.3499999999999996,0]);for(let t=0;t<11;t++)e.box(l,.24,.04,.7,[2.75+t*.22,2.1399999999999997-t*.2,-1.9]);for(let t of[-1.54,-2.26])e.rod(n,[2.6,2.25,t],[5.1,.05,t],.05),e.rod(a,[2.6,2.8,t],[5.1,.6,t],.02);e.box(l,6,.4,.8,[6.6,.3,-5.2]),e.rod(n,[2.6,2.1999999999999997,-3.4],[4.2,.5,-5],.09);for(let t of[-6.4,-8.4])e.box(n,5.6,.3,.16,[6.6,.35,t]);for(let t=0;t<13;t++){e.cyl(c,.075,5.2,[6.6,.58,-6-t*.21],[0,0,Math.PI/2],10);for(let n of[-1,1])e.cyl(i,.1,.18,[6.6+n*2.5,.58,-6-t*.21],[0,0,Math.PI/2],10)}for(let t=0;t<3;t++){let r=-5.4-t*3;e.box(a,2.8,1.1,2.1,[r,.65,-3.6]),e.box(n,2.9,.1,2.2,[r,1.2,-3.6]),e.box(s,2.4,.04,1.6,[r,1.24,-3.6]);for(let t of[-1,1])e.box(a,.08,1.1,.06,[r+t*.9,.65,-2.53])}for(let t of[-3.1,-4.1])e.box(o,1.1,.34,.7,[-5,1.58,t],[0,0,.12]),e.box(i,.9,.04,.56,[-5.05,1.78,t],[0,0,.12]),e.cyl(r,.13,.5,[-4.75,1.92,t],[Math.PI/2,0,0],14);e.pipe(i,[[-.3,1.62,-.2],[-1.6,1.6,-1.6],[-4.3,1.55,-3.6]],.11,.4),m([-4.1,1.25,-2.5],[-12.7,1.25,-2.5],14);for(let t of[-7,-9]){e.box(n,2.6,.7,1.1,[-6.4,.5,t]),e.cyl(r,.42,.3,[-5,.7,t],[0,0,Math.PI/2]),e.box(o,.9,.6,.8,[-8.3,.45,t]);for(let n=0;n<3;n++)e.cyl(i,.09,.6,[-8.3+(n-1)*.26,.95,t],void 0,12)}e.pipe(c,[[-7.9,.7,-7.5],[-3.2,.3,-6.4],[-3.2,.3,-1.35],[-1.35,.3,-1.35],[-1.32,7,-1.05]],.07,.3);for(let n=0;n<3;n++)e.box(n===1?t:a,3.2,1.35,1.5,[-13+n*4,.75,-12.5]),e.cyl(r,.09,.6,[-12+n*4,1.7,-12.5]);for(let n of[9,11.4]){e.cyl(t,.8,2.6,[n,2.3,-9],void 0,28),e.put(new cl(.8,.9,28).rotateX(Math.PI),t,[n,.6,-9]);for(let t=0;t<4;t++)e.rod(r,[n+.6*(t&1?1:-1),0,-9+.6*(t&2?1:-1)],[n+.6*(t&1?1:-1),1.6,-9+.6*(t&2?1:-1)],.05)}e.flush(this.rig);let h=new Y;h.box(o,.42,.62,.24,[0,1.75,0]);for(let e=0;e<3;e++)h.cyl(i,.24,.05,[-.1+e*.1,1.95,0],[0,0,Math.PI/2],20);h.cyl(r,.09,.4,[0,1.3,0]),h.box(n,.62,.8,.5,[0,.75,0]),h.cyl(r,.2,.3,[0,.22,0]);for(let e of[-1,1])h.rod(i,[e*.36,1.1,0],[e*.2,0,0],.03);h.pipe(s,[[.1,1.15,.2],[.1,1.5,.45],[-.75,1.1,.3],[-.95,-.7,-.4],[-1.05,.2,-.75]],.05,.5),h.flush(this.block),this.rig.add(this.block),this.root.add(this.rig);let g=new Y;for(let e of[-.18,-.06,.06,.18])g.rod(this.m.zinc,[e,0,0],[e,1,0],.012);let _=new H;g.flush(_,!1),_.name=`lines`,this.rig.add(_)}wellhead(){let{zinc:e,dark:t,red:n,blue:r,pipe:i,concrete:a}=this.m,o=new Y;o.cyl(e,.68,.7,[0,.35,0],void 0,36),o.flange(e,t,.8,.1,[0,.72,0]),o.cyl(t,.5,.86,[0,1.2,0],void 0,32),o.flush(this.diverter);let s=new Y;s.box(a,2,.08,.9,[0,.04,-.5]),s.cyl(e,.44,.3,[0,.15,0],void 0,32),s.flange(e,t,.56,.09,[0,.32,0]),s.cyl(e,.12,.7,[.6,.17,0],[0,0,Math.PI/2],16),s.flange(e,t,.2,.06,[.93,.17,0],`x`),s.put(new tf(.13,.02,8,20),n,[.75,.17,.2]),s.flush(this.head);let c=new Y;for(let r of[.55,.92]){c.box(n,.86,.26,.7,[0,r,0]);for(let i of[-1,1])c.cyl(n,.15,.62,[i*.72,r,0],[0,0,Math.PI/2],20),c.cyl(t,.17,.08,[i*1.04,r,0],[0,0,Math.PI/2],20),c.rod(e,[i*1.05,r,0],[i*1.35,r,0],.035,8);c.flange(e,t,.44,.07,[0,r+.18,0])}c.cyl(n,[.4,.5],.4,[0,1.34,0],void 0,32),c.flange(e,t,.46,.07,[0,1.56,0]),c.cyl(t,.26,.5,[0,1.85,0],void 0,24),c.pipe(r,[[.4,.73,.1],[1.3,.73,.1],[1.6,.73,-1],[1.6,.4,-3]],.05),c.pipe(i,[[-.4,.73,.1],[-1.3,.73,.1],[-1.6,.73,-1],[-1.6,.4,-3]],.05),c.flush(this.bop),this.root.add(this.diverter,this.head,this.bop)}christmasTree(){let{zinc:e,dark:t,red:n,pipe:r,blue:i}=this.m,a=new Y,o=i,s=(e,t,r=.17)=>{let i=t===`y`?[Math.PI/2,0,0]:[0,0,0];a.put(new tf(r,.02,8,26),n,e,i);for(let i=0;i<3;i++){let o=i/3*Math.PI,s=Math.cos(o)*r,c=Math.sin(o)*r;a.rod(n,t===`z`?[e[0]-s,e[1]-c,e[2]]:[e[0]-s,e[1],e[2]-c],t===`z`?[e[0]+s,e[1]+c,e[2]]:[e[0]+s,e[1],e[2]+c],.011)}},c=(n,r)=>{a.box(o,.4,.34,.36,n);for(let i of[-1,1])a.flange(e,t,.22,.05,r===`y`?[n[0],n[1]+i*.21,n[2]]:[n[0]+i*.24,n[1],n[2]],r);a.cyl(o,.13,.2,[n[0],n[1],n[2]+.27],[Math.PI/2,0,0],18),a.cyl(e,.03,.22,[n[0],n[1],n[2]+.44],[Math.PI/2,0,0],10),s([n[0],n[1],n[2]+.54],`z`)};a.cyl(e,.3,.22,[0,.47,0],void 0,30),a.flange(e,t,.34,.06,[0,.58,0]),c([0,.83,0],`y`),c([0,1.25,0],`y`),a.box(o,.42,.34,.42,[0,1.62,0]),c([0,2.02,0],`y`),a.cyl(e,[.09,.16],.16,[0,2.33,0],void 0,20),a.cyl(t,.06,.1,[0,2.45,0]),a.cyl(e,.025,.16,[.08,2.5,0]),a.cyl(this.m.white,.075,.05,[.08,2.62,.02],[Math.PI/2,0,0],20),c([.56,1.62,0],`x`),c([-.56,1.62,0],`x`),a.flange(e,t,.2,.05,[-.86,1.62,0],`x`),a.cyl(r,.1,.34,[.95,1.62,0],[0,0,Math.PI/2],18),a.box(n,.34,.36,.34,[1.24,1.5,0]),a.flange(e,t,.2,.05,[1.05,1.62,0],`x`),a.cyl(n,.11,.24,[1.24,1.78,0],void 0,18),a.cyl(e,.025,.18,[1.24,1.95,0]),s([1.24,2.04,0],`y`,.13),a.flange(e,t,.2,.05,[1.24,1.29,0]),a.flush(this.tree),this.root.add(this.tree,this.line),a.pipe(r,[[1.24,1.26,0],[1.24,.45,0],[2.4,.45,-.6],[12.6,.45,-2.6],[12.6,2.9,-2.6],[14.2,2.9,-2.6]],.11,.3,18);for(let e=3.2;e<12.4;e+=1.8)a.box(this.m.concrete,.24,.34,.44,[e,.17,-.6-(e-2.4)/10.2*2]);a.flush(this.line);let l=new Y,u=(e,t)=>l.rod(this.m.zinc,[e,0,t],[e,1,t],.025);for(let e=0;e<=8;e++)u(-4+e,-5);for(let e=1;e<=4;e++)u(-4,-5+e),u(4,-5+e);for(let e of[.35,.65,.95])l.rod(this.m.zinc,[-4,e,-5],[4,e,-5],.01),l.rod(this.m.zinc,[-4,e,-5],[-4,e,-1],.01),l.rod(this.m.zinc,[4,e,-5],[4,e,-1],.01);l.flush(this.line)}migration(){let e=bb(11),t=new ef(1,10,8);this.drops=new bc(t,new mf({color:8013087,roughness:.3}),220),this.drops.frustumCulled=!1,this.root.add(this.drops);for(let t=0;t<220;t++)this.seeds.push([(e()*2-1)*14,e(),e(),e()])}desert(){let e=bb(5),t=this.shell(vb(new mf({color:0xab9271,roughness:1}),{},``,` float n=fbm(P*4.); diffuseColor.rgb*=.75+.45*n; hgt=n*.05;`)),n=new mr,r=new vn,i=new bc(new ul(1,1),t,620),a=i.geometry.attributes.position;for(let e=0;e<a.count;e++){let t=.82+.3*Math.abs(Math.sin(a.getX(e)*7.1+a.getY(e)*5.3+a.getZ(e)*9.7));a.setXYZ(e,a.getX(e)*t,a.getY(e)*t*.7,a.getZ(e)*t)}i.geometry.computeVertexNormals();for(let t=0;t<620;t++){let a=0,o=0;do a=t<420?-58+e()*134:-150+e()*92,o=-.6-e()*33;while(a>-16&&a<14&&o>-14||a>0&&o>-9.6||a<-12&&o>-12.6&&(a>-59||a<-101)||a<-83&&a>-96&&o<-9&&o>-18||a<-106&&o>-20);let s=.05+.34*e()**4;n.compose(new V(a,s*.2,o),r.setFromEuler(new wr(e()*.5,e()*6,e()*.5)),new V(s*(1+e()),s,s)),i.setMatrixAt(t,n)}i.castShadow=i.receiveShadow=!0,this.root.add(i)}update(e,t){let n=this.kick;n&&(e=xb),this.F.uM.value=n?n.mud:t,this.F.uPump.value=n?n.pump:1,n?(this.F.uGas.value.set(n.top,n.foot,.1,.7),this.F.uHeavy.value.set(n.down,n.up)):(this.F.uGas.value.set(0,0,0,1),this.F.uHeavy.value.set(0,0)),this.root.visible=!0,d8.uT.value=t;let r=g2(e)-(n?i8*n.lift:0),i=_2(e),a=new mr,o=(e,t,n)=>{let r=n-t;e.visible=r>.01,e.scale.y=Math.max(.001,r),e.position.y=-t};d8.uD.value.set(i,0),d8.uPore.value=Math.max(K(.63,.74,e)*(1-K(1.03,1.06,e)),K(2.12,2.2,e)*(1-K(2.6,2.66,e))),d8.uPerf.value=h2((e-2.235)/.06),d8.uFlow.value=K(2.34,2.4,e),d8.uOWC.value=e2+.2+(f2-e2-.2)*K(.42,.66,e),o(this.wall1,0,Math.min(i,G.shoe)),o(this.wall2,G.shoe,i),this.floor1.visible=i>0,this.floor1.position.y=-i,this.floor1.scale.setScalar(i>G.shoe+.01?G.r2/G.r1:1);let s=G.shoe*K(1.33,1.355,e),c=K(1.35,1.385,e),l=G.deep*K(1.805,1.845,e),u=K(1.845,1.9,e),d=G.tail*K(1.9,1.94,e);o(this.cas1,0,s),o(this.cem1,G.shoe*(1-c),c>0?G.shoe:0),o(this.cas2,0,l),o(this.cem2,G.deep-(G.deep-5.6)*u,u>0?G.deep:0),o(this.tub,0,d),o(this.plug,G.deep-.38*K(1.85,1.885,e),e>1.85?G.deep:0),this.pack.visible=d>1,this.pack.position.y=-(d-(G.tail-G.packer));let f=e>1&&e<1.812,p=i>G.shoe+.01||e>1.4?G.r2:G.r1,m=e>1.13&&e<1.305||e>1.48&&e<1.755,h=-r;this.bit.visible=f,this.bit.scale.set(p*.96,p*.96,p*.96),this.bit.position.y=h,this.bit.rotation.y=m&&!(n&&n.lift>0)?-t*3:.4;let g=h+p*1.42,_=g+2.7;this.collars.position.y=_,this.collars.visible=f&&h<0,this.collars.scale.y=Math.min(1,Math.max(.01,(Math.min(0,_)-g)/2.7)),_>0&&(this.collars.position.y=0),o(this.string,0,f?Math.max(0,-_):0);let v=0;for(let e=0;e<12;e++){let t=_+e*2.05;t<-.3&&this.joints.setMatrixAt(v++,a.makeTranslation(0,t+.26,.003))}this.joints.count=v,this.joints.visible=f&&v>0,this.joints.instanceMatrix.needsUpdate=!0;let y=((f?r:e<1.36?s:e<1.86?l:d)/6.15%1+1)%1,b=y<.9?1-y/.9:(y-.9)/.1,x=3.1999999999999997+6.6*b*b*(3-2*b);this.block.position.y=x;let S=this.rig.getObjectByName(`lines`);S.position.y=x+2.05,S.scale.y=13.700000000000001-x-2.05;let C=f?x8[1]:e>1.33&&e<1.356?C8[1]:e>1.8&&e<1.846?w8[1]:e>1.895&&e<1.975?T8[1]:0;this.above.visible=C>0;let w=f?Math.max(0,g):0;if(this.above.scale.set(C/x8[1]||1,Math.max(.01,x-w),C/x8[1]||1),this.above.position.y=w,v=0,f)for(let e=0;e<16;e++){let t=_+e*2.05;t>y8&&t<x&&v<5&&this.aboveJoints.setMatrixAt(v++,a.makeTranslation(0,t+.13,0))}this.aboveJoints.count=v,this.aboveJoints.visible=v>0,this.aboveJoints.instanceMatrix.needsUpdate=!0,this.F.uBit.value=r,this.F.uBase.value=p*1.42,this.F.uState.value.set(+!!f,s,l,d),this.F.uRise.value=e<2.44?-40:-21.4+22*K(2.44,2.78,e),this.F.uIn.value=K(2.34,2.52,e),this.fluid.visible=i>0;let T=K(1.375,1.4,e),E=K(1.95,1.975,e),D=K(1.98,2.02,e),O=K(2.05,2.16,e);this.diverter.visible=e>1.02&&e<1.35,this.head.visible=e>1.35,this.bop.visible=T>0&&E<1&&!n,this.bop.position.set(-3.2*(1-T)-3.2*E,.12*Math.sin(Math.PI*Math.max(T%1,E%1)),-1.6*(1-T)-1.6*E),this.tree.visible=D>0,this.tree.position.y=0,this.tree.children.forEach(e=>{e.position.z=-3*(1-D)});let k=K(2.1,2.16,e);this.line.visible=k>0,this.line.position.z=-9*(1-k),this.rig.visible=e>.9&&O<1,this.rig.position.set(-46*O,0,-8*O);let A=e>.26&&e<.7;this.drops.visible=A,A&&(this.seeds.forEach(([t,n,r,i],o)=>{let s=h2((e-.28-n*.16)/.2),c=ex(t),l=e2-7.8-r*4+c,u=t*(.25+.55*i),d=e2-.3-2.6*r+ex(u),f=e2-3.6+c,p=h2(s/.6),m=h2((s-.6)/.4),h=t+(u-t)*m+.12*Math.sin(p*9+o),g=p<1?l+(f-l)*p:f+(d-f)*m,_=.075*(.7+.6*i)*K(0,.12,s)*(1-K(.9,1,s));this.drops.setMatrixAt(o,a.makeScale(_,_*1.15,_).setPosition(h,g,.04))}),this.drops.instanceMatrix.needsUpdate=!0)}},ex=e=>-5.632*(1-Math.exp(-e*e/256));function tx(){return new mf({color:7167305,roughness:1})}var nx=Math.PI/2,rx=.27,ix=.12,ax=class{root=new H;rubber;rams=[];level;spray;specks;seeds=[];way;U={uM:{value:0},uGas:{value:new lr},uD:{value:new B},uTop:{value:0},uUp:{value:0}};constructor(e){let{red:t,dark:n,zinc:r,blue:i,pipe:a,rubber:o}=e.m,s=new mf({color:0xd9d3c6,roughness:.85}),c=new Y,l=(e,t,n,r)=>{c.put(yb(rx,e,t,36),r,[0,n,0]);for(let r of[-1,1])c.box(s,e-rx,t,.012,[r*(e+rx)/2,n-t/2,.004])};l(.34,.12,.42,r),l(.44,.09,.76,r),l(.46,.08,1.15,r),l(.46,.08,1.62,r);for(let e of[.55,.96]){for(let r of[-1,1])c.box(t,.46,.28,.42,[r*.52,e,-.24]),c.box(s,.46,.05,.012,[r*.52,e+.115,-.02]),c.box(s,.46,.05,.012,[r*.52,e-.115,-.02]),c.cyl(t,.13,.5,[r*.98,e,-.16],[0,0,nx],20),c.cyl(n,.15,.07,[r*1.24,e,-.16],[0,0,nx],20);c.box(t,.6,.28,.16,[0,e,-.4])}c.put(yb(.47,.56,.36,40),t,[0,1.52,0]);for(let e of[-1,1])c.box(s,.09,.36,.012,[e*.515,1.34,.004]);c.put(yb(rx,.33,.62,30),n,[0,2.22,0]),c.pipe(i,[[.42,.76,-.1],[1.35,.76,-.1],[1.7,.76,-1],[1.7,.76,-2.9],[3.3,.76,-3.6]],.055,.2),c.cyl(i,.34,1.5,[3.6,.95,-3.8],void 0,26),c.box(t,.24,.3,.26,[1.35,.76,-.1]),c.cyl(r,.03,.3,[1.35,1.02,-.1]),c.put(new tf(.13,.018,8,22).rotateX(nx),t,[1.35,1.18,-.1]),c.pipe(a,[[-.42,.76,-.1],[-1.35,.76,-.1],[-1.7,.76,-1],[-1.7,.4,-3]],.05,.2),c.flush(this.root),this.way=new au;let u=[[.2,.76,.03],[.6,.76,.03],[1.35,.76,.06],[1.7,.76,-.9],[1.7,.76,-2.8]].map(e=>new V(...e));for(let e=1;e<u.length;e++)this.way.add(new eu(u[e-1],u[e]));this.rubber=new cc(new vo,new mf({color:7043712,roughness:.9,side:2})),this.root.add(this.rubber);for(let e of[-1,1])for(let t of[.55,.96]){let n=new H,i=new Y;i.box(r,.34,.16,.2,[e*.47,t,-.1]),i.box(o,.05,.12,.2,[e*.295,t,-.1]),i.flush(n),this.root.add(n),this.rams.push(n)}let d=vb(new mf({roughness:.55}),this.U,`uniform float uM,uTop,uUp; uniform vec4 uGas; uniform vec2 uD;${v8}`,` if(abs(P.x)<${ix}||P.y>uTop) discard; vec3 c=vec3(.115,.092,.066)*(.8+.5*fbm(vec3(P.x*8.,P.y*4.-uM*1.5,1.))); if(uUp>.98) c=HEAVY; c=gassy(c,vec2(P.x,P.y-.02)); diffuseColor.rgb=c;`);this.root.add(Object.assign(new cc(new Cd(rx*2,2.2),d),{name:`bore`})),this.root.getObjectByName(`bore`).position.set(0,1.1,-.012);let f=new Y;for(let e of[-5.4,-8.4]){f.box(n,.62,1.06,.03,[e,.66,-2.53]);for(let t=0;t<=8;t++)f.box(new mf({color:0xffffff,roughness:.8}),t%4?.1:.18,.018,.02,[e+.21-(t%4?0:.04),.2+t*.115,-2.49])}f.flush(this.root);let p=new Y;for(let e of[-5.4,-8.4])p.box(new mf({color:0x9a7a55,roughness:.5}),.36,1,.03,[e-.08,.5,-2.505]);let m=new H;p.flush(m,!1),this.level=m,this.level.position.y=.17,this.root.add(m);let h=bb(31);for(let e=0;e<260;e++)this.seeds.push([h(),h(),h(),h()]);this.spray=new bc(new ef(1,7,6),new mf({color:7164728,roughness:.5}),260),this.spray.frustumCulled=!1,this.root.add(this.spray),this.specks=new bc(new ef(1,8,6),new Cs({color:0xffcf7a,toneMapped:!1,depthTest:!1}),40),this.specks.frustumCulled=!1,this.specks.renderOrder=8,this.root.add(this.specks),this.root.visible=!1}shut=-1;update(e,t,n){if(this.root.visible=!!e,!e)return;if(this.U.uM.value=e.mud,this.U.uGas.value.set(e.top,e.foot,.1,.7),this.U.uD.value.set(t,0),this.U.uUp.value=e.up,this.U.uTop.value=e.closed>.5?1.2:1.66,this.shut!==e.closed){this.shut=e.closed;let t=rx-.15000000000000002*e.closed,n=[[.46,-.17],[.3,-.17],[t,-.08],[t,.08],[.3,.17],[.46,.17]].map(e=>new B(e[0],e[1])),r=new su(n),i=new xd([...n,n[0]],28,nx,Math.PI),a=[1,-1].map(e=>{let t=new Td(e>0?r:new su(n.map(e=>new B(-e.x,e.y)).reverse()));return t.translate(0,0,.005),t.toNonIndexed()}),o=[i.toNonIndexed(),...a],s=new vo;for(let e of[`position`,`normal`])s.setAttribute(e,new ao(o.flatMap(t=>[...t.attributes[e].array]),3));this.rubber.geometry.dispose(),this.rubber.geometry=s,this.rubber.position.set(0,1.34,0)}this.level.scale.y=.42+.5*e.gain;let r=new mr,i=e.phase===`blowout`?Math.min(1,e.t/1.2):0;this.spray.visible=i>0,i&&(this.seeds.forEach(([e,t,a,o],s)=>{let c=(e+n*(.55+.25*t))%1,l=2.25+i*(1.5+3.4*a)*4*c*(1-c),u=c*(.35+1.3*o),d=t*6.283,f=.022+.045*o*o;this.spray.setMatrixAt(s,r.makeScale(f,f*1.5,f).setPosition(Math.cos(d)*u,Math.max(2.32,l),Math.sin(d)*u))}),this.spray.instanceMatrix.needsUpdate=!0);let a=e.phase===`kill`&&e.top<.5;if(this.specks.visible=a,a){for(let e=0;e<40;e++){let t=(e/40+n*.16)%1,i=this.way.getPoint(t),a=.022+.014*this.seeds[e][0];this.specks.setMatrixAt(e,r.makeScale(a,a,a).setPosition(i.x,i.y+.03*(this.seeds[e][1]-.5),i.z))}this.specks.instanceMatrix.needsUpdate=!0}}},ox=(e,t)=>{if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=[e[n-1],e[n]],a=(t-r[0])/(i[0]-r[0]),o=a*a*(3-2*a);return r[1]+(i[1]-r[1])*(.5*a+.5*o)}return e[e.length-1][1]},sx=[[-2.3,.86],[-2.18,.98],[-1.72,1.03],[-1,1.4],[-.5,1.47],[.05,1.46],[.36,1.39],[1.04,1],[1.7,.93],[2.1,.83],[2.3,.68]],cx=[[-2.3,.84],[-1.6,.96],[0,.93],[1,.91],[1.8,.85],[2.3,.64]],lx=[[-2.3,.72],[-1.9,.83],[-.8,.87],[.8,.87],[1.7,.84],[2.12,.74],[2.3,.6]],ux=.41;function dx(e){let t=[];for(let e=0;e<=92;e++)t.push(-2.3+4.6*e/92);let n=(t,n=0)=>{let r=ox(lx,t),i=ox(sx,t),a=Math.min(ox(cx,t),i-.03),o=.24+(Math.abs(t)>2?(Math.abs(t)-2)*.28:0),s=0;for(let e of[-1.4,1.4]){let n=Math.abs(t-e);n<ux&&(s=.34+Math.sqrt(ux*ux-n*n),o=Math.max(o,s))}let c=Math.min(1,Math.max(0,(i-a)/.45)),l=r*.94+(.56-r*.94)*c,u=(o+a)/2,d=s?.02:0;return[[o,r*.92+d],[o+.03,r*.985+d],[u,r+d*.5],[Math.max(u+.01,a-.1),r*.99],[a,r*.945],[a+.015,r*.93],[i-.05*c-.004,l],[i-.012,l*.86],[i,l*.5],[i+.006,0]].map(([r,i])=>new V(t+Math.sign(t)*n,r+(.55-r)*n*1.4,e*i*(1-n)))},r=[n(-2.3,.06),...t.map(e=>n(e)),n(2.3,.06)],i=[],a=[];for(let e of r)for(let t of e)i.push(t.x,t.y,t.z);let o={paint:[],glass:[],trim:[],lamp:[]};for(let t=0;t<r.length-1;t++)for(let n=0;n<9;n++){let i=t*10+n,s=i+9+1,c=(r[t][0].x+r[t+1][0].x)/2,l=ox(sx,c)-ox(cx,c),u=e>0?[i,s,i+1,i+1,s,s+1]:[i,i+1,s,i+1,s+1,s];a.push(u);let d=n===5&&l>.14&&c>-1.42&&c<.86,f=Math.abs(c+.36)<.035||Math.abs(c+1.16)<.03;o[d&&!f||n>=6&&(c>.4&&c<1||c>-1.66&&c<-1.06)?`glass`:d&&f||n===0?`trim`:n===3&&(c>1.96||c<-2.04)?`lamp`:`paint`].push(...u)}for(let[t,n]of[[0,1],[r.length-1,-1]])for(let r=0;r<9;r++){let a=t*10+r,s=i.length/3;i.push(i[a*3],i[a*3+1],0,i[a*3+3],i[a*3+4],0);let c=n*e>0?[a,a+1,s,a+1,s+1,s]:[a,s,a+1,a+1,s,s+1];o[r<2?`trim`:`paint`].push(...c)}let s=new vo;return s.setAttribute(`position`,new ao(i,3)),s.setIndex([...Object.values(o).flat()]),s.computeVertexNormals(),Object.fromEntries(Object.entries(o).map(([e,t])=>{let n=s.clone();return n.setIndex(t),[e,n]}))}var X=Math.PI/2,fx={lpg:0xe8cf9a,kero:0xb98a4a,diesel:8214064,residue:3482394,naphtha:0xd2ab66},px=`
uniform float uT;
/** Scattered round drops, one to a cell at most. */
float dots(vec2 p,float r){ vec2 i=floor(p),f=fract(p)-.5; vec2 h=vec2(h31(vec3(i,1.)),h31(vec3(i,7.))); f-=(h-.5)*.5; return (1.-smoothstep(r*.75,r,length(f)))*step(.42,h31(vec3(i,3.))); }
const vec3 OIL=vec3(.066,.034,.017), WAT=vec3(.11,.33,.41), FUEL=vec3(.56,.31,.085);
vec3 heat(float k){ return k<.35?mix(vec3(.045,.022,.012),vec3(.24,.105,.035),k/.35):k<.7?mix(vec3(.24,.105,.035),vec3(.55,.29,.09),(k-.35)/.35):mix(vec3(.55,.29,.09),vec3(.86,.66,.36),(k-.7)/.3); }
/** Stacked catalyst pellets: brightness and number of the pellet at p. */
vec2 pellet(vec2 p){ p.y/=.866; float row=floor(p.y); p.x+=.5*mod(row,2.); vec2 i=vec2(floor(p.x),row); return vec2(length((fract(p)-.5)*vec2(1.,.866)),h31(vec3(i,5.))); }
`,mx=class{shell;root=new H;m;steel;cut;i;mv;U={uT:d8.uT,uFill:{value:0},uX:{value:0}};impeller=new H;ship=new H;armsA=new H;armsB=new H;wake;truck=new H;car=new H;near=new H;works=new H;nearMats=[];wheels=[];hoseA=new H;hoseB=new H;nozzle=new H;fans=[];crank=new H;rod;piston=new H;gas;spray;spark;inV;exV;cuts=[];constructor(e,t){this.shell=e,this.m=t.m,this.steel=t.steel,this.cut=e(new mf({color:0xe9e6de,roughness:.8}));let n=(e,t=.6,n=0)=>new mf({color:e,roughness:t,metalness:n});this.i={steel:n(0xa4adb0,.45,.5),dark:n(3950156,.6,.2),crude:n(3021327,.35),water:n(5215149,.3),fuel:n(0xc39654,.3),lpg:n(fx.lpg),kero:n(fx.kero),diesel:n(fx.diesel),residue:n(fx.residue),naphtha:n(fx.naphtha),brick:e(n(0x9a7c66,.95))};let r=(t,n=.5,r=.1,i=` float n=fbm(P*2.6); diffuseColor.rgb*=.9+.18*n; rgh=.8+.4*n;`)=>e(vb(new mf({color:t,roughness:n,metalness:r}),{},``,i,!0));this.mv={white:r(0xdfe1dc),blue:r(5074816,.4),dark:r(3555141,.7),zinc:r(0xb4babb,.35,.6),red:r(9194048),deck:r(8212293,.85),rubber:r(2106407,.9,0),hull:r(3097684,.55,.1,` float n=fbm(P*1.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.075,.055),step(P.y,-.28)); diffuseColor.rgb*=.85+.28*n; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),step(abs(P.y+.26),.022)*.8);`)},this.separator(),this.pipeline(),this.tanks(),this.sea(),this.jetties(),this.tanker(),this.desalter(),this.furnace(),this.column(),this.lightEnds(),this.reforming(),this.blending(),this.depot(),this.roadTanker(),this.station(),this.theCar(),this.engine(),this.follow()}zone(e,t=this.root){e.flush(t)}mesh(e,t,n=[0,0,0],r=this.root){let i=new cc(e,t);return i.position.set(...n),i.castShadow=!1,i.receiveShadow=!0,r.add(i),i}face(e,t,n,r,i=!1,a=!1,o,s=``){let c=vb(new mf({roughness:.45,transparent:i,depthWrite:!i}),this.U,px+`uniform float uFill;`+s,r,a),l=this.mesh(new Cd(e,t),c,n,o);return l.receiveShadow=!i,l}level(e,t,n,r,i,a,o){e.put(new Cd(r-n,o).rotateX(-X),t,[(n+r)/2,i,a-o/2])}wheel(e,t,n,r=.16){let i=this.m.red;e.put(new tf(r,.018,6,20),i,t,n===`y`?[X,0,0]:[0,0,0]);for(let a=0;a<2;a++){let o=a*X+.4,s=Math.cos(o)*r,c=Math.sin(o)*r;e.rod(i,n===`z`?[t[0]-s,t[1]-c,t[2]]:[t[0]-s,t[1],t[2]-c],n===`z`?[t[0]+s,t[1]+c,t[2]]:[t[0]+s,t[1],t[2]+c],.011)}}valve(e,t,n=.17){let{zinc:r,dark:i,blue:a}=this.m;e.box(a,n*2.1,n*2.3,n*2.2,t);for(let a of[-1,1])e.flange(r,i,n*1.6,.05,[t[0]+a*n*1.25,t[1],t[2]],`x`);e.cyl(a,n*.7,n*1.4,[t[0],t[1]+n*1.6,t[2]],void 0,16),e.cyl(r,.025,n*1.6,[t[0],t[1]+n*2.7,t[2]],void 0,8),this.wheel(e,[t[0],t[1]+n*3.4,t[2]],`y`,n)}supports(e,t,n,r,i,a=2.6){for(let o=t;o<=n;o+=a)e.box(this.m.concrete,.26,r-.24,.6,[o,(r-.24)/2,i]),e.box(this.m.dark,.16,.12,.4,[o,r-.2,i])}rail(e,t,n,r,i=.5){for(let r of[.55,1])e.rod(this.m.sand,[t[0],t[1]+i*r,t[2]],[n[0],n[1]+i*r,n[2]],.014);for(let a=0;a<=r;a++){let o=a/r,s=t.map((e,t)=>e+(n[t]-e)*o);e.rod(this.m.sand,s,[s[0],s[1]+i,s[2]],.014)}}ladder(e,t,n,r,i){for(let a of[-.11,.11])e.rod(this.m.sand,[t+a,r,n],[t+a,i,n],.014);for(let a=r+.2;a<i;a+=.24)e.rod(this.m.sand,[t-.11,a,n],[t+.11,a,n],.01,5)}separator(){let e=new Y,{white:t,dark:n,zinc:r,pipe:i,concrete:a,blue:o}=this.m,{steel:s,crude:c}=this.i,l=2.1,u=-2.6;e.vessel(t,this.cut,1.25,7.2,.07,.42,[17.8,l,u],!0);for(let t of[15.4,20.2])e.box(o,.3,.75,1.5,[t,.6,-3.55]),e.box(a,.6,.4,1.9,[t,.2,-3.55]);e.put(new ef(.5,18,10,0,Math.PI,.5,1.9).rotateY(-X),s,[15,2.8200000000000003,u]),e.put(new sl(1.16,1.16,.05,30,1,!1,X,Math.PI).rotateZ(-X),s,[16.1,l,u]),e.box(s,.08,1.46,.03,[19.45,1.6600000000000001,-2.5700000000000003]),e.put(new sl(1.16,1.16,.36,24,1,!1,Math.PI-.38,X+.38).rotateZ(-X),s,[20.55,l,u]);for(let t=0;t<9;t++)for(let r=0;r<5;r++){let i=-.96+t*.24,a=.12+r*.24;Math.hypot(i,a)<1.06&&e.cyl(n,.05,.062,[16.1,l+i,u-a],[0,0,X],12)}this.zone(e),this.face(8,2.4,[17.8,l,-2.596],` float h=P.y-2.1,x=P.x,e=x<14.2?(14.2-x)/.36:x>21.4?(x-21.4)/.36:0.; if(h*h/1.3924+e*e>1.) discard;
 bool aft=x>19.45; float inl=exp(-max(x-14.3,0.)*1.3), calm=smoothstep(14.6,17.4,x), wav=(.012+.05*inl)*sin(x*(6.+8.*inl)-uT*3.)+.012*sin(x*13.+uT*2.); float top=(aft?-.32:.3)+wav*(aft?.5:1.);
 float fall=aft?1.-smoothstep(.03,.07,abs(x-19.53-.1*sqrt(clamp(.36-h,0.,1.)))):0.; float jet=x<15.2?1.-smoothstep(.1,.16,abs(x-14.72-.06*sin(h*9.+uT*7.))):0.; vec3 c;
 if(h>top){ if(fall>.5&&h<.36) c=OIL*1.6; else if(jet>.5&&h<.78) c=mix(OIL*1.5,WAT,.35+.35*sin(h*17.+uT*9.)); else { float mist=dots(vec2(x*9.-uT*1.6,h*9.),.13)*(1.-smoothstep(20.,20.6,x))*(h>.35?1.:0.); bool pad=abs(x-20.55)<.18; if(pad){ float w=max(step(.72,fract((x+h)*11.)),step(.72,fract((x-h)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); } else { if(mist<.4) discard; c=vec3(.42,.36,.3); } } }
 else { float inter=-.3+.02*sin(x*3.+uT)+.12*inl*sin(x*9.-uT*3.); if(!aft&&h<inter){ c=WAT*(.8+.35*fbm(vec3(x*2.,h*5.,uT*.1))); c=mix(c,OIL*1.6,dots(vec2(x*8.-uT*.5,h*8.-uT*.5),.27)*(1.-calm)); } else { c=OIL*(.8+.7*fbm(vec3(x*2.-uT*.3,h*6.,1.))); if(!aft) c=mix(c,WAT*1.2,dots(vec2(x*8.-uT*.5+3.,h*8.+uT*.45),.25)*(1.-calm)); c=mix(c,vec3(.55,.48,.38),dots(vec2(x*10.-uT*.4,h*10.-uT*1.3),.17)*(1.-smoothstep(15.4,18.4,x))); } }
 diffuseColor.rgb=c;`);let d=new Y,f=e=>Math.sqrt(1.18**2-e*e);this.level(d,c,13.95,19.42,2.3600000000000003,u,f(.26)),this.level(d,c,19.5,21.6,1.7400000000000002,u,f(.36)),d.cyl(r,.16,.3,[21.15,3.4000000000000004,-2.9]),d.pipe(i,[[21.15,3.4000000000000004,-2.9],[21.15,4.3,-2.9],[21.15,4.3,r2],[18,4.3,r2]],.12),d.pipe(i,[[18.7,.95,-2.9],[18.7,.4,-2.9],[18.7,.4,-6],[18.7,.4,-8]],.1),d.pipe(i,[[20.6,.95,-2.7],[20.6,.45,-2.7],[21.4,.45,u]],.13,.2),this.valve(d,[22.2,.45,u],.15),d.cyl(t,1.4,1.9,[18.7,.95,-9.6],void 0,36),d.put(new cl(1.45,.3,36),t,[18.7,2.05,-9.6]),d.box(this.m.deck,3,.05,.8,[17.4,3.52,-3.55]),this.rail(d,[15.9,3.54,-3.95],[18.9,3.54,-3.95],5),this.ladder(d,15.7,-4.05,0,4),d.cyl(this.m.red,.1,.4,[16.6,3.55,-3.1]),d.pipe(i,[[16.6,3.7,-3.1],[16.6,3.9000000000000004,-3.1],[16.6,3.9000000000000004,-3.8]],.05),d.pipe(i,[[12.6,2.88,u],[13.7,2.88,u],[14.62,2.88,-2.62]],.12),d.flange(r,n,.22,.06,[13.5,2.88,u],`x`),this.zone(d)}pipeline(){let e=new Y,{pipe:t,zinc:n,dark:r,blue:i,concrete:a,sand:o,white:s,red:c,deck:l}=this.m,u=.45,d=-2.6;e.pipe(t,[[21.4,u,d],[38.9,u,d],[39.6,u,-1.6],[40.2,u,-1.6]],.17,.3,18),e.pipe(t,[[40.1,u,-1.6],[41,u,-1.6],[41,.95,-1.6],[41,.95,-2.48]],.13,.2,18),e.flange(n,r,.24,.07,[40.15,u,-1.6],`x`),e.flange(n,r,.2,.06,[41,.95,-2.15],`z`),e.pipe(t,[[41.9,1.53,d],[42.7,1.53,d],[43.4,u,d],[58.4,u,d],[59.3,u,-5.6],[60,u,-5.6]],.17,.4,18),this.supports(e,23.6,37.6,u,d),this.supports(e,45,57.4,u,d);for(let t of[38,44.4])this.valve(e,[t,u,d]);for(let t of[28,33,49,54])e.flange(n,r,.26,.07,[t,u,d],`x`);let f=[41,.95,d],p=e=>.5+.26*e/320,m=(e,t)=>[Math.cos(e*Math.PI/180)*t,Math.sin(e*Math.PI/180)*t],h=(e,t)=>{let n=new su;for(let r=t;r<=320;r+=8){let[i,a]=m(50-r,p(r)+e);r===t?n.moveTo(i,a):n.lineTo(i,a)}return n.lineTo(0,.76+e),n.lineTo(1,.76+e),n.lineTo(1,.4-e),n.closePath(),n};e.put(new vd(h(.09,40),{depth:1,bevelEnabled:!1}).translate(0,0,-1),i,f),e.put(new Td(h(.09,40)),this.cut,[f[0],f[1],f[2]+.004]),e.flange(n,r,.26,.07,[42.05,1.53,d],`x`),e.cyl(r,.12,.7,[41,.95,-3.9000000000000004],[X,0,0]),e.box(o,.44,.44,.4,[41,1,-3.9000000000000004]),e.cyl(s,.52,1.5,[41,.95,-5],[X,0,0],28),e.cyl(s,.46,.3,[41,.95,-5.85],[X,0,0],28);for(let t=0;t<12;t++){let[n,r]=m(t*30,.53);e.box(s,.03,.05,1.4,[41+n,.95+r,-5],[0,0,t*Math.PI/6-X])}e.box(s,.4,.3,.5,[41.6,1.2,-5]),e.box(a,2.6,.28,4.6,[41,.14,-4.3]),e.box(r,1,.16,1.6,[41,.36,-5]),e.box(r,1.2,.12,.8,[41,.3,-3.1]),e.box(o,4,1.9,2.4,[46.4,.95,-8]),e.box(s,4.3,.12,2.7,[46.4,1.95,-8]),e.box(r,.7,1.4,.04,[45.4,.7,-6.78]),e.box(r,1.3,.5,.04,[47.2,1.2,-6.78]),e.box(n,1,1,.8,[50,.5,-8]);for(let t=0;t<3;t++)e.cyl(c,.05,.4,[49.7+t*.3,1.2,-8],void 0,10);this.rail(e,[37.6,0,-9.8],[52,0,-9.8],12,.9),this.rail(e,[37.6,0,-9.8],[37.6,0,-4.4],5,.9),this.rail(e,[52,0,-9.8],[52,0,-4.4],5,.9),this.zone(e),this.mesh(new Td(h(0,0)),vb(new mf({roughness:.4}),this.U,px,` vec2 q=P.xy-vec2(41.,.95); float r=length(q),a=atan(q.y,q.x); float swirl=q.x>.34&&q.y>.38?fbm(vec3(q.x*4.-uT*3.,q.y*14.,1.)):fbm(vec3(a*2.2+uT*2.4,r*14.,1.)); diffuseColor.rgb=OIL*(.7+2.1*swirl);`),[f[0],f[1],f[2]+.01]);let g=new Y;g.cyl(this.i.steel,.44,.04,[0,0,-.03],[X,0,0],40),g.cyl(this.i.dark,.13,.12,[0,0,0],[X,0,0],24),g.cyl(this.i.steel,.07,.16,[0,0,.01],[X,0,0],20);for(let e=0;e<6;e++){let t=null;for(let n=0;n<=7;n++){let r=n/7,[i,a]=m(e*60+r*58,.13+.31*r),o=[i,a,.02];t&&g.rod(this.i.dark,t,o,.022,7),t=o}}g.flush(this.impeller,!1),this.impeller.position.set(f[0],f[1],f[2]+.05),this.root.add(this.impeller)}roofTank(e,t,n,r,i,a,o){let{white:s,zinc:c,dark:l,concrete:u,sand:d}=this.m;if(o){e.put(yb(r-.06,r,i,48),s,[t,i,n]),e.put(new wd(r-.06,r,48,1,0,Math.PI).rotateX(-X),this.cut,[t,i+.003,n]);for(let a of[-1,1])e.box(this.cut,.07,i,.012,[t+a*(r-.03),i/2,n]);e.put(new sl(r-.07,r-.07,.14,48,1,!1,X,Math.PI),c,[t,a,n]),e.box(this.cut,2*r-.14,.14,.012,[t,a,n])}else e.put(new sl(r,r,i,48,1,!0),s,[t,i/2,n]),e.put(new sl(r-.05,r-.05,i,48,1,!0).scale(-1,1,1),s,[t,i/2,n]),e.cyl(c,r-.06,.12,[t,a,n],void 0,48),e.rod(c,[t-r+.1,i,n-.3],[t+r*.35,a+.1,n-.3],.03),e.rod(c,[t-r+.1,i,n-.55],[t+r*.35,a+.1,n-.55],.03);let f=o?Math.PI:Math.PI*2;for(let a of[i-.12,i*.62,i*.33])e.put(new tf(r+.02,a>i-.2?.07:.018,6,56,f).rotateX(-X).rotateY(0),a>i-.2?c:s,[t,a,n]);e.put(new sl(r+.25,r+.3,.1,48,1,!1,o?X:0,f),u,[t,.05,n]);for(let a=0;a<26;a++){let s=(o?.12:-.9)+a*.062,l=Math.cos(s)*(r+.14),u=-Math.sin(s)*(r+.14);e.box(c,.2,.025,.24,[t+l,(a+.5)/26*i,n+u],[0,s,0]),a%3==0&&e.rod(d,[t+l*1.03,(a+.5)/26*i,n+u*1.03],[t+l*1.03,(a+.5)/26*i+.42,n+u*1.03],.012,5)}}tanks(){let e=new Y,{pipe:t,concrete:n}=this.m,r=-5.6;this.roofTank(e,62.5,r,2.7,3.2,2.34,!0),this.roofTank(e,70,r,2.7,3.2,2.7,!1),this.roofTank(e,62.5,-12.6,2.7,3.2,1.7,!1),this.roofTank(e,70,-12.6,2.7,3.2,2.5,!1),e.pipe(t,[[65,.45,r],[65.9,.45,r],[66.4,.45,-2.6],[78,.45,-2.6],[79.4,.95,-2.6],[93.9,.95,-2.6]],.17,.4,18),this.supports(e,67.4,77,.45,-2.6),this.valve(e,[74,.45,-2.6]);for(let[t,r,i,a]of[[17.4,.16,66.2,-16.6],[.16,13.6,57.5,-9.9],[.16,13.6,74.9,-9.9]])e.box(n,t,.55,r,[i,.27,a]);this.zone(e),this.face(5.26,2.27,[62.5,1.135,-5.593999999999999],` diffuseColor.rgb=OIL*(.7+1.1*fbm(vec3(P.x*1.2-uT*.05,P.y*3.,uT*.06)));`)}sea(){let e=this.shell(vb(new mf({color:6001818,roughness:.22}),this.U,`uniform float uT;`,` float e=length(fwidth(P)); vec3 q=vec3(P.x*.9+uT*.12,P.z*1.5,uT*.25); float n=vn(q)*.6+vn(q*2.7+4.)*.3; diffuseColor.rgb*=.8+.4*fbm(vec3(P.x*.07,P.z*.05,2.)); hgt=n*.12*(1.-smoothstep(.05,.6,e));`));this.mesh(new Cd(56,34.2).rotateX(-X),e,[106,-.32,-17.1]);let t=new su([[78.43,-.32],[86,-6],[128,-6],[133.68,-.32]].map(e=>new B(e[0],e[1])));this.mesh(new Td(t),vb(new mf({color:6001818,roughness:.3,transparent:!0,opacity:.5,depthWrite:!1}),this.U,`uniform float uT,uX;`,` float d=clamp((-.32-P.y)/5.7,0.,1.); diffuseColor.rgb=mix(vec3(.16,.36,.38),vec3(.035,.13,.17),d)*(.9+.2*fbm(vec3(P.x*.5+uT*.1,P.y*2.,1.))); diffuseColor.a=mix(.6,.86,d); if(P.y>-.36) diffuseColor=vec4(.7,.82,.8,.9); diffuseColor.rgb*=1.-.6*uX; diffuseColor.a*=1.-.65*uX;`),[0,0,.004])}jetties(){let{concrete:e,deck:t,pipe:n,dark:r,zinc:i,white:a,red:o}=this.m;for(let[t,s,c,l]of[[79,95.4,93,this.armsA],[117.6,134,120,this.armsB]]){let u=new Y;u.box(e,s-t,.26,1.7,[(t+s)/2,.55,-2.5]);for(let n=t+1;n<s;n+=2.6)for(let t of[-1.95,-3.05])u.cyl(e,.13,6.4,[n,-2.7,t],void 0,14);this.rail(u,[t,.68,-1.7],[s,.68,-1.7],14,.45);for(let e of[-1.6,1.6])u.box(r,.3,.9,.26,[c+e,.3,-3.5]);u.box(a,1,.9,.7,[t+2.2,1.12,-2.1]),c===120&&u.pipe(n,[[119.1,.95,-2.6],[133.6,.95,-2.6],[135.4,.45,-2.6],[142.4,.45,-2.6]],.17,.4,18);for(let e of[0,.9])u.cyl(i,.13,2.3,[c+e,1.95,-2.6],void 0,18),u.flange(i,r,.24,.07,[c+e,1,-2.6]);this.zone(u);let d=new Y;for(let e of[0])d.cyl(o,.2,.34,[e,0,0]),d.pipe(i,[[e,.06,0],[e,.12,-.3],[e,-.02,-2.4],[e,-1.2,-2.6]],.085,.15),d.rod(i,[e,.1,0],[e,.2,.7],.06,8),d.box(o,.3,.4,.34,[e,.2,.8]),d.rod(r,[e,.62,0],[e,.05,-2.3],.012),d.rod(r,[e,.62,0],[e,.25,.7],.012),d.rod(o,[e,0,0],[e,.62,0],.03);let f=new H;d.flush(f),f.position.set(0,3.12,0);let p=f.clone();p.position.x=.9,l.add(f,p),l.position.set(c,0,-2.6),this.root.add(l)}}tanker(){let{white:e,dark:t,zinc:n,red:r,hull:i,deck:a}=this.mv,o=new Y,s=-10.6,c=e=>1.8*(e>5.6?Math.sqrt(Math.max(0,1-((e-5.6)/5.4)**2.4)):e<-8?1-.16*((-8-e)/2.6)**2:1),l=[],u=[];for(let e=0;e<=46;e++){let t=s+e/46*21.6,n=Math.max(.02,c(t)),r=-1.9+(t<-7.4?1.3*((-7.4-t)/3.2)**1.6:0);for(let e=0;e<=8;e++){let i=e/8,a=i<.16?r:r+(1-r)*((i-.16)/.84),o=i<.16?i/.16*.8:.8+.2*Math.min(1,(i-.16)/.2),s=h2((1-a)/2.9),c=t>5.6?-.75*s*((t-5.6)/5.4)**2:0;l.push(t+c,a,n*o*(t>5.6?1-.22*s*((t-5.6)/5.4):1))}}for(let e=0;e<46;e++)for(let t=0;t<8;t++){let n=e*9+t,r=n+8+1;u.push(n,r,n+1,n+1,r,r+1)}let d=new vo;d.setAttribute(`position`,new ao(l,3)),d.setIndex(u),d.computeVertexNormals(),o.put(d.clone(),i);let f=d.clone().scale(1,1,-1);f.setIndex(u.map((e,t)=>u[t-t%3+[0,2,1][t%3]])),f.computeVertexNormals(),o.put(f,i);let p=new su;for(let e=0;e<=46;e++){let t=s+21.6*e/46;e?p.lineTo(t,c(t)-.01):p.moveTo(t,c(t)-.01)}for(let e=46;e>=0;e--){let t=s+21.6*e/46;p.lineTo(t,-c(t)+.01)}o.put(new Td(p).rotateX(-X),a,[0,.96,0]),o.box(i,.05,1.7,3,[s,.12,0]),o.put(new ef(1,20,14).scale(.95,.42,.42),i,[10.1,-1.3,0]);for(let e of[-.24,0,.24])o.rod(n,[-7,1.14,e],[9,1.14,e],.05,10);for(let e=-6;e<9;e+=1.25)o.box(t,.06,.16,.8,[e,1.05,0]);for(let e of[0,.9]){o.rod(n,[e,1.2,-1.45],[e,1.2,1.45],.08,12);for(let n of[-1,1])o.flange(r,t,.15,.06,[e,1.2,n*1.48],`z`)}o.box(t,1.9,.05,.6,[.45,1,1.4]);for(let e=0;e<6;e++)for(let t of[-1,1])o.cyl(n,.16,.14,[-6+e*2.5,1.03,t*1.05],void 0,18),o.cyl(r,.03,.3,[-5.3+e*2.5,1.1,t*1.2],void 0,8);o.rod(n,[2.2,.96,.6],[2.2,2.3,.6],.07,10),o.rod(n,[2.2,2.2,.6],[3.9,2.6,.5],.04,8),o.rod(n,[9.4,.96,0],[9.4,2.5,0],.04,8);for(let t of[-1,1])for(let n of[.14,.28])o.rod(e,[-10.4,.96+n,t*1.6],[6.6,.96+n,t*1.72],.01,4);for(let n=0;n<4;n++){let r=2.1-n*.18;o.box(e,r,.44,3-n*.24,[-8.5-n*.05,1.18+n*.46,0]),o.box(t,r*.86,.13,3.02-n*.24,[-8.5-n*.05,1.24+n*.46,0]),o.box(t,r+.02,.13,2.6-n*.24,[-8.5-n*.05,1.24+n*.46,0])}o.box(e,1.1,.34,3.6,[-8.2,3.02,0]),o.box(t,1.12,.15,3.4,[-8.2,3.07,0]),o.rod(n,[-8.5,3.2,0],[-8.5,4.1,0],.04,8),o.box(t,.7,.04,.06,[-8.5,3.9,0],[0,.5,0]),o.box(this.mv.blue,.9,1.7,1,[-10,1.95,0]),o.box(t,.7,.14,.8,[-10,2.86,0]);for(let t of[-1,1])o.put(new ol(.16,.6,4,10).rotateZ(X),e,[-9.9,1.62,t*1.6]);o.flush(this.ship);let m=new Y;for(let e=0;e<6;e++)for(let t of[-1,1])m.box(this.i.crude,2.3,2.2,1.45,[-5.9+e*2.5,-.55,t*.78]);m.flush(this.ship,!1),this.root.add(this.ship),this.wake=this.mesh(new Cd(16,5.4,1,1).rotateX(-X),vb(new mf({roughness:.8,transparent:!0,depthWrite:!1}),this.U,`uniform float uT;`,` float k=(P.x+8.)/16.; float w=mix(2.6,1.5,k), e=1.-smoothstep(.0,.5,abs(abs(P.z)-w*.86)); float n=fbm(vec3(P.x*1.4+uT*2.,P.z*2.4,1.)); diffuseColor=vec4(.85,.92,.9,smoothstep(.42,.66,n+.12*e)*k*.8*step(abs(P.z),w));`,!0),[-17.6,-.3,0],this.ship),this.ship.position.set(93,0,-5.65)}desalter(){let e=new Y,{white:t,blue:n,concrete:r,pipe:i,zinc:a,dark:o,deck:s}=this.m,{steel:c}=this.i,l=-2.6;this.roofTank(e,137.4,-9,2.7,3.2,2.4,!1),e.vessel(t,this.cut,.95,4.6,.06,.34,[144.6,2,l],!0);for(let t of[143.2,146])e.box(n,.24,.7,1.4,[t,.75,-3.3]),e.box(r,.5,.4,1.7,[t,.2,-3.3]);e.pipe(i,[[142.4,.45,l],[143,.45,l],[143,1.12,l]],.13,.25),e.rod(c,[142.8,1.74,-2.5700000000000003],[146.4,1.74,-2.5700000000000003],.05,10),e.rod(c,[143,1.1,-2.5700000000000003],[143,1.74,-2.5700000000000003],.05,10);for(let t of[.3,.52]){for(let n=0;n<=12;n++)e.rod(c,[142.8+n*.3,2+t,-2.58],[142.8+n*.3,2+t,-3.22],.012,5);for(let n of[.02,-.3,-.62])e.rod(c,[142.8,2+t,l+n],[146.4,2+t,l+n],.018,6)}e.cyl(a,.09,.4,[144.2,3.1,-3],void 0,14),e.box(a,.7,.6,.6,[144.2,3.55,-3.2]),e.pipe(this.m.pipe,[[146.6,2.9,l],[146.6,3.8,l],[148.2,3.8,-3]],.13,.25),e.pipe(i,[[145.4,1.1,-2.8000000000000003],[145.4,.35,-2.8000000000000003],[145.4,.35,-8]],.08),e.pipe(this.i.water,[[141,.45,-16],[141,.45,-4],[140.4,.45,l]],.07,.2),e.pipe(i,[[137.4,.45,-6.3],[137.4,.45,l]],.13),this.valve(e,[141.2,.45,l],.15);for(let n of[3.45,4.15]){e.cyl(t,.3,2.2,[148.7,n,-3.4],[X,0,0],24);for(let t of[-1.05,.85])e.flange(a,o,.38,.08,[148.7,n,-3.4+t],`z`)}for(let t of[-.7,.6])e.box(n,.12,3.1,.12,[148.4,1.55,-3.4+t]),e.box(n,.12,3.1,.12,[149,1.55,-3.4+t]);e.box(s,1,.06,2.2,[148.7,3.1,-3.4]),e.pipe(i,[[148.7,4.45,-3],[148.7,5.9,-3],[149.6,5.9,-3]],.12,.25),this.zone(e),this.face(5.3,1.8,[144.6,2,-2.596],` float h=P.y-2.,x=P.x,e=x<142.3?(142.3-x)/.28:x>146.9?(x-146.9)/.28:0.; if(h*h/.792+e*e>1.) discard; float inter=-.42+.012*sin(x*5.+uT); vec3 c;
 if(h<inter) c=WAT*(.75+.4*fbm(vec3(x*2.,h*5.,uT*.1))); else { c=OIL*(1.+.9*fbm(vec3(x*2.,h*4.-uT*.3,1.))); float k=smoothstep(.62,-.1,h); vec2 q=vec2(x,h+uT*.09); float fine=dots(vec2(x*22.,(h-uT*.06)*22.),.24)*smoothstep(.75,.4,h)*step(-.26,h), big=dots(q*8.,.3)*k; c=mix(c,WAT*1.5,max(fine*.7,big)); float el=exp(-60.*pow(h-.41,2.)); c+=vec3(.02,.05,.06)*el*(.6+.4*sin(uT*5.)); } diffuseColor.rgb=c;`)}furnace(){let e=new Y,{white:t,blue:n,dark:r,zinc:i,concrete:a,pipe:o,sand:s}=this.m,{steel:c,brick:l}=this.i,u=-2.6,d=(n,r,i,a)=>{e.box(t,n,r,2,[i,a,-3.6]),e.box(this.cut,n,r,.012,[i,a,u])};d(.12,4.1,150.06,2.85),d(.12,4.1,153.94,2.85),d(4,.14,152,.8);for(let n of[-1,1])e.put(new al(1.05,.12,2),t,[152+n*1.5,5.02,-3.6],[0,0,-n*.24]),d(.12,1.5,152+n*1.05,5.75);e.box(t,4,5.8,.1,[152,3.7,-4.6]),e.box(l,3.76,4,.06,[152,2.86,-4.51]);for(let t of[150.15,153.85])e.box(l,.06,4,1.9,[t,2.86,-3.62]);e.box(l,3.76,.08,1.9,[152,.9,-3.62]);for(let n of[-1,1])e.put(new al(.9,.1,2),t,[152+n*.72,6.75,-3.6],[0,0,-n*.6]);e.cyl(t,.36,3.6,[152,8.7,-3.6],void 0,28);for(let t of[7.4,9,10.4])e.cyl(i,.39,.06,[152,t,-3.6],void 0,28);for(let t of[150.2,153.8])for(let r of[.15,1.85])e.box(n,.16,.76,.16,[t,.38,u-r]),e.box(a,.4,.1,.4,[t,.05,u-r]);e.pipe(c,a2,.1,.32,14);for(let[t,n]of[[150.4,4.05],[153.7,3.35],[150.4,2.65]])e.box(c,.1,1.1,.06,[t,n,-3.22]);e.pipe(o,[[155.2,2.3,-3],[156.8,2.3,-3],[156.8,4.1,-2.8],[159.1,4.1,-2.8]],.16,.4,18),this.rail(e,[150.9,5.2,-4.5],[153.1,5.2,-4.5],4);for(let t=0;t<5;t++){let n=150.7+t*.65;e.cyl(c,[.13,.09],.24,[n,1.02,-3.7],void 0,16),e.rod(c,[n,.4,-3.7],[n,.9,-3.7],.04,8)}e.rod(c,[150.4,.4,-3.7],[153.6,.4,-3.7],.05,10),this.zone(e),this.face(3.5,1.5,[152,1.86,-3.55],` float x=(P.x-150.7)/.65, f=fract(x+.5)-.5, h=(P.y-1.12)/1.2; float w=.24*(1.-h)*(.5+1.3*h)*(1.+.2*sin(h*9.-uT*13.+floor(x+.5)*2.)); float k=1.-smoothstep(w*.4,w,abs(f+.05*h*sin(uT*7.+h*7.+floor(x+.5)))); if(x<-.5||x>4.5||h<0.||h>1.) k=0.; diffuseColor=vec4(mix(vec3(.25,.5,1.),vec3(1.,.72,.3),smoothstep(.05,.45,h))*1.5,k*(1.-smoothstep(.35,.85,h))*.8);`,!0)}column(){let e=new Y,{white:t,zinc:n,concrete:r,deck:i,pipe:a}=this.m,{steel:o}=this.i,[s,,c]=o2,l=1.55;e.vessel(t,this.cut,l,15.2,.07,.6,[s,8.5,c]),e.put(yb(1.47,1.57,.9),t,[s,.9,c]),e.put(new sl(1.9500000000000002,1.9500000000000002,.2,40),r,[s,.1,c-.2]);let u=[`residue`,`diesel`,`diesel`,`kero`,`kero`,`naphtha`,`naphtha`,`lpg`],d=(t,n,r)=>{let i=new su,a=1.47,l=.74*a,u=Math.acos(.74);i.moveTo(n*l,0),i.lineTo(n*l,Math.sin(u)*a);for(let e=0;e<=16;e++){let t=u+(Math.PI-u)*e/16;i.lineTo(n*Math.cos(t)*a,Math.sin(t)*a)}i.closePath();let d=new vd(i,{depth:.05,bevelEnabled:!1}).rotateX(-X);e.put(d,o,[s,t,c]),e.put(new vd(i,{depth:.07,bevelEnabled:!1}).rotateX(-X),r,[s,t+.05,c-.004]),e.box(o,.03,.74,Math.sin(u)*a,[s+n*l,t-.2,c-Math.sin(u)*a/2])};for(let e=0;e<12;e++)d(5.5+e*.86,e%2?1:-1,this.i[u[Math.min(7,1+Math.floor(e*7/12))]]);for(let e=0;e<2;e++)d(2.2+e*.86,e%2?1:-1,this.i.residue);for(let t of[5.2,9.4,13.4]){e.put(new wd(l,2.15,40,1,.15,Math.PI-.3).rotateX(-X),i,[s,t,c]),e.put(new wd(l,2.15,40,1,.15,Math.PI-.3).rotateX(X),i,[s,t-.02,c],[0,Math.PI,0],[1,1,1]);for(let n of[.28,.5])e.put(new tf(2.13,.014,5,40,Math.PI-.3).rotateX(-X).rotateY(.15),this.m.sand,[s,t+n,c])}this.ladder(e,s-1.2,c-1.35,.4,13.8);let{kero:f,diesel:p,residue:m}=this.i,h=[[s+1.45,9.35,c],[162.9,9.35,c],[162.9,.7,c],[162.9,.4,-12.4]],g=[[s+1.45,7.6,c],[162.5,7.6,c],[162.5,.7,c],[162.5,.4,-12.4]],_=[[s,.4,c-.1],[s+.4,.3,c+.3],[162.1,.3,c],[162.1,.3,-12.4]];e.pipe(f,h,.09,.3),e.pipe(p,g,.09,.3),e.pipe(m,_,.1,.2);for(let[t,r]of[[9.35,162.3],[7.6,162.25]])e.flange(n,this.m.dark,.17,.05,[r,t,c],`x`);e.pipe(a,[[s,16.6,c],[s,17.2,c],[164.6,17.2,-5.4],[164.6,11.8,-5.4]],.17,.5,18),this.zone(e);let v=new Y;this.roofTank(v,157,-15.6,2,2.4,1.9,!1),this.roofTank(v,162.4,-15.6,2,2.4,1.6,!1);for(let e of[167.4,171.4]){v.put(new ef(1.35,32,22),t,[e,2.2,-15.6]);for(let n=0;n<6;n++){let r=n*Math.PI/3;v.rod(t,[e+Math.cos(r)*1.25,0,-15.6+Math.sin(r)*1.25],[e+Math.cos(r)*1.25,2.1,-15.6+Math.sin(r)*1.25],.07,8)}}this.zone(v),this.face(2*l-.14,15.4,[s,8.6,c+.004],` float y=P.y,x=(P.x-160.6)/1.48; if(y<.9&&x*x+pow((.9-y)/.53,2.)>1.) discard; float k=clamp((y-1.4)/14.4,0.,1.); float lv=1.5+.012*sin(x*9.+uT*2.);
 if(y<lv) diffuseColor=vec4(vec3(.03,.016,.01)*(.8+.8*fbm(vec3(x*2.,y*4.,uT*.1))),1.);
 else { float i=floor((y-5.5)/.86), yy=fract((y-5.5)/.86)*.86, side=mod(i,2.)<.5?-1.:1.; bool tr=y>5.5&&i<12.; float flash=exp(-1.6*abs(y-4.2)); float v=fbm(vec3(x*3.2+.3*sin(y*2.),y*1.5-uT*.9,uT*.12)); vec3 c=heat(k); float a=smoothstep(.4,.75,v)*.34+.12+flash*.2;
  if(flash>.25&&x<.2){ float j=dots(vec2(x*9.-uT*3.,(y-4.1)*9.+x*3.),.3)*(1.-smoothstep(-.9,.3,x)); c=mix(c,vec3(.04,.02,.01),j); a=max(a,j*.9); }
  if(tr){ bool dc=x*side>.74; if(!dc&&yy>.05&&yy<.3){ float b2=dots(vec2(x*16.,yy*16.-uT*4.),.3)*(1.-smoothstep(.12,.3,yy)); c=mix(c*1.05,vec3(1.,.95,.85),b2*.6); a=max(a,mix(.85,.0,smoothstep(.12,.2,yy))+b2*.7); } if(i<11.&&x*side<-.74&&yy>.29){ float f=fbm(vec3(x*20.,y*2.+uT*2.2,3.)); c*=.9; a=.55+.45*f; } if(yy<.05&&!dc) a=0.; }
  else if(y>4.65&&x<-.74){ float f=fbm(vec3(x*20.,y*2.+uT*2.2,3.)); c*=.9; a=.55+.45*f; }
  else if(y<4.){ float r2=dots(vec2(x*9.,y*7.+uT*3.),.24); c=mix(c,vec3(.04,.02,.01),r2); a=max(a*.6,r2*.8); }
  diffuseColor=vec4(c,clamp(a,0.,1.)); }`,!0);let y=(e,t,n,r)=>{let i=this.mesh(new ef(.17,18,14),new mf({color:e,emissive:e,emissiveIntensity:.45}));this.cuts.push({m:i,path:t,from:n,to:r})},b=[160.4,4.4,-2.7];y(fx.kero,[b,[160.2,9.9,-2.7],[161.8,9.9,-2.7],...h],5.49,5.84),y(fx.diesel,[b,[161,8.2,-2.7],[161.8,8.2,-2.7],...g],5.49,5.78),y(fx.residue,[b,[160.5,.6,-2.7],..._],5.49,5.72),y(fx.lpg,[[168.9,5.2,-2.7],[168.9,9.8,-2.8],[168.9,9.8,-10],[168.9,.6,-10],[168.4,.6,-14]],5.9,6)}lightEnds(){let e=new Y,{white:t,zinc:n,blue:r,dark:i,deck:a,pipe:o,concrete:s}=this.m,{steel:c,naphtha:l,lpg:u}=this.i,d=-5.4;for(let t of[163.3,166.7])for(let n of[-1.3,1.3])e.box(r,.16,11,.16,[t,5.5,d+n]),e.box(s,.4,.1,.4,[t,.05,d+n]);for(let t of[3.8,7.7,10.9]){for(let n of[-1.3,1.3])e.box(r,3.5,.16,.12,[165,t,d+n]);for(let n of[163.3,166.7])e.box(r,.12,.16,2.6,[n,t,d]);t<10&&e.box(a,3.4,.05,2.6,[165,t+.1,d])}for(let[t,n]of[[0,3.8],[3.8,7.7]])e.rod(r,[163.3,t,-6.7],[166.7,n,-6.7],.05);e.box(n,3.6,.34,2.8,[165,11.4,d]);for(let t=0;t<14;t++)e.box(i,.05,.36,2.7,[163.4+t*.246,11.41,d]);for(let n of[164.15,165.85]){e.put(new sl(.72,.72,.3,32,1,!0),t,[n,11.72,d]);let r=new H,a=new Y;for(let e=0;e<4;e++)a.box(c,1.3,.03,.18,[0,0,0],[.3,e*Math.PI/4,0]);a.cyl(i,.12,.12,[0,0,0]),a.flush(r),r.position.set(n,11.76,d),this.fans.push(r),this.root.add(r)}e.put(new ol(.5,2,8,24).rotateZ(X),t,[165,8.6,d]);for(let t of[164.3,165.7])e.box(r,.2,.4,.8,[t,8,d]);e.pipe(o,[[166.2,11.2,d],[166.2,9.6,d],[165.6,9.6,d],[165.6,9,d]],.1,.2),e.pipe(o,[[164.4,8.1,d],[164.4,6.4,d],[163.1,6.4,-4.4],[163.1,15.3,-5],[158.7,15.3,-5],[158.7,15.3,-3.4],[159.3,15.3,-3.2]],.09,.3),e.pipe(l,[[166.2,8.2,d],[166.2,5.2,d],[168.4,5.2,-2.8]],.09,.3),e.vessel(t,this.cut,.5,8,.05,.3,[168.9,5,-2.8]),e.cyl(s,.7,.4,[168.9,.2,-2.9]),e.put(yb(.42,.52,.5),t,[168.9,.8,-2.8]);for(let t=0;t<9;t++){let n=t%2?1:-1;e.put(new sl(.44,.44,.04,20,1,!1,X+(n>0?.5:0),Math.PI-.5),t>4?u:l,[168.9,1.9+t*.75,-2.8])}e.pipe(u,[[168.9,9.3,-2.8],[168.9,9.8,-2.8],[168.9,9.8,-10],[168.9,.6,-10],[168.4,.6,-14.3]],.08,.3),e.pipe(l,[[168.9,.75,-2.7],[168.9,.5,-2.6],[170.6,.5,-2.8],[170.6,6.5,-2.8],[172,6.5,-2.8],[172,6.1,-2.8]],.1,.3),this.zone(e),this.face(.88,8.2,[168.9,5,-2.796],` float x=(P.x-168.9)/.44,y=P.y; if(y<1.&&x*x+pow((1.-y)/.24,2.)>1.) discard; float v=fbm(vec3(x*3.,y*1.8-uT*.9,2.)); diffuseColor=vec4(mix(vec3(.6,.36,.13),vec3(.88,.7,.42),smoothstep(2.,8.,y)),y<1.35?1.:smoothstep(.42,.7,v)*.4+.1);`,!0)}reactor(e,t,n,r,i,a,o){let{white:s,concrete:c,zinc:l,dark:u,sand:d}=this.m,f=-2.8,p=i-r;e.vessel(s,this.cut,n,p,.07,n*.42,[t,(r+i)/2,f]),e.put(yb(n-.06,n+.02,r),s,[t,r,f]),e.cyl(c,n+.25,.16,[t,.08,-2.9]),e.flange(l,u,.22,.07,[t,i+n*.42+.06,f]);for(let[r,i]of a)e.put(new sl(n-.08,n-.08,.05,28,1,!1,X,Math.PI),this.i.steel,[t,i,f]),e.put(new sl(n-.08,n-.08,.02,28,1,!1,X,Math.PI),this.i.brick,[t,r,f]),this.face(2*n-.16,r-i,[t,(r+i)/2,-2.796],` vec2 q=pellet(P.xy*9.); float k=1.-smoothstep(.40,.47,q.x); vec3 p=mix(${o},vec3(.62,.55,.46),q.y*.5)*(.55+.75*sqrt(clamp(1.-q.x*q.x*4.,0.,1.))); float w=fbm(vec3(P.x*3.,P.y*2.2+uT*1.1,3.)); diffuseColor.rgb=mix(vec3(.5,.29,.09)*(.35+1.3*smoothstep(.35,.7,w)),p*(.9+.35*smoothstep(.5,.75,w)),k);`)}reforming(){let e=new Y,{white:t,zinc:n,dark:r,blue:i,pipe:a,concrete:o,deck:s}=this.m,{water:c,naphtha:l,steel:u}=this.i;this.reactor(e,172,.85,1.3,5.6,[[5.1,3.7],[3.2,1.7]],`vec3(.16,.26,.33)`),e.pipe(c,[[171.4,.5,-9],[171.4,7.4,-5],[170.6,7.4,-2.9],[170.6,6.6,-2.9]],.06,.3),this.ladder(e,172.95,-3.3,0,5.6),e.pipe(l,[[172,.95,-2.8],[172,.5,-2.7],[173.6,.5,-2.7]],.1,.25),e.put(new ol(.34,.7,6,20),t,[174,.95,-2.9]);for(let t of[-1,1])e.box(i,.08,.5,.3,[174+t*.3,.25,-2.9]);e.pipe(a,[[174,1.6,-2.9],[174,2.3,-2.9],[174,2.3,-9],[174,.4,-9]],.06,.25),e.pipe(l,[[174.3,.5,-2.7],[174.8,.5,-2.7],[s2[0]-1.4,.5,-5.6],[s2[0]-1.4,.6,-6.2],[s2[0]-1.4,1,-6.2]],.1,.25),s2.forEach((a,o)=>{this.reactor(e,a,.72,1.4,5.2,[[4.7,1.8]],`vec3(.42,.40,.36)`);let s=a-1.4;e.box(t,2.1,3.2,1.9,[s,2.3,-6.3]),e.box(r,2.14,.08,1.94,[s,1.7,-6.3]),e.box(r,2.14,.08,1.94,[s,3,-6.3]);for(let t of[-.85,.85])for(let n of[-.75,.75])e.box(i,.14,.7,.14,[s+t,.35,-6.3+n]);e.put(new sl(.34,1.2,.8,4,1).rotateY(Math.PI/4),t,[s,4.3,-6.3]),e.cyl(t,.26,2.6,[s,5.9,-6.3],void 0,22),e.cyl(n,.29,.06,[s,7.1,-6.3],void 0,22),e.box(u,.5,.3,.03,[s,1.25,-5.34]),e.pipe(l,[[s+.55,3.8,-5.8],[s+.55,6.3,-5.4],[a,6.3,-4.4],[a,6.3,-2.8],[a,5.7,-2.8]],.1,.35),o<2&&e.pipe(l,[[a,1,-2.8],[a,.5,-2.7],[s2[o+1]-1.4,.5,-4.4],[s2[o+1]-1.4,.6,-5.4],[s2[o+1]-1.4,1,-5.6]],.1,.3)}),e.box(s,8.4,.05,.9,[180,5.5,-4]),this.rail(e,[175.9,5.52,-4.4],[184.1,5.52,-4.4],10);for(let t of[176,178.6,181.4,184])e.box(i,.12,5.5,.12,[t,2.75,-4.3]);e.box(o,9,.1,6,[179.6,.05,-5.2]),e.pipe(l,[[s2[2],1,-2.8],[s2[2],.5,-2.7],[184.4,.6,-2.6],[187.8,.6,-2.6],[188.2,.6,-3.2]],.1,.3),this.zone(e)}blending(){let e=new Y,{white:t,concrete:n,pipe:r,zinc:i,dark:a,sand:o}=this.m,{fuel:s,kero:c,lpg:l}=this.i,u=189.4,d=-3.2,f=1.8;for(let[t,n]of[[185.4,l],[186,c],[186.6,s]])e.pipe(n,[[t,.4,-12],[t,.4,-6],[t,1.7,-5],[t,1.7,-2.6],[t,.7,-2.6]],.08,.3),e.box(this.m.blue,.2,.22,.2,[t,1.2,-2.6]),this.wheel(e,[t,1.2,-2.42],`z`,.11);e.cyl(i,.15,.7,[187.3,.6,-2.6],[0,0,X],20);for(let t of[186.95,187.65])e.flange(i,a,.22,.05,[t,.6,-2.6],`x`);e.put(yb(1.74,f,3,44),t,[u,3,d]);for(let t of[-1,1])e.box(this.cut,.07,3,.012,[u+t*1.77,1.5,d]);e.put(new cl(1.86,.42,44,1,!0,X,Math.PI),t,[u,3.21,d]),e.put(new cl(1.82,.4,44,1,!0,X,Math.PI).scale(1,1,1),t,[u,3.19,d]);for(let t of[-1,1])e.rod(this.cut,[u,3.41,d],[u+t*f,3,d],.03,6);e.put(new sl(1.73,1.73,.1,44,1,!1,X,Math.PI),o,[u,2.05,d]),e.box(this.cut,2*f-.14,.1,.012,[u,2.05,d]),e.cyl(n,2.1,.1,[u,.05,-3.4000000000000004],void 0,44),e.pipe(r,[[191.1,.5,d],[192.2,.45,d],[193.4,.45,-5.6],[194,.45,-6]],.13,.4),this.zone(e),this.face(2*f-.12,1.94,[u,1.03,-3.1940000000000004],` float n=fbm(vec3(P.x*2.2+sin(P.y*3.+uT*.7)*.5,P.y*3.-uT*.2,uT*.12)); diffuseColor.rgb=FUEL*(.55+1.*n);`)}depot(){let e=new Y,{white:t,zinc:n,dark:r,concrete:i,pipe:a,blue:o,sand:s,red:c}=this.m;for(let[r,a]of[[195.6,-6],[195.6,-11.6],[200.6,-11.6]]){e.cyl(t,1.95,2.8,[r,1.4,a],void 0,44),e.put(new cl(2,.4,44),t,[r,3,a]);for(let t of[.95,1.9])e.put(new tf(1.96,.016,6,48).rotateX(X),n,[r,t,a]);e.cyl(i,2.25,.1,[r,.05,a],void 0,44);for(let t=0;t<22;t++){let i=-2.4+t*.075;e.box(n,.2,.025,.24,[r+Math.cos(i)*2.08,(t+.5)/22*2.8,a-Math.sin(i)*2.08],[0,i,0])}}for(let t of[199.2,203.6])for(let n of[-5.2,-.9])e.box(o,.16,4.4,.16,[t,2.2,n]);e.box(t,5.4,.18,5.2,[201.4,4.62,-3.05]),e.box(o,5.5,.12,.1,[201.4,4.5,-.5]),e.box(i,3.4,.16,.8,[201.2,.08,-.9]),e.pipe(a,[[197.4,.45,-6],[198.6,.45,-6],[199.2,.45,-5.4],[199.2,4.3,-5.4],[199.2,4.3,-.9],[200.9,4.3,-.9],[200.9,.95,-.9]],.1,.3),e.box(s,.4,.55,.3,[200.9,1.45,-.9]),e.box(r,.28,.18,.02,[200.9,1.55,-.74]),e.cyl(c,.06,.4,[202.4,.36,-.9],void 0,12);let l=this.shell(vb(new mf({color:5988193,roughness:.95}),{},``,` float n=fbm(P*3.),m=fbm(vec3(P.x*.4,1.,P.z*3.)); diffuseColor.rgb*=.8+.2*n+.18*m; float d=abs(P.z+3.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68),step(abs(d-1.55),.045)*.85); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.44,.3),smoothstep(1.6,1.95,d+n*.3)*.8);`));e.box(l,92,.05,3.8,[244.5,.025,-3]);for(let t=206;t<290;t+=6)e.rod(n,[t,0,-6],[t,3.4,-6],.04,6),e.rod(n,[t,3.4,-6],[t,3.55,-5.1],.03,6),e.box(r,.14,.05,.4,[t,3.55,-5]);this.zone(e);let u=new Y;u.pipe(this.i.dark,[[200.9,1,-.9],[200.9,.62,-.95],[200.9,.5,-1.8],[n2-.6,.7,-2.42]],.06,.25),u.flush(this.hoseA),this.root.add(this.hoseA)}roadTanker(){let{white:e,blue:t,dark:n,zinc:r,red:i,rubber:a}=this.mv,o=new Y,s=e=>e.scale(1,.86,1);o.put(s(new ol(.72,4.3,6,32).rotateZ(X).scale(.94,1,1)),r,[-1.1,1.5,0]);for(let t=0;t<6;t++)o.put(s(new tf(.725,.02,6,40).rotateY(X)),e,[-3.1+t*.8,1.5,0]);o.box(n,3.9,.05,.5,[-1.1,2.13,0]);for(let e=0;e<4;e++)o.cyl(r,.17,.08,[-2.6+e,2.18,0],void 0,18);for(let e of[-1,1])o.rod(r,[-3,2.42,e*.25],[.8,2.42,e*.25],.014,5);o.box(n,5.6,.14,.7,[-.9,.78,0]),o.box(n,3.6,.12,.8,[2,.6,0]);for(let e=0;e<4;e++)o.cyl(r,.075,.12,[-1.05+e*.3,.72,.62],[X,0,0],14);o.box(n,1.4,.24,.3,[-.6,.72,.42]),o.box(i,.05,.2,1.2,[-3.75,.86,0]);let c=new su([[1.95,.55],[3.35,.55],[3.38,1.15],[3.22,1.98],[2.95,2.18],[1.95,2.18]].map(e=>new B(e[0],e[1])));o.put(new vd(c,{depth:1.3,bevelEnabled:!0,bevelSize:.05,bevelThickness:.05,bevelSegments:3}).translate(0,0,-.65),t);let l=new su([[2.45,1.3],[3.24,1.3],[3.12,1.86],[2.45,1.86]].map(e=>new B(e[0],e[1])));o.put(new vd(l,{depth:1.43,bevelEnabled:!1}).translate(0,0,-.715),n),o.put(new al(.02,.62,1.14),n,[3.37,1.55,0],[0,0,.195]),o.box(n,.06,.24,1.1,[3.42,.95,0]),o.box(e,.1,.16,1.38,[3.4,.62,0]);for(let t of[-.5,.5])o.box(e,.04,.12,.24,[3.44,.78,t]);o.rod(r,[1.8,.7,-.5],[1.8,2.5,-.5],.06,10);for(let e of[-.78,.78])o.box(n,.06,.4,.16,[3.2,1.6,e]);o.flush(this.truck);for(let e of[-3,-2.2,1.9,2.95])for(let t of[-.62,.62])this.tyre(e,t,.36,.26,this.truck,`truck`,a,r,0);let u=new Y;u.put(s(new ol(.66,4.2,4,20).rotateZ(X).scale(.94,1,1)),this.i.fuel,[-1.1,1.5,0]),u.flush(this.truck,!1),this.truck.position.set(n2,0,-3),this.root.add(this.truck)}tyre(e,t,n,r,i,a,o,s,c){let l=new Y,u=new H,d=Math.sign(t)||1;if(l.put(new xd([[n*.62,-r/2],[n*.93,-r/2],[n,-r*.36],[n,r*.36],[n*.93,r/2],[n*.62,r/2]].map(e=>new B(e[0],e[1])),34).rotateX(X),o),l.cyl(s,n*.64,r*.7,[0,0,0],[X,0,0],28),l.cyl(s,n*.16,r*.16,[0,0,d*r*.42],[X,0,0],14),c){for(let e=0;e<c;e++){let t=e/c*Math.PI*2;l.box(s,n*.5,n*.15,.03,[Math.cos(t)*n*.36,Math.sin(t)*n*.36,d*r*.4],[0,0,t])}l.put(new tf(n*.6,.012,6,30),s,[0,0,d*r*.42])}else for(let e=0;e<8;e++){let t=e/8*Math.PI*2;l.cyl(o,n*.05,.03,[Math.cos(t)*n*.36,Math.sin(t)*n*.36,d*r*.36],[X,0,0],8)}l.flush(u),u.position.set(e,n,t),i.add(u),this.wheels.push([u,a])}station(){let e=new Y,{white:t,blue:n,dark:r,concrete:i,sand:a,zinc:o,red:s}=this.m,{steel:c}=this.i,l=-1.2,u=-2.1,d=this.shell(vb(new mf({color:0x9c9284,roughness:1,side:1}),{},``,` vec3 q=P*11.; float n=vn(q),m=vn(q*2.1+3.); diffuseColor.rgb*=.45+.6*n+.25*m; hgt=.03*n;`));this.mesh(new al(6.3,2.85,2.5),d,[226.05,-1.975,-1.249]),e.vessel(t,this.cut,.95,4.7,.06,.2,[226,u,l],!0),e.vessel(a,this.cut,1.08,4.8,.05,.26,[226,u,-1.204],!0);for(let t of[224.4,227.6])e.box(i,.5,.36,1.2,[t,-3.2,-1.7999999999999998]);e.box(i,8.6,.08,3.1,[226.4,0,-1.57]),e.rod(c,[224.3,.04,-1.17],[224.3,-2.8,-1.17],.06,12),e.cyl(r,.16,.06,[224.3,.06,-1.17]),e.rod(c,[227.9,-.35,-1.17],[227.9,-2.5,-1.17],.045,12),e.cyl(c,.11,.42,[227.9,-2.68,-1.16],void 0,18),e.cyl(r,.1,.1,[227.9,-2.93,-1.16],void 0,18),e.cyl(c,.2,.4,[227.9,-.78,l],void 0,20),e.pipe(c,[[227.9,-.36,-1.17],[227.95,-.3,l],[229.9,-.3,-1.6],[229.9,.2,-1.6]],.045,.12),e.pipe(o,[[226.8,-1.1,-1.5],[226.8,-.3,-1.7],[226.8,-.3,-5.6],[226.8,3.2,-5.6]],.035,.1),e.box(i,2.2,.16,.8,[229.9,.1,-1.6]),e.box(n,.62,1.5,.42,[229.9,.93,-1.6]),e.box(t,.66,.34,.46,[229.9,1.82,-1.6]),e.box(r,.42,.24,.02,[229.9,1.5,-1.38]),e.box(r,.42,.24,.02,[229.9,1.5,-1.82]),e.box(s,.62,.05,.44,[229.9,.4,-1.6]);for(let n of[227.6,235.6])e.box(t,.26,4,.26,[n,2,-5.2]);e.box(t,10.4,.42,5.2,[231.6,4.2,-3.6]),e.box(n,10.5,.14,5.3,[231.6,4.2,-3.6]),e.box(a,6,2.6,3,[232,1.3,-10.4]),e.box(t,6.3,.16,3.3,[232,2.68,-10.4]),e.box(r,3.6,1.5,.04,[231.4,1.1,-8.88]),e.box(r,.9,1.9,.04,[234,.95,-8.88]);for(let n=0;n<4;n++)e.box(t,.06,1.5,.05,[229.7+n*1.13,1.1,-8.87]);this.zone(e),this.face(5,1.8,[226,u,-1.194],` float h=P.y+2.1,x=P.x,e=x<223.65?(223.65-x)/.14:x>228.35?(x-228.35)/.14:0.; if(h*h/.79+e*e>1.) discard; float top=mix(-.35,.28,uFill)+.012*sin(x*6.+uT*2.); if(h>top) discard; float n=fbm(vec3(x*2.-uT*.1,h*4.,uT*.1)); diffuseColor.rgb=FUEL*(.6+.9*n); if(h>top-.025) diffuseColor.rgb*=1.5;`);let f=new Y;f.pipe(this.i.dark,[[223.4,.7,-2.42],[223.4,.35,-2.2],[224.1,.2,-1.6],[224.3,.3,-1.17],[224.3,.08,-1.17]],.055,.14),f.flush(this.hoseB),this.root.add(this.hoseB);let p=new Y;p.pipe(this.i.dark,[[230.15,1.6,-1.6],[230.4,1.7,-1.5],[230.7,.55,-1.5],[231.25,.95,-1.72]],.03,.3),p.rod(this.i.steel,[231.38,.93,-1.8],[231.56,.88,-1.97],.02,8),p.box(s,.2,.09,.07,[231.3,.96,-1.75],[0,.6,.2]),p.flush(this.nozzle),this.root.add(this.nozzle)}theCar(){let{dark:e,zinc:t,rubber:n}=this.mv,r=this.shell,i=(e,t,n)=>r(new mf({color:e,roughness:t,metalness:n,side:2})),a={paint:i(5075334,.32,.25),glass:i(2569275,.12,.3),trim:i(2304043,.7,.1),lamp:i(0xe6e8e2,.2,0)},o=Object.fromEntries(Object.entries(a).map(([e,t])=>{let n=t.clone();return r(n),this.nearMats.push(n),[e,n]})),s=-.86,c=new Y,l=new Y;for(let[e,t]of Object.entries(dx(-1)))c.put(t,a[e],[0,0,s]);for(let[e,t]of Object.entries(dx(1)))l.put(t,o[e],[0,0,s]);c.box(e,3.4,.05,.8,[-.35,.27,-1.27]);let u=this.i.brick;for(let e of[-.72,.14])c.put(new al(.5,.14,.46),u,[e,.5,-1.22]),c.put(new al(.13,.6,.46),u,[e-.27,.8,-1.22],[0,0,.18]),c.put(new al(.09,.16,.24),u,[e-.35,1.18,-1.22],[0,0,.18]);c.box(e,.24,.3,.7,[.86,.78,-1.26]),c.put(new tf(.15,.016,8,26),e,[.62,.86,-1.22],[0,X,.35]),c.box(e,.05,.6,.76,[1.02,.58,-1.26]);for(let e of[-1.4,1.4])c.rod(t,[e,.34,-1.56],[e,.34,s],.035,8);c.flush(this.car),l.flush(this.near),this.car.add(this.near);for(let e of[-1.4,1.4]){this.tyre(e,-1.6,.34,.2,this.car,`car`,n,t,5);let i=n.clone(),a=t.clone();for(let[e,o]of[[i,n],[a,t]])e.onBeforeCompile=o.onBeforeCompile,e.customProgramCacheKey=o.customProgramCacheKey,r(e),this.nearMats.push(e);this.tyre(e,-.12,.34,.2,this.near,`car`,i,a,5)}let d=new Y,{steel:f,dark:p}=this.i,m=-.5;d.vessel(p,f,.15,.64,.018,.06,[-.98,.45,m],!0),d.cyl(f,.035,.2,[-.84,.42,-.49],void 0,14),d.pipe(p,[[-1.42,.86,-.08000000000000002],[-1.36,.8,-.3],[-1.3,.55,m],[-1.2,.5,m]],.03,.1),d.pipe(p,[[-.84,.5,-.49],[-.84,.64,-.49],[-.55,.64,-.49],[-.5,.24,-.48],[1.1,.24,-.48],[1.2,.5,-.48],[1.2,.76,-.48],[1.52,.76,-.48],[1.565,.745,-.48]],.014,.06,8),d.flush(this.works,!1),this.car.add(this.works),this.face(.7,.17,[-.98,.4,-.494],` float h=P.y+.035,x=P.x; if(abs(x)>.345-.05*smoothstep(-.0,-.12,h)||h<-.0-.0) discard; diffuseColor.rgb=FUEL*(.7+.7*fbm(vec3(x*8.,h*14.,uT*.2)));`,!1,!0,this.works),this.car.position.set(233,0,-1.95),this.root.add(this.car)}engine(){let e=new H,t=new Y,{steel:n,dark:r}=this.i,i=.2,a=new mf({color:0xc9cdcc,roughness:.7}),o=-.02,s=new su([[-.36,.14],[-.2,.14],[-.2,.655],[-.03,.735],[.03,.735],[i,.655],[i,.14],[.36,.14],[.36,.86],[.26,.98],[-.26,.98],[-.36,.86]].map(e=>new B(e[0],e[1])));for(let e of[-1,1]){let t=new ou([[e*.055,.735],[e*.15,.697],[e*.19,.76],[e*.33,.8],[e*.33,.88],[e*.15,.85]].map(e=>new B(e[0],e[1])));s.holes.push(t)}for(let e of[-1,1])s.holes.push(new ou([[e*.24,.3],[e*.31,.3],[e*.31,.6],[e*.24,.6]].map(e=>new B(e[0],e[1]))));t.put(new vd(s,{depth:.3,bevelEnabled:!1,curveSegments:4}).translate(0,0,-.3),n,[0,0,o]),t.put(new Td(s),a,[0,0,-.018000000000000002]),t.box(r,.74,.92,.02,[0,.42,-.32]);let c=new su([[-.36,.14],[-.36,-.1],[-.26,-.24],[.26,-.24],[.36,-.1],[.36,.14],[.32,.14],[.32,-.08],[.24,-.2],[-.24,-.2],[-.32,-.08],[-.32,.14]].map(e=>new B(e[0],e[1])));t.put(new vd(c,{depth:.3,bevelEnabled:!1}).translate(0,0,-.3),r,[0,0,o]),t.put(new Td(c),a,[0,0,-.018000000000000002]),t.put(new sl(.016,.024,.24,14),r,[-.29,.735,.009999999999999998],[0,0,.95]),t.cyl(a,.02,.17,[0,.93,0],void 0,12),t.cyl(r,.026,.07,[0,.82,0],void 0,6),t.cyl(n,.012,.09,[0,.76,0],void 0,10),t.flush(e,!1);let l=()=>{let e=new H,t=new Y;return t.cyl(a,.01,.3,[0,.16,0],void 0,10),t.cyl(a,[.018,.056],.035,[0,0,0],void 0,20),t.cyl(r,.03,.02,[0,.31,0],void 0,12),t.flush(e,!1),e};this.inV=l(),this.exV=l();for(let[t,n]of[[this.inV,-1],[this.exV,1]])t.position.set(n*.105,.7,0),t.rotation.z=-n*.36,e.add(t);let u=new Y;u.cyl(r,.075,.07,[0,0,-.03],[X,0,0],26),u.cyl(a,.05,.1,[0,0,0],[X,0,0],22),u.box(r,.11,.2,.05,[0,.06,-.05]),u.put(new sl(.17,.17,.05,26,1,!1,X+.35,Math.PI-.7).rotateX(-X),r,[0,0,-.05]),u.cyl(a,.04,.1,[0,.12,0],[X,0,0],20),u.flush(this.crank,!1),this.crank.position.z=o,e.add(this.crank),this.rod=new H;let d=new Y;d.box(n,.05,.34,.035,[0,.21,0]),d.put(new tf(.052,.018,8,22),n,[0,0,0]),d.put(new tf(.03,.014,8,18),n,[0,.42,0]),d.flush(this.rod,!1),this.rod.position.z=.024999999999999998,e.add(this.rod);let f=new Y;f.put(yb(0,.194,.055),a,[0,.085,0]),f.put(yb(.13,.194,.12),a,[0,.03,0]);for(let e of[.066,.045])f.box(r,2*i-.002,.008,.006,[0,e,.004]);f.cyl(r,.024,.09,[0,0,.02],[X,0,0],16),f.flush(this.piston,!1),this.piston.position.z=-.008,e.add(this.piston),this.gas=this.mesh(new Cd(2*i-.01,1).translate(0,.5,0),new Cs({transparent:!0,depthWrite:!1,toneMapped:!1}),[0,0,-.014],e);let p=this.mesh(new Td(new su([[-.195,.655],[.195,.655],[.03,.732],[-.03,.732]].map(e=>new B(e[0],e[1])))),this.gas.material,[0,0,-.014],e);p.name=`roof`,this.spray=this.mesh(new cl(.1,.24,20,1,!0).translate(0,-.12,0),new Cs({color:0xffa763,transparent:!0,depthWrite:!1,toneMapped:!1}),[-.19,.665,.009999999999999998],e),this.spray.rotation.z=.95,this.spark=this.mesh(new Sd(.022),new Cs({color:0xffffff,toneMapped:!1}),[0,.705,.02],e),e.scale.setScalar(l2),e.position.set(c2[0]-233,c2[1],c2[2]+1.95),this.works.add(e)}line;follow(){let e=new Cs({color:0xff7a24,transparent:!0,opacity:0,fog:!1,toneMapped:!1,depthWrite:!1,depthTest:!1});this.line=new cc(new vo,e),this.line.frustumCulled=!1,this.root.add(this.line)}swap(e){this.ship.visible=this.armsA.visible=this.armsB.visible=!e}update(e,t,n){this.impeller.rotation.z=-t*5;for(let e of this.fans)e.rotation.y=t*6;let r=K(4.57,4.64,e)*(1-K(4.93,4.99,e));this.ship.position.set(y2(e),.26*(1-r),-5.65),this.ship.rotation.x=Math.sin(t*.7)*.006,this.wake.visible=e>4.63&&e<4.91,this.wake.material.opacity=K(4.63,4.7,e)*(1-K(4.84,4.91,e))*(1-.8*n),this.U.uX.value=n,this.armsA.children.forEach(t=>{t.rotation.y=-1.5*K(4.61,4.64,e)}),this.armsB.children.forEach(t=>{t.rotation.y=1.5*(1-K(4.885,4.915,e))}),this.truck.position.x=b2(e),this.hoseA.visible=e<7.32,this.hoseB.visible=e>7.6&&e<8.6,this.nozzle.visible=e>7.86&&e<8.06,this.U.uFill.value=K(7.64,7.78,e);let i=x2(e);this.car.position.x=233+i;for(let[t,n]of this.wheels)t.rotation.z=n===`truck`?-(b2(e)-n2)/.36:-i/.34;let a=1-K(8.05,8.13,e)+K(8.79,8.85,e);this.near.visible=a>.01,this.works.visible=a<.99||n>.01;for(let e of this.nearMats)e.transparent=a<.99||n>.01,e.opacity=a*(1-.86*n);for(let t of this.cuts){let n=(e-t.from)/(t.to-t.from);t.m.visible=n>0&&n<1,t.m.visible&&t.m.position.set(...hx(t.path,n))}let o=d2(e),s=Math.sin(o)*.12,c=Math.cos(o)*.12,l=c+Math.sqrt(.42**2-s*s),u=o/Math.PI;this.crank.rotation.z=-o,this.rod.position.x=s,this.rod.position.y=c,this.rod.rotation.z=Math.atan2(s,l-c),this.piston.position.y=l;let d=e=>{let t=((u-e)%4+4)%4;return t<1?Math.sin(Math.PI*t)*.045:0},f=(e,t,n)=>e.position.set(n*(.105-.36*t),.7-t,e.position.z);f(this.inV,d(0),-1),f(this.exV,d(3),1);let p=e>8.8,m=(u%4+4)%4,h=l+.085,g=this.gas,_=g.material;g.position.y=h,g.scale.y=Math.max(.001,.655-h);let v=e>8.6&&e<8.75?K(8.6,8.615,e)*(1-.75*K(8.64,8.75,e)):p&&m>=2&&m<3?1-.7*(m-2):0;v>0?(_.color.set(0xff8a2e).lerp(new U(0xffd070),v*.6),_.opacity=.4+.6*v):m>2.9&&e>8.7?(_.color.set(9276038),_.opacity=.5):(_.color.set(0xf0c08a).lerp(new U(0xbfe3f5),1-K(8.45,8.52,e)),_.opacity=.3+.35*K(8.52,8.59,e));let y=this.spray.material;this.spray.visible=e>8.45&&e<8.51,y.opacity=.55*K(8.45,8.46,e)*(1-K(8.49,8.51,e)),this.spark.visible=e>8.592&&e<8.612;let b=this.line.material;b.opacity=.75*n,this.line.visible=n>.01&&e<8.8}};function hx(e,t){let n=e.slice(1).map((t,n)=>Math.hypot(...t.map((t,r)=>t-e[n][r]))),r=t*n.reduce((e,t)=>e+t,0);for(let t=0;t<n.length;t++){if(r<=n[t])return e[t].map((i,a)=>i+(e[t+1][a]-i)*r/n[t]);r-=n[t]}return e[e.length-1]}var gx=Math.PI/2,_x=[[0,0],[-.03,.045],[-.12,.085],[-.3,.105],[-.55,.08],[-.8,.038],[-1,.003],[-.8,-.014],[-.55,-.032],[-.3,-.045],[-.12,-.042],[-.03,-.028]];function vx(e,t,n=!1){let r=e=>_x.map(([t,r])=>n?[e.x+t*e.c,e.y,e.z+r*e.c*(e.k??1)]:[e.x+t*e.c,e.y+r*e.c*(e.k??1),e.z]),i=r(e),a=r(t),o=_x.length,s=[],c=(...e)=>s.push(...e.flat()),l=n?t.y>e.y:t.z<e.z;for(let e=0;e<o;e++){let t=(e+1)%o;l?(c(i[e],a[t],i[t]),c(i[e],a[e],a[t])):(c(i[e],i[t],a[t]),c(i[e],a[t],a[e]))}for(let e=1;e<o-1;e++)l?c(a[0],a[e+1],a[e]):c(a[0],a[e],a[e+1]);let u=new vo;return u.setAttribute(`position`,new ao(s,3)),u.computeVertexNormals(),u}var yx=class{L;root=new H;lines={};air=new H;sea=new H;plane=new H;ship=new H;hose=new H;prop=new H;pistons=[];rods=[];fires=[];wake;links=new H;spin={uRun:{value:1}};constructor(e){this.L=e,this.root.add(this.air,this.sea),this.airport(),this.aircraft(),this.jetEngine(),this.hydrotreater(),this.harbour(),this.cargo(),this.shipEngine()}airport(){let e=new Y,{concrete:t,pipe:n,zinc:r,dark:i,white:a,blue:o,red:s}=this.L.m,{a:c,b:l,y:u,r:d,top:f}=v3;e.box(t,44,.06,30,[267.5,.03,-16.2]);for(let t=250;t<289;t+=6)e.box(i,.05,.012,30,[t,.063,-16.2]);for(let t of[-8,-16,-24])e.box(i,44,.012,.05,[267.5,.063,t]);e.box(a,26,.014,.14,[265,.066,-9.5]);let p=new Y;p.pipe(n,[[l,-.2,-13.2],[l,u,-12.6],[l,u,-.02],[l+1,u,-.02],[c,u,-.02],[c,f,-.02],[c,f+.1,-3.4],[c,.08,-3.4]],.236,.4,18),p.flush(this.air),e.cyl(i,.36,.05,[c,.08,-3.4]),e.cyl(s,.12,.26,[c,.2,-3.4]),e.cyl(r,.16,.06,[c,.3,-3.4]),e.box(o,3.1,.16,1.2,[264,.5,-4.9]),e.box(a,.85,.95,1.2,[262.9,1,-4.95]),e.box(i,.04,.4,1.05,[262.47,1.2,-4.95]),e.box(i,.5,.36,1.22,[262.8,1.22,-4.95]);for(let t of[263,265])for(let n of[-4.45,-5.35])e.cyl(i,.27,.2,[t,.27,n],[gx,0,0],22),e.cyl(r,.13,.22,[t,.27,n],[gx,0,0],16);e.vessel(a,this.L.cut,.4,1.2,.04,.16,[264.4,1.02,-4.5],!0);for(let t=0;t<4;t++)e.cyl(this.L.i.brick,.07,1.1,[264.4,.82+t*.15,-4.52],[0,0,gx],12);e.box(r,.3,.34,.2,[265.35,1,-4.5]),e.box(i,.2,.12,.02,[265.35,1.06,-4.39]),e.pipe(i,[[c,.3,-3.4],[262.3,.55,-3.4],[263,.16,-3.5],[263.5,.4,-3.9],[263.65,1,-4.5]],.06,.25),e.pipe(i,[[265.4,1,-4.45],[265.7,.5,-4.2],[266.3,1.3,-4.3],[266.75,2.36,-4.45]],.055,.35),e.flush(this.air);let m=new Y;m.box(a,26,3.4,6,[262,1.7,-36]);for(let e=0;e<12;e++)m.box(o,1.7,1.9,.1,[250.8+e*2.05,1.7,-32.96]);m.box(r,27,.3,8,[262,3.5,-35.6]),m.cyl(a,.8,9,[244,4.5,-36]),m.cyl(o,[1.7,1.2],1.2,[244,9.4,-36]),m.cyl(a,1.9,.2,[244,10.1,-36]),m.flush(this.air),this.L.face(1.24,.7,[264.4,1.02,-4.495],` float o=(P.y-1.02)/.355,e=max(abs(P.x-264.4)-.6,0.)/.13; if(o*o+e*e>1.) discard; vec3 c=mix(vec3(.62,.42,.18),vec3(.78,.55,.27),fbm(vec3(P.x*4.-uT*.6,P.y*8.,1.))); if(abs(P.x-264.4)<.54){ float k=fract((P.y-.745)/.15); if(k>.1&&k<.9) c=mix(vec3(.80,.76,.66),vec3(.62,.58,.5),step(.5,fract(P.x*16.))); } diffuseColor.rgb=c;`,!1,!1,this.air)}aircraft(){let e=new Y,{white:t,dark:n,zinc:r,blue:i}=this.L.m,a=1.32,o=this.plane;o.position.set(...y3);let s=new xd(new ru([[-11.4,.1],[-10.2,.42],[-7.8,.98],[-5.6,1.26],[-4,a],[6.6,a],[8.4,1.18],[9.6,.86],[10.5,.42],[10.75,.02]].map(([e,t])=>new B(t,e))).getPoints(60).map(e=>new B(Math.max(.01,e.x),e.y)),40).rotateZ(-gx);{let e=s.attributes.position;for(let t=0;t<e.count;t++){let n=e.getX(t);n<-4&&e.setY(t,e.getY(t)+.75*((-4-n)/7.4)**1.4),n>7&&e.setY(t,e.getY(t)-.22*((n-7)/3.7)**2)}s.computeVertexNormals()}e.put(s,t,[0,3.05,0]);for(let t=0;t<24;t++)e.cyl(n,.085,.03,[-4.6+t*.47,3.3499999999999996,a*.975],[gx-.23,0,0],12);e.box(n,.62,.26,1.24,[9.25,3.4699999999999998,0],[0,0,-.62]);for(let t of[-5.4,7.1])e.box(r,.55,1.1,.02,[t,3.17,t>0?1.31:1.27],[.02,t>0?.02:-.03,0]);e.box(i,11,.07,.02,[1.2,2.8499999999999996,1.316]),e.put(vx({x:2.3,y:2.35,z:.9,c:4.6},{x:.3,y:2.52,z:5.55,c:2.95}),r),e.put(vx({x:2.3,y:2.35,z:-.9,c:4.6},{x:-3.6,y:3,z:-13.4,c:1.3}),r),e.put(vx({x:-8,y:3.9,z:0,c:3},{x:-10.2,y:7.6,z:0,c:1.6},!0),i);for(let t of[1,-1])e.put(vx({x:-8.6,y:3.75,z:t*.3,c:2.2},{x:-10.2,y:3.95,z:t*4.3,c:1.1}),r);e.put(new xd([[.62,-1.4],[.78,-.4],[.8,.9],[.74,1.4],[.64,1.36],[.62,.8]].map(e=>new B(e[0],e[1])),28).rotateZ(-gx),t,[2.1,1.3,-4.6]),e.cyl(n,.63,.1,[2.9,1.3,-4.6],[0,0,gx]),e.box(r,1.4,.7,.12,[1.2,2.1,-4.6]),e.flush(o);let c=new Y;c.rod(r,[7.6,1.9,0],[7.6,.35,0],.09,10);for(let e of[-.18,.18])c.cyl(n,.33,.16,[7.6,.36,e],[gx,0,0],22);for(let e of[-1.5,1.5]){c.rod(r,[-1.2,2.2,e],[-1.2,.5,e],.12,10);for(let t of[-.2,.2])c.cyl(n,.46,.22,[-1.2,.5,e+t],[gx,0,0],24)}c.flush(this.wheels),o.add(this.wheels),this.air.add(o);let l=2.95,u=.3,d=new Td(new su(_x.map(([e,t])=>new B(u+e*l,2.52+t*l))));this.L.mesh(d,vb(new mf({roughness:.5}),this.L.U,px+`uniform float uFill;`,` float s=(${u.toFixed(2)}-P.x)/${l.toFixed(2)}; vec3 c=vec3(.80,.78,.72); bool rib=abs(s-.14)<.012||abs(s-.62)<.012; float edge=1.; if(s>.15&&s<.61&&!rib){ float lv=2.66+.008*sin(P.x*9.+uT*2.); c=P.y<lv?mix(vec3(.60,.40,.16),vec3(.76,.53,.25),fbm(vec3(P.x*3.-uT*.2,P.y*7.,1.))):vec3(.20,.23,.25); } diffuseColor.rgb=c;`,!0),[0,0,5.556],o)}wheels=new H;jetEngine(){let{white:e,dark:t,zinc:n}=this.L.m,r=new Y,i=new H,a=1.75;i.position.set(b3.x-y3[0],b3.y,b3.z-y3[2]);let o=(e,t)=>r.put(new xd(e.map(e=>new B(e[1],e[0])),36,gx,Math.PI).rotateZ(-gx).scale(1,1,1),t),s=[[-.9,.72],[-.2,.86],[.9,.9],[1.6,.86],[a,.8]],c=[[a,.8],[1.62,.75],[1.2,.76],[.2,.78],[-.9,.7]];o(s,e),o(c,n),o([[-1.62,.3],[-1,.46],[.1,.52],[.95,.36]],n),o([[-2.1,.02],[-1.5,.2],[-1.2,.2]],t);let l=new su([...s,...c].map(e=>new B(e[0],e[1])));for(let e of[1,-1])r.put(new Td(l),this.L.cut,[0,0,.002],[e>0?0:Math.PI,0,0]);r.box(n,1.7,.5,.1,[-.5,1.02,-.1]),r.flush(i),this.plane.add(i);let u=vb(new mf({roughness:.5,transparent:!0,depthWrite:!1,side:2}),{...this.L.U,...this.spin},px+`uniform float uFill,uRun;`,`
 float x=P.x,h=abs(P.y),t=uT*uRun; float cowl=x>.95?0.:x>.1?mix(.52,.36,(x-.1)/.85):x>-1.?mix(.46,.52,(x+1.)/1.1):mix(.30,.46,clamp((x+1.62)/.62,0.,1.)); float duct=x>1.6?.79:.765; vec3 c=vec3(.1); float a=0.;
 float hub=x>1.32?.26*sqrt(clamp((1.66-x)/.34,0.,1.)):x>.95?.26:x>.1?mix(.27,.2,(x-.1)/.85):x>-.42?.24:x>-1.2?mix(.17,.25,(x+1.2)/.78):x>-2.05?.2*clamp((x+2.05)/.85,0.,1.):0.;
 if(h<hub){ c=mix(vec3(.42,.46,.48),vec3(.70,.73,.74),smoothstep(hub,0.,h)*.7); if(h<.05) c=vec3(.55,.58,.6); if(x>1.32) c=vec3(.2,.23,.25)+.25*step(.8,fract(h*5.+t*.7)); a=1.; }
 else if(x>1.08&&x<1.3&&h<duct){ float s=fract(h*3.+x*1.3-t*5.); c=mix(vec3(.23,.27,.30),vec3(.55,.60,.62),s); a=1.; }
 else if(x>.95&&h<duct){ float d=dots(vec2(x*6.+t*3.,h*7.),.17); c=vec3(.62,.86,.96); a=d*.9; }
 else if(h>cowl+.02&&h<duct&&x>-1.25){ float d=max(dots(vec2(x*5.+t*4.6,P.y*8.),.18),dots(vec2(x*8.+t*5.6+3.,P.y*13.),.16)); c=vec3(.62,.86,.96); a=d*.95; if(x>.55&&x<.68){ c=vec3(.6,.64,.65); a=1.; } }
 else if(h<cowl-.02&&x>-1.62){ a=1.; float in_=cowl-.02;
  if(x>.12){ float k=fract((x-.12)*8.5); bool rot=k<.45; float s=fract(h*9.+t*7.*(rot?1.:0.)); c=rot?mix(vec3(.30,.36,.40),vec3(.62,.67,.69),s):k<.56?vec3(.08,.1,.12):k<.92?vec3(.44,.47,.48):vec3(.08,.1,.12); c=mix(c,c*vec3(1.25,.85,.6),smoothstep(.75,.12,x)*.6); }
  else if(x>-.42){ float m=(h-.24)/(in_-.24); float n=fbm(vec3(x*7.+t*4.,h*12.,t*1.4)); bool can=m>.16&&m<.84; c=can?mix(vec3(.75,.23,.05),vec3(1.7,.95,.3),smoothstep(.3,.7,n+.25*smoothstep(.1,-.2,x))):vec3(.30,.26,.24); c=mix(vec3(.13,.12,.12),c,mix(.12,1.,uRun)*(can?1.:1.)); if(can&&abs(m-.5)<.05&&x>.02) c=vec3(.7,.72,.73); }
  else if(x>-1.2){ float k=fract((-.42-x)*6.4); bool rot=k>.5; float s=fract(h*8.-t*7.*(rot?1.:0.)); vec3 hot=mix(vec3(.95,.42,.1),vec3(.42,.2,.1),clamp((-.42-x)/.8,0.,1.)); c=(k>.42&&k<.5)||k>.94?hot*uRun:rot?mix(vec3(.42,.38,.34),vec3(.72,.67,.6),s):vec3(.5,.46,.42); }
  else { float n=fbm(vec3(x*4.+t*5.,h*9.,2.)); c=mix(vec3(.4,.2,.1),vec3(.7,.42,.22),n); a=.75*uRun; } }
 else if(h>=cowl-.02&&h<=cowl+.02&&x>-1.62&&x<.95){ c=vec3(.83,.82,.78); a=1.; }
 else if(x<=-1.62&&x>-2.6&&h<.32){ float n=fbm(vec3(x*3.+t*6.,h*9.,2.)); c=vec3(.75,.42,.2); a=smoothstep(.35,.7,n)*.4*smoothstep(-2.6,-1.6,x)*uRun; }
 if(a<.02) discard; diffuseColor=vec4(c,a);`,!0),d=new cc(new Cd(4.6,1.7),u);d.geometry.translate(-.4,0,.004),d.renderOrder=2,i.add(d)}hydrotreater(){let e=new Y,{white:t,pipe:n,zinc:r,dark:i,blue:a,concrete:o}=this.L.m,{diesel:s}=this.L.i,{x:c,z:l,r:u}=a6;e.vessel(t,this.L.cut,u,4.4,.08,.4,[c,3.5,l]),e.cyl(a,[u-.1,u],.9,[c,.75,l]),e.cyl(o,u+.3,.14,[c,.07,l]);for(let t of[5.05,3.62,3.4,1.95])e.put(new sl(u-.09,u-.09,.05,30,1,!1,gx,Math.PI),this.L.i.steel,[c,t,l]);e.pipe(s,[[162.5,.45,-11.2],[161.6,.45,-11.4],[141.7,.45,-11.4],[141.7,.45,-4.6],[141.7,6.9,-4.5],[c,6.9,-4.45],[c,6.1,-4.45]],.1,.35),e.pipe(s,[[c,1,l],[c,.45,l],[135.2,.45,l],[133.8,.95,-3.1],[118.6,.95,-3.1]],.1,.35),this.L.supports(e,144,160,.45,-11.4,4),e.pipe(r,[[139.6,.4,-7.4],[139.6,.4,-4.9],[139.6,6.6,-4.9],[139.6,6.9,-4.5]],.06,.2),e.flange(r,i,.22,.07,[c,6.35,l]),e.flange(r,i,.17,.06,[140.4,6.9,-4.47],`x`),e.pipe(n,[[c+u,1.75,l-.2],[140.3,1.75,l-.3],[140.3,.3,-7.4]],.06,.2),this.L.ladder(e,c-u-.16,l-.3,0,5.6),e.flush(this.sea),this.L.face(1.44,5.1,[c,3.5,l+.006],` float q=(P.x-${c})/.7,e=max(abs(P.y-3.5)-2.2,0.)/.32; if(q*q+e*e>1.) discard; float y=P.y; bool bed=(y>3.65&&y<5.02)||(y>1.98&&y<3.38); vec3 D=vec3(.36,.17,.05); vec3 c;
 if(bed){ vec2 k=pellet(vec2(P.x,y)*13.); c=mix(D*.9,mix(vec3(.30,.33,.35),vec3(.55,.57,.56),k.y),1.-smoothstep(.3,.46,k.x)); float w=fbm(vec3(P.x*9.,y*2.6+uT*.9,1.)); c=mix(c,D*1.7,smoothstep(.45,.62,w)*.55); }
 else { float f=dots(vec2(P.x*13.,y*7.+uT*2.6),.3); if(f<.4&&y>1.5) c=vec3(.13,.15,.16); else c=D*(1.1+.5*fbm(vec3(P.x*4.,y*4.+uT*.2,2.))); } diffuseColor.rgb=c;`,!1,!1,this.sea)}harbour(){let e=new Y,{zinc:t,dark:n,red:r}=this.L.m;e.cyl(t,.09,1,[118.3,1.4,-3.1]),e.flange(t,n,.18,.06,[118.3,.95,-3.1]),e.flush(this.sea);let i=new Y;i.pipe(n,[[118.3,1.85,-3.1],[117.8,2.45,-3.3],[116.2,2.7,-3.8],[114.7,2.3,-4.4],[114,1.9,-4.9]],.075,.5),i.rod(r,[116.4,2.76,-3.75],[116.4,5,-3.75],.012,5),i.flush(this.hose),this.sea.add(this.hose)}cargo(){let e=new Y,{dark:t,white:n,zinc:r,red:i,blue:a,deck:o,concrete:s}=this.L.m,c=o6,l=c.stern-c.bow,u=102.2,d=e=>e,f=e=>{let t=(e-c.bow)/l;return c.half*(t<.26?Math.max(0,1-((.26-t)/.26)**2.2)**.62:t>.93?1-.18*((t-.93)/.07)**2:1)},p=(e,t,n,r=40)=>Array.from({length:r+1},(i,a)=>{let o=e+(t-e)*a/r;return new B(o,n*f(o))}),m=(t,n,r,i)=>e.put(new vd(new su(t),{depth:r-n,bevelEnabled:!1}).rotateX(-gx),i,[0,n,c.z]),h=(e,t)=>[...p(e,t,-1),...p(e,t,1).reverse()];m(h(c.bow,c.stern-1.4),-2.1,-.9,i),m(h(c.bow,c.stern),-.9,-.16,t),m(h(c.bow,u),-.16,c.deck,a),m(h(113,c.stern),-.16,c.deck,a);let g=new su([...p(u,113,1),...p(u,113,.93).reverse()]);e.put(new vd(g,{depth:c.deck+.16,bevelEnabled:!1}).rotateX(-gx),a,[0,-.16,c.z]),e.box(s,10.799999999999997,.05,c.half*1.94,[107.6,-.14,c.z]);let _=this.L.cut;e.box(_,.012,c.deck+.16,c.half*.94,[102.20700000000001,c.deck/2-.08,c.z+c.half*.5]),e.box(_,.012,c.deck+.16,c.half*.94,[112.993,c.deck/2-.08,c.z+c.half*.5]),e.box(_,10.799999999999997,.1,.06,[107.6,-.2,c.z+c.half-.02]),e.box(o,u-c.bow-5,.03,c.half*1.9,[(u+c.bow+5)/2,c.deck+.015,c.z]),e.box(o,10.799999999999997,.06,1.3,[107.6,c.deck,c.z-1.7]),e.box(o,1.3,.03,c.half*1.8,[c.stern-.72,c.deck+.015,c.z]);let v=bb(77),y=[i,a,n,r,this.L.i.brick,o,t];for(let t=0;t<4;t++)for(let n=0;n<5;n++){let r=2+Math.floor(v()*2.4);for(let i=0;i<r;i++)e.box(y[Math.floor(v()*y.length)],1.36,.5,.86,[d(95.7+t*1.5),c.deck+.32+i*.52,c.z-1.8+n*.9])}e.box(n,1.5,3.6,4.4,[101.4,c.deck+1.8,c.z]);for(let n=0;n<5;n++)e.box(t,1.2,.16,4.42,[101.4,c.deck+.55+n*.68,c.z]),e.box(t,1.52,.16,3.8,[101.4,c.deck+.55+n*.68,c.z]);e.box(n,1.1,.4,5.3,[101.3,c.deck+3.7,c.z]),e.box(t,1.12,.18,5.1,[101.3,c.deck+3.75,c.z]),e.rod(r,[101.6,5.4,c.z],[101.6,6.9,c.z],.05,8),e.box(t,.06,.05,.9,[101.6,6.6,c.z]),e.box(n,5.4,2,1.2,[107,c.deck+1,c.z-1.75]),e.box(a,1.7,1.5,1.2,[107.6,c.deck+2.7,c.z-1.75]),e.box(t,1.4,.2,.9,[107.6,c.deck+3.5,c.z-1.75]),this.L.rail(e,[c.stern-1.3,c.deck,c.z+c.half*.9],[c.stern-.05,c.deck,c.z+c.half*.84],4,.4),e.cyl(r,.09,.5,[113.9,c.deck+.1,c.z+2.1]),e.pipe(this.L.i.diesel,[[113.9,1.9,-4.9],[112.6,1.9,-5.2],[112.6,.06,-5.1],[103.4,.06,-5.1],[103.4,.06,-6.4]],.045,.2),e.box(r,1.6,1.5,.05,[103.35,.6,c.z-.6]),e.box(r,.05,1.5,1.2,[102.55,.6,c.z]),e.box(r,.05,1.5,1.2,[104.15,.6,c.z]),e.box(r,1.6,.05,1.2,[103.35,-.1,c.z]),e.rod(r,[109.2,c.crank,c.z+.5],[113.02,c.crank-.1,c.z+.5],.09,16);for(let t of[110.3,111.9])e.box(a,.3,.44,.4,[t,.1,c.z+.5]);e.box(i,.7,1.7,.09,[c.stern+.35,-1,c.z]),e.flush(this.ship),this.L.face(1.5,1.4,[103.35,.6,c.z+.56],` if(P.y>1.04+.012*sin(P.x*7.+uT*1.6)) diffuseColor.rgb=vec3(.16,.19,.2); else diffuseColor.rgb=mix(vec3(.30,.14,.045),vec3(.42,.21,.08),fbm(vec3(P.x*2.,P.y*4.,uT*.1)));`,!1,!0,this.ship);let b=new Y;for(let e=0;e<5;e++){let t=e*Math.PI*2/5;b.put(new ef(1,12,8).scale(.05,.42,.17),this.L.i.brick,[0,Math.cos(t)*.42,Math.sin(t)*.42],[t,.5,0])}b.cyl(this.L.i.brick,[.09,.14],.4,[0,0,0],[0,0,gx],16),b.flush(this.prop),this.prop.position.set(c.stern-.4,-1.45,c.z),this.ship.add(this.prop),this.wake=this.L.mesh(new Cd(13,5.6).rotateX(-gx),vb(new mf({roughness:.8,transparent:!0,depthWrite:!1}),this.L.U,`uniform float uT;`,` float k=1.-(P.x+6.5)/13.; float w=mix(2.7,1.9,k),e=1.-smoothstep(0.,.5,abs(abs(P.z)-w*.86)); float n=fbm(vec3(P.x*1.4-uT*2.,P.z*2.4,1.)); diffuseColor=vec4(.85,.92,.9,smoothstep(.42,.66,n+.12*e)*k*.8*step(abs(P.z),w));`,!0),[c.stern+6.4,-.3,c.z],this.ship),this.sea.add(this.ship)}shipEngine(){let e=o6,t=new Y,{dark:n,zinc:r,blue:i,red:a}=this.L.m,{steel:o}=this.L.i,s=this.L.cut,c=e.z+.5,l=e.cyl[0]-.52,u=e.cyl[4]+.52,d=u-l,f=(l+u)/2;t.box(i,d+.2,.2,1.3,[f,0,c-.6]),t.box(n,d,2.7,.05,[f,1.35,c-.75]),t.box(s,d+.04,.09,.5,[f,1.66,c-.26]);for(let e=0;e<=5;e++){let n=l+.095+e*.85-0;t.box(i,.12,1.55,.62,[Math.min(u-.06,n),.85,c-.34])}for(let n of e.cyl){t.put(yb(e.bore,e.bore+.055,1.28,28),o,[n,e.top,c]);for(let i of[-1,1])t.box(s,.055,1.28,.012,[n+i*(e.bore+.0275),e.top-.64,c+.004]),t.box(r,.02,1,.1,[n+i*.13,1.1,c-.2]),t.put(new sl(.014,.02,.26,10),a,[n+i*.2,e.top+.05,c+.03],[0,0,-i*.6]);t.put(yb(.1,e.bore+.055,.12,28),r,[n,e.top+.12,c]),t.cyl(r,.08,.34,[n,e.top+.3,c-.02],void 0,16),t.cyl(o,.095,.03,[n,e.top+0,c],void 0,18)}t.cyl(r,.2,d,[f,e.top+.42,c-.62],[0,0,gx],22);for(let n of e.cyl)t.pipe(r,[[n,e.top+.24,c-.05],[n,e.top+.38,c-.3],[n,e.top+.42,c-.6]],.075,.12);t.pipe(this.L.i.diesel,[[104.2,0,c+.05],[104.5,0,c+.05],[104.5,e.top+.32,c+.05],[e.cyl[4]+.3,e.top+.32,c+.05]],.022,.08);for(let n of e.cyl)t.rod(this.L.i.diesel,[n-.3,e.top+.32,c+.05],[n-.27,e.top+.14,c+.04],.014,6);t.box(r,.3,.3,.3,[104.42,.02,c-.1]),t.flush(this.ship);let p=new Y;for(let t=0;t<=5;t++)p.cyl(o,.085,.2,[Math.min(u,l+t*.85+.06),e.crank,c],[0,0,gx],18);p.flush(this.ship);for(let t of e.cyl){let r=new H,i=new Y;i.put(yb(0,e.bore-.006,.2),o,[0,.2,0]),i.box(s,e.bore*2-.02,.2,.012,[0,.1,.002]);for(let t of[.155,.12,.085])i.box(n,e.bore*2-.004,.012,.016,[0,t,.004]);i.cyl(o,.045,1,[0,-.5,0],void 0,14),i.box(n,.24,.16,.16,[0,-1.02,0]),i.flush(r,!1),r.position.set(t,0,c),this.ship.add(r),this.pistons.push(r);let a=new H,l=new Y;l.box(o,.09,1,.09,[0,.5,0]),l.cyl(s,.085,.2,[0,0,0],[0,0,gx],18);for(let e of[-1,1])l.box(n,.08,.24,.24,[e*.16,0,0]);l.flush(a,!1),a.position.set(t,0,c),this.ship.add(a),this.rods.push(a);let u=this.L.mesh(new Cd(e.bore*2-.02,1).translate(0,-.5,0),new Cs({transparent:!0,depthWrite:!1,toneMapped:!1}),[t,e.top-.01,c+.003],this.ship);u.receiveShadow=!1,this.fires.push(u)}}line(e,t){let n=new cc(t,new Cs({color:e.colour,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}));n.renderOrder=8,n.visible=!1,this.lines[e.id]=n,this.root.add(n)}update(e,t,n,r){let i=e.id===`jet`,a=e.id===`diesel`;if(this.air.visible=i,this.sea.visible=a,d8.uJet.value=+!!i,this.L.swap(a),i){let e=x3(t);this.plane.position.set(y3[0]+e[0],y3[1]+e[1],y3[2]),this.plane.rotation.z=.2*K(4.79,4.86,t),this.spin.uRun.value=t<3.9?0:1,this.wheels.position.y=1.6*K(4.86,4.94,t)}if(a){let e=o6,i=c6(t,n);this.ship.position.set(s6(t),Math.sin(n*.7)*.01,0),this.hose.visible=t<3.02,this.wake.visible=t>4.14,this.wake.material.opacity=K(4.14,4.3,t)*(1-.8*r),this.prop.rotation.x=i,e.cyl.forEach((n,r)=>{let a=((i+[0,3,1,4,2][r]*1.2566)%6.2832+6.2832)%6.2832,o=Math.cos(a)*e.stroke;this.rods[r].position.y=e.crank+o,this.rods[r].position.z=e.z+.5,this.pistons[r].position.y=e.crank+o+2.02;let s=this.pistons[r].position.y+.2,c=this.fires[r],l=c.material;c.scale.y=Math.max(.01,e.top-.01-s);let u=a/Math.PI;t>3.44&&u<.72?(l.color.set(0xffd070).lerp(new U(0xc7561c),Math.min(1,u*1.5)),l.opacity=.95-.6*u):u<1.28?(l.color.set(0xbfe3f5),l.opacity=.45):(l.color.set(0xbfe3f5).lerp(new U(0xf0b070),Math.max(0,u-1.4)*1.4),l.opacity=.45+.3*Math.max(0,u-1.3))})}for(let[t,n]of Object.entries(this.lines))n.material.opacity=.75*r,n.visible=r>.01&&t===e.id}},bx=Math.PI/2,xx=`
const vec3 GAS=vec3(.86,.62,.30), LEAN=vec3(.20,.42,.50), RICH=vec3(.22,.13,.07);
float specks(vec2 p,float r){ return max(dots(p,r),dots(p*1.7+5.3,r*.8)); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
`,Sx=(e,t,n,r,i)=>` { float a=abs(${e}),e=a>${n.toFixed(3)}?(a-${n.toFixed(3)})/${i.toFixed(3)}:0.; float o=(${t})/${r.toFixed(3)}; if(o*o+e*e>1.) discard; }`,Cx=class{L;root=new H;lines={};wheel=new H;shaft=new H;pig=new H;fans=[];flares=[];flames;steam=[];flameM;spread;pumpWheel=new H;plug=new H;U={uT:d8.uT,uOn:{value:0}};constructor(e){this.L=e,this.header(),this.amine(),this.glycol(),this.cold(),this.compressor(),this.turbine(),this.cooler(),this.pipeline(),this.gate(),this.street(),this.house(),this.stove(),this.waterPlant(),this.injector()}zone(e){e.flush(this.root)}face(e,t,n,r,i=!1){return this.L.face(e,t,n,r,i,!1,this.root,xx)}trays(e,t,n,r,i){r.forEach((r,a)=>{e.put(new sl(n-.02,n-.02,.05,32,1,!1,bx,Math.PI),this.L.i.steel,[t,r,i]);let o=a%2?1:-1;e.box(this.L.i.steel,.035,.3,.02,[t+o*(n-.24),r-.12,i+.012])})}skirt(e,t,n,r,i=q){e.cyl(this.L.m.blue,[n,n+.04],r,[t,r/2,i],void 0,32),e.cyl(this.L.m.concrete,n+.3,.12,[t,.06,i],void 0,32)}header(){let e=new Y,{pipe:t,blue:n,concrete:r,dark:i,zinc:a,red:o}=this.L.m;e.pipe(t,[[18,4.3,r2],[-18.6,4.3,r2],[-18.6,4.3,q],[-18.6,2,q],[-20,2,q]],.13,.35,18);for(let t of[8,-6])e.flange(a,i,.22,.07,[t,4.3,r2],`x`);for(let t of i2){for(let r of[-.7,.7])e.box(n,.12,4.1,.12,[t,2.05,r2+r]);e.box(n,.12,.14,1.7,[t,4.1,r2]),e.box(n,.1,.1,1.4,[t,2.4,r2]),e.box(r,.5,.14,1.9,[t,.07,r2])}let s=[-13,0,-24];e.cyl(a,.13,9.4,[s[0],4.7,s[2]],void 0,16),e.cyl(o,.18,.6,[s[0],9.2,s[2]],void 0,16);for(let t=0;t<3;t++){let n=t*2.094+.5;for(let t of[5,8.2])e.rod(i,[s[0],t,s[2]],[s[0]+Math.cos(n)*4,0,s[2]+Math.sin(n)*4],.014,4)}e.put(new ol(.5,1.8,6,20).rotateZ(bx),this.L.m.white,[s[0]+2.6,.9,s[2]]),e.pipe(t,[[s[0]+1.4,.9,s[2]],[s[0],.9,s[2]]],.1),e.pipe(t,[[s[0]+3.8,.9,s[2]],[s[0]+5,.9,s[2]],[s[0]+5,.9,r2-.5],[s[0]+5,2.6,r2-.5],[s[0]+5,4.3,r2-.5],[s[0]+5,4.3,r2]],.09,.3),this.L.valve(e,[s[0]+5,.9,-15],.1),this.zone(e),this.flares.push(this.burn(.3,1.5,[s[0],9.6,s[2]],0xf08a24,!1),this.burn(.17,.9,[s[0],9.6,s[2]],0xffd890,!1))}burn(e,t,n,r,i=!0){let a=this.L.mesh(new ef(e,16,12).scale(1,t/e/2,1).translate(0,t/2,0),new Cs({color:r,transparent:!0,opacity:i?.72:.9,depthWrite:!1,toneMapped:!1,blending:i?2:1}),n,this.root);return a.receiveShadow=!1,a}amine(){let e=new Y,{white:t,pipe:n,zinc:r,dark:i,blue:a,concrete:o}=this.L.m,{dark:s}=this.L.i,c=u4,l=a;e.vessel(t,this.L.cut,.92,6,.06,.4,[-21,4.7,q]),this.skirt(e,-21,.8,1.4),this.trays(e,-21,.86,[2.7,3.4,4.1,4.8,5.5,6.2,6.9],q),e.put(new sl(.84,.84,.2,30,1,!1,bx,Math.PI),s,[-21,7.6,q]),e.vessel(t,this.L.cut,.62,4.4,.05,.3,[c,3.7,q]),this.skirt(e,c,.54,1.3),this.trays(e,c,.57,[2.4,3,3.6,4.2,4.8,5.4],q),e.pipe(n,[[-21,8.08,q],[-21,8.9,q],[-27.4,8.9,q],[-27.4,1.9,q],[-28.2,1.9,q]],.13,.35,18),e.pipe(this.L.i.brick,[[-21,1.3,q],[-21,.6,q-.1],[-22.7,.6,q-.1],[-22.7,5.7,q-.1],[c+.6,5.7,q-.05]],.07,.2),e.pipe(l,[[c,1.2,q-.1],[c,.35,q-.9],[-22.3,.35,q-.9],[-22.3,7.1,q-.6],[-21.88,7.1,q-.1]],.07,.2),e.cyl(a,.24,.4,[-23.4,.4,q-.9],[0,0,bx],20),e.cyl(t,.2,.6,[-23.4,.4,q-1.4],[bx,0,0],20),e.put(new ol(.42,1,6,22).rotateZ(bx),t,[-26,1.1,q-1.3]);for(let t of[-.4,.4])e.box(a,.12,.6,.6,[-26+t,.4,q-1.3]);e.pipe(n,[[-26,1.5,q-1.3],[-26,2.1,q-1],[c-.6,2.1,q-.1]],.08,.2),e.pipe(n,[[-25.6,1,q-1.2],[c-.1,1,q-.4]],.06),e.pipe(n,[[c,6.15,q-.05],[c,6.8,q-.1],[c,6.8,-8],[c,.5,-8.4],[c,.5,-16.6]],.08,.25),e.box(o,5,.1,3.4,[c,.05,-18]),e.put(new ol(.7,2,6,22).rotateZ(bx),t,[c,1.2,-17.4]);for(let t of[-.8,.8])e.box(a,.16,.7,.9,[c+t,.4,-17.4]);e.cyl(r,.2,4.6,[c+1.9,2.3,-18.6],void 0,20),e.pipe(n,[[c+.6,1.8,-17.4],[c+.6,2.3,-17.4],[c+1.9,2.3,-18.4]],.1,.2),this.L.ladder(e,-20,q-.75,0,7.6),e.flange(r,i,.24,.07,[-19.9,2,q],`x`),this.zone(e),this.face(1.8,6.9,[-21,4.7,q+.005],Sx(`P.y-4.7`,`P.x+21.`,3,.86,.34)+`
 float x=P.x+21.,y=P.y,k=(y-2.7)/.7,f=fract(k)*.7; bool tr=y>2.72&&y<7.2; float row=floor(k),side=mod(row,2.)*2.-1.; float amt=clamp((y-2.)/5.,0.,1.); vec3 liq=mix(RICH,LEAN,amt); float n=fbm(vec3(x*5.,y*5.-uT*.3,uT*.3)); float gap=.24;
 float fall=tr?1.-smoothstep(.05,.1,abs(x+side*.74)):0.; bool pad=abs(y-7.6)<.1; vec3 c;
 if(y<1.65+.015*sin(x*9.+uT*3.)) c=RICH*(.8+.6*n);
 else if(tr&&f<.17+.02*sin(x*22.+uT*5.+row)&&abs(x)<.84){ c=liq*(.75+.5*n); c=mix(c,GAS*1.1,dots(vec2(x*13.,(y*13.-uT*3.)),.3)); }
 else if(fall>.4) c=liq*(1.+.5*sin(y*26.+uT*12.));
 else if(pad){ float w=max(step(.72,fract((x+y)*11.)),step(.72,fract((x-y)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); }
 else { float s=specks(vec2(x*6.+.3*sin(y*4.),y*6.-uT*1.8),.13); if(s<.4) discard; c=GAS*.9; }
 diffuseColor.rgb=c;`),this.face(1.2,5,[c,3.7,q+.005],Sx(`P.y-3.7`,`P.x+${-c}`,2.2,.57,.25)+`
 float x=P.x+${-c},y=P.y,k=(y-2.4)/.6,f=fract(k)*.6; bool tr=y>2.42&&y<5.7; float row=floor(k),side=mod(row,2.)*2.-1.; vec3 liq=mix(LEAN,RICH,clamp((y-2.)/3.6,0.,1.)); float n=fbm(vec3(x*6.,y*6.,uT*.5)),fall=tr?1.-smoothstep(.04,.08,abs(x+side*.46)):0.; vec3 c;
 if(y<2.0+.03*sin(x*14.+uT*7.)){ c=LEAN*(.8+.6*n); c=mix(c,vec3(.75,.8,.8),dots(vec2(x*12.,y*12.-uT*4.),.28)); } else if(tr&&f<.14+.02*sin(x*24.+uT*6.)) c=mix(liq*(.75+.5*n),vec3(.7,.72,.7),dots(vec2(x*13.,y*13.-uT*3.),.25)); else if(fall>.4) c=liq*1.2; else { if(specks(vec2(x*7.,y*7.-uT*2.4),.12)<.4) discard; c=vec3(.52,.5,.46); }
 diffuseColor.rgb=c;`)}glycol(){let e=new Y,{white:t,pipe:n,blue:r,zinc:i,dark:a,concrete:o}=this.L.m,{dark:s,steel:c}=this.L.i;e.vessel(t,this.L.cut,.78,5.6,.055,.36,[-29,4.4,q]),this.skirt(e,-29,.68,1.35),e.put(new sl(.7,.7,.18,28,1,!1,bx,Math.PI),s,[-29,6.95,q]),e.put(new sl(.71,.71,.05,28,1,!1,bx,Math.PI),c,[-29,2.75,q]),e.rod(c,[-29.7,6.4,q+.02],[-28.4,6.4,q+.02],.035,10);for(let t=0;t<6;t++)e.rod(c,[-29.55+t*.22,6.4,q+.02],[-29.55+t*.22,6.28,q+.02],.02,6);e.pipe(n,[[-29,7.55,q],[-29,8.3,q],[-34.9,8.3,q],[-34.9,5.1,q]],.13,.35,18);let l=-31.6,u=-4.8;e.put(new ol(.5,1.8,6,24).rotateZ(bx),t,[l,1.2,u]);for(let t of[-.7,.7])e.box(r,.14,.6,.8,[l+t,.4,u]);e.box(o,3.2,.1,1.6,[l,.05,u]),e.cyl(t,.2,1.2,[-31,2.2,u],void 0,20),e.cyl(i,.23,.05,[-31,2.8,u],void 0,20),e.cyl(a,.12,2.4,[-32.6,2.6,u],void 0,16),e.pipe(n,[[-28.9,1.45,q-.1],[-29,.4,q-.6],[-30.4,.4,q-.9],[-30.4,2.6,u],[-31.200000000000003,2.6,u]],.06,.2),e.pipe(r,[[-32.2,.75,u],[-32.2,.35,q-1.2],[-30.05,.35,q-1.2],[-30.05,6.4,q-.6],[-29.75,6.4,q-.05]],.06,.2),this.zone(e);for(let e=0;e<3;e++){let e=this.L.mesh(new ef(.2,12,8),new Cs({color:0xf4f6f6,transparent:!0,opacity:.3,depthWrite:!1}),[-31,2.9,u],this.root);e.receiveShadow=!1,this.steam.push(e)}this.face(1.5,6.4,[-29,4.4,q+.005],Sx(`P.y-4.4`,`P.x+29.`,2.8,.72,.3)+`
 float x=P.x+29.,y=P.y,n=fbm(vec3(x*5.,y*5.,uT*.3)); vec3 c; bool pad=abs(y-6.95)<.09;
 if(y<1.6+.012*sin(x*10.+uT*3.)) c=vec3(.13,.20,.15)*(.9+.6*n);
 else if(y>2.78&&y<6.05){ float fy=y/.42,row=floor(fy),d=mod(row,2.)*2.-1.; float w=fract((x*d+y*.9)*7.); vec3 sheet=mix(vec3(.30,.33,.34),vec3(.66,.69,.69),smoothstep(.25,.5,w)*(1.-smoothstep(.62,.9,w))); sheet*=mix(.5,1.,smoothstep(.0,.05,fract(fy))); float wet=smoothstep(.45,.75,vn(vec3(x*9.,y*3.+uT*1.6,2.))); c=mix(sheet,vec3(.20,.34,.24),wet*.75); c=mix(c,GAS,.9*specks(vec2(x*7.,y*7.-uT*1.8),.11)); }
 else if(pad){ float w=max(step(.72,fract((x+y)*11.)),step(.72,fract((x-y)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); }
 else if(y>6.05&&y<6.3&&dots(vec2(x*12.,y*12.+uT*5.),.2)>.4) c=vec3(.20,.36,.26);
 else { if(specks(vec2(x*6.,y*6.-uT*1.8),.13)<.4) discard; c=GAS*.9; }
 diffuseColor.rgb=c;`)}cold(){let e=new Y,{white:t,pipe:n,blue:r,zinc:i,dark:a,concrete:o,sand:s}=this.L.m,{steel:c,dark:l,lpg:u}=this.L.i,d=p4,f=f4;e.box(t,2.2,4.6,.08,[d4,3,q-1.1]);for(let n of[-1,1])e.box(t,.16,4.6,1.1,[d4+n*1.02,3,q-.55]),e.box(this.L.cut,.16,4.6,.01,[d4+n*1.02,3,q+.004]);for(let n of[.78,5.22])e.box(t,2.2,.16,1.1,[d4,n,q-.55]),e.box(this.L.cut,2.2,.16,.01,[d4,n,q+.006]);for(let t of[-.8,.8])e.box(r,.16,.7,1,[d4+t,.35,q-.6]);e.box(o,2.8,.1,1.9,[d4,.05,q-.6]),e.box(l,1.88,4.28,.05,[d4,3,q-.4]),e.pipe(n,[[-34.9,.9,q-.05],[-34.9,.45,q-.05],[-36.7,.45,q-.02],[-36.7,1.95,q-.02],[-37.8,1.95,q-.02]],.12,.25,18),e.pipe(n,[[-37,8.3,-4.4],[-37,.45,-4.4],[-35.9,.45,q-.2],[-35.9,.9,q-.1]],.12,.3,18),e.pipe(n,[[-35.9,5.1,q-.05],[-35.9,5.9,q-.1],[-35.9,5.9,-5],[-46.45,5.9,-5],[-46.45,5.9,q],[-46.45,3.1,q]],.13,.35,18),e.pipe(n,[[d,7.7,q],[d,8.3,q],[d,8.3,-4.4],[-37,8.3,-4.4],[-37,8,-4.4]],.12,.3,18);for(let t of[-39.4,-43.6])e.box(r,.12,5.7,.12,[t,2.85,-5.3]),e.box(r,.12,.12,.8,[t,5.7,-5.1]);let p=(e,t)=>{let n=new su;n.absarc(f[0],f[1],e,0,Math.PI*2,!1);let r=new ou;return r.absarc(f[0],f[1],t,0,Math.PI*2,!0),n.holes.push(r),n};e.put(new vd(p(.72,.58),{depth:.5,bevelEnabled:!1,curveSegments:40}).translate(0,0,-.5),r,[0,0,q]),e.put(new Td(p(.72,.58),40),this.L.cut,[0,0,q+.004]),e.cyl(r,.72,.06,[f[0],f[1],q-.5],[bx,0,0],40),e.cyl(a,.3,.5,[f[0],f[1],q-.8],[bx,0,0],24),e.cyl(r,.6,.5,[f[0],f[1],q-1.3],[bx,0,0],32),e.box(o,1.7,.6,1.7,[f[0],.3,q-.8]),e.box(a,.8,.3,1.2,[f[0],.72,q-.8]),e.pipe(n,[[f[0],f[1],q+.32],[f[0],f[1],-1.7],[-39.9,f[1],-1.7],[-39.9,f[1],q],[-39.9,5.6,q],[d+.78,5.6,q]],.1,.22,18);let m=new Y;m.cyl(c,.4,.04,[0,0,-.04],[bx,0,0],36),m.cyl(l,.1,.12,[0,0,0],[bx,0,0],20);for(let e=0;e<9;e++){let t=null;for(let n=0;n<=6;n++){let r=n/6,i=e/9*Math.PI*2-r*.7,a=.11+.28*r,o=[Math.cos(i)*a,Math.sin(i)*a,.02];t&&m.rod(l,t,o,.016,6),t=o}}m.flush(this.wheel,!1),this.wheel.position.set(f[0],f[1],q+.04),this.root.add(this.wheel),e.vessel(t,this.L.cut,.82,5.8,.06,.38,[d,4.4,q]),this.skirt(e,d,.72,1.3),this.trays(e,d,.76,[2.5,3.1,3.7,4.3,4.9],q),e.pipe(u,[[d,1.12,q-.05],[d,.5,q-.3],[d,.5,-7.6],[d,.9,-8]],.08,.25);for(let n of[-8.6,-10.4]){e.put(new ol(.72,4.4,8,28).rotateZ(bx),t,[-42.6,1.4,n]);for(let t of[-1.7,1.7])e.box(o,.36,.9,1.2,[-42.6+t,.45,n])}e.box(s,.3,.3,.3,[-42.6,2.2,-8.6]),e.flange(i,a,.22,.06,[-34.9,5.5,q]),this.zone(e),this.face(1.88,4.28,[d4,3,q+.006],`
 float x=P.x+${-d4},y=P.y,r=fract(x*6.4),warm=step(0.,x); float t=clamp((y-.9)/4.2,0.,1.); float plate=smoothstep(.04,.1,abs(r-.5)); float dir=warm>.5?1.:-1.; float z=abs(fract(y*3.+x*2.*dir)-.5);
 vec3 cold=vec3(.30,.44,.50),hot=vec3(.50,.36,.21); vec3 c=mix(cold,hot,mix(t*.8,t,warm))*(.55+.35*smoothstep(.1,.3,z)); c=mix(vec3(.62,.65,.66),c,plate); if(abs(x)<.03) c=vec3(.16,.18,.19); c=mix(c,GAS*1.15,.95*specks(vec2(x*8.,y*8.+dir*uT*3.),.12)*plate); diffuseColor.rgb=c;`),this.face(1.16,1.16,[f[0],f[1],q+.006],` vec2 q=P.xy-vec2(${f[0]},${f[1].toFixed(2)}); float r=length(q),a=atan(q.y,q.x); if(r>.58) discard; float sp=fbm(vec3(a*3.-uT*3.-r*6.,r*9.,1.)); diffuseColor.rgb=mix(vec3(.10,.13,.145),vec3(.20,.25,.27),sp); float k=dots(vec2((a*1.6-uT*1.8+r*3.)*3.,r*11.),.2); diffuseColor.rgb=mix(diffuseColor.rgb,GAS*mix(.75,1.1,r/.58),k);`),this.face(1.6,6.6,[d,4.4,q+.005],Sx(`P.y-4.4`,`P.x+${-d}`,2.9,.76,.32)+`
 float x=P.x+${-d},y=P.y,k=(y-2.5)/.6,f=fract(k)*.6; bool tr=y>2.52&&y<5.45; float row=floor(k),side=mod(row,2.)*2.-1.; vec3 liq=vec3(.62,.46,.22); float n=fbm(vec3(x*5.,y*5.,uT*.3)),fall=tr?1.-smoothstep(.05,.09,abs(x+side*.64)):0.; vec3 c;
 if(y<2.05+.012*sin(x*9.+uT*3.)) c=liq*(.75+.5*n); else if(tr&&f<.13+.015*sin(x*20.+uT*5.)) c=mix(liq*(.7+.5*n),GAS*1.2,dots(vec2(x*13.,y*13.-uT*3.),.24)); else if(fall>.4) c=liq*1.1; else if(y<5.9&&dots(vec2(x*9.,y*9.+uT*4.),.17)>.4) c=liq; else { if(specks(vec2(x*6.,y*6.-uT*1.8),.13)<.4) discard; c=GAS; }
 diffuseColor.rgb=c;`)}compressor(){let e=new Y,{blue:t,pipe:n,zinc:r,dark:i,concrete:a}=this.L.m,{steel:o,dark:s}=this.L.i,c=m4;e.vessel(t,this.L.cut,1.24,3.5,.13,.22,[-47.95,c,q],!0);for(let n of[-46.45,-49.4])e.cyl(t,.24,.3,[n,c+1.3,q-.05],void 0,24),e.flange(r,i,.32,.08,[n,c+1.44,q-.05]);e.box(a,9.8,.36,2.6,[-50.6,.18,q-.7]);for(let t of[-46.9,-49])e.box(i,.4,.5,1.4,[t,.6,q-.7]);e.pipe(n,[[-49.4,c+1.44,q],[-49.4,4.9,q],[-49.4,4.9,-8.5],[-49.4,3,-8.5],[-50.7,3,-8.5]],.13,.35,18),this.zone(e);let l=new Y;l.cyl(s,.15,8.3,[0,.85,0],void 0,24);for(let e of h4){l.cyl(o,[.26,.17],.4,[0,-(e+49.6)+.12,0],void 0,24);for(let t=0;t<8;t++){let n=t/8*Math.PI*2;l.box(s,.05,.34,.03,[Math.cos(n)*.24,-(e+49.6)+.12,Math.sin(n)*.24],[0,-n,0])}}l.cyl(s,.32,.12,[0,.9,0],void 0,24);for(let e=0;e<6;e++){let t=e/6*Math.PI*2;l.cyl(o,.03,.2,[Math.cos(t)*.25,.9,Math.sin(t)*.25],void 0,8)}l.flush(this.shaft,!1);let u=new H;u.add(this.shaft),u.rotation.z=bx,u.position.set(-49.6,c,q),this.root.add(u),this.face(3.94,2.22,[-47.95,c,q+.006],Sx(`P.x+47.95`,`P.y-${c}`,1.75,1.11,.12)+`
 float h=abs(P.y-${c}),x=P.x; float i=clamp(floor((${h4[0]}+.12-x)/.95),0.,2.),X=x-(${h4[0]}-.95*i); vec2 q=vec2(X,h); vec3 c=vec3(.20,.235,.25)*(.85+.3*fbm(vec3(x*3.,P.y*3.,1.))); float w=.085;
 float d=min(seg(q,vec2(.12,.42),vec2(-.02,.46)),seg(q,vec2(-.02,.46),vec2(-.1,.98))); if(i<1.5) d=min(d,min(seg(q,vec2(-.1,.98),vec2(-.42,.98)),min(seg(q,vec2(-.42,.98),vec2(-.5,.46)),seg(q,vec2(-.5,.46),vec2(-.85,.42))))); 
 if(x>-46.75) d=min(d,max(abs(x+46.45)-.2,.36-h)+w); if(x<-49.) d=min(d,max(abs(x+49.35)-.24,.6-h)+w); if(i>1.5) d=min(d,seg(q,vec2(-.1,.98),vec2(-.4,.95)));
 if(X<.16&&X>-.2&&h<.84&&h>.17){ float e=mix(.3,.84,smoothstep(.14,-.12,X)); if(h<e) c=mix(vec3(.50,.54,.55),vec3(.74,.77,.77),step(.5,fract(h*5.-uT*0.))); }
 if(d<w){ c=vec3(.07,.09,.10); if(X>-.16&&X<.16&&h<.86) c=mix(c,vec3(.40,.44,.45),step(.62,fract(h*9.+X*6.-uT*7.))); c=mix(c,GAS*1.2,specks(vec2(X*9.+uT*(h>.7?2.2:-1.),h*9.-uT*(X>-.25?3.:-3.)),.2)); } else c*=1.-.35*(1.-smoothstep(w,w+.03,d));
 if(h<.17) discard; diffuseColor.rgb=c; rgh=.8;`)}turbine(){let e=new Y,{white:t,dark:n,zinc:r,blue:i}=this.L.m,a=m4,o=g4;e.vessel(t,this.L.cut,1.02,3.4,.08,.12,[o,a,q],!0);for(let t of[-1.1,1.1])e.box(n,.3,.7,1.4,[o+t,.6,q-.7]);e.box(r,.9,.9,.9,[-55.6,a,q-.9]),e.box(r,.8,2.6,.8,[-55.6,a+1.7,q-1]),e.box(t,2,1.1,1.8,[-55.6,a+3.4,q-1.2]);for(let t=0;t<6;t++)e.box(i,1.84,.05,.04,[-55.6,a+2.95+t*.17,q-.29]);e.box(r,.6,.8,.7,[-51.75,a+1.2,q-.6]),e.cyl(r,.34,3.6,[-51.75,a+3.2,q-.6],void 0,26),e.cyl(n,.37,.08,[-51.75,a+5,q-.6],void 0,26),this.zone(e),this.face(3.6,1.88,[o,a,q+.006],Sx(`P.x+${-o}`,`P.y-${a}`,1.7,.94,.06)+`
 float h=abs(P.y-${a}),x=-(P.x+${-o}); float hub=x>.5?mix(.36,.62,clamp((1.7-x)/1.1,0.,1.)):x<-.4?mix(.52,.34,clamp((-.4-x)/1.3,0.,1.)):.5,out_=x>.5?.86-.1*clamp((1.7-x)/1.1,0.,1.):x<-.4?.74+.16*clamp((-.4-x)/1.3,0.,1.):.88; vec3 c;
 if(h<.17) discard; if(h<hub) c=vec3(.46,.50,.51)*(.8+.3*fbm(vec3(x*5.,h*5.,1.))); else if(h>out_) c=vec3(.24,.28,.30);
 else if(x>.5){ float k=fract(x*6.4); c=k<.42?mix(vec3(.60,.64,.65),vec3(.36,.40,.42),step(.5,fract(h*8.+uT*6.*step(.5,fract(x*3.2))))):vec3(.09,.12,.14); }
 else if(x>-.4){ float n=fbm(vec3(x*4.+uT*3.,h*7.,uT*1.2)); c=mix(vec3(.12,.07,.04),vec3(1.4,.62,.13),smoothstep(.28,.62,n)*smoothstep(.5,.2,x)); c=mix(c,vec3(1.6,1.1,.5),smoothstep(.55,.8,n)*smoothstep(.45,.2,x)); if(abs(h-.7)>.15) c=mix(c,vec3(.42,.45,.46),step(.86,fract(x*7.))*.8); }
 else { float k=fract(x*5.); vec3 g=vec3(.62,.27,.07)*mix(1.,.35,clamp((-.4-x)/1.3,0.,1.)); c=k<.45?mix(vec3(.62,.60,.56),vec3(.40,.38,.35),step(.5,fract(h*8.-uT*6.*step(.5,fract(x*2.5))))):g; }
 diffuseColor.rgb=c;`)}cooler(){let e=new Y,{white:t,blue:n,pipe:r,dark:i,concrete:a,zinc:o}=this.L.m;e.box(t,5.8,.36,2.6,[-53.5,3,-8.5]),e.box(o,5.6,.05,2.4,[-53.5,2.8,-8.5]);for(let t of[-56,-53.5,-51])for(let r of[-7.4,-9.6])e.box(n,.14,2.9,.14,[t,1.45,r]);e.box(a,6.4,.1,3,[-53.5,.05,-8.5]);for(let t of[-54.9,-52.1]){e.put(new sl(1.08,1.16,.36,32,1,!0),n,[t,3.34,-8.5]);let r=new H,a=new Y;for(let e=0;e<5;e++){let t=e/5*Math.PI*2;a.box(i,.9,.03,.2,[Math.cos(t)*.52,0,Math.sin(t)*.52],[.3,-t,0])}a.cyl(o,.14,.12,[0,0,0]),a.flush(r,!1),r.position.set(t,3.46,-8.5),this.root.add(r),this.fans.push(r)}e.pipe(r,[[-56.3,3,-8.5],[-57.6,3,-8.5],[-57.6,.5,-8.5],[-57.6,.5,-.9],[-58.4,.5,-.35],[_4.a,.5,-.3],[_4.a,0,-.3]],.14,.35,18),this.zone(e)}buried(e,t,n,r,i,a,o,s){let c=new Y,l=e-t,u=yb(r-i,r,l).rotateZ(bx).translate(e,n,0);c.put(u,a);for(let o of[e,t])c.put(yb(r-i,r,-n).translate(o,0,0),a);let d=.003;for(let a of[-1,1]){c.box(o,l,i,.004,[(e+t)/2,n+a*(r-i/2),d]);for(let s of[e,t])c.box(o,i,-n,.004,[s+a*(r-i/2),n/2,d])}c.flush(this.root,!1);let f=` vec3 c=vec3(.10,.115,.12); float k=specks(vec2(${s}),.17); c=mix(c,GAS*1.15,k); diffuseColor.rgb=c;`;this.face(l,2*(r-i),[(e+t)/2,n,-.05],f);for(let a of[e,t])this.face(2*(r-i),-n,[a,n/2,-.055],` diffuseColor.rgb=mix(vec3(.10,.115,.12),GAS*1.15,specks(vec2(P.x*8.,P.y*8.${a===e?`+`:`-`}uT*2.5),.17));`)}pipeline(){let{steel:e}=this.L,{dark:t,brick:n}=this.L.i,{zinc:r,dark:i,blue:a,concrete:o,red:s,white:c,sand:l,pipe:u}=this.L.m,{y:d,r:f,a:p,b:m}=_4;this.buried(p,m,d,f,.05,e,this.L.cut,`P.x*4.+uT*2.6,P.y*8.`);let h=new Y;h.cyl(t,.09,.6,[0,0,0],[0,0,bx],16);for(let e of[-.26,-.12,.12,.26])h.cyl(n,f-.056,.05,[e,0,0],[0,0,bx],28);h.flush(this.pig,!1),this.pig.position.set(p,d,0),this.root.add(this.pig);let g=new Y;g.box(a,.56,.86,.4,[-80,d+.05,.08]);for(let e of[-1,1])g.box(r,.09,.84,.46,[-80+e*.32,d,.06]);g.cyl(a,.15,.9,[-80,-.4,.05],void 0,18),g.cyl(r,.05,.9,[-80,.4,0],void 0,12),this.L.wheel(g,[-80,.86,0],`y`,.3),g.box(o,1.4,.06,1.2,[-80,.03,-.7]);let _=(e,t)=>g.rod(r,[e,0,t],[e,1,t],.025);for(let e=0;e<=4;e++)_(-82+e,-2.4);for(let e of[-82,-78])_(e,-1.2);for(let e of[.35,.65,.95]){g.rod(r,[-82,e,-2.4],[-78,e,-2.4],.01);for(let t of[-2,2])g.rod(r,[-80+t,e,-2.4],[-80+t,e,-1.2],.01)}for(let e of[-64,-72,-88,-97])g.cyl(l,.05,1.1,[e,.55,-.4],void 0,10),g.box(s,.13,.22,.05,[e,1,-.4]);g.pipe(u,[[-85.4,_4.y,-.2],[-85.4,_4.y,-.8],[-85.4,.45,-.8],[-85.4,.45,-11.4]],.11,.25),this.L.valve(g,[-85.4,.45,-5],.12),g.box(c,6.4,2.6,4.4,[-87.4,1.3,-13.8]),g.box(a,6.5,.24,4.5,[-87.4,2.6,-13.8]);for(let e=0;e<3;e++)g.box(i,.7,.5,.04,[-89.9+e,1.7,-11.58]);g.box(i,1,1.5,.04,[-86.7,.75,-11.58]),g.box(r,2.6,3.6,3,[-92,1.8,-13.8]);for(let e=0;e<4;e++)g.box(a,2.7,.1,3.1,[-92,.6+e*.95,-13.8]);g.cyl(r,.42,6,[-93.9,3,-13.8],void 0,26),g.cyl(s,.44,.3,[-93.9,5.7,-13.8],void 0,26),g.box(o,12.4,.08,7,[-89.4,.04,-13.8]);let v=(e,t)=>{for(let[n,i]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.rod(r,[e+n*.6,0,t+i*.6],[e,7.4,t],.035,5);for(let n of[1.4,2.9,4.4]){let i=.6*(1-n/7.4);g.rod(r,[e-i,n,t+i],[e+i,n,t+i],.022,4),g.rod(r,[e-i,n,t-i],[e+i,n,t-i],.022,4),g.rod(r,[e-i,n,t-i],[e-i,n,t+i],.022,4),g.rod(r,[e+i,n,t-i],[e+i,n,t+i],.022,4)}for(let n of[5.2,6.4])g.rod(r,[e,n,t-1.5],[e,n,t+1.5],.04,5)},y=[[-91.4,-14.4],[-97,-17],[-108,-22],[-119,-27]];for(let[e,t]of y.slice(1))v(e,t);g.rod(r,[-91.4,3.6,-14.4],[-91.4,6.4,-14.4],.05,8);for(let e of[5.2,6.4])g.rod(r,[-91.4,e,-15.9],[-91.4,e,-12.9],.04,5);for(let e=1;e<y.length;e++)for(let t of[5.1,6.3])for(let n of[-1.4,1.4]){let r=null;for(let a=0;a<=8;a++){let o=a/8,s=[y[e-1][0]+(y[e][0]-y[e-1][0])*o,t-2.4*o*(1-o),y[e-1][1]+(y[e][1]-y[e-1][1])*o+n];r&&g.rod(i,r,s,.012,4),r=s}}this.zone(g)}gate(){let e=new Y,{pipe:t,zinc:n,dark:r,blue:i,white:a,concrete:o,sand:s,red:c}=this.L.m,{steel:l,dark:u}=this.L.i,d=y4,f=d[1];e.pipe(t,[[_4.b,0,-.3],[_4.b,f,-.3],[_4.b,f,q],[d[0]+.62,f,q]],.15,.3,18),e.pipe(t,[[d[0]-.62,f,q],[v4.a,f,q],[v4.a,f,-.18],[v4.a,0,-.18]],.14,.3,18),this.L.valve(e,[-104.2,f,q],.14),this.L.valve(e,[-106.9,f,q],.14),e.box(o,8,.08,4.6,[-106.4,.04,-3.4]);for(let t of[-104.2,-106.9,-108.6])e.box(i,.12,f-.1,.3,[t,(f-.1)/2,q]);e.vessel(i,this.L.cut,.42,.7,.05,.14,[d[0],f,q],!0),e.flange(n,r,.26,.06,[d[0]+.56,f,q],`x`),e.flange(n,r,.26,.06,[d[0]-.56,f,q],`x`),e.vessel(i,this.L.cut,.5,.18,.04,.16,[d[0],f+.66,q]),e.put(new sl(.52,.52,.05,32,1,!1,bx,Math.PI),n,[d[0],f+.66,q]),e.put(yb(.1,.14,.42,20),i,[d[0],f+1.2,q]),e.put(yb(.05,.14,.2,20),i,[d[0],f+.56,q]),e.cyl(c,.06,.12,[d[0],f+1.24,q],void 0,14);let p=new Y;p.cyl(l,.022,.72,[0,.3,.012],void 0,10),p.cyl(l,[.13,.09],.07,[0,-.055,.012],void 0,24),p.put(new sl(.44,.44,.025,30,1,!1,bx,Math.PI),this.L.m.rubber,[0,.66,0]),p.box(this.L.i.brick,.88,.03,.01,[0,.66,.008]),p.cyl(l,.17,.03,[0,.685,0],void 0,24),p.flush(this.plug,!1),this.plug.position.set(d[0],f,q),this.root.add(this.plug);for(let t=0,n=null;t<=72;t++){let r=t/72*Math.PI*10,i=[d[0]+Math.cos(r)*.075,f+.72+t/72*.42,q+Math.sin(r)*.075];n&&e.rod(u,n,i,.014,5),n=i}e.cyl(a,.34,1.2,[-107.8,1.5,-3.5],void 0,26),e.put(new ef(.34,22,8,0,Math.PI*2,0,bx),a,[-107.8,2.1,-3.5]);for(let t=0;t<3;t++){let n=t*2.094;e.rod(i,[-107.8+Math.cos(n)*.3,0,-3.5+Math.sin(n)*.3],[-107.8+Math.cos(n)*.3,1,-3.5+Math.sin(n)*.3],.035)}e.pipe(l,[[-107.8,.9,-3.5],[-107.8,.7,-3.4],[-107.8,.7,-3],[-107.8,1.7,-2.8],[-107.8,1.7,q],[-107.8,f+.1,q]],.03,.1),e.box(s,.2,.26,.2,[-107.8,.75,-3.1]),e.box(s,2.4,2,1.8,[-104,1,-6.4]),e.box(a,2.7,.12,2.1,[-104,2.06,-6.4]),e.box(r,.7,1.5,.04,[-103.6,.76,-5.48]);for(let[t,n]of[[[-110.6,-8],[-102.2,-8]],[[-110.6,-8],[-110.6,-1]]])this.L.rail(e,[t[0],0,t[1]],[n[0],0,n[1]],8,1);this.zone(e),this.face(1,.76,[d[0],f,q+.005],Sx(`P.x+${-d[0]}`,`P.y-${f}`,.35,.37,.1)+`
 float x=P.x+${-d[0]},h=P.y-${f}; bool wall_=(abs(h+.005)<.035&&abs(x)>.1&&abs(x)<.24)||(abs(x-.24)<.03&&h>-.03)||(abs(x+.24)<.03&&h<.02); if(wall_){ diffuseColor.rgb=vec3(.62,.60,.56); } else { bool up=x>.21||(h<0.&&x>-.21); vec2 v=up?vec2(x*9.+uT*3.,h*9.-(abs(x)<.12?uT*2.:0.)):vec2(x*9.+uT*3.,h*9.); float k=specks(v,up?.27:.13); diffuseColor.rgb=mix(vec3(.10,.12,.13),GAS*1.2,k); }`),this.face(.9,.44,[d[0],f+.66,q+.003],Sx(`P.y-${(f+.66).toFixed(3)}`,`P.x+${-d[0]}`,.09,.46,.12)+` diffuseColor.rgb=vec3(.12,.14,.15);`)}street(){let{sand:e,white:t,blue:n,red:r,concrete:i,dark:a,zinc:o}=this.L.m,{brick:s}=this.L.i;this.buried(v4.a,v4.b,v4.y,v4.r,.035,this.L.i.lpg,this.L.i.kero,`P.x*7.+uT*3.2,P.y*13.`);let c=new Y,l=(e,t,n,r,i,o,l)=>{c.box(o,n,r,i,[e,r/2,t]);let u=new su([[-n/2-.25,0],[n/2+.25,0],[0,n*.34]].map(e=>new B(e[0],e[1])));c.put(new vd(u,{depth:i+.4,bevelEnabled:!1}).translate(0,0,-i/2-.2),l,[e,r,t]),c.box(a,.7,1.4,.05,[e-n*.22,.7,t+i/2+.02]);for(let r of[.12,.34])c.box(a,.62,.7,.05,[e+n*r,1.35,t+i/2+.02]);c.box(s,.4,1.3,.4,[e+n*.3,r+n*.26,t])};l(-113.4,-8.4,4.4,2.5,3.8,e,r),l(-119.4,-8.8,4.8,2.6,4,t,n),l(-116,-17,4.6,2.6,4,t,r),l(-124.6,-17.5,5,2.6,4,e,n),l(-109.4,-17.5,4.4,2.5,4,t,n),l(-137,-9,4.8,2.6,4,t,r),c.box(this.L.i.dark,40,.03,2.2,[-121,.015,-4.4]);for(let e=-140;e<-110.5;e+=2)c.box(t,.9,.035,.07,[e,.017,-4.4]);for(let e of[-111.5,-117.8])c.rod(o,[e,0,-6],[e,3.2,-6],.04,8),c.rod(o,[e,3.2,-6],[e,3.3,-5.2],.03,6),c.box(a,.14,.05,.36,[e,3.3,-5.1]);c.box(i,28,.06,.8,[-124,.03,-6.2]),this.zone(c)}house(){let e=new Y,{white:t,sand:n,blue:r,red:i,zinc:a,dark:o,concrete:s,pipe:c}=this.L.m,{brick:l,steel:u}=this.L.i,{x0:d,x1:f}=b4,p=f-d,m=(d+f)/2,h=3.8499999999999996,g=-3.875,_=2.7;e.box(s,p+.3,.14,4.05,[m,.07,g]),e.box(n,p-.3,.04,3.6499999999999995,[m,.16,g]),e.box(t,p,_,.16,[m,1.4500000000000002,-5.8]);for(let n of[d+.08,f-.08])e.box(t,.16,_,h,[n,1.4500000000000002,g]),e.box(this.L.cut,.16,_,.01,[n,1.4500000000000002,-1.944]);e.box(t,p,.14,h,[m,2.8400000000000003,g]),e.box(this.L.cut,p,.14,.01,[m,2.8400000000000003,-1.944]);let v=new su([[-p/2-.35,0],[0,2],[p/2+.35,0],[p/2+.1,0],[0,1.8],[-p/2-.1,0]].map(e=>new B(e[0],e[1])));e.put(new vd(v,{depth:4.25,bevelEnabled:!1}).translate(0,0,-4.1499999999999995),i,[m,2.9000000000000004,-1.95]);let y=new su([[-p/2,0],[0,1.78],[p/2,0]].map(e=>new B(e[0],e[1])));e.put(new Td(y),t,[m,2.9000000000000004,-5.7]),e.box(r,1.7,.74,.7,[-125.2,.55,-2.36]),e.box(r,1.3,.74,.7,[-128.7,.55,-2.36]);for(let[t,n]of[[-125.2,1.74],[-128.7,1.34]])e.box(s,n,.06,.76,[t,.95,-2.36]);for(let t of[-125.6,-124.8,-128.4,-129])e.box(a,.2,.02,.03,[t,.8,-2]);e.box(a,.5,.03,.36,[-125.1,.985,-2.36]),e.pipe(u,[[-125.1,.98,-2.6],[-125.1,1.25,-2.6],[-125.1,1.25,-2.42],[-125.1,1.16,-2.42]],.018,.06,8),e.put(new sl(.16,.62,.42,4,1).rotateY(Math.PI/4),a,[-127.2,2.05,-2.5]),e.box(a,.26,.6,.26,[-127.2,2.5,-2.5]),e.box(t,.8,1.8,.7,[-130,1.08,-2.5]),e.box(o,.03,.4,.03,[-129.66,1.3,-2.13]),e.box(this.L.i.water,1.5,.8,.03,[-125.4,1.75,-5.7]);for(let n of[-126.15,-125.4,-124.65])e.box(t,.06,.86,.05,[n,1.75,-5.68]);for(let n of[1.33,2.17])e.box(t,1.56,.06,.05,[-125.4,n,-5.68]);e.cyl(l,.62,.05,[-130.4,.86,-4.4],void 0,28),e.cyl(l,.05,.7,[-130.4,.5,-4.4]);for(let t of[-131.4,-129.4])e.box(l,.4,.05,.4,[t,.55,-4.4]),e.box(l,.05,.5,.4,[t+(t<-130?-.18:.18),.8,-4.4]),e.box(l,.3,.38,.05,[t,.36,-4.4]);e.rod(o,[-130.4,2.8000000000000003,-4.4],[-130.4,1.9,-4.4],.01),e.cyl(n,[.07,.24],.2,[-130.4,1.85,-4.4],void 0,20),e.pipe(c,[[v4.b,0,-.18],[v4.b,1,-.18],[v4.b,1,-1.2]],.07,.14),e.cyl(a,.15,.08,[v4.b,1.02,-.8],void 0,20),e.cyl(a,.05,.12,[v4.b,1.12,-.8],void 0,12),e.box(n,.5,.46,.32,[v4.b,.98,-1.42]),e.box(o,.32,.12,.02,[v4.b,1.06,-1.25]),e.pipe(c,[[v4.b-.2,1,-1.5],[-123,1,-1.9],[-123.7,1,-1.95],[-123.7,.34,-1.95],[-126.5,.34,-1.95],[-126.5,.86,-1.98],[-126.62,.86,-1.98]],.028,.08,10),e.box(i,.1,.02,.03,[-124.1,.38,-1.95]),this.zone(e)}stove(){let e=new Y,{white:t,dark:n,zinc:r}=this.L.m,{steel:i,dark:a}=this.L.i,[o,s,c]=x4,l=this.L.cut;e.box(t,1.5,.82,.03,[o+.02,.57,c-.62]);for(let n of[-1,1])e.box(t,.03,.8,.62,[o+.02+n*.74,.56,c-.31]);e.box(a,1.44,.03,.6,[o+.02,.72,c-.31]),e.box(n,1.44,.5,.02,[o+.02,.44,c-.06]),e.box(r,1.2,.03,.03,[o+.02,.64,c-.03]),e.box(i,1.5,.02,.62,[o+.02,.955,c-.31]),e.box(l,.55,.02,.006,[o+.48,.955,c+.002]),e.box(l,.55,.02,.006,[o-.45,.955,c+.002]),e.put(new sl(.008,.024,.06,14),this.L.i.kero,[o+.55,s-.12,c+.01],[0,0,bx]),((t,n,r,a)=>e.put(yb(t,.042,r,18).rotateZ(-bx),i,a))(.034,.008,.36,[o+.41,s-.12,c]),e.put(new sl(.045,.075,.07,20,1,!0,bx,Math.PI).rotateZ(-bx).rotateX(0),i,[o+.44,s-.12,c]),e.put(yb(.04,.05,.12,20),i,[o,s-.01,c]),e.put(yb(.13,.142,.05,30),a,[o,s+.025,c]),e.put(new sl(.155,.15,.018,34,1,!1,bx,Math.PI),a,[o,s+.036,c]),e.put(new wd(.05,.142,30,1,0,Math.PI).rotateX(-bx),a,[o,s-.024,c]);for(let[t,n,r]of[[0,.31,s+.036],[-.096,.092,s-.024],[.096,.092,s-.024]])e.box(l,n,.012,.004,[o+t,r,c+.003]);for(let t of[.25,1.1,2,2.9])e.rod(a,[o+Math.cos(t)*.32,s+.115,c-Math.sin(t)*.32],[o+Math.cos(t)*.08,s+.115,c-Math.sin(t)*.08],.01,6);for(let t of[.25,1.1,2,2.9])e.rod(a,[o+Math.cos(t)*.32,s-.01,c-Math.sin(t)*.32],[o+Math.cos(t)*.32,s+.115,c-Math.sin(t)*.32],.01,6);let u=s+.13;e.put(yb(.232,.242,.24,36),i,[o,u+.24,c]),e.put(new sl(.242,.236,.014,36,1,!1,bx,Math.PI),i,[o,u,c]),e.box(l,.484,.014,.004,[o,u,c+.003]),e.rod(a,[o-.24,u+.2,c-.02],[o-.56,u+.25,c-.06],.014,8),this.zone(e),this.L.level(e,this.L.i.water,o-.23,o+.23,u+.17,c,.22),this.zone(e),this.face(.464,.165,[o,u+.09,c+.003],` float x=P.x+${-o},y=P.y-${u.toFixed(3)}; if(y>.168+.004*sin(x*60.+uT*6.)) discard; float b=dots(vec2(x*46.,y*46.-uT*4.),.3); diffuseColor.rgb=mix(WAT*(1.+.3*fbm(vec3(x*12.,y*14.-uT,1.))),vec3(.72,.86,.9),b*.8);`),this.face(.6,.16,[o+.22,s-.07,c+.005],`
 float x=P.x+${-o},y=P.y-${(s-.12).toFixed(3)}; bool tb=abs(y)<.033&&x<.41&&x>-.036; bool riser=abs(x)<.038&&y>0.&&y<.1; bool hd=abs(x)<.128&&y>.1&&y<.146; float jet=x>=.41&&x<.52?1.-smoothstep(.2,1.,abs(y)/(.006+.022*(.52-x)/.11)):0.; float air=x>=.41&&x<.5?dots(vec2(x*60.,(abs(y)*60.+uT*4.)),.26)*step(abs(y),.09)*step(.02,abs(y)):0.;
 if(!(tb||riser||hd)){ if(jet<.3&&air<.4) discard; diffuseColor.rgb=jet>.3?GAS*1.5:vec3(.27,.66,.95); } else { vec2 v=tb&&!riser?vec2(x*46.+uT*6.,y*46.):riser?vec2(x*46.,y*46.-uT*5.):vec2(abs(x)*46.-uT*4.,y*46.); float g=dots(v,.3),a2=dots(v+vec2(2.3,5.1),.3); vec3 c=vec3(.07,.085,.095); c=mix(c,vec3(.27,.66,.95)*.8,a2); c=mix(c,GAS*1.3,g); diffuseColor.rgb=c; }`,!0),this.flameM=new Cs({color:0xffffff,transparent:!0,opacity:.8,depthWrite:!1,toneMapped:!1}),this.flames=new bc(new ef(1,12,10).translate(0,.8,0),this.flameM,34),this.flames.frustumCulled=!1;for(let e=0;e<34;e++)this.flames.setColorAt(e,new U(e%2?0x9fe0ff:2059775));this.root.add(this.flames)}waterPlant(){let e=new Y,{white:t,blue:n,zinc:r,dark:i,pipe:a,concrete:o,deck:s,sand:c}=this.L.m,{water:l,crude:u,steel:d}=this.L.i,{x0:f,x1:p,y:m,z:h}=a3,g=[[p,.11],[f-2.2,.13],[f-.9,.32],[f,.34]],_=e=>new xd(g.map(([t,n])=>new B(n+e,t)),28,bx,Math.PI).rotateZ(-bx);e.put(_(.05).scale(1,1,1),t,[0,m,h]),e.put(_(0),t,[0,m,h]);for(let t of[-1,1]){let n=new su([...g.map(([e,n])=>new B(e,t*n)),...[...g].reverse().map(([e,n])=>new B(e,t*(n+.05)))]);e.put(new Td(n),this.L.cut,[0,m,h+.003])}e.box(this.L.cut,.05,.3,.004,[f+.02,m+.23,h+.003]),e.box(this.L.cut,.05,.3,.004,[f+.02,m-.23,h+.003]),e.put(new sl(.38,.38,.05,28,1,!1,bx,Math.PI).rotateZ(bx),t,[f+.02,m,h]);for(let t of[f-.5,p+.5])e.box(n,.12,m-.3,.3,[t,(m-.3)/2,h-.3]),e.box(o,.4,.1,.7,[t,.05,h-.3]);e.pipe(l,[[18.7,.4,h],[11.7,.4,h],[11,.4,h+.36],[11,m+.25,h+.36],[11,m+.25,h]],.1,.2,16),e.pipe(u,[[f+.05,m,h],[f+.5,m,h],[f+.5,.75,h-.6],[18.2,.75,h-.6],[18.2,.75,-8.4]],.05,.15);let[v,y,b]=o3;e.pipe(l,[[p,m,h],[6.4,m,h],[6,1.9,b],[5.2,1.9,b]],.1,.25,16),e.vessel(t,this.L.cut,.92,3,.06,.34,[v,y,b],!0);for(let t of[-1,1])e.box(n,.2,.5,1.2,[v+t,.48,b-.6]),e.box(o,.5,.2,1.5,[v+t,.1,b-.6]);e.box(d,.05,1.35,.02,[v-.95,y-.205,b+.012]),e.rod(d,[v-.6,y-.62,b+.02],[v+1.2,y-.62,b+.02],.035,10),e.pipe(r,[[v+1.2,y-.62,b+.02],[v+1.9,y-.62,b-.2],[v+1.9,3,b-1.2],[v+.4,3,b-.9],[v+.4,y+.85,b-.5]],.04,.12),e.pipe(u,[[v-1.35,y-.3,b-.3],[v-1.35,.3,b-.5],[v-1.35,.3,-9.4],[15.6,.3,-9.4]],.05,.2),e.pipe(l,[[2.78,y-.85,b],[2.78,.4,b],[-3,.4,b],[-3.5,.6,b]],.1,.22,16);let[x,S,C]=s3;e.cyl(n,.42,1.3,[x-.1,S,C],[0,0,bx],30);for(let t=0;t<5;t++)e.cyl(r,.45,.05,[x-.6+t*.25,S,C],[0,0,bx],30);e.cyl(n,.18,.3,[x+.65,S,C],[0,0,bx],20),e.cyl(i,.08,.6,[x-.95,S,+C],[0,0,bx],12),e.cyl(t,.4,1.3,[x-1.9,S+.02,C],[0,0,bx],28);for(let n=0;n<10;n++){let r=n/10*Math.PI*2;e.box(t,1.2,.04,.05,[x-1.9,S+Math.sin(r)*.41,C+Math.cos(r)*.41],[-r,0,0])}e.box(o,4.2,.2,1.4,[x-1,.1,C]),e.pipe(l,[[x-.6,S+.35,C],[x-.6,1.2,C],[x-.6,1.2,C+.9],[x-.6,.45,C+.9],[x-1.6,.45,C+.9],[-9,.45,C],[c3.x,.45,C],[c3.x,.45,-3],[c3.x,1.3,-3],[c3.x,1.3,-.3]],.09,.2,14),this.L.valve(e,[-9.6,.45,C],.12),this.zone(e),this.face(f-p,.7,[(f+p)/2,m,h+.005],`
 float x=P.x,h=P.y-${m},t=x-${p}; float r=x<${(f-2.2).toFixed(2)}?mix(.11,.13,(x-${p})/1.6):x<${(f-.9).toFixed(2)}?mix(.13,.32,(x-${(f-2.2).toFixed(2)})/1.3):mix(.32,.34,(x-${(f-.9).toFixed(2)})/.9); if(abs(h)>r) discard; float k=h/r; float core=.05+.05*smoothstep(8.4,10.8,x)+.012*sin(x*9.+uT*6.); float sw=fract((x*1.7+asin(clamp(k,-1.,1.))*.32/1.57)*1.6+uT*1.1); vec3 c=WAT*(.8+.55*smoothstep(.0,.25,sw)*(1.-smoothstep(.35,.7,sw))); c=mix(c,OIL*1.8,dots(vec2(x*9.+uT*2.,h*13.),.2)*smoothstep(8.6,10.6,x)); if(abs(h)<core&&x>8.1) c=OIL*(1.4+1.2*step(.6,fract(x*3.-uT*1.6))); diffuseColor.rgb=c;`),this.face(3.7,1.8,[v,y,b+.005],Sx(`P.x-${v}`,`P.y-${y}`,1.5,.86,.28)+`
 float x=P.x-${v},h=P.y-${y}; bool trough=x<-.95; float top=trough?-.2:.46+.012*sin(x*9.+uT*3.); if(h>top+.16||(trough&&h>top)){ if(!trough||x<-1.08+0.||h<.62) discard; }
 vec3 c; if(trough){ if(h>top) discard; c=OIL*(1.2+.8*fbm(vec3(x*7.,h*7.,uT*.3))); } else if(h>top-.05){ float f=vn(vec3(x*16.+uT*.8,h*16.,uT*.3)); if(h>top+.05+.09*vn(vec3(x*5.+uT*.6,1.,1.))) discard; c=mix(OIL*2.2,vec3(.46,.38,.28),f); } else { c=WAT*(.85+.35*fbm(vec3(x*2.+uT*.1,h*4.,1.))); float o=smoothstep(-1.,1.3,x); if(h>-.6){ c=mix(c,vec3(.72,.86,.88),.9*dots(vec2(x*11.,h*11.-uT*2.4),.2)); c=mix(c,OIL*1.6,dots(vec2(x*11.+.1,h*11.-uT*2.4+.12),.1+.03*o)*step(.25,h31(vec3(floor(x*11.),floor(h*11.-uT*2.4),4.)))); } c=mix(c,OIL*1.6,o*.9*dots(vec2(x*8.+uT*.6,h*8.),.14)); } diffuseColor.rgb=c;`)}injector(){let{x:e,shoe:t,deep:n,packer:r,tail:i,r1:a,r2:o,perfs:s}=c3,c=new H;c.position.x=e,this.root.add(c);let l=vb(new mf({color:0xa9a9a4,roughness:.95}),{},``,` float n=fbm(P*14.); diffuseColor.rgb*=.8+.34*n; hgt=n*.02;`),u=this.L.steel,d=new Y,f=(e,t,n,r,i)=>d.put(yb(e,t,r-n),i,[0,-n,0]);f(.45,.5,0,t,u),f(.5,a,0,t,l),f(.335,.45,1.2,t,l),f(.29,.335,0,n,u),f(.335,o,t,n,l),f(.001,.29,n-.3,n,l),f(.1,.145,0,i,u);for(let[e,t,n]of[[0,.2,u],[.2,.17,this.L.m.rubber],[.37,.06,u],[.43,.17,this.L.m.rubber],[.6,.2,u]])d.put(yb(.145,.288,t,20),n,[0,-r-e,.004]);d.flush(c,!1);let p=vb(new mf({roughness:.5}),this.U,px,` float ax=abs(P.x+${-e}.),d=-P.y; if(ax>.29||d>${n}.-.3) discard; bool tub=ax<.1&&d<${i}; if(!tub&&ax<.145&&d<${i}) discard; bool open_=d>${(r+.8).toFixed(1)}; vec3 c=vec3(.10,.125,.135); if(tub||open_){ float v=fract((d-uT*1.5)*1.5+ax*2.4*(tub?1.6:.6)); c=WAT*(.75+.8*smoothstep(0.,.05,v)*(1.-smoothstep(.12,.3,v))); } diffuseColor.rgb=c;`),m=this.L.mesh(new Cd(.62,n).translate(0,-n/2,-.012),p,[0,0,0],c);m.receiveShadow=!1;for(let e of s)for(let t of[-1,1]){let n=new su([[.27,.075],[1.25,0],[.27,-.075]].map(e=>new B(e[0]*t,e[1])));this.L.mesh(new Td(n),new mf({color:5939128,roughness:.4,side:2}),[0,-e,.006],c)}let h=new Y,{zinc:g,dark:_,blue:v,red:y,concrete:b}=this.L.m;h.box(b,2,.08,.9,[0,.04,-.5]),h.cyl(g,.44,.3,[0,.15,0],void 0,32),h.flange(g,_,.5,.08,[0,.32,0]),h.cyl(g,.28,.24,[0,.48,0],void 0,28),h.box(v,.38,.32,.34,[0,.82,0]);for(let e of[.62,1.03])h.flange(g,_,.22,.05,[0,e,0]);h.box(v,.38,.34,.38,[0,1.28,0]),h.box(v,.38,.32,.34,[0,1.72,0]),h.flange(g,_,.22,.05,[0,1.5,0]),h.flange(g,_,.22,.05,[0,1.94,0]),h.cyl(g,[.09,.15],.16,[0,2.04,0],void 0,20);for(let e of[.82,1.72]){h.cyl(v,.12,.2,[0,e,.25],[bx,0,0],18),h.cyl(g,.03,.2,[0,e,.42],[bx,0,0],10),h.put(new tf(.17,.02,8,26),y,[0,e,.52]);for(let t of[.4,1.97])h.rod(y,[-Math.cos(t)*.17,e-Math.sin(t)*.17,.52],[Math.cos(t)*.17,e+Math.sin(t)*.17,.52],.011)}h.flange(g,_,.2,.05,[0,1.3,-.32],`z`),h.flush(c),this.spread=this.L.mesh(new Cd(14,5),vb(new mf({roughness:.8,transparent:!0,depthWrite:!1}),this.U,px+`uniform float uOn;float ar(float x){ return -5.632*(1.-exp(-x*x/256.)); }`,` float top=min(${f2.toFixed(2)},${e2.toFixed(2)}+ar(P.x)),low=${(e2-3.6).toFixed(2)}+ar(P.x); if(P.y>top||P.y<low) discard; float d=length(vec2(P.x+${-e}.,(P.y+26.1)*1.6)); if(d<.5) discard; float w=.5+.5*sin(d*5.-uT*3.2); float k=uOn*(1.-smoothstep(uOn*9.,uOn*9.+1.2,d)); diffuseColor=vec4(.16,.50,.66,k*(.22+.5*pow(w,4.)));`),[-9.5,-25.6,.004],this.root)}line(e,t){let n=new cc(t,new Cs({color:e.colour,transparent:!0,opacity:0,fog:!1,toneMapped:!1,depthWrite:!1,depthTest:!1}));n.frustumCulled=!1,this.lines[e.id]=n,this.root.add(n)}update(e,t,n,r){let i=e.id!==`oil`||t>2.2;if(this.root.visible=i,d8.uExtra.value=+!!i,!i)return;this.wheel.rotation.z=n*7,this.shaft.rotation.y=n*9;for(let e of this.fans)e.rotation.y=n*7;this.pig.position.x=e.id===`gas`?S4(t):_4.a-5,this.pig.visible=e.id===`gas`&&t>4.97&&t<5.95,this.plug.position.y=y4[1]-.028-.018*Math.sin(n*1.3),this.flares.forEach((e,t)=>{e.scale.set(1+.1*Math.sin(n*9+t),1+.12*Math.sin(n*7+t*2)+.06*Math.sin(n*17),1+.1*Math.cos(n*8+t)),e.rotation.z=.16+.07*Math.sin(n*2.3)}),this.steam.forEach((e,t)=>{let i=(n*.35+t/3)%1;e.position.y=2.9+1.5*i,e.position.x=-31-.5*i*i,e.scale.setScalar(.5+1.6*i),e.material.opacity=.34*Math.sin(Math.PI*Math.min(1,i*1.1))*(1-.5*r)});let a=e.id===`gas`?K(7.54,7.58,t):1,o=new mr,s=new vn,c=new wr;if(this.flames.visible=a>0,a>0){for(let e=0;e<17;e++)for(let t of[0,1]){let r=e/16*Math.PI,i=a*(1+.13*Math.sin(n*13+e*2.1)),l=t?.008:.015,u=(t?.022:.042)*i,d=.152;this.flames.setMatrixAt(e*2+t,o.compose(new V(x4[0]+Math.cos(r)*d,x4[1]+.012,x4[2]-Math.sin(r)*d+.004),s.setFromEuler(c.set(-Math.sin(r)*.5,0,-Math.cos(r)*.5)),new V(l,u,l)))}this.flames.instanceMatrix.needsUpdate=!0}this.U.uOn.value=e.id===`water`?K(2.46,2.95,t):.9,this.spread.visible=e.id===`water`&&t>2.44;for(let[t,n]of Object.entries(this.lines))n.material.opacity=.75*r,n.visible=r>.01&&t===e.id}},wx=0xe9e3d6,Tx=8826560,Ex=727585,e5=new V(-62,74,70),t5=class{scene=new Ci;shells=[];parcel=new H;early;late;branch;driller;voyage;x=0;sky;hemi;constructor(){this.scene.fog=new Si(wx,55,560),this.sky=new ff({side:1,depthWrite:!1,fog:!1,uniforms:{lo:{value:new U(wx)},hi:{value:new U(Tx)}},vertexShader:`varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,fragmentShader:`uniform vec3 lo,hi; varying vec3 d; void main(){ float h=normalize(d).y; gl_FragColor=vec4(mix(lo,hi,pow(clamp(h,0.,1.),.55)),1.);
#include <colorspace_fragment>
}`});let e=new cc(new ef(10,24,16),this.sky);e.frustumCulled=!1,e.renderOrder=-1,this.scene.add(e),this.hemi=new fp(0xe6eef2,0xb09a78,1.05),this.scene.add(this.hemi);let t=new nm(0xffe9cc,3.4);t.position.set(-40,60,50),this.scene.add(t,t.target),this.sun=t,t.castShadow=!0,t.shadow.mapSize.set(2048,2048);let n=t.shadow.camera;n.left=-45,n.right=45,n.top=45,n.bottom=-45,n.far=260,t.shadow.bias=-4e-4,t.shadow.normalBias=.03;let r=e=>(this.shells.push(e),e);this.early=new E8(r),this.late=new mx(r,this.early),this.branch=new Cx(this.late),this.driller=new ax(this.early),this.scene.add(this.driller.root),this.voyage=new yx(this.late),this.scene.add(this.voyage.root),this.scene.add(this.early.root,this.late.root,this.branch.root),this.light(),this.late.line.geometry=n5(S6,2.3,8.456,e=>e.x>231.2?.008:e.y<-10?.02:.035),this.branch.line(C6,n5(C6,.6,7.6,e=>e.x<-123?.006:.035)),this.branch.line(w6,n5(w6,.4,3,e=>e.y<-10?.02:.03)),this.voyage.line(T6,n5(T6,0,4.6,()=>.03)),this.voyage.line(E6,n5(E6,0,3.46,()=>.03))}sun;core;glow;lit=0;light(){let e=new cc(new ef(1,28,20),this.core=new Cs({depthTest:!1,fog:!1,toneMapped:!1})),t=document.createElement(`canvas`);t.width=t.height=128;let n=t.getContext(`2d`),r=n.createRadialGradient(64,64,8,64,64,64);r.addColorStop(0,`rgba(255,255,255,.85)`),r.addColorStop(.35,`rgba(255,255,255,.32)`),r.addColorStop(1,`rgba(255,255,255,0)`),n.fillStyle=r,n.fillRect(0,0,128,128);let i=new gs(this.glow=new ns({map:new tl(t),depthTest:!1,depthWrite:!1,fog:!1,toneMapped:!1}));i.scale.setScalar(6),e.renderOrder=10,i.renderOrder=9,this.parcel.add(e,i),this.scene.add(this.parcel)}update(e,t,n,r,i,a,o=null){let s=o?xb:e.world(t);this.early.kick=o,this.driller.update(o,Sb,n),this.early.update(s,n),this.late.update(s,n,this.x),this.branch.update(e,t,n,this.x),this.voyage.update(e,t,n,this.x),e.id!==`oil`&&(this.late.line.visible=!1),this.lit!==e.colour&&(this.lit=e.colour,this.core.color.set(e.colour),this.glow.color.set(e.colour)),this.parcel.position.set(...i);let c=r.position.distanceTo(this.parcel.position);this.parcel.scale.setScalar(Math.max(e.size(t),c*.0085)),this.parcel.visible=t<e.ends&&!o;let l=r.position.distanceTo(a),u=1.4**Math.ceil(Math.log(Math.max(6,Math.min(70,l*.85)))/Math.log(1.4)),d=this.sun.shadow.camera,f=e=>Math.round(e/(u/8))*(u/8);d.right!==u&&(d.left=d.bottom=-u,d.right=d.top=u,d.updateProjectionMatrix(),this.sun.shadow.normalBias=u*.0011),this.sun.target.position.set(f(a.x),f(a.y),f(Math.min(0,a.z)-Math.min(4,u*.2))),this.sun.position.copy(this.sun.target.position).add(e5)}xray(e){this.x=e;for(let t of this.shells)t.transparent=e>.01,t.opacity=1-.86*e,t.depthWrite=e<.5;let t=new U(Ex);this.sky.uniforms.lo.value.set(wx).lerp(t,e),this.sky.uniforms.hi.value.set(Tx).lerp(t,e),this.scene.fog.color.copy(this.sky.uniforms.lo.value)}};function n5(e,t,n,r){let i=e.parcel.filter(e=>e.u>t&&e.u<n).map(e=>new V(...e.v)),a=[];for(let e=1;e<i.length;e++)i[e].distanceTo(i[e-1])>.001&&a.push(new nf(new eu(i[e-1],i[e]),1,r(i[e-1]),6));return hb(a)}var r5=[`en`,`fr`,`de`,`es`,`ar`],i5=typeof location>`u`?`en`:new URLSearchParams(location.search).get(`lang`),a5=r5.find(e=>e===i5)??`en`,o5={},s5=Object.assign({});function Z(e,t){let n=o5[e]??e;return t?n.replace(/\{(\w+)\}/g,(e,n)=>String(t[n])):n}var c5=[`US Energy Information Administration, “Refining crude oil: inputs and outputs”`,`https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-inputs-and-outputs.php`],l5={gradient:[`SLB Energy Glossary, “pressure gradient”`,`https://glossary.slb.com/en/terms/p/pressure_gradient`],heat:[`SLB Energy Glossary, “geothermal gradient”`,`https://glossary.slb.com/en/terms/g/geothermal_gradient`],lowsep:[`SLB Energy Glossary, “low-pressure separator”`,`https://glossary.slb.com/en/terms/l/low-pressure_separator`],trunk:[`IntechOpen, chapter on oil pipelines, 2019`,`https://www.intechopen.com/chapters/70004`],doe:[`US Department of Energy, “Energy Bandwidth for Petroleum Refining Processes”, 2006`,`https://www.energy.gov/documents/bandwidthpdf`],osha:[`OSHA Technical Manual, section IV, chapter 2`,`https://www.osha.gov/otm/section-4-safety-hazards/chapter-2`],abb:[`ABB, application note on distillation towers`,`https://library.e.abb.com/public/28c02dc040ae46d8a7a2606d4c47acbc/AN_DISTILLATION_TOWER_101_EN_A.pdf`],aiche:[`AIChE, “An Overview of Hydrotreating”, 2021`,`https://www.aiche.org/sites/default/files/cep/20211029.pdf`],reform:[`Encyclopaedia Britannica, “Petroleum refining”`,`https://www.britannica.com/technology/petroleum-refining`],bosch:[`Bosch Mobility, “Gasoline direct injection”`,`https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-direct-injection`],itu:[`Istanbul Technical University, lecture notes on engines`,`https://web.itu.edu.tr/~sorusbay/ICE/index_files/LN01.pdf`],brit:[`Encyclopaedia Britannica, “Jet engine”`,`https://www.britannica.com/technology/jet-engine`],fuel:[`Thermodynamic analysis of diesel hydrotreating reactions, Fuel, 2018`,`https://www.sciencedirect.com/science/article/abs/pii/S0016236117312607`],ship:[`Machines, Technologies, Materials, 2017, engine 6S50MC`,`https://stumejournals.com/journals/mtm/2017/10/481.full.pdf`],sci:[`Scientific Reports, 2024, marine two-stroke engine`,`https://pmc.ncbi.nlm.nih.gov/articles/PMC11233546`]},u5=(e,t,n)=>({from:e,to:t,hi:0,where:n,air:!0}),d5=(e,t,n,r,i,a)=>({from:e,to:t,...n===void 0?{}:{lo:n},hi:r,where:i,source:a}),f5=`Worked example, 2,500 m deep`,p5={oil:{p:[d5(.55,2.5,245,263,f5,l5.gradient),d5(3.2,3.76,.7,12,`Low-pressure separator`,l5.lowsep),d5(3.9,4.23,20,100,`Long oil pipelines`,l5.trunk),u5(4.29,4.44,`Tank`),u5(4.62,4.92,`Tanker`),d5(5.7,5.78,1,2,`Top of the column`,l5.abb),d5(6.02,6.21,7,180,`Hydrotreaters of all kinds`,l5.aiche),d5(6.28,6.6,void 0,7,`Reformer, often in this range`,l5.reform),u5(7.04,7.08,`Tank`),u5(7.26,7.82,`Road tanker and underground tank`),d5(8.405,8.47,void 0,350,`Fuel line, direct injection`,l5.bosch),d5(8.585,8.68,30,70,`Highest value while it burns`,l5.itu)],t:[d5(.55,2.5,77,90,f5,l5.heat),d5(5.1,5.17,115,150,`Leaving the desalter`,l5.doe),{...d5(5.185,5.235,290,290,`After the heat exchangers`,l5.doe),one:!0},d5(5.38,5.455,340,370,`Leaving the furnace`,l5.osha),d5(5.46,5.53,350,370,`Bottom of the column`,l5.abb),d5(5.69,5.78,120,150,`Top of the column`,l5.abb),d5(6.02,6.21,290,430,`Hydrotreaters of all kinds`,l5.aiche),d5(6.28,6.6,500,540,`Reformer`,l5.reform),d5(8.585,8.68,1930,2030,`Highest value while it burns`,l5.itu)]},gas:{p:[d5(0,.68,.7,12,`Low-pressure separator`,l5.lowsep),d5(5,5.98,14,103,`Long gas pipelines`,[`NaturalGas.org, “The Transportation of Natural Gas”`,`https://naturalgas.org/naturalgas/transport/`]),{...d5(6.72,7.05,.2,.2,`City network, lowest pressure`,[`NaturalGas.org, “Natural Gas Distribution”`,`https://naturalgas.org/naturalgas/distribution/`]),one:!0},{...d5(7.06,7.3,.02,.02,`At the meter, lowest pressure`,[`NaturalGas.org, “Natural Gas Distribution”`,`https://naturalgas.org/naturalgas/distribution/`]),one:!0}],t:[{...d5(3.44,3.58,-84,-84,`After the expander`,[`NaturalGas.org, “Processing Natural Gas”`,`https://naturalgas.org/naturalgas/processing-ng/`]),one:!0}]},water:{p:[d5(2.44,3,245,263,f5,l5.gradient)],t:[d5(2.44,3,77,90,f5,l5.heat)]},jet:{p:[u5(1.1,1.86,`Tank`),u5(3.6,3.98,`Wing tank`)],t:[d5(0,.08,350,370,`Bottom of the column`,l5.abb),d5(4.34,4.7,980,1540,`Burnt gas leaving the combustor, or hotter`,l5.brit)]},diesel:{p:[d5(1.45,1.89,40,70,`Diesel hydrotreater`,l5.fuel),u5(3,3.18,`Ship’s tank`),{...d5(3.4,3.47,350,350,`Injection, one published engine`,l5.sci),one:!0},{...d5(3.48,4.06,143,143,`Highest value in one engine`,l5.ship),one:!0}],t:[d5(0,.08,350,370,`Bottom of the column`,l5.abb),d5(1.45,1.89,300,400,`Diesel hydrotreater`,l5.fuel)]}},m5=(e,t)=>e.find(e=>t>=e.from&&t<=e.to),h5=[`International Energy Agency, “The Oil and Gas Industry in Net Zero Transitions”, 2023`,`https://www.iea.org/files/f065ae5e-94ed-4fcb-8f17-8ceffde8bdd2/TheOilandGasIndustryinNetZeroTransitions.pdf`],g5=[`International Energy Agency, “Emissions from Oil and Gas Operations in Net Zero Transitions”, 2023`,`https://iea.blob.core.windows.net/assets/743af33c-b2f5-4a93-a925-1b08f6438e61/EmissionsfromOilandGasOperationinNetZeroTransitions.pdf`],_5=[`US Environmental Protection Agency, “Greenhouse Gas Emissions from a Typical Passenger Vehicle”`,`https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle`],v5=[`US Environmental Protection Agency, “Greenhouse Gases Equivalencies Calculator”`,`https://www.epa.gov/energy/greenhouse-gases-equivalencies-calculator-calculations-and-references`],y5=[`US Environmental Protection Agency, “Estimates of Methane Emissions by Segment”`,`https://www.epa.gov/natural-gas-star-program/estimates-methane-emissions-segment-united-states`],b5={oil:{share:20,source:g5,title:`Before use: about 105 kg of CO₂-equivalent for each barrel, world average`,parts:[[`work`,`Extraction, processing and refining`,50,`50 kg`],[`methane`,`Methane leaks and flaring`,50,`about 50 kg`],[`transport`,`Transport`,5,`5 kg`]],unit:`kg`,partSource:h5},gas:{share:15,source:g5,title:`Where methane escapes: oil and gas in the United States, 2022`,parts:[[`production`,`Gas production`,41,`41 %`],[`none`,`Oil production`,18,`18 %`],[`processing`,`Processing`,7,`7 %`],[`transmission`,`Long pipelines and storage`,18,`18 %`],[`distribution`,`City networks`,7,`7 %`],[`home`,`At the customer`,6,`6 %`],[`none`,`Abandoned wells`,4,`4 %`]],unit:`%`,partSource:y5}},x5=(e,t,n)=>({seg:e,text:t,...n?{source:n}:{}}),S5={oil:[x5(`none`,`Nothing is released yet. The carbon has been underground for millions of years.`),x5(`work`,`The engines of the rig burn fuel. This is part of the first block.`),x5(`methane`,`Methane can leak from wells and valves. It warms the air about 28 times as much as the same mass of CO₂ over 100 years.`,v5),x5(`methane`,`Where nobody can use the gas, it is burnt in a flare. Some of it escapes unburnt.`),x5(`transport`,`Ships and pumps need energy too. For each barrel it is the smallest block.`,h5),x5(`work`,`The furnaces make refining a large source: on average 41 kg of CO₂-equivalent a barrel worldwide in 2015.`,[`Jing and others, Nature Climate Change, 2020`,`https://www.nature.com/articles/s41558-020-0775-3`]),x5(`work`,`Making hydrogen and heating the reactors belong to refining as well.`),x5(`transport`,`Pipelines, depots and trucks add a little more.`),x5(`burn`,`Burning it releases by far the most: about 2.3 kg of CO₂ for each litre of gasoline.`,_5)],gas:[x5(`production`,`Most of the methane from gas escapes at the wells and the first equipment.`,y5),x5(`processing`,`The CO₂ taken out of raw gas is often released into the air.`),x5(`processing`,`Small vents and leaks at the plant let some methane out.`,y5),x5(`processing`,`The cold plant and its compressors need energy.`),x5(`transmission`,`Compressors burn some of the gas, and their seals can leak.`,y5),x5(`transmission`,`Repairs can mean that a section of pipe is emptied into the air.`,y5),x5(`distribution`,`Old pipes under the streets can leak.`,y5),x5(`burn`,`Burning one cubic metre of gas releases about 1.9 kg of CO₂.`,v5)],water:[x5(`none`,`Cleaning the water needs little energy. We found no figure for this step alone.`),x5(`none`,`The gas bubbles are collected again, so that little methane escapes.`),x5(`work`,`The injection pumps need a lot of energy. It is counted in the first block.`)],jet:[x5(`work`,`The furnace of the refinery gives off CO₂ to split the crude oil.`,h5),x5(`none`,`The tank itself gives off very little.`),x5(`transport`,`A pipeline needs little energy for each litre it moves.`,h5),x5(`none`,`Filling the aircraft gives off very little.`),x5(`burn`,`Burning it releases by far the most. High in the air, water vapour and other gases from the engine warm the climate as well.`)],diesel:[x5(`work`,`The furnace of the refinery gives off CO₂ to split the crude oil.`,h5),x5(`work`,`Taking the sulphur out needs heat and hydrogen, and both cost energy.`,h5),x5(`transport`,`Pumping it to the harbour adds little.`,h5),x5(`burn`,`Burning it releases by far the most: about 2.7 kg of CO₂ for each litre of diesel.`,_5),x5(`burn`,`The CO₂ leaves through the funnel. New ships can also run on other fuels.`)]},C5={source:c5,crude:42,total:44.65,parts:[[`Gasoline`,19.57,`#d2ab66`],[`Diesel and heating oil`,12.47,`#a5743f`],[`Jet fuel`,4.41,`#b98a4a`],[`Petroleum coke, a solid like coal`,2.06,`#5b4030`],[`Refinery gas, burnt as fuel`,1.68,`#efe2bf`],[`LPG and similar gases`,1.55,`#e8cf9a`],[`Asphalt, lubricants and the rest`,2.91,`#6b4a36`]]},w5={oil:[[`Why does the oil stop rising under the cap rock?`,`Its pores are so fine that the oil cannot push its way in. So the oil gathers below it, on top of the water.`],[`What are the jobs of the drilling mud?`,`It cools the bit, carries the rock chips up and presses on the rock, so that oil and gas stay where they are.`],[`What pushes the oil up to the surface in this well?`,`The pressure in the rock. When it is no longer enough, a pump or injected gas helps.`],[`Why does the separator need time and space?`,`The flow must slow down. Only then can gas bubbles rise and water drops sink out of the oil.`],[`Why does the roof of the tank float on the oil?`,`It leaves no space for vapour above the oil. So less is lost, and there is less danger of fire.`],[`Why does each part of the oil leave the column at another height?`,`The column is hot at the bottom and cooler at the top. Each part turns liquid where the temperature is just below its boiling range.`],[`Why must the sulphur be taken out before the reformer?`,`Sulphur spoils the catalyst of the reformer. Burnt in an engine, it would also pollute the air.`],[`Name the places where the gasoline is stored between the refinery and the car.`,`Tanks at the refinery and the depot, the road tanker, the tank under the filling station and the tank of the car.`],[`Which of the four strokes drives the car?`,`The third one, the power stroke. The burning mix pushes the piston down.`]],gas:[[`Why does the gas leave at the top of the separator?`,`It is by far the lightest of the three. The mesh there holds back the last drops of liquid.`],[`Why must hydrogen sulphide be taken out?`,`It is poisonous, and with water it attacks steel pipes.`],[`What is hydrate, and how does the plant prevent it?`,`A solid like ice, made of water and gas. The plant takes the water out with glycol.`],[`Why does the gas get colder in the expander?`,`It expands and does work on the turbine wheel. The energy for that comes out of the gas itself.`],[`Why are there compressors again and again along a pipeline?`,`The gas rubs against the wall and loses pressure on the way. Each station raises it again.`],[`What are two jobs of a pig?`,`It pushes liquid and dirt out of the pipe. Some pigs also measure the wall and find damage.`],[`Why is a smell added to the gas?`,`Natural gas has almost no smell. With the added smell, people notice a leak in time.`],[`What comes out of a clean gas flame?`,`Mostly carbon dioxide and water vapour.`]],water:[[`Why does spinning separate oil and water?`,`The heavier water is flung to the wall harder than the lighter oil, so the oil gathers in the middle.`],[`How do gas bubbles help to clean the water?`,`Oil drops stick to them. Together they rise much faster than the drops alone.`],[`Give two reasons for putting the water back into the rock.`,`It keeps the pressure up and pushes oil to the other well. And the salty water does not harm rivers or soil.`]],jet:[[`Which part of the oil is lighter than kerosene, and which is heavier?`,`Gasoline and its raw material naphtha are lighter. Diesel is heavier.`],[`Why is the freezing point of jet fuel so important?`,`High in the air it is far below zero. Crystals in the fuel could block the filters.`],[`Why does no large tanker drive to the aircraft here?`,`Pipes under the ground bring the fuel to every stand. The vehicle only connects, filters and measures.`],[`Why is the fuel carried in the wings?`,`There is empty space, close to the engines. And the weight of the fuel works against the lift that bends the wing up.`],[`What does the turbine do?`,`It takes energy out of the hot gas and turns the compressor and the fan.`]],diesel:[[`Why does diesel leave the column below kerosene?`,`It boils at higher temperatures. So it turns liquid lower down, where the column is hotter.`],[`What happens to the sulphur in the reactor?`,`It joins with hydrogen to hydrogen sulphide, a gas that is separated and turned into solid sulphur.`],[`What does bunkering mean?`,`Filling a ship with the fuel for its own engine.`],[`Why does this engine need no spark plug?`,`The piston squeezes the air so hard that it gets hot enough to light the fuel.`],[`Why does the ship engine need no gearbox?`,`It turns so slowly that it can drive the large propeller directly.`]]},T5=(e,t=``,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),n&&(r.textContent=n),r},E5=(e,t=Z(`Source`))=>{let n=T5(`a`,``,t);return n.href=e[1],n.target=`_blank`,n.rel=`noopener`,n.title=e[0],n},e7=new Intl.NumberFormat(a5===`ar`?`ar-u-nu-latn`:a5),t7=e=>e7.format(e),n7=(e,t)=>e.air?Z(`close to the pressure of the air`):e.one?`${t7(e.hi)} ${t}`:e.lo===void 0?Z(`up to {b} {unit}`,{b:t7(e.hi),unit:t}):Z(`{a} to {b} {unit}`,{a:t7(e.lo),b:t7(e.hi),unit:t}),r7=(e,t,n=0)=>r=>(Math.log(Math.max(e,r+n))-Math.log(e))/(Math.log(t)-Math.log(e)),i7=[{key:`p`,name:`Pressure`,unit:`bar`,ticks:[1,100],y:r7(.01,1e3)},{key:`t`,name:`Temperature`,unit:`°C`,ticks:[0,1e3],y:r7(173,2400,273)}],a7=class{box;rows=[];r;constructor(e){this.box=e;for(let t of i7){let n=T5(`div`,`gauge`),r=T5(`div`,`read`),i=T5(`b`),a=T5(`small`),o=T5(`div`,`plot`),s=T5(`i`,`now`);r.append(T5(`span`,``,Z(t.name)),i,a),n.append(r,o),e.append(n),this.rows.push({value:i,where:a,plot:o,now:s,bars:[],last:void 0})}}draw(e){this.r=e,i7.forEach((t,n)=>{let r=this.rows[n];r.plot.textContent=``,r.last=void 0;for(let e of t.ticks){let n=T5(`span`,`tick`,`${t7(e)} ${t.unit}`);n.style.bottom=`${t.y(e)*100}%`,r.plot.append(n)}r.bars=p5[e.id][t.key].map(n=>{let i=T5(`i`,n.lo===void 0?`open`:``),a=e.secondsAt(n.from)/e.total,o=e.secondsAt(n.to)/e.total,s=n.lo===void 0?0:t.y(n.lo),c=n.air?.02:t.y(n.hi);return i.style.cssText=`left:${a*100}%;width:${(o-a)*100}%;bottom:${s*100}%;height:${(c-s)*100}%`,r.plot.append(i),i}),r.plot.append(r.now)})}fit(e,t){let n=e.getBoundingClientRect(),r=t.getBoundingClientRect(),i=r.left-n.left+8;this.box.classList.toggle(`tall`,i<180),this.box.style.setProperty(`--l`,`${i}px`),this.box.style.setProperty(`--w`,`${r.width-16}px`)}at(e){let t=this.r.secondsAt(e)/this.r.total*100;i7.forEach((n,r)=>{let i=this.rows[r],a=p5[this.r.id][n.key],o=m5(a,e)??null;i.now.style.left=`${t}%`,o!==i.last&&(i.last=o,i.bars.forEach((e,t)=>e.classList.toggle(`on`,a[t]===o)),i.value.textContent=o?n7(o,n.unit):`–`,i.where.textContent=``,i.where.append(T5(`span`,``,Z(o?o.where:`No single typical figure here`))),o?.source&&i.where.append(E5(o.source)))})}},o7=class{text=T5(`p`,`say`);src=T5(`small`);share=T5(`div`,`share`);parts=T5(`ul`);title=T5(`p`,`sub`);r;last=-1;constructor(e){e.append(T5(`h2`,``,Z(`Emissions`)),this.text,this.src,this.share,this.title,this.parts)}draw(e){this.r=e,this.last=-1;let t=b5[e.id===`gas`?`gas`:`oil`],n=Math.max(...t.parts.map(e=>e[2]));this.share.textContent=this.parts.textContent=``;for(let[e,n,r]of[[`Before use`,t.share,`before`],[`Burning it`,100-t.share,`burn`]]){let t=T5(`div`,``,`${Z(e)} ${t7(n)} %`);t.dataset.seg=r,t.style.flexGrow=String(n),this.share.append(t)}this.title.textContent=Z(t.title)+` `,this.title.append(E5(t.partSource));for(let[e,r,i,a]of t.parts){let t=T5(`li`),o=T5(`i`);t.dataset.seg=e,o.style.width=`${i/n*100}%`,t.append(T5(`span`,``,Z(r)),T5(`b`,``,Z(a)),o),this.parts.append(t)}}at(e){let t=Math.min(this.r.n-1,Math.floor(e));if(t===this.last)return;this.last=t;let n=S5[this.r.id][t],r=e=>e===`burn`?`burn`:e===`none`?``:`before`;this.text.textContent=Z(n.text),this.src.textContent=``,n.source&&this.src.append(E5(n.source));for(let e of this.share.children)e.classList.toggle(`on`,e.dataset.seg===r(n.seg));for(let e of this.parts.children)e.classList.toggle(`on`,n.seg!==`none`&&e.dataset.seg===n.seg)}},s7=[`wind`,`rig`,`pump`,`sea`,`fire`,`flow`,`truck`,`car`,`jet`,`ship`,`alarm`],c7=(e,t,n,r=.15)=>K(t-r,t,e)*(1-K(n,n+r,e));function l7(e,t){switch(e){case`oil`:return{wind:.5*(1-c7(t,4.6,4.95))*(1-c7(t,8.3,8.8)),rig:c7(t,1,2),flow:.7*c7(t,2.4,3.2)+.4*c7(t,3.3,3.7),pump:c7(t,3.85,4.27),sea:c7(t,4.4,5,.3),fire:c7(t,5.15,5.5)+.35*c7(t,5.6,6.7),truck:.8*c7(t,7.2,7.6),car:c7(t,8.05,9)};case`gas`:return{wind:.5*(1-c7(t,7.1,8)),flow:.6*c7(t,0,4)+.5*c7(t,4.9,7.1),pump:c7(t,4.1,4.7),fire:.6*c7(t,7.35,8)};case`water`:return{wind:.5,flow:.7*c7(t,.3,2.4),pump:c7(t,1.8,2.3)};case`jet`:return{wind:.5*(1-c7(t,4.1,5)),fire:.4*c7(t,0,.9),flow:.6*c7(t,1.9,3.8),pump:.4*c7(t,3,3.5),jet:.5*c7(t,3.95,5)+.5*c7(t,4.68,5)};case`diesel`:return{wind:.4,fire:.4*c7(t,0,1.1),flow:.6*c7(t,1.2,2.9),sea:c7(t,2.2,5,.3)*(1-.6*c7(t,3,4)),ship:c7(t,3.2,5,.1)*(1-.6*K(4.1,4.4,t))}}}var u7=class{c=null;g=new Map;all;start(){this.c||this.build(),this.c.resume()}stop(){this.c&&(this.all.gain.setTargetAtTime(0,this.c.currentTime,.1),setTimeout(()=>void this.c?.suspend(),500))}build(){let e=this.c=new AudioContext,t=e.sampleRate*4,n=e.createBuffer(1,t,e.sampleRate),r=n.getChannelData(0),i=0;for(let e=0;e<t;e++)i=(i+.02*(Math.random()*2-1))/1.02,r[e]=i*3.5;for(let e=0;e<4e3;e++){let n=e/4e3;r[e]=r[e]*n+r[t-4e3+e]*(1-n)}this.all=e.createGain(),this.all.gain.value=0;let a=e.createDynamicsCompressor();this.all.connect(a).connect(e.destination);for(let t of s7){let n=e.createGain();n.gain.value=0,n.connect(this.all),this.g.set(t,n)}let o=(r,i,a,o,c,l=0,u=0)=>{let d=e.createBufferSource();d.buffer=n,d.loop=!0,d.loopEnd=(t-4e3)/e.sampleRate;let f=e.createBiquadFilter();f.type=i,f.frequency.value=a,f.Q.value=o;let p=e.createGain();return p.gain.value=c,d.connect(f).connect(p).connect(this.g.get(r)),d.start(0,Math.random()*3),l&&s(p.gain,l,c*u),f},s=(t,n,r,i=`sine`)=>{let a=e.createOscillator(),o=e.createGain();a.type=i,a.frequency.value=n,o.gain.value=r,a.connect(o).connect(t),a.start()},c=(t,n,r,i,a,o=0,c=0)=>{let l=e.createOscillator(),u=e.createBiquadFilter(),d=e.createGain();l.type=n,l.frequency.value=r,u.type=`lowpass`,u.frequency.value=a,d.gain.value=i,l.connect(u).connect(d).connect(this.g.get(t)),l.start(),o&&s(d.gain,o,i*c)};o(`wind`,`lowpass`,420,.4,.35,.09,.5),o(`sea`,`lowpass`,700,.3,.7,.12,.7),o(`sea`,`bandpass`,1800,.5,.5,.17,.9),o(`fire`,`lowpass`,260,.6,1.1,5.3,.18),o(`flow`,`bandpass`,900,.8,.8,.6,.25),o(`rig`,`bandpass`,320,1.2,.8,1.4,.7),c(`rig`,`sawtooth`,41,.13,180,2.8,.4),o(`pump`,`bandpass`,240,1.5,1,2.2,.9),c(`pump`,`triangle`,52,.22,200,2.2,.5),c(`truck`,`sawtooth`,46,.16,240,11,.4),o(`truck`,`lowpass`,500,.5,.5),c(`car`,`sawtooth`,62,.1,420,15,.4),o(`car`,`lowpass`,600,.5,.35),o(`jet`,`lowpass`,1500,.4,1),o(`jet`,`bandpass`,2600,3,.7),c(`jet`,`sine`,1480,.02,4e3),o(`ship`,`lowpass`,150,.9,2.2,1.2,.9),c(`ship`,`triangle`,38,.25,120,1.2,.8),c(`alarm`,`triangle`,620,.05,1200,1.6,1)}mix(e,t){if(!this.c||this.c.state!==`running`)return;let n=this.c.currentTime;this.all.gain.setTargetAtTime(.55*t,n,.25);for(let t of s7)this.g.get(t).gain.setTargetAtTime(Math.min(1,e[t]??0),n,.18)}},d7={oil:[[2.365,2.5,!0],[2.57,3.2],[3.79,4.11],[4.17,4.3],[4.42,4.605],[4.93,5.1],[5.19,5.44],[5.765,5.83],[5.97,6.045],[6.21,6.31],[6.62,6.74],[6.94,7.03],[7.09,7.24],[7.82,7.99],[8.24,8.41]],gas:[[.67,1.15],[1.65,2.15],[2.64,3],[3.26,3.385],[3.51,3.65],[3.755,3.87],[3.985,4.19],[4.54,4.74],[4.91,6.12],[6.54,7.21],[7.23,7.36]],water:[[.37,.55],[.93,1.12],[1.6,1.78],[1.88,2.42]],jet:[[.52,1.1],[1.85,3],[3.06,3.16],[3.38,3.56],[3.96,4.2]],diesel:[[.5,1.44],[1.9,2.94],[3.2,3.4]]},f7=.1,p7=1.15,m7=1.3;function h7(e){let t=Math.round(e.n*1500),n=new Float64Array(t+1),r=[new V(...e.parcelAt(0))],i=r[0].clone(),a=0,o=f7;for(let s=1;s<=t;s++){let c=new V(...e.parcelAt(s/t*e.n)),l=c.distanceTo(i);for(;l>1e-9&&a+l>=o;)r.push(i.clone().lerp(c,(o-a)/l)),o+=f7;a+=l,n[s]=a,i=c}r.push(i);let s=r;for(let e=0;e<3;e++)s=s.map((e,t)=>{let n=Math.min(3,t,s.length-1-t),r=new V;for(let e=-n;e<=n;e++)r.add(s[t+e]);return r.divideScalar(2*n+1)});let c=[],l=new V(0,1,0),u=new V(0,1,.001);return s.forEach((e,t)=>{let n=s[Math.min(s.length-1,t+1)].clone().sub(s[Math.max(0,t-1)]).normalize(),r=1-Math.min(1,Math.abs(n.y)/.75);u=u.clone().addScaledVector(n,-u.dot(n)),u.lengthSq()<1e-6&&u.set(0,0,1),u.normalize().lerp(l.clone().addScaledVector(n,-n.y),.12*r).normalize(),c.push(u.clone())}),{p:s,up:c,len:n,spans:d7[e.id].map(([e,t,n])=>[e,t,!!n])}}var g7=(e,t)=>{let n=Math.max(0,Math.min(e.length-1.001,t)),r=Math.floor(n);return e[r].clone().lerp(e[r+1],n-r)},_7=(e,t,n)=>{let r=n/t.n*(e.len.length-1),i=Math.min(e.len.length-2,Math.floor(r));return(e.len[i]+(r-i)*(e.len[i+1]-e.len[i]))/f7},v7=.55;function y7(e,t,n){let r=t.secondsAt(n),i=0,a=-1;return e.spans.forEach(([e,n],o)=>{let s=Math.min(r-t.secondsAt(e),t.secondsAt(n)-r),c=Math.max(0,Math.min(1,s/v7+.15));c>i&&(i=c,a=o)}),{w:i*i*(3-2*i),k:a}}var b7=class{root=new H;paths=new Map;U={uT:{value:0},uA:{value:0},uDrop:{value:new V},uCol:{value:new U}};mat(e,t){return new ff({side:1,transparent:!0,uniforms:{...this.U,uL:{value:t}},vertexShader:`varying vec2 vU; varying vec3 vP,vN; void main(){ vU=uv; vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
uniform float uT,uA,uL; uniform vec3 uDrop,uCol; varying vec2 vU; varying vec3 vP,vN;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float x=vU.x*uL,a=vU.y*16.; vec3 V=normalize(cameraPosition-vP); float d=distance(vP,uDrop),c=distance(vP,cameraPosition); float grain_=n(vec2(x*9.,mod(a,16.)*3.));
 vec3 base; ${e?`float cell=n(vec2(x*3.4,a*.9))*.6+n(vec2(x*8.,a*2.2))*.4; float edge=smoothstep(.42,.5,cell)*(1.-smoothstep(.5,.6,cell)); base=mix(vec3(.50,.38,.22),vec3(.74,.62,.42),cell)*(1.-.55*edge)*(.56+.28*grain_);`:`float ring=abs(fract(x/3.)-.5)*3.; float weld=1.-smoothstep(.03,.07,ring); base=vec3(.17,.21,.235)*(.75+.5*n(vec2(x*.9,a*1.5)))*(.85+.3*grain_); base=mix(base,vec3(.62,.64,.63)*(.7+.5*n(vec2(x*30.,a*5.))),weld*.8);`}
 float l=.1+1.35/(1.+5.*d*d); float spec=pow(max(dot(normalize(-vN),normalize(V+normalize(uDrop-vP))),0.),24.); vec3 col=base*(.25+l*mix(vec3(1.),pow(uCol,vec3(.6))*1.35,.88))+uCol*spec*${e?`.12`:`.5`}*l;
 float row=floor(a*3.),s=fract(x*.42-uT*(1.1+.8*h(vec2(row,3.)))+h(vec2(row,9.))); float streak=smoothstep(.0,.5,s)*(1.-smoothstep(.5,.56,s))*step(.5,h(vec2(row,floor(x*.42-uT*(1.1+.8*h(vec2(row,3.)))+h(vec2(row,9.))))))*(1.-smoothstep(.05,.42,abs(fract(a*3.)-.5))); col+=mix(uCol,vec3(1.),.25)*streak*.16*(.3+l);
 col*=smoothstep(.0,1.1,c)*.8+.2; col=mix(col,vec3(.012,.02,.025),smoothstep(3.,14.,c)); gl_FragColor=vec4(col,uA);
#include <colorspace_fragment>
}`})}get(e){let t=this.paths.get(e.id);if(t)return t;let n=h7(e);return t={a:n,tubes:n.spans.map(([t,r,i])=>{let a=Math.max(0,Math.floor(_7(n,e,t)-1.65/f7)),o=Math.min(n.p.length-1,Math.ceil(_7(n,e,r)+6/f7)),s=[];for(let e=a;e<o;e+=3)s.push(n.p[e]);s.push(n.p[o]);let c=(o-a)*f7,l=new cc(new nf(new bl(s),Math.min(900,Math.ceil(c*4)),i?.2:.34,22),this.mat(i,c));return l.frustumCulled=!1,l.renderOrder=7,l.onBeforeRender=e=>{e.clearDepth()},l.visible=!1,this.root.add(l),l})},this.paths.set(e.id,t),t}hide(){this.root.visible=!1}pose(e,t,n,r){let{a:i,tubes:a}=this.get(e),{w:o,k:s}=y7(i,e,t),c=_7(i,e,t),l=s>=0&&i.spans[s][2],u=l?.75:p7,d=g7(i.p,c);this.root.visible=!0,a.forEach((e,t)=>{e.visible=t===s&&o*r>.02}),this.U.uT.value=n,this.U.uA.value=Math.min(1,o*r*1.4),this.U.uDrop.value.copy(d),this.U.uCol.value.set(e.colour);let f=g7(i.up,c-u/f7);return{pos:g7(i.p,c-u/f7).addScaledVector(f,l?.05:.1),look:g7(i.p,c+m7/f7),up:f,drop:d,w:o}}};await async function(){if(a5!==`en`)try{o5=(await s5[`./lang/${a5}.json`]?.())?.default??{}}catch{}}(),function(){if(document.documentElement.lang=a5,document.documentElement.dir=a5===`ar`?`rtl`:`ltr`,a5===`en`)return;let e=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(;e.nextNode();){let t=e.currentNode,n=t.textContent.trim();o5[n]&&(t.textContent=t.textContent.replace(n,o5[n]))}for(let e of document.querySelectorAll(`[aria-label]`))e.setAttribute(`aria-label`,Z(e.getAttribute(`aria-label`)))}();var Q=e=>document.getElementById(e),x7=Q(`c`),S7=Q(`cap`),C7=Q(`stops`),w7=Q(`scrub`),T7=Q(`play`),E7=Q(`auto`),e9=Q(`tags`),t9=new URLSearchParams(location.search),n9=matchMedia(`(prefers-reduced-motion: reduce)`),r9=t9.has(`embed`);if(document.body.classList.add(r9?`embed`:`alone`),!r9){let e=document.createElement(`a`);e.href=a5===`en`?`./index.html`:`../${a5}/journey/index.html`,e.id=`home`,e.textContent=Z(`Back to the page`),document.querySelector(`header`).append(e)}var i9=n9.matches||t9.get(`motion`)===`reduce`,a9=[[`journey`,`Journey`],[`follow`,`Close up`],[`xray`,`X-ray`],[`ride`,`Ride along`]],o9=[[`oil`,`Oil`],[`gas`,`Gas`],[`water`,`Water`],[`jet`,`Jet fuel`],[`diesel`,`Diesel`]],$=eb[o9.find(([e])=>e===t9.get(`route`))?.[0]??`oil`],s9=a9.find(([e])=>e===t9.get(`view`))?.[0]??`journey`,c9=$.secondsAt(Math.max(0,Math.min($.n,Number(t9.get(`u`)??0)||0))),l9=!i9&&!t9.has(`u`),u9=!0,d9=0;i9&&!t9.has(`u`)&&(c9=$.secondsAt($.stills[0]));function f9(e,t,n,r){for(let[n,i]of t){let t=document.createElement(`button`);t.type=`button`,t.textContent=Z(i),t.setAttribute(`role`,`radio`),t.dataset.v=n,t.onclick=()=>r(n),e.append(t)}e.onkeydown=i=>{let a=i.key===`ArrowRight`?1:i.key===`ArrowLeft`?t.length-1:0;a&&(i.preventDefault(),i.stopPropagation(),r(t[(t.findIndex(([e])=>e===n())+a)%t.length][0]),e.querySelector(`[aria-checked=true]`).focus())}}var p9=(e,t)=>{for(let n of e.querySelectorAll(`button`)){let e=n.dataset.v===t;n.setAttribute(`aria-checked`,String(e)),n.tabIndex=e?0:-1}};f9(Q(`views`),a9,()=>s9,oS),f9(Q(`routes`),o9,()=>$.id,e=>_9(e));var m9=()=>{},h9={oil:`Your oil`,gas:`Your gas`,water:`Your water`,jet:`Your jet fuel`,diesel:`Your diesel`};function g9(){document.querySelector(`h1`).textContent=document.title=Z({oil:`From the drill to the car`,gas:`From the drill to the flame`,water:`The water goes back down`,jet:`From the drill to the sky`,diesel:`From the drill to the ship`}[$.id]),document.body.dataset.route=$.id,p9(Q(`routes`),$.id),C7.textContent=``,delete C7.dataset.n,$.stops.forEach((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`button`);r.type=`button`,r.setAttribute(`aria-label`,Z(`Stop {n}: {name}`,{n:t+1,name:Z(e)})),r.innerHTML=`<i></i><span></span>`,r.querySelector(`span`).textContent=Z(e),r.onclick=()=>sS(t),n.append(r),C7.append(n)}),hS.draw($),gS.draw($),m9()}function _9(e,t=0){e!==$.id&&($=eb[e],v9=!0,g9()),sS(t)}var v9=!1,y9=[1,2,3],b9=y9.includes(Number(t9.get(`speed`)))?Number(t9.get(`speed`)):1;for(let e of y9){let t=document.createElement(`button`);t.type=`button`,t.textContent=`${e}×`,t.setAttribute(`aria-label`,Z(`Speed {n} times`,{n:e})),t.onclick=()=>x9(e),Q(`speed`).append(t)}function x9(e){b9=e,[...Q(`speed`).children].forEach((t,n)=>t.setAttribute(`aria-pressed`,String(y9[n]===e)))}x9(b9);function S9(){fS=!1,Q(`card`).hidden=Q(`barrel`).hidden=Q(`quiz`).hidden=!0,C9&&rS(!1)}var C9=null,w9=!1,T9=!0,E9=!1,eS={shut:`Shut the well in`,wait:`Wait and watch`,again:`Try again`},tS=[[`Mud tanks`,e=>.2+.8*e.gain],[`Flow out of the well`,e=>e.flow],[`Pressure under the preventer`,e=>e.pressure]];for(let[e]of tS){let t=document.createElement(`div`);t.innerHTML=`<span></span><i><b></b></i>`,t.querySelector(`span`).textContent=Z(e),Q(`meters`).append(t)}function nS(){w9=!0,E9=l9,cS(!1),Q(`card`).hidden=Q(`barrel`).hidden=Q(`quiz`).hidden=!0,C9=new r8,T9=!0,c9=S6.secondsAt(xb),lS(),i9&&C9.settle(),Q(`driller`).hidden=!1,T7.textContent=Z(`Pause`),aS()}function rS(e=E9){C9=null,Q(`driller`).hidden=!0,cS(e&&!i9)}var iS=``;function aS(){if(!C9)return;let e=C9.choices,t=e.join();if(t===iS&&Q(`acts`).children.length)return;iS=t;let n=Q(`acts`).contains(document.activeElement);Q(`acts`).textContent=``;for(let t of e){let e=document.createElement(`button`);e.type=`button`,e.textContent=Z(eS[t]),e.className=t===`shut`?`main`:``,e.onclick=()=>{C9?.act(t),T9=!0,T7.textContent=Z(`Pause`),i9&&C9?.settle(),aS()},Q(`acts`).append(e)}let r=document.createElement(`button`);r.type=`button`,r.textContent=Z(`Back to the story`),r.onclick=()=>{rS(),x7.focus()},Q(`acts`).append(r),n&&Q(`acts`).querySelector(`button`).focus()}Q(`drill`).onclick=()=>{nS(),Q(`acts`).querySelector(`button`).focus()};function oS(e){s9=e,lS(),p9(Q(`views`),e)}function sS(e){S9();let t=Math.max(0,Math.min($.n-1,e));c9=$.secondsAt(i9?$.stills[t]:t+.001),lS()}function cS(e){e&&C9&&rS(!1),(l9=e&&!i9)&&c9>=$.total&&(c9=0),T7.textContent=Z(l9?`Pause`:c9>=$.total?`Replay`:`Play`)}function lS(){u9=!0,E7.hidden=!0}var uS=()=>{C9?(T9=!T9,T7.textContent=Z(T9?`Pause`:`Play`)):(S9(),cS(!l9))};T7.onclick=uS,E7.onclick=()=>{lS(),x7.focus()},Q(`prev`).onclick=()=>sS(Math.floor($.uAt(c9)-(i9?0:.12))-+!!i9),Q(`next`).onclick=()=>sS(Math.min($.n-1,Math.floor($.uAt(c9)))+1),w7.oninput=()=>{S9(),c9=Number(w7.value)/1e3*$.total,i9&&(c9=$.secondsAt($.stills[Math.min($.n-1,Math.floor($.uAt(c9)))])),cS(!1),lS()},addEventListener(`keydown`,e=>{if(!e.target.closest(`input,button,select,a`)||e.key!==` `&&!e.key.startsWith(`Arrow`)){if(e.key===`Escape`)return document.body.classList.contains(`clean`)?CS(!1):Q(`more`).hidden?Q(`barrel`).hidden?mS():eC(!0):SS(!1,!0);if((e.key===`h`||e.key===`H`)&&!e.ctrlKey&&!e.metaKey)return CS();e.key===` `?(e.preventDefault(),(!i9||C9)&&uS()):e.key===`ArrowRight`?Q(`next`).click():e.key===`ArrowLeft`?Q(`prev`).click():/^[1-9]$/.test(e.key)&&Number(e.key)<=$.n?sS(Number(e.key)-1):!i9&&(e.key===`+`||e.key===`=`)?x9(Math.min(3,b9+1)):!i9&&e.key===`-`&&x9(Math.max(1,b9-1))}});var dS=null,fS=!1;function pS(e,t){let n=mb[e];if(!n)return;Q(`card`).hidden&&(fS=C9?T9:l9),C9?T9=!1:cS(!1),dS=t,Q(`cardname`).textContent=Z(n.name),Q(`what`).textContent=Z(n.what),Q(`value`).hidden=!n.value,Q(`value`).firstElementChild.textContent=Z(n.value?.[0]??``),Q(`value`).lastElementChild.textContent=Z(n.value?.[1]??``);let r=Q(`source`);if(r.hidden=!n.source,r.textContent=``,n.source){let e=document.createElement(`a`);e.href=n.source[1],e.target=`_blank`,e.rel=`noopener`,e.textContent=n.source[0],r.append(Z(`Source:`)+` `,e)}let i=Q(`lesson`);i.hidden=!n.lesson,n.lesson&&(i.textContent=Z(`Lesson: {name}`,{name:Z(n.lesson[0])}),i.href=`../`+(a5===`en`?``:a5+`/`)+n.lesson[1]),Q(`card`).hidden=!1,Q(`cardname`).focus()}function mS(){Q(`card`).hidden||(Q(`card`).hidden=!0,(dS?.isConnected&&dS.style.display!==`none`?dS:x7).focus(),fS&&(C9?T9=!0:cS(!0)),fS=!1)}Q(`close`).onclick=mS,n9.onchange=()=>{i9=n9.matches||t9.get(`motion`)===`reduce`,T7.hidden=Q(`speed`).hidden=i9,i9&&(cS(!1),sS(Math.min($.n-1,Math.floor($.uAt(c9)))))};var hS=new a7(Q(`strip`)),gS=new o7(Q(`emit`)),_S=new u7,vS=innerWidth>900&&innerHeight>600,yS=!1,bS=!1,xS=(e,t)=>t9.has(e)?t9.get(e)!==`0`:t;function SS(e=Q(`more`).hidden,t=!1){Q(`more`).hidden=!e,Q(`open`).setAttribute(`aria-expanded`,String(e)),e?Q(`more`).querySelector(`button`).focus():t&&Q(`open`).focus()}function CS(e=!document.body.classList.contains(`clean`)){SS(!1),document.body.classList.toggle(`clean`,e),x7.focus()}function wS(e,t,n,r){let i=document.createElement(`button`),a=document.createElement(`span`),o=document.createElement(`small`);i.type=`button`,i.setAttribute(`role`,`switch`),a.textContent=Z(e),o.textContent=Z(t),a.append(o),i.append(a);let s=e=>{i.setAttribute(`aria-checked`,String(e)),r(e)};i.onclick=()=>s(i.getAttribute(`aria-checked`)!==`true`),Q(`more`).append(i),s(n)}var TS=()=>hS.fit(Q(`bar`),w7);wS(`Pressure and temperature`,`Typical values from the rock to the engine`,xS(`strip`,vS),e=>{Q(`strip`).hidden=!e,TS()}),wS(`Emissions`,`What each stop releases`,xS(`emissions`,!1),e=>{Q(`emit`).hidden=!e}),wS(`Teacher mode`,`Big text, and a question at the end of every stop`,xS(`teacher`,!1),e=>{yS=e,document.body.classList.toggle(`teacher`,e),Q(`teach`).hidden=!e,e||(Q(`quiz`).hidden=!0)}),wS(`Sound`,`Made by the browser, not recorded`,!1,e=>{bS=e,e?_S.start():_S.stop()});{let e=document.createElement(`a`);e.href=a5===`en`?`./sheet.html`:`../${a5}/journey/sheet.html`,e.target=`_blank`,e.textContent=Z(`Printable sheet for a class`),Q(`more`).append(e)}{let e=document.createElement(`label`),t=document.createElement(`select`);e.append(Z(`Language`),t);for(let[e,n]of Object.entries({en:`English`,fr:`Français`,de:`Deutsch`,es:`Español`,ar:`العربية`}))t.add(new Option(n,e,e===a5,e===a5));Q(`more`).append(e),t.onchange=()=>{let e=t.value;if(!r5.includes(e))return;if(r9){parent.location.href=new URL(e===`en`?`./index.html`:`../${e}/journey/index.html`,location.href).href;return}let n=new URL(location.href);n.searchParams.set(`lang`,e),n.searchParams.set(`route`,$.id),n.searchParams.set(`u`,$.uAt(c9).toFixed(3)),location.href=n.href}}{let e=document.createElement(`button`),t=document.createElement(`small`),n=document.createElement(`span`);e.type=`button`,n.textContent=Z(`Hide the controls`),t.textContent=Z(`For films and screenshots. Press H or tap the picture to bring them back.`),n.append(t),e.append(n),e.onclick=()=>CS(!0),Q(`more`).append(e)}Q(`open`).onclick=()=>SS(),addEventListener(`pointerdown`,e=>{!Q(`more`).hidden&&!e.target.closest(`#more, #tools`)&&SS(!1)}),addEventListener(`resize`,TS),function(e){let{parts:t,crude:n,total:r,source:i}=C5,a=T5(`ul`);for(let[e,n,i]of t){let o=T5(`li`),s=T5(`i`);s.style.cssText=`width:${n/t[0][1]*100}%;background:${i}`,o.append(T5(`span`,``,Z(e)),T5(`b`,``,`${t7(Math.round(n/r*100))} %`),s),a.append(o)}let o=T5(`p`,`sub`,Z(`Shares of the volume of all products, refineries in the United States, 2023. They got {total} gallons of products from {crude} gallons of crude oil: lighter products take more room. Other refineries make other shares.`,{total:t7(r),crude:t7(n)})+` `);o.append(E5(i)),e.append(a,o)}(Q(`cuts`));var ES=!1;function eC(e=!1){Q(`barrel`).hidden=!0,ES&&cS(!0),e&&Q(`what-in`).focus()}Q(`what-in`).onclick=()=>{ES=l9,cS(!1),Q(`card`).hidden=!0,Q(`barrel`).hidden=!1,Q(`barrelname`).focus()},Q(`lid`).onclick=()=>eC(!0);for(let e of Q(`barrel`).querySelectorAll(`[data-way]`))e.onclick=()=>{let t=e.dataset.way;Q(`barrel`).hidden=!0,t!==`oil`&&_9(t),cS(!0),x7.focus()};function tC(e){let[t,n]=w5[$.id][e];cS(!1),Q(`card`).hidden=Q(`barrel`).hidden=!0,Q(`ask`).textContent=Z(t),Q(`answer`).textContent=Z(n),Q(`answer`).hidden=!0,Q(`show`).hidden=!1,Q(`quiz`).hidden=!1,Q(`ask`).focus()}Q(`show`).onclick=()=>{Q(`answer`).hidden=!1,Q(`show`).hidden=!0,Q(`on`).focus()},Q(`again`).onclick=()=>tC(Math.min($.n-1,Math.floor($.uAt(c9)))),Q(`on`).onclick=()=>{Q(`quiz`).hidden=!0;let e=$.uAt(c9),t=Math.floor(e);e>t+.98&&t+1<$.n?(c9=$.secondsAt(t+1+1e-4),cS(!0)):i9?sS(t+1):c9<$.total&&cS(!0),x7.focus()};var nC=null;try{nC=new Ev({canvas:x7,antialias:!0,powerPreference:`high-performance`})}catch{Q(`fail`).hidden=!1,x7.hidden=!0}var rC=e=>{let t=Z(C9?C9.text:$.captionAt(e));S7.textContent!==t&&(S7.textContent=t);let n=Math.min($.n-1,Math.floor(e));Q(`fork`).hidden=$.id!==`oil`||e<3.1||e>3.95,hS.at(e),gS.at(e),Q(`split`).hidden=$.id!==`oil`||e<5.42||e>6||!Q(`barrel`).hidden,Q(`dare`).hidden=!!C9||$.id!==`oil`||e<1.5||e>1.76,C9&&(tS.forEach(([,e],t)=>{Q(`meters`).children[t].querySelector(`b`).style.transform=`scaleX(${e(C9).toFixed(3)})`}),aS()),C7.dataset.n!==String(n)&&(C7.dataset.n=String(n),[...C7.querySelectorAll(`button`)].forEach((e,t)=>{e.className=t<n?`past`:t===n?`now`:``,t===n?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`)})),(document.activeElement!==w7||l9)&&(w7.value=String(Math.round(c9/$.total*1e3))),w7.setAttribute(`aria-valuetext`,Z(`Stop {n}: {name}`,{n:n+1,name:Z($.stops[n])}))};if(nC){let e=nC,t=new t5,n=new wp(38,1,.05,1400),r=new uy(n,x7);Em.opaque_fragment=Em.opaque_fragment.replace(/#ifdef OPAQUE[\s\S]*?#endif/,``),e.shadowMap.enabled=!0,e.shadowMap.type=1,e.toneMapping=4,e.toneMappingExposure=.62;let i=new vh(e);t.scene.environment=i.fromScene(new Cy,.05).texture,t.scene.environmentIntensity=.28,i.dispose(),r.enableDamping=!0,r.dampingFactor=.08,r.minDistance=1,r.maxDistance=400,r.enabled=!0,r9&&(r.enableZoom=!1,x7.addEventListener(`pointerdown`,()=>{r.enableZoom=!0},{capture:!0}),addEventListener(`blur`,()=>{r.enableZoom=!1}));let a=!0;r9&&new IntersectionObserver(e=>{a=e[e.length-1].isIntersecting}).observe(x7);let o=!1;r.addEventListener(`start`,()=>{o=!0}),r.addEventListener(`end`,()=>{o=!1}),r.addEventListener(`change`,()=>{o&&u9&&(u9=!1,E7.hidden=!1)});let s=Math.min(devicePixelRatio,2),c=0,l=0,u=+(s9===`xray`),d=+(s9===`follow`),f=0,p=performance.now(),m=!0,h=()=>{let t=x7.clientWidth,r=x7.clientHeight;e.setPixelRatio(s),e.setSize(t,r,!1),n.aspect=t/r,n.setViewOffset(t,r,0,Math.round(r*.1),t,r)};new ResizeObserver(h).observe(x7);let g=new b7,_=new V(0,1,0);t.scene.add(g.root);let v=[],y=document.createElement(`b`),b=[],x=e=>{let t=document.createElement(e.note?`button`:`b`);if(t.textContent=Z(e.text),e.water&&(t.className=`water`),e.note){let n=e.note;t.setAttribute(`aria-haspopup`,`dialog`),t.onclick=()=>pS(n,t)}return t.style.display=`none`,e9.append(t),t};m9=()=>{e9.textContent=``,v=$.tags.map(e=>x(e)),y=document.createElement(`b`),y.className=`mine`,y.textContent=Z(h9[$.id]),e9.append(y),b=$.id===`oil`?a8.map(e=>x(e)):[]};let S=new _m,C=new da,w=new V,T=null,E=e=>{let t=x7.getBoundingClientRect();S.setFromCamera(new B((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),n);let r=1e9,i=``;if(C9)return``;let a=$.uAt(c9);for(let[e,t,n,o,s]of $.parts)if(!(a<o||a>s)&&(C.min.set(...t),C.max.set(...n),S.ray.intersectBox(C,w))){let t=w.distanceTo(S.ray.origin);t<r&&(r=t,i=e)}return i};x7.addEventListener(`pointerdown`,e=>{T=[e.clientX,e.clientY]}),x7.addEventListener(`pointerup`,e=>{if(!T||Math.hypot(e.clientX-T[0],e.clientY-T[1])>5)return;if(document.body.classList.contains(`clean`))return CS(!1);let t=E(e);t&&(lS(),pS(t,x7))}),x7.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&!e.buttons&&(x7.style.cursor=E(e)?`pointer`:``)});let D=0,O=64,k=0,A=new V,j=new V,ee=new V,te=[],M=(e,t,r,i)=>{A.set(...t).project(n);let a=x7.clientWidth,o=x7.clientHeight,s=(A.x*.5+.5)*a,c=(-A.y*.5+.5)*o;if(A.z>1||s<4||s>a-20||c<O||c>D-8){e.style.display=`none`;return}e.style.display=``;let l=e.offsetWidth,u=e.offsetHeight,d=Math.min(s+r,a-l-8),f=c+i;for(let e=0;e<6&&te.some(([e,t,n,r])=>d<e+n&&d+l>e&&f<t+r&&f+u>t);e++)f+=u+4;te.push([d,f,l,u]),e.style.transform=`translate(${Math.round(d)}px,${Math.round(f)}px)`};e.setAnimationLoop(i=>{if(!a&&!m){p=i;return}let o=Math.min(.1,(i-p)/1e3),x=i-p;p=i;let S=l9?b9:1,C=c9;if(l9&&((c9+=o*S)>=$.total&&(c9=$.total,cS(!1)),yS)){let e=Math.floor($.uAt(C)+1e-6);$.uAt(c9)>=e+1-1e-6&&(c9=e+1<$.n?$.secondsAt(e+1-.002):$.total,tC(e))}l9&&!C9&&!w9&&$.id===`oil`&&C<S6.secondsAt(1.708)&&c9>=S6.secondsAt(1.708)&&nS(),C9&&T9&&!i9&&(C9.step(o*b9),C9.phase===`safe`&&C9.t>6&&E9&&rS()),i9||(d9+=o*S),v9&&(v9=!1,m=!0);let w=$.uAt(c9),T=$.parcelAt(w),E=i9||m?1:1-Math.exp(-o/.17);u+=(+(s9===`xray`)-u)*E;let A=$.id===`oil`&&w>.6&&w<2.36;if(d+=(+(s9===`follow`||s9===`ride`&&!A)-d)*E,(f+=(+(s9===`ride`&&!C9&&!i9)-f)*E)<.002&&(f=0),u<.002&&(u=0),u>.998&&(u=1),u9){let e=C9?C9.view:$.cameraAt(w),t=C9?C9.view:$.followAt(w),i=i9?0:Math.sin(d9*.18)*.05,a=(n,r)=>e[r][n]+(t[r][n]-e[r][n])*d;ee.set(a(0,`look`),a(1,`look`),a(2,`look`)),j.set(a(0,`pos`),a(1,`pos`),a(2,`pos`)).sub(ee);let s=Math.max(1,Math.min(1.9,1.25/n.aspect));j.multiplyScalar(s).applyAxisAngle(mi.DEFAULT_UP,i).add(ee);let c=m||i9?1:1-Math.exp(-o*S/(C9?.55:.16));n.position.lerp(j,c),r.target.lerp(ee,c);let l=0;if(f){let e=g.pose($,w,d9,f);l=e.w*f,n.position.lerp(e.pos,l),r.target.lerp(e.look,l),n.up.copy(_).lerp(e.up,l).normalize()}else n.up.copy(_),g.hide();let u=38+34*l;Math.abs(n.fov-u)>.01&&(n.fov=u,n.updateProjectionMatrix()),k=l,n.lookAt(r.target)}else g.hide(),k=0,n.fov!==38&&(n.fov=38,n.updateProjectionMatrix()),n.up.copy(_),r.update();bS&&_S.mix(C9?{wind:.5,rig:C9.pump,flow:C9.phase===`blowout`?1:.4*C9.flow,alarm:C9.phase===`choose`||C9.phase===`wait`?.6:0}:l7($.id,w),l9||C9&&T9?1:.25),m=!1,t.xray(u),t.update($,w,d9,n,T,r.target,C9);let N=[];ne&&(ne=!1,t.scene.traverse(e=>{e.frustumCulled&&=(N.push(e),!1)})),e.render(t.scene,n);for(let e of N)e.frustumCulled=!0;rC(w),te.length=0,O=document.querySelector(`header`).offsetHeight+14,innerWidth<=640&&!Q(`emit`).hidden&&(O=Q(`emit`).offsetTop+Q(`emit`).offsetHeight+4),D=S7.getBoundingClientRect().top-x7.getBoundingClientRect().top;let re=$.id===`oil`&&w>8.42;if(b.forEach((e,t)=>{let n=a8[t];C9&&n.on.includes(C9.phase)?M(e,n.at,14,-12):e.style.display=`none`}),k>.4)for(let e of[...v,y])e.style.display=`none`;else w<$.ends&&!C9?M(y,T,re?-150:16,re?6:-34):y.style.display=`none`;k<=.4&&$.tags.forEach((e,t)=>{w>=e.from&&w<=e.to&&!C9?M(v[t],e.pig?[S4(w),e.at[1],e.at[2]]:e.bit===void 0?e.at:[e.at[0],e.bit-g2(w),e.at[2]],14,-12):v[t].style.display=`none`}),x<400&&(c=x>24?c+1:Math.max(0,c-1),l=x<14?l+1:0),c>40&&s>.7?(s=Math.max(.7,s*.8),c=0,h()):l>400&&s<Math.min(devicePixelRatio,2)&&(s=Math.min(devicePixelRatio,2,s*1.15),l=0,h()),x7.dataset.ready=`true`}),x7.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),Q(`fail`).hidden=!1,Q(`fail`).textContent=Z(`The browser stopped the 3D picture. Reload the page to bring it back.`)});let ne=!1;e.compileAsync(t.scene,n).then(()=>{ne=!0}),t9.has(`stats`)&&Object.assign(window,{__ask:tC,__view:oS,__r:e,__kick:()=>(nS(),T9=!1,C9),__go:(e,t)=>{_9(e),v9=!0,c9=$.secondsAt(t)}})}else{let e=performance.now();setInterval(()=>{let t=performance.now();l9&&(c9=Math.min($.total,c9+(t-e)/1e3*b9)),e=t,rC($.uAt(c9))},200)}Q(`togas`).onclick=()=>{_9(`gas`),cS(!0),C7.querySelector(`button`).focus()},Q(`towater`).onclick=()=>{_9(`water`),cS(!0),C7.querySelector(`button`).focus()},r9&&addEventListener(`message`,e=>{if(e.origin!==location.origin)return;let t=Number(e.data?.journeyStop),n=eb[e.data?.journeyRoute??`oil`];n&&t>=1&&t<=n.n&&(_9(n.id,t-1),cS(!0))}),g9(),TS(),oS(s9),cS(l9),T7.hidden=Q(`speed`).hidden=i9;