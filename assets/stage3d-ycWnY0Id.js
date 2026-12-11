import{i as e}from"./prefs-B4ZtbJc3.js";import{C as t,K as n,g as r}from"./index-FzoRoEB3.js";/* empty css              */import{B as i,J as a,K as o,N as s,P as c,R as l,S as u,W as d,X as f,Y as p,Z as m,d as h,f as g,i as ee,it as te,l as ne,m as re,n as ie,nt as _,o as v,rt as y,s as b,t as ae,tt as x,u as oe}from"./three-stage-BKnlVaEg.js";import{t as se}from"./chunk-DcMqdmEv.js";import{n as S,t as ce}from"./depth-CgBeMERQ.js";function C(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new b,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=w(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=w(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function w(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new v(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function T(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c={},l={},u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=[`setX`,`setY`,`setZ`,`setW`];for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.attributes[n];c[n]=new r.constructor(new r.array.constructor(r.count*r.itemSize),r.itemSize,r.normalized);let i=e.morphAttributes[n];i&&(l[n]||(l[n]=[]),i.forEach((e,t)=>{let r=new e.array.constructor(e.count*e.itemSize);l[n][t]=new e.constructor(r,e.itemSize,e.normalized)}))}let p=t*.5,m=10**Math.log10(1/t),h=p*m;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*m+h)},`}if(a in n)u.push(n[a]);else{for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),a=e.morphAttributes[n],u=r.itemSize,p=c[n],m=l[n];for(let e=0;e<u;e++){let t=d[e],n=f[e];if(p[n](o,r[t](i)),a)for(let e=0,r=a.length;e<r;e++)m[e][n](o,a[e][t](i))}}n[a]=o,u.push(o),o++}}let g=e.clone();for(let t in e.attributes){let e=c[t];if(g.setAttribute(t,new e.constructor(e.array.slice(0,o*e.itemSize),e.itemSize,e.normalized)),t in l)for(let e=0;e<l[t].length;e++){let n=l[t][e];g.morphAttributes[t][e]=new n.constructor(n.array.slice(0,o*n.itemSize),n.itemSize,n.normalized)}}return g.setIndex(u),g}var E=`
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm2(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < OCT; i++) { s += a * n2(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / (1.0 - pow(0.5, float(OCT))); }
float fbm3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < OCT; i++) { s += a * n3(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / (1.0 - pow(0.5, float(OCT))); }
`,D=`
uniform vec3 uFogC;
uniform vec2 uFog;
uniform vec2 uMist;
uniform float uTime;
float hazeK(vec3 w) {
  float d = distance(w, cameraPosition);
  float f = smoothstep(uFog.x, uFog.y, d);
  float low = (1.0 - smoothstep(0.0, uMist.x, w.y)) * uMist.y * smoothstep(uFog.x * 0.6, uFog.y, d * 1.4) * (0.55 + 0.45 * n2(w.xz * 0.35 + vec2(uTime * 0.03, 0.0)));
  return clamp(f + low * (1.0 - f), 0.0, 1.0);
}
vec3 haze(vec3 c, vec3 w) { return mix(c, uFogC, hazeK(w)); }
`,le={noise:E,haze:D},ue=`
uniform vec4 uLamps[4];
uniform vec3 uLampCs[4];
uniform float uLampK;
`,de=`
varying vec3 vW;
varying vec3 vN;
varying vec3 vO;
varying vec2 vUv;
varying float vAo;
void main() {
  vO = position;
  vUv = uv;
  #ifdef USE_COLOR
  vAo = color.r;
  #else
  vAo = 1.0;
  #endif
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,fe=`
${E}
${D}
${ue}
uniform vec3 uLo, uMid, uHi, uInk, uMoonC, uLampC, uMossLo, uMossMid, uMossHi;
uniform vec3 uKey, uMoonDir;
uniform float uMossK, uHot, uSeed, uGrain, uRim, uEdge;
varying vec3 vW;
varying vec3 vN;
varying vec3 vO;
varying float vAo;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 V = normalize(cameraPosition - vW);
  float wob = (fbm3(vO * 2.4 + uSeed) - 0.5) * 0.6;
  float nl = dot(n, uKey);
  // three washes (shadow, body, lit plane) with a brushed, wandering terminator
  float lit = smoothstep(-0.14, 0.2, nl + wob);
  float top = smoothstep(0.45, 0.8, nl + wob * 0.7);
  vec3 col = mix(uLo, uMid, lit);
  col = mix(col, uHi, top * 0.9);
  // an ink seam where light turns to shadow, dry strokes inside the shadow
  float seam = 1.0 - smoothstep(0.0, 0.11, abs(nl + wob + 0.02));
  col = mix(col, uInk, seam * 0.2 * uEdge);
  float dry = smoothstep(0.6, 0.92, n2(vec2(dot(vO, vec3(0.7, 0.15, 0.7)) * 3.2 + uSeed, vO.y * 34.0)));
  col = mix(col, uInk, dry * (1.0 - lit) * 0.22 * uEdge);
  // moss gathers on what faces up
  float moss = smoothstep(0.35, 0.72, n.y + (fbm3(vO * 3.6 + uSeed + 7.0) - 0.5) * 1.15) * uMossK;
  col = mix(col, mix(mix(uMossLo, uMossMid, lit), uMossHi, top * 0.5), moss);
  #ifdef USE_COLOR
  // baked occlusion: the undersides and the hollows between clumps sink toward ink
  col = mix(mix(uLo, uInk, 0.5), col, smoothstep(0.0, 1.0, vAo + (fbm3(vO * 7.0 + uSeed) - 0.5) * 0.3));
  // needles: dry strokes fanning out from the trunk, dark in the body, catching light on the crowns
  float r0 = length(vO.xz);
  vec3 nq = vec3(atan(vO.z, vO.x) * max(r0, 0.3), vO.y, r0) + uSeed;
  float nd = smoothstep(0.5, 0.85, n3(nq * vec3(26.0, 26.0, 3.5)));
  float nl2 = smoothstep(0.58, 0.9, n3(nq * vec3(22.0, 22.0, 3.0) + 7.0));
  col = mix(col, mix(uLo, uInk, 0.4), nd * (0.45 - 0.25 * top) * uEdge);
  col = mix(col, uHi, nl2 * top * 0.45);
  #endif
  // warm fill from the lamps
  for (int i = 0; i < 4; i++) {
    vec3 lv = uLamps[i].xyz - vW;
    float ld = length(lv);
    col += uLampCs[i] * (uLampK * uLamps[i].w) * max(dot(n, lv / max(ld, 1e-3)), 0.0) / (1.0 + ld * ld * 1.4);
  }
  // moonlit rim on the side turned to the moon
  float fres = pow(1.0 - max(dot(n, V), 0.0), 2.6);
  col = mix(col, uMoonC, fres * smoothstep(-0.35, 0.55, dot(n, uMoonDir)) * uRim);
  col = mix(col, uLampC, uHot * (0.1 + 0.42 * fres));
  col += (h21(gl_FragCoord.xy) - 0.5) * uGrain;
  gl_FragColor = vec4(haze(col, vW), 1.0);
  #include <colorspace_fragment>
}`,pe=`
${E}
uniform float uW;
uniform vec3 uKey;
varying vec3 vW;
void main() {
  vec3 nw = normalize(mat3(modelMatrix) * normal);
  float k = (0.35 + 1.25 * n3(position * 2.7 + 3.0)) * (1.25 - 0.75 * max(dot(nw, uKey), 0.0));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  mv.xyz += normalize(normalMatrix * normal) * uW * k * -mv.z;
  vW = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}`,me=`
${E}
${D}
uniform vec3 uInk;
varying vec3 vW;
void main() {
  gl_FragColor = vec4(haze(uInk, vW), 1.0);
  #include <colorspace_fragment>
}`,he=`
${E}
${D}
${ue}
uniform vec3 uSand, uRake, uRakeHi, uShadowC;
uniform float uRakeA, uRakeHiA, uShadowK, uR, uGrain;
uniform vec2 uCenter, uShDir;
uniform float uShLen;
uniform vec4 uRings[8];
uniform int uRingN;
uniform vec4 uCast[24];
uniform int uCastN;
varying vec3 vW;
void main() {
  vec2 p = vW.xz;
  // raked rows, bending into rings round the stones
  float ph = p.y * 4.6 + sin(p.x * 0.45) * 0.5;
  for (int i = 0; i < 8; i++) {
    if (i >= uRingN) break;
    float rd = length(p - uRings[i].xy) - uRings[i].z;
    if (rd > -0.02 && rd < uRings[i].w) { ph = rd * 4.6; break; }
  }
  float fw = fwidth(ph);
  float sn = sin(ph * 6.2832);
  float aa = 1.0 - smoothstep(0.18, 0.5, fw);
  float groove = smoothstep(0.7, 0.98, -sn) * aa;
  float ridge = smoothstep(0.72, 0.98, sn) * aa;
  vec3 col = uSand * (0.96 + 0.08 * fbm2(p * 0.45));
  col = mix(col, uRake, groove * uRakeA);
  col = mix(col, uRakeHi, ridge * uRakeHiA);
  // soft ink shadows thrown away from the key light, darkest at the foot
  float sh = 0.0;
  vec2 sp = vec2(-uShDir.y, uShDir.x);
  for (int i = 0; i < 24; i++) {
    if (i >= uCastN) break;
    vec4 c = uCast[i];
    vec2 q = p - c.xy;
    float L = c.w * uShLen;
    float a = dot(q, uShDir), b = dot(q, sp);
    float e = length(vec2((a - L * 0.42) / (c.z * 0.9 + L * 0.58), b / (c.z * 0.95)));
    float thrown = 1.0 - smoothstep(0.3, 1.05, e + (n2(p * 3.5 + float(i)) - 0.5) * 0.35);
    float foot = 1.0 - smoothstep(0.55, 1.12, length(q) / c.z);
    sh = max(sh, max(thrown * 0.7, foot));
  }
  col = mix(col, uShadowC, sh * uShadowK);
  for (int i = 0; i < 4; i++) {
    vec3 lq = vec3(p.x, 0.0, p.y) - uLamps[i].xyz;
    col += uLampCs[i] * (uLampK * uLamps[i].w * 0.5) / (1.0 + dot(lq, lq) * 3.0);
  }
  col += (h21(gl_FragCoord.xy) - 0.5) * uGrain;
  float rim = length(p - uCenter) + (fbm2(p * 0.5) - 0.5) * uR * 0.3;
  float a = 1.0 - smoothstep(uR * 0.5, uR, rim);
  gl_FragColor = vec4(haze(col, vW), a);
  #include <colorspace_fragment>
}`,ge=1.28,_e=`
${E}
${D}
${ue}
uniform vec3 uWater, uSky, uMoonC, uInk, uMoonDir, uSand;
uniform float uRoad, uGrain, uDark;
uniform vec2 uC, uR;
uniform vec4 uCast[24];
uniform int uCastN;
varying vec3 vW;
// what of the casters (x, z, radius, height) the ray from p along R meets: each stands as a column that thins upward,
// so a stone, a lantern or a trunk on the bank drops a soft dark reflection toward the eye
float mirrored(vec3 p, vec3 R) {
  float o = 0.0;
  float rr = dot(R.xz, R.xz);
  for (int i = 0; i < 24; i++) {
    if (i >= uCastN) break;
    vec4 c = uCast[i];
    float s = dot(c.xy - p.xz, R.xz) / rr;
    if (s <= 0.0) continue;
    float y = R.y * s / c.w; // 0 at its foot … 1 at its top
    float d = length(p.xz + R.xz * s - c.xy) / (c.z * (1.0 - 0.5 * y));
    o = max(o, (1.0 - smoothstep(0.7, 1.0, d)) * (1.0 - smoothstep(0.75, 1.0, y)));
  }
  return o;
}
void main() {
  vec2 p = vW.xz;
  float wob = (n2(p * 1.8) - 0.5) * 0.12 + (n2(p * 6.0) - 0.5) * 0.025;
  vec2 q = (p - uC) / uR;
  float edge = length(q) + wob; // 1 = the water line
  float fw = fwidth(edge);
  float wet = 1.0 - smoothstep(1.0 - fw * 1.5, 1.0 + fw * 0.5, edge);
  float deep = smoothstep(0.0, 0.55, 1.0 - edge); // 0 at the shore … 1 in the middle
  vec3 V = normalize(vW - cameraPosition);
  float steep = max(-V.y, 0.0);
  // the far half mirrors, the near half lets you look in (Fresnel, drawn a little bolder than nature over a small pond)
  float along = dot(q, normalize(cameraPosition.xz - uC)); // -1 far bank … +1 near bank
  // ripples: long and low across, stretched toward the eye, so lights break into vertical roads
  vec2 rp = p * vec2(1.4, 4.2);
  float gx = n2(rp + vec2(uTime * 0.22, 0.0)) - 0.5;
  float gz = n2(rp * 1.7 + vec2(3.0, -uTime * 0.18)) - 0.5;
  vec3 N = normalize(vec3(gx * 0.05, 1.0, gz * 0.24));
  vec3 R = reflect(V, N);
  float fres = 0.1 + 0.9 * pow(1.0 - steep, 4.0);
  float mirror = clamp(fres * (0.6 + 0.4 * uDark) + (1.0 - smoothstep(-1.0, 0.7, along)) * 0.55 * (1.0 - 0.6 * smoothstep(0.35, 0.9, steep)), 0.0, 0.94);
  // looking in: sand through the shallows, ink gathering in the deep
  vec3 body = mix(mix(uSand, uWater, 0.75 + 0.15 * uDark), mix(uWater, uInk, 0.5 - 0.3 * uDark), deep);
  body = mix(body, uInk, smoothstep(0.2, 1.0, along) * deep * 0.12);
  // looking at: the sky, a shade darker than the sky itself, and darker still everything standing on the bank
  vec3 sky = mix(uSky, uFogC, smoothstep(0.02, 0.5, R.y)) * (1.0 - 0.1 * (1.0 - uDark));
  vec3 thing = mix(uInk, uFogC, 0.05 + 0.3 * uDark); // (linear light: small shares of the paper already read pale)
  float occ = mirrored(vW, normalize(vec3(R.x, max(R.y, 0.02), R.z)));
  vec3 refl = mix(sky, thing, occ * (0.8 - 0.2 * uDark));
  vec3 col = mix(body, refl, mirror * mix(0.6, 1.0, deep));
  // dry-brush ripples: light dashes on the dark near water, ink dashes on the bright far water
  float rip = smoothstep(0.66, 0.95, n2(vec2(p.x * 1.1, p.y * 13.0) + vec2(uTime * 0.05, 0.0)));
  float rip2 = smoothstep(0.72, 0.97, n2(vec2(p.x * 0.8 + 9.0, p.y * 22.0) - vec2(uTime * 0.04, 0.0)));
  col = mix(col, uSky, rip * (1.0 - mirror) * 0.4 * deep);
  col = mix(col, uInk, rip2 * mirror * (0.16 - 0.08 * uDark) * deep);
  // the moon's broken road and the lamps' streaks: the brightest marks on the water
  float brk = 0.35 + 0.65 * smoothstep(0.3, 0.7, n2(vec2(p.x * 3.0, p.y * 18.0 - uTime * 0.1)));
  float m = dot(R, uMoonDir);
  col += uMoonC * (smoothstep(0.9965, 0.9993, m) * brk + smoothstep(0.975, 0.999, m) * 0.12) * uRoad * (0.4 + 0.6 * deep);
  vec3 Nl = normalize(vec3(gx * 0.03, 1.0, gz * 0.16));
  vec3 Rl = reflect(V, Nl);
  for (int i = 0; i < 4; i++) {
    float l = max(dot(Rl, normalize(uLamps[i].xyz - vW)), 0.0);
    col += uLampCs[i] * (pow(l, 260.0) * brk * 1.6 + pow(l, 40.0) * 0.05) * uLampK * uLamps[i].w * (0.4 + 0.6 * deep);
  }
  // the water line: a soft dark seam, a breath of moonlight along the far bank
  float line = 1.0 - smoothstep(0.0, fw * 2.0 + 0.025, abs(edge - 0.98));
  col = mix(col, mix(mix(uWater, uInk, 0.5), uMoonC, uDark * smoothstep(0.2, -0.6, along) * 0.5), line * 0.14);
  // beyond it: damp sand drying into the raked garden
  float damp = (1.0 - smoothstep(1.0, ${ge.toFixed(2)} - 0.04, edge + (n2(p * 4.0) - 0.5) * 0.08)) * (1.0 - wet);
  vec3 sand = mix(uSand, mix(uWater, uInk, 0.3), 0.2 + 0.15 * uDark);
  col = mix(sand, col, wet);
  col += (h21(gl_FragCoord.xy) - 0.5) * uGrain;
  // shallow water lets the raked sand show through: the shore has no hard edge
  gl_FragColor = vec4(haze(col, vW), max(wet * mix(0.6, 1.0, smoothstep(0.0, 0.22, 1.0 - edge)), damp * 0.65));
  #include <colorspace_fragment>
}`,ve=`
${E}
uniform vec3 uInk, uFogC, uMoonC;
uniform float uDepth, uSeed, uBase, uAmp, uRimK, uK;
varying vec2 vUv;
float ridged(float x, float s) { return 1.0 - abs(n2(vec2(x, s)) * 2.0 - 1.0); }
void main() {
  float x = vUv.x * 46.0;
  float r = uBase + uAmp * (0.6 * pow(ridged(x * 0.32, uSeed), 2.2) + 0.28 * ridged(x * 0.95 + 3.0, uSeed + 1.0) + 0.12 * n2(vec2(x * 3.4, uSeed + 2.0)));
  float y = vUv.y;
  float fw = fwidth(y) * 1.2;
  float edge = r - y + (n2(vec2(x * 14.0, y * 40.0)) - 0.5) * 0.006;
  float inside = smoothstep(-fw, fw, edge);
  // dense on the ridge, thinning into mist toward the foot, gone below the base line
  float t = clamp(edge / (uAmp * 0.9 + 0.03), 0.0, 1.0);
  float body = 0.2 + 0.8 * (1.0 - t) * (1.0 - t);
  float grain = 0.82 + 0.36 * n2(vec2(x * 26.0, y * 90.0));
  float k = inside * uK * body * grain * smoothstep(uBase - 0.1, uBase + 0.05, y);
  vec3 col = mix(uInk, uFogC, uDepth * 0.45);
  float rim = (1.0 - smoothstep(0.0, fw * 2.5, edge)) * inside * uRimK;
  col = mix(col, uMoonC, rim);
  gl_FragColor = vec4(col, clamp(k + rim * 0.5, 0.0, 1.0));
  #include <colorspace_fragment>
}`,ye=`
uniform vec2 uSize;
varying vec2 vUv;
varying vec3 vW;
void main() {
  vUv = uv;
  vW = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
}`,be=`
${E}
uniform vec3 uMoonC, uRimC, uFogC;
uniform float uDisc, uHalo, uTime;
varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  float d = length(p);
  float fw = fwidth(d);
  float disc = 1.0 - smoothstep(uDisc - fw, uDisc + fw, d);
  float halo = exp(-pow(max(d - uDisc * 0.8, 0.0) / (uDisc * 1.6), 1.2)) * uHalo * (1.0 - disc);
  float maria = smoothstep(0.52, 0.72, fbm2(p / uDisc * 1.7 + 4.0)) * 0.13;
  vec3 col = uMoonC * (1.0 - maria);
  col = mix(col, uRimC, (1.0 - smoothstep(0.0, fw * 2.5, abs(d - uDisc))) * 0.5);
  // a breath of cloud drawn across the lower disc
  float cl = smoothstep(0.5, 0.78, fbm2(vec2(p.x * 2.6 + uTime * 0.01, p.y * 15.0) + 7.0)) * (1.0 - smoothstep(0.0, uDisc * 0.5, abs(p.y + uDisc * 0.35)));
  col = mix(col, uFogC, cl * 0.75);
  float a = max(disc * (1.0 - cl * 0.5), halo);
  gl_FragColor = vec4(mix(uMoonC, col, disc), a);
  #include <colorspace_fragment>
}`,xe=`
uniform vec3 uC;
uniform float uK;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = uK * exp(-d * d * 5.0) * (1.0 - smoothstep(0.8, 1.0, d));
  gl_FragColor = vec4(uC, a);
  #include <colorspace_fragment>
}`,Se=`
${E}
uniform vec3 uMistC;
uniform float uK, uSeed, uTime;
varying vec2 vUv;
void main() {
  float band = smoothstep(0.0, 0.42, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y)) * smoothstep(0.0, 0.3, vUv.x) * (1.0 - smoothstep(0.7, 1.0, vUv.x));
  float n = fbm2(vec2(vUv.x * 3.2 + uSeed + uTime * 0.02, vUv.y * 2.4 + uSeed * 0.3));
  gl_FragColor = vec4(uMistC, band * smoothstep(0.28, 0.72, n) * uK);
  #include <colorspace_fragment>
}`,O=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function k(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=(e,t,n)=>O(r+e,i+t,a+n),p=(e,t,n)=>e+(t-e)*n;return p(p(p(f(0,0,0),f(1,0,0),l),p(f(0,1,0),f(1,1,0),l),u),p(p(f(0,0,1),f(1,0,1),l),p(f(0,1,1),f(1,1,1),l),u),d)}var Ce=new Map;function A(e,t){let n=Ce.get(e*1e3+t);if(!n){let r=new m(1,e,t);r.deleteAttribute(`uv`),r.deleteAttribute(`normal`),n=T(r),r.dispose(),Ce.set(e*1e3+t,n)}return n.clone()}function we(e,t,n,i,a=4){let o=r(e),s=A(26,16),c=[o()*40,o()*40,o()*40],l=Array.from({length:a},()=>{let e=o()*Math.PI*2,t=new y(Math.cos(e),.15+o()*.9,Math.sin(e)).normalize();return[t.x,t.y,t.z,.66+o()*.16]}),u=s.attributes.position,d=1/0,f=-1/0;for(let e=0;e<u.count;e++){let t=u.getX(e),n=u.getY(e),r=u.getZ(e),i=1+.45*(k(t*1.2+c[0],n*1.2+c[1],r*1.2+c[2])-.5)+.14*(k(t*3.4+c[1],n*3.4,r*3.4+c[0])-.5);t*=i,n*=i,r*=i;for(let[e,i,a,o]of l){let s=t*e+n*i+r*a-o;s>0&&(t-=e*s,n-=i*s,r-=a*s)}n=Math.max(n,-.3),u.setXYZ(e,t,n,r),d=Math.min(d,n),f=Math.max(f,n)}for(let e=0;e<u.count;e++)u.setXYZ(e,u.getX(e)*t/2,(u.getY(e)-d)/(f-d)*n,u.getZ(e)*i/2);return s.computeVertexNormals(),s}function Te(){let e=Math.PI/6,t=(t,n,r,i,a)=>{let o=new re(t,n,r,i,1,!1,e);return o.translate(0,a+r/2,0),o},n=new g(.5,.3,12,2,!1,e),r=n.attributes.position;for(let t=0;t<r.count;t++){let n=r.getX(t),i=r.getY(t),a=r.getZ(t);if(Math.hypot(n,a)<1e-4)continue;let o=(Math.round((Math.atan2(n,a)-e)/(Math.PI/6))%2+2)%2==1,s=o?Math.cos(Math.PI/6):1;r.setXYZ(t,n*s,i+(!o&&i<-.1?.07:0),a*s)}n.computeVertexNormals(),n.translate(0,1.285,0);let i=new m(.065,10,8);i.translate(0,1.47,0);let a=new g(.04,.1,8);a.translate(0,1.56,0);let o=[t(.3,.34,.12,6,0),t(.2,.26,.06,6,.12),t(.085,.1,.56,12,.18),t(.27,.22,.1,6,.74),t(.17,.17,.26,6,.84),t(.4,.38,.035,6,1.1),n,i,a],s=C(o);return o.forEach(e=>e.dispose()),s}function Ee(e,t,n,r=20,i=7){let a=new ne(e),o=new x(a,r,1,i,!1),s=o.attributes.position,c=new y;for(let e=0;e<=r;e++){let o=e/r;a.getPointAt(o,c);let l=t+(n-t)*o;for(let t=0;t<=i;t++){let n=e*(i+1)+t;s.setXYZ(n,c.x+(s.getX(n)-c.x)*l,c.y+(s.getY(n)-c.y)*l,c.z+(s.getZ(n)-c.z)*l)}}return o.computeVertexNormals(),o}function De(e){let t=new p;return t.moveTo(0,0),t.quadraticCurveTo(e*.13,e*.4,0,e),t.quadraticCurveTo(-e*.1,e*.4,0,0),new f(t,5)}var Oe=e=>e<=0?0:e>=1?1:e*e*(3-2*e);function ke(e,t,n,i,a){let o=r(e),s=5+Math.floor(o()*3),c=[];for(let e=0;e<=s;e++){let r=e===s,l=e/s*Math.PI*2+o()*.7,u=r?0:.2+o()*.16,d=t*(r?.56:.3+o()*.14),f=i*(r?.56:.32+o()*.14),p=n*(r?.8:.5+o()*.25),m=A(a?10:16,a?6:8),h=m.attributes.position.array,g=new Float32Array(h.length),ee=o()*50,te=6+Math.floor(o()*4);for(let e=0;e<h.length;e+=3){let t=h[e],n=h[e+1],i=h[e+2],a=Math.atan2(i,t),o=1+.3*(k(t*2.1+ee,n*2.1,i*2.1)-.5)+.16*(1-Math.abs(n))*Math.sin(a*te+ee+k(t*4,n*4+ee,i*4)*3);t*=o,i*=o,n=Math.max(n*o,-.3-.06*O(t*5,ee,i*5)),n<-.27&&(n-=.38*Oe((Math.hypot(t,i)-.55)/.45)*Math.abs(Math.sin(a*te*1.5+ee))**5),h[e]=t*d/2,h[e+1]=n*p/2,h[e+2]=i*f/2,g[e]=g[e+1]=g[e+2]=P(.12+.95*Oe((n+.3)/1.2)-(r?0:.08),0,1)}m.setAttribute(`color`,new v(g,3)),m.rotateZ(r?0:-Math.cos(l)*.18),m.rotateX(r?0:Math.sin(l)*.18),m.translate(Math.cos(l)*u*t,r?n*.28:-n*(.06+o()*.16),Math.sin(l)*u*i),c.push(m)}let l=C(c);return c.forEach(e=>e.dispose()),l.computeVertexNormals(),l}function j(e,t){let n=t.trim().match(/^#([0-9a-f]{6})([0-9a-f]{2})$|^#([0-9a-f]{3})([0-9a-f])$/i);if(n)return e.setStyle(`#${n[1]??n[3]}`,o),n[2]?parseInt(n[2],16)/255:parseInt(n[4],16)/15;let r=t.match(/rgba?\(([^)]+)\)/);if(!r)return e.setStyle(t||`#888`,o),1;let[i,a,s,c=`1`]=r[1].split(/[\s,/]+/).filter(Boolean);return e.setRGB(i/255,a/255,s/255,o),+c}var M=()=>new h,N=()=>[M(),M(),M()];function Ae(){let e={paper:M(),sand:M(),wash:M(),moon:M(),moonRim:M(),lantern:M(),water:M(),sky:M(),umbra:M(),mist:M(),rake:M(),rakeHi:M(),tones:{rock:N(),step:N(),moss:N(),pine:N(),bark:N(),bamboo:N()},rakeA:.15,rakeHiA:.7,mistA:.8,dark:!1};return{P:e,read:()=>{let t=getComputedStyle(document.documentElement),n=e=>t.getPropertyValue(e).trim(),r=e.dark=document.documentElement.dataset.theme===`dark`,i=M(),a=e=>(j(i,n(e)),i.clone());j(e.paper,n(`--paper`)),j(e.wash,n(`--wash`)),j(e.moon,n(`--moon`)),j(e.moonRim,n(`--moon-rim`)),j(e.lantern,n(`--lantern`)),j(e.water,n(`--water`)),j(e.umbra,n(`--umbra`)),e.mistA=j(e.mist,n(`--mist`))*(r?2.6:.95)*(parseFloat(n(`--mist-a`))||.5),e.rakeA=j(e.rake,n(`--rake`)),e.rakeHiA=j(e.rakeHi,n(`--rake-hi`)),r&&(e.rakeHi.copy(e.mist),e.rakeHiA*=.8),e.sand.copy(a(`--paper-2`)).lerp(e.mist,r?.05:0).lerp(e.paper,r?0:.6),e.sky.copy(e.paper).lerp(e.mist,r?.24:.7);let o=e.tones,s=(e,t,n,r)=>(o[e][0].copy(a(t)),o[e][1].copy(a(n)),o[e][2].copy(a(r)));s(`rock`,`--rock-lo`,`--rock-mid`,`--rock-hi`),s(`step`,`--step-lo`,`--step-mid`,`--step-hi`),s(`moss`,`--moss-b`,`--moss-a`,`--moss-c`),s(`bamboo`,`--moss-b`,`--moss-a`,`--moss-c`);let c=a(`--moss-b`),l=a(`--moss-a`),u=a(`--rock-lo`);o.pine[0].copy(e.wash).lerp(c,r?.55:.3),o.pine[1].copy(c).lerp(e.wash,r?0:.25),o.pine[2].copy(l),o.bark[0].copy(e.wash).lerp(u,r?.4:.15),o.bark[1].copy(e.wash).lerp(u,.55),o.bark[2].copy(u),r&&o.bamboo.forEach(t=>t.lerp(e.paper,.25))}}}var P=(e,t,n)=>Math.max(t,Math.min(n,e));function F(o,f,p,m){let g=o.quality===`low`,v=p.view??{},b=v.yawRange??[-.75,.75],x=v.pitchRange??[.08,.72],S=v.zoomRange??[.65,1.35],ce=v.fit??[6.6,3],w=new y(...v.target??[0,1,0]),T=!g&&!o.reduced,E=p.sway!==!1&&T,D=(p.idle??10)*1e3,le=0,ue=ie(),O=n(`div`,{class:`p2s3`,tabindex:`0`,role:`group`,"aria-label":p.label});p.hint&&O.setAttribute(`aria-description`,p.hint);let k=n(`div`,{class:`p2s3-labels`}),Ce=n(`div`,{class:`p2s3-hits`});O.append(k,Ce),f.append(O);let{P:A,read:Oe}=Ae(),M=new u,N={OCT:g?2:4},F={uTime:{value:0},uKey:{value:new y(-.66,.62,.42).normalize()},uMoonDir:{value:new y(.25,.16,-.95).normalize()},uMoonC:{value:A.moon},uInk:{value:A.wash},uFogC:{value:A.paper},uFog:{value:new _(12,46)},uMist:{value:new _(1.2,.55)},uLampC:{value:A.lantern},uLamps:{value:Array.from({length:4},()=>new te)},uLampCs:{value:Array.from({length:4},()=>A.lantern)},uLampK:{value:0},uGrain:{value:.03},uMossLo:{value:A.tones.moss[0]},uMossMid:{value:A.tones.moss[1]},uMossHi:{value:A.tones.moss[2]}},Me={uCast:{value:Array.from({length:24},()=>new te)},uCastN:{value:0}},Ne=r(17),Pe=new a({vertexShader:pe,fragmentShader:me,defines:N,side:1,uniforms:{...F,uW:{value:g?.002:.0017}}}),I=[],Fe=[],Ie=[],Le=null,L=[],Re=()=>{Oe(),F.uGrain.value=A.dark?.022:.03,F.uLampK.value=A.dark?.9:.35,L.forEach(e=>e())},ze=(e,t)=>{if(!e)return t.copy(A.lantern);let n=getComputedStyle(document.documentElement),r=(e,t)=>(j(t,e.startsWith(`--`)?n.getPropertyValue(e).trim():e),t);return typeof e==`string`?r(e,t):r(e[0],t).lerp(r(e[1],new h),e[2]??.5)};Re();let Be=e(()=>{Re(),Y?.render()}),R=(e,t={})=>{let[n,r,i]=A.tones[e],o=new a({vertexShader:de,fragmentShader:fe,defines:N,side:t.double?2:0,vertexColors:!!t.ao,uniforms:{...F,uLo:{value:n},uMid:{value:r},uHi:{value:i},uMossK:{value:t.moss??0},uHot:{value:0},uSeed:{value:Ne()*20},uRim:{value:0},uEdge:{value:t.edge??1}}}),s=t.rim??1;return L.push(()=>void(o.uniforms.uRim.value=s*(A.dark?.85:.3))),o.uniforms.uRim.value=s*(A.dark?.85:.3),o},z=(e,t,n={})=>{let r=new s(e,t);if(n.at&&r.position.set(...n.at),n.outline!==!1){let t=new s(e,Pe);t.raycast=()=>{},r.add(t)}return n.cast&&I.push(r),(n.parent??M).add(r),r},Ve=(e,t=0)=>{let n=new u;return e&&n.position.set(e[0],0,e[1]),n.rotation.y=t,M.add(n),n},He=(e={})=>{let t=e.seed??1,n=Ve(e.at,e.rotY??t*1.7),r=e.w??1,i=e.h??.8,a=z(we(t,r,i,e.d??r*.8),R(e.tone??`rock`,{moss:e.moss??.5}),{parent:n});return a.position.y=-i*.06,I.push(n),e.ring!==!1&&Fe.push(n),n},Ue=(e,t,n,i={})=>{let a=new u;M.add(a);let o=r(i.seed??5),s=i.size??.7,c=i.bend??.25;for(let r=0;r<n;r++){let l=n>1?r/(n-1):0,u=-(t[1]-e[1]),d=t[0]-e[0],f=Math.sin(l*Math.PI)*c+(o()-.5)*.12,p=e[0]+(t[0]-e[0])*l+u*f*.3,m=e[1]+(t[1]-e[1])*l+d*f*.3,h=s*(.85+o()*.35),g=z(we((i.seed??5)*31+r,h,s*.16,h*(.7+o()*.2),2),R(`step`,{moss:.25}),{parent:a,at:[p,-.01,m]});g.rotation.y=o()*Math.PI,I.push(g)}return a},We=(e,t,n=`lantern`,r=1)=>{let o=new a({vertexShader:ye,fragmentShader:xe,transparent:!0,depthWrite:!1,uniforms:{uSize:{value:new _(t,t)},uC:{value:n===`moon`?A.moon:n===`lantern`?A.lantern:n},uK:{value:r}}}),c=r;L.push(()=>void(o.uniforms.uK.value=c*(A.dark?1:.55))),o.uniforms.uK.value=c*(A.dark?1:.55);let l=new s(new i(1,1),o);return l.position.set(...e),l.renderOrder=4,l.raycast=()=>{},M.add(l),l},Ge=()=>{for(let e=0;e<4;e++){let t=Ie[e],n=F.uLamps.value[e];t?(t.obj.getWorldPosition(J),n.set(J.x,J.y,J.z,t.k)):n.w=0}},Ke=(e,t={})=>{let n=new l;n.position.set(...e),(t.parent??M).add(n);let r=new h;ze(t.tint,r),L.push(()=>void ze(t.tint,r));let i=Ie.length;i<4&&(F.uLampCs.value[i]=r);let a=t.halo===0?null:We(e,t.halo??1.5,r,.85);a&&(t.parent??M).add(a);let o=()=>a&&(a.material.uniforms.uK.value=.85*s.k*(A.dark?1:.55));L.push(o);let s={obj:n,color:r,k:t.k??1,fx:[],set(e){s.k=P(e,0,1),o(),s.fx.forEach(e=>e()),Y&&(Ge(),Y.render())}};return o(),Ie.push(s),s},qe=(e={})=>{let t=Ve(e.at,e.rotY??.35),n=(e.h??1.5)/1.55;if(t.scale.setScalar(n),z(Te(),R(`rock`,{moss:.35}),{parent:t}),e.lit!==!1){let n=Ke([0,.98,0],{tint:e.tint,k:typeof e.lit==`number`?e.lit:1,parent:t}),r=new c,a=()=>void r.color.copy(A.tones.rock[0]).lerp(n.color,.15+.85*n.k);a(),L.push(a),n.fx.push(a);let o=new i(.13,.15);for(let e of[.148,-.148]){let n=new s(o,r);n.position.set(0,.98,e),e<0&&(n.rotation.y=Math.PI),t.add(n)}t.lamp=n}return I.push(t),Fe.push(t),t},Je=(e={})=>{let t=Ve(e.at),n=r(e.seed??3),i=e.n??5,a=e.h??3.4,o=[],s=[],c=De(.42),u=new l;for(let e=0;e<i;e++){let e=a*(.7+n()*.3),t=[new re(.036,.044,e,9,1)];t[0].translate(0,e/2,0);for(let r=.28+n()*.2;r<e-.1;r+=.36+n()*.08){let e=new re(.05,.047,.022,9);e.translate(0,r,0),t.push(e)}let r=C(t);t.forEach(e=>e.dispose()),u.position.set((n()-.5)*.9,0,(n()-.5)*.6),u.rotation.set((n()-.5)*.08,0,(n()-.5)*.12),u.scale.setScalar(1),u.updateMatrix(),r.applyMatrix4(u.matrix),o.push(r);let i=u.matrix.clone(),l=new y;for(let t=0;t<3;t++){l.set(0,e*(.55+t*.15+n()*.08),0).applyMatrix4(i);let r=3+Math.floor(n()*3),a=n()*Math.PI*2;for(let e=0;e<r;e++){let t=c.clone(),i=.7+n()*.5;u.position.copy(l),u.rotation.set(0,a+(e-r/2)*.5,-Math.PI*(.55+n()*.2)),u.scale.setScalar(i),u.updateMatrix(),t.applyMatrix4(u.matrix),s.push(t)}}}return c.dispose(),z(C(o),R(`bamboo`,{rim:1.2}),{parent:t}),z(C(s),R(`pine`,{double:!0,edge:.4}),{parent:t,outline:!1}),o.concat(s).forEach(e=>e.dispose()),I.push(t),t},Ye=(e={})=>{let t=Ve(e.at),n=r(e.seed??7),i=e.h??3,a=e.lean??1,o=(e,t,n)=>new y(e*i,t*i,n*i),s=[o(0,0,0),o(a*.12,.28,.02),o(-a*.04,.52,-.02),o(a*.26,.78,.03),o(a*.44,.97,0)],c=[Ee(s,i*.06,i*.022,26,8)],l=new ne(s),u=[[s[4].clone(),1.15]],d=new y;[.42,.58,.7,.84].forEach((e,t)=>{l.getPointAt(e,d);let r=t%2?-a:a,o=i*(.24+n()*.16)*(t?1:1.25),s=(n()-.5)*.9,f=d.clone().add(new y(r*o*Math.cos(s),o*(.06+n()*.16),o*Math.sin(s)*.8)),p=d.clone().lerp(f,.5).add(new y(0,-o*.12,0));c.push(Ee([d.clone(),p,f],i*.022,i*.008,10,6)),u.push([f,.75+n()*.35])});let f=u.map(([t,r],a)=>{let o=ke((e.seed??7)*13+a,i*.44*r,i*.15*r,i*.34*r,g);return o.rotateY(n()*Math.PI),o.translate(t.x,t.y+i*.02,t.z),o});return z(C(c),R(`bark`,{rim:1.2}),{parent:t}),z(C(f),R(`pine`,{rim:1.4,edge:1,ao:!0}),{parent:t}),c.concat(f).forEach(e=>e.dispose()),I.push(t),t},Xe=(e={})=>{let t=e.r??7,n=e.center??[0,0],r=new a({vertexShader:de,fragmentShader:he,defines:N,transparent:!0,uniforms:{...F,uSand:{value:A.sand},uRake:{value:A.rake},uRakeHi:{value:A.rakeHi},uShadowC:{value:A.umbra},uRakeA:{value:0},uRakeHiA:{value:0},uShadowK:{value:0},uR:{value:t},uCenter:{value:new _(...n)},uShDir:{value:new _},uShLen:{value:.9},uRings:{value:Array.from({length:8},()=>new te)},uRingN:{value:0},...Me}}),i=()=>{r.uniforms.uRakeA.value=A.rakeA*(A.dark?.7:1.2),r.uniforms.uRakeHiA.value=A.rakeHiA,r.uniforms.uShadowK.value=A.dark?.6:.34};i(),L.push(i),Le=r;let o=new s(new oe(t,72),r);return o.rotation.x=-Math.PI/2,o.position.set(n[0],0,n[1]),o.renderOrder=-5,o.raycast=()=>{},M.add(o),o},Ze=(e={})=>{let t=e.at??[1.5,-.5],n=e.r??[1.6,1.1],r=new a({vertexShader:de,fragmentShader:_e,defines:N,transparent:!0,uniforms:{...F,...Me,uWater:{value:A.water},uSky:{value:A.sky},uSand:{value:A.sand},uRoad:{value:1},uDark:{value:0},uC:{value:new _(...t)},uR:{value:new _(...n)}}}),i=()=>{r.uniforms.uRoad.value=A.dark?1:.8,r.uniforms.uDark.value=+!!A.dark};i(),L.push(i);let o=new s(new oe(1,64),r);return o.rotation.x=-Math.PI/2,o.scale.set(n[0]*ge,n[1]*ge,1),o.position.set(t[0],.012,t[1]),o.renderOrder=-4,o.raycast=()=>{},M.add(o),o},Qe=(e={})=>{let t=new u;M.add(t),e.moon&&F.uMoonDir.value.set(...e.moon).normalize();let n=e.seed??3,o=new a({vertexShader:ye,fragmentShader:be,defines:N,transparent:!0,depthWrite:!1,uniforms:{uSize:{value:new _(26,26)},uMoonC:{value:A.moon},uRimC:{value:A.moonRim},uFogC:{value:A.paper},uDisc:{value:.085},uHalo:{value:.6},uTime:F.uTime}}),c=()=>void(o.uniforms.uHalo.value=A.dark?.55:.75);c(),L.push(c);let l=new s(new i(1,1),o),d=F.uMoonDir.value;if(l.position.copy(d).multiplyScalar(80).add(w),l.renderOrder=-10,t.add(l),e.moonRise&&T){let t=Math.atan2(d.x,-d.z),n=Math.asin(d.y),r=-.05,i=0,a=e=>{d.set(Math.cos(e)*Math.sin(t),Math.sin(e),-Math.cos(e)*Math.cos(t)),l.position.copy(d).multiplyScalar(80).add(w)};a(r),Et(t=>(i=Math.min(1,i+t/e.moonRise),a(r+(n-r)*(1-(1-i)**3)),i<1))}[[24,0,.25,.12,.55],[32,.5,.24,.18,.36],[44,1,.23,.25,.24]].forEach(([e,r,i,o,c],l)=>{let u=new a({vertexShader:de,fragmentShader:ve,defines:N,transparent:!0,depthWrite:!1,side:1,uniforms:{uInk:{value:A.wash},uFogC:{value:A.paper},uMoonC:{value:A.moon},uDepth:{value:r},uSeed:{value:n*7+l*3},uBase:{value:i},uAmp:{value:o},uRimK:{value:0},uK:{value:c}}}),d=()=>{u.uniforms.uRimK.value=A.dark?.32*(1-r*.7):.12,u.uniforms.uK.value=c*(A.dark?1.45:1)};d(),L.push(d);let f=new s(new re(e,e,16,120,1,!0),u);f.position.set(w.x,6.8,w.z),f.renderOrder=-7-r*2,t.add(f)});let f=r(n+5),p=Math.round((e.mist??1)*(g?4:7));for(let e=0;e<p;e++){let e=(f()-.5)*2.2,n=7+f()*13,r=9+f()*12,o=new a({vertexShader:ye,fragmentShader:Se,defines:N,transparent:!0,depthWrite:!1,uniforms:{uSize:{value:new _(r,r*.16)},uMistC:{value:A.mist},uK:{value:A.mistA},uSeed:{value:f()*30},uTime:F.uTime}});L.push(()=>void(o.uniforms.uK.value=A.mistA));let c=new s(new i(1,1),o);c.position.set(w.x+Math.sin(e)*n,.35+f()*1.1+n*.03,w.z-Math.cos(e)*n),c.renderOrder=6,t.add(c)}return t.traverse(e=>void(e.raycast=()=>{})),t},B=[],$e=(e,t,r)=>{let i=n(`button`,{class:`p2s3-hit`,type:`button`,"aria-label":t}),a={obj:e,btn:i,c:new y,r:1,mats:[],hot:0,want:0,focus:!1,x:-1,y:-1,z:-1};return i.addEventListener(`click`,r),i.addEventListener(`focus`,()=>(a.focus=!0,it())),i.addEventListener(`blur`,()=>(a.focus=!1,it())),e.userData.p2tap=r,Ce.append(i),B.push(a),i},et=new d,tt=new _,V=null,nt=(e,t)=>{if(!Y||!B.length)return null;V??=O.getBoundingClientRect(),tt.set((e-V.left)/V.width*2-1,-((t-V.top)/V.height)*2+1),et.setFromCamera(tt,Y.camera);let n=et.intersectObjects(B.map(e=>e.obj),!0)[0]?.object??null;for(;n&&!n.userData.p2tap;)n=n.parent;if(n)return n;let r=e-V.left,i=t-V.top,a=null,o=1/0;for(let e of B){if(e.x<0||!e.obj.visible)continue;let t=Math.hypot(r-e.x,i-e.y);t<=Math.max(22,e.z/2)&&t<o&&(a=e,o=t)}return a?.obj??null},rt=null;function it(){for(let e of B)e.want=e.focus||e.obj===rt?1:0;O.classList.toggle(`hot`,!!rt),Z()}let at=[],ot=(e,t,n)=>{t.classList.add(`p2s3-label`),k.append(t);let r=new ee().setFromObject(e),i=new y((r.min.x+r.max.x)/2,r.max.y,(r.min.z+r.max.z)/2).sub(e.getWorldPosition(new y));return n&&i.add(new y(...n)),at.push({obj:e,el:t,off:i,x:NaN,y:NaN,a:-1}),dt=!0,Y?.render(),t},H={yaw:v.yaw??0,pitch:v.pitch??.2,zoom:1},U={...H},W={...H},G={yaw:0,pitch:0},K={x:0,y:0,x0:NaN,y0:NaN},st=!1,q=null,ct=10,lt=0,ut=0,dt=!0,ft=new y(NaN,0,0),pt=new y,mt=()=>Math.tan((Y?.camera.fov??38)*Math.PI/360),ht=(e,t)=>{let n=e/t,r=mt(),i=r*n;ct=Math.max(ce[0]*(n<1?.56:1)/i,ce[1]/r),lt=n<1?.13:0,Y.camera.setViewOffset(e,t,0,-(v.shift??.12)*t,e,t),dt=!0},gt=()=>{let e=Y.camera,t=U.yaw+K.x+(E?Math.sin(ut*.23)*.035:0),n=U.pitch+lt+K.y+(E?Math.sin(ut*.17+1)*.012:0),r=ct*U.zoom;if(e.position.set(w.x+r*Math.cos(n)*Math.sin(t),w.y+r*Math.sin(n),w.z+r*Math.cos(n)*Math.cos(t)),e.lookAt(w),e.updateMatrixWorld(),!dt&&e.position.equals(ft)&&w.equals(pt))return;dt=!1,ft.copy(e.position),pt.copy(w);let i=Y.width,a=Y.height,o=a/2/mt();for(let t of B){J.copy(t.c).project(e);let n=Math.round((J.x+1)/2*i),r=Math.round((1-J.y)/2*a),s=Math.max(44,Math.round(t.r/e.position.distanceTo(t.c)*o*2));(n!==t.x||r!==t.y||s!==t.z)&&(t.x=n,t.y=r,s!==t.z&&(t.btn.style.width=t.btn.style.height=`${s}px`),t.z=s,t.btn.style.transform=`translate(${n-s/2}px,${r-s/2}px)`)}let s=F.uFog.value;for(let t of at){if(!t.el.isConnected)continue;J.setFromMatrixPosition(t.obj.matrixWorld).add(t.off);let n=J.distanceTo(e.position);J.applyMatrix4(e.matrixWorldInverse);let r=J.z>-e.near;J.applyMatrix4(e.projectionMatrix);let o=Math.round((J.x+1)/2*i),c=Math.round((1-J.y)/2*a),l=r?0:Math.round(P(1-(n-s.x)/(s.y-s.x)*1.5,0,1)*20)/20;(o!==t.x||c!==t.y||l!==t.a)&&(t.x=o,t.y=c,l!==t.a&&(t.el.style.opacity=String(l),t.el.style.visibility=l?``:`hidden`,t.a=l),t.el.style.transform=`translate(${o}px,${c}px) translate(-50%,-100%)`)}},J=new y,_t=()=>{Object.assign(U,H),G.yaw=G.pitch=0;for(let e of B)e.hot=e.want;vt()},vt=()=>{for(let e of B)for(let t of e.mats)t.uniforms.uHot.value=e.hot},yt=e=>e<.5?2*e*e:1-(-2*e+2)**2/2,bt=()=>{let e=q;q=null,e?.done()},xt=[],St=[],Ct=e=>{let t=!1;if(q){let n=q;n.u=Math.min(1,n.u+e/n.dur);let r=yt(n.u);H.yaw=U.yaw=n.yaw0+(n.yaw1-n.yaw0)*r,H.pitch=U.pitch=n.pitch0+(n.pitch1-n.pitch0)*r,w.lerpVectors(n.t0,n.t1,r),n.u>=1&&bt(),t=!0}else if(!Q&&(Math.abs(G.yaw)>.002||Math.abs(G.pitch)>.002)){H.yaw=P(H.yaw+G.yaw*e,b[0],b[1]),H.pitch=P(H.pitch+G.pitch*e,x[0],x[1]);let n=Math.exp(-e*4);G.yaw*=n,G.pitch*=n,t=!0}if(st&&!Q&&!q){let n=1-Math.exp(-e*1.6);H.yaw+=(W.yaw-H.yaw)*n,H.pitch+=(W.pitch-H.pitch)*n,Math.abs(W.yaw-H.yaw)+Math.abs(W.pitch-H.pitch)>.001?t=!0:t||(st=!1)}let n=1-Math.exp(-e*8);U.yaw+=(H.yaw-U.yaw)*n,U.pitch+=(H.pitch-U.pitch)*n,U.zoom+=(H.zoom-U.zoom)*n,t||=Math.abs(H.yaw-U.yaw)+Math.abs(H.pitch-U.pitch)+Math.abs(H.zoom-U.zoom)>2e-4;for(let t=xt.length-1;t>=0;t--)xt[t](e)||xt.splice(t,1);t||=xt.length>0;for(let e of B)e.hot+=(e.want-e.hot)*n,t||=Math.abs(e.want-e.hot)>.01;return vt(),t},wt=e=>{for(let t of St)t(F.uTime.value,e);gt()},Y=null,X=null;function Z(){Y&&(o.reduced||!X?(_t(),Y.render()):X.start())}let Tt=()=>{T&&(le=performance.now()+D,X?.start())},Et=e=>{if(o.reduced){for(let t=0;t<2e3&&e(.05);t++);return Z()}xt.push(e),X?.start()},Dt=(e,t,n,r=1.2)=>{bt();let i=P(t,b[0],b[1]),a=P(n,x[0],x[1]),s=e?new y(...e):w.clone();if(W.yaw=i,W.pitch=a,st=!1,G.yaw=G.pitch=0,!Y||!X||o.reduced)return H.yaw=U.yaw=i,H.pitch=U.pitch=a,w.copy(s),Z(),Promise.resolve();let c=X;return new Promise(e=>{q={yaw0:U.yaw,pitch0:U.pitch,yaw1:i,pitch1:a,t0:w.clone(),t1:s,u:0,dur:Math.max(.05,r),done:e},c.start()})},Q=null,$=new Map,Ot=null,kt=()=>{let e=$.values(),t=e.next().value,n=e.next().value;return Math.max(1,Math.hypot(t.x-n.x,t.y-n.y))},At=!1,jt=e=>{if(e.button!==0||e.target.closest(`button, a, input, textarea, select, [contenteditable], [role="slider"]`))return;if(Tt(),bt(),st=!1,O.setPointerCapture(e.pointerId),$.set(e.pointerId,{x:e.clientX,y:e.clientY}),$.size>=2){$.size===2&&(Ot={d:kt(),z:H.zoom}),Q=null,O.classList.remove(`grabbing`);return}V=O.getBoundingClientRect(),Q={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),moved:!1},G.yaw=G.pitch=0;let t=window.DeviceOrientationEvent;p.gyro&&!At&&t?.requestPermission&&(At=!0,t.requestPermission().catch(()=>{}))},Mt=e=>{let t=$.get(e.pointerId);if(t&&(t.x=e.clientX,t.y=e.clientY),Ot){$.size===2&&(H.zoom=P(Ot.z*Ot.d/kt(),S[0],S[1]),Z());return}if(!Q||e.pointerId!==Q.id){if(e.pointerType!==`mouse`||Q)return;Tt();let t=nt(e.clientX,e.clientY);t!==rt&&(rt=t,it());return}if(Tt(),!Q.moved){if(Math.hypot(e.clientX-Q.sx,e.clientY-Q.sy)<5)return;Q.moved=!0,O.classList.add(`grabbing`);try{O.setPointerCapture(e.pointerId)}catch{}}let n=performance.now(),r=Math.max(8,n-Q.t)/1e3,i=-(e.clientX-Q.x)*.0065,a=(e.clientY-Q.y)*.004;H.yaw=P(H.yaw+i,b[0],b[1]),H.pitch=P(H.pitch+a,x[0],x[1]),G.yaw=G.yaw*.4+i/r*.6,G.pitch=G.pitch*.4+a/r*.6,Q.x=e.clientX,Q.y=e.clientY,Q.t=n,Z()},Nt=e=>{if($.delete(e.pointerId),O.hasPointerCapture(e.pointerId)&&O.releasePointerCapture(e.pointerId),Ot){$.size<2&&(Ot=null);return}if(!Q||e.pointerId!==Q.id)return;let t=e.type!==`pointerup`,n=!t&&!Q.moved;(t||performance.now()-Q.t>90)&&(G.yaw=G.pitch=0),Q=null,O.classList.remove(`grabbing`),n&&nt(e.clientX,e.clientY)?.userData.p2tap?.(),v.home&&!q&&(st=!0,o.reduced&&(H.yaw=W.yaw,H.pitch=W.pitch,st=!1)),Z()},Pt=()=>{rt&&(rt=null,it())},Ft=e=>{let t=e.key;if(t===`ArrowLeft`||t===`ArrowRight`)H.yaw=P(H.yaw+(t===`ArrowLeft`?.14:-.14),b[0],b[1]);else if(t===`ArrowUp`||t===`ArrowDown`)H.pitch=P(H.pitch+(t===`ArrowUp`?.06:-.06),x[0],x[1]);else if(t===`+`||t===`=`||t===`-`||t===`_`)H.zoom=P(H.zoom*(t===`-`||t===`_`?1.1:.9),S[0],S[1]);else return;e.preventDefault(),bt(),Tt(),Z()},It=e=>{e.preventDefault(),Tt();let t=e.deltaY*(e.deltaMode===1?16:1);H.zoom=P(H.zoom*Math.exp(t*(e.ctrlKey?.01:.0012)),S[0],S[1]),Z()},Lt=e=>{e.gamma!=null&&e.beta!=null&&(Number.isNaN(K.x0)&&(K.x0=e.gamma,K.y0=e.beta),K.x=P((e.gamma-K.x0)/25,-1,1)*-.18,K.y=P((e.beta-K.y0)/25,-1,1)*.08,Z())},Rt=()=>{},zt=new Promise(e=>Rt=e),Bt=null,Vt=null,Ht={root:M,low:g,ink:R,mesh:z,rock:He,stones:Ue,toro:qe,lamp:Ke,bamboo:Je,pine:Ye,ground:Xe,pond:Ze,backdrop:Qe,glow:We,tappable:$e,label:ot,pick:nt,fly:Dt,animate:Et,uniforms:F,get stage(){return Y},get live(){return T&&performance.now()<le},turn(e,t){H.yaw=P(e,b[0],b[1]),t!=null&&(H.pitch=P(t,x[0],x[1])),Z()},dolly(e){H.zoom=P(e,S[0],S[1]),Z()},onFrame:e=>void St.push(e),render(){dt=!0,Y?.render()}};function*Ut(){let e=m(Ht);e&&(yield*{[Symbol.iterator]:()=>e}),yield,M.updateMatrixWorld(!0);let n=new ee,r=new y,i=new y;Ge();let a=F.uKey.value,s=Me.uCast.value,c=Math.min(s.length,I.length);for(let e=0;e<c;e++)n.setFromObject(I[e]).getSize(r),n.getCenter(i),s[e].set(i.x,i.z,Math.max(.08,Math.min(r.x,r.z)*.5),r.y);if(Me.uCastN.value=c,Le){let e=Le.uniforms;e.uShDir.value.set(-a.x,-a.z).normalize(),e.uShLen.value=Math.min(2.2,Math.sqrt(1-a.y*a.y)/Math.max(.2,a.y))*.75;let t=e.uRings.value,o=Math.min(t.length,Fe.length);for(let e=0;e<o;e++)n.setFromObject(Fe[e]).getSize(r),n.getCenter(i),t[e].set(i.x,i.z,Math.max(r.x,r.z)*.5+.06,.7);e.uRingN.value=o}for(let e of B)n.setFromObject(e.obj),n.getCenter(e.c),e.r=n.getSize(r).length()*.42,e.obj.traverse(t=>{let n=t.material;n?.uniforms?.uHot&&e.mats.push(n)});if(yield,Y=ae(O,{fov:p.fov??38,animate:!1,dpr:p.dpr??[1.5,1.1]}),ue(),!Y)return O.removeAttribute(`tabindex`),O.removeAttribute(`role`),Ce.hidden=k.hidden=!0,Vt=p.fallback?p.fallback(O):je(o,O,p.label),Rt(null);let l=Y;l.canvas.setAttribute(`aria-hidden`,`true`),O.insertBefore(l.canvas,k),l.scene.add(M),ht(l.width,l.height),l.onResize((e,t)=>{ht(e,t),V=null;for(let e of B)e.x=-1}),l.onFrame((e,t)=>wt(t)),X=t(O,(e,t)=>{ut=e,t>0&&(F.uTime.value=e);let n=Ct(t);return wt(t),l.renderer.info.render.frame?l.renderer.render(l.scene,l.camera):l.render(),n||T&&performance.now()<le}),O.addEventListener(`pointerdown`,jt),O.addEventListener(`pointermove`,Mt),O.addEventListener(`pointerup`,Nt),O.addEventListener(`pointercancel`,Nt),O.addEventListener(`lostpointercapture`,Nt),O.addEventListener(`pointerleave`,Pt),O.addEventListener(`keydown`,Ft),O.addEventListener(`wheel`,It,{passive:!1}),p.gyro&&!o.reduced&&addEventListener(`deviceorientation`,Lt),l.render(),T&&(le=performance.now()+D),(T||xt.length||q)&&X.start(),Rt(Ht)}let Wt=requestAnimationFrame(()=>void(Bt=se(Ut(),{sync:o.reduced,budget:6}))),Gt=!1,Kt=()=>{Gt||(Gt=!0,ue(),cancelAnimationFrame(Wt),Bt?.cancel(),Be(),X?.dispose(),bt(),removeEventListener(`deviceorientation`,Lt),Vt?.(),Y?Y.dispose():M.traverse(e=>{e.geometry?.dispose()}),Pe.dispose(),O.remove(),Rt(null))};return o.onCleanup(Kt),{ready:zt,dispose:Kt}}function je(e,t,n){return ce(e,t,{...S(),label:n}).dispose}export{T as i,F as n,C as r,le as t};