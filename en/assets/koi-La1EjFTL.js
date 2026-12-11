import{n as e,o as t}from"./prefs-B4ZtbJc3.js";import{J as n,K as r}from"./index-CH26OG_e.js";import{J as i,N as a,S as o,Z as s,d as c,it as l,k as u,o as d,rt as f,s as p,x as m}from"./three-stage-Jy32xHaA.js";var h=`
float h3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float n3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`,g=e=>Math.round(e*10)/10;function _(e,t=12){let n=[];for(let r=0;r<e.length-1;r++){let i=e[Math.max(0,r-1)],a=e[r],o=e[r+1],s=e[Math.min(e.length-1,r+2)];for(let e=0;e<t;e++){let r=e/t,c=r*r,l=c*r,u=(e,t,n,i)=>.5*(2*t+(-e+n)*r+(2*e-5*t+4*n-i)*c+(-e+3*t-3*n+i)*l);n.push([u(i[0],a[0],o[0],s[0]),u(i[1],a[1],o[1],s[1])])}}return n.push(e[e.length-1]),n}function v(e,t,n=0){let r=[],i=[],a=e.length;for(let o=0;o<a;o++){let s=o/(a-1),c=e[Math.max(0,o-1)],l=e[Math.min(a-1,o+1)],u=l[0]-c[0],d=l[1]-c[1],f=Math.hypot(u,d)||1,p=Math.min(1,s/.06)**.6*(1-.82*Math.max(0,(s-.55)/.45)**1.4),m=t/2*p*(.86+.14*Math.sin(s*23+n)*Math.sin(s*7+n*2));r.push([e[o][0]-d/f*m,e[o][1]+u/f*m]),i.push([e[o][0]+d/f*m,e[o][1]-u/f*m])}let o=e=>`${g(e[0])} ${g(e[1])}`;return`M${r.map(o).join(`L`)}L${i.reverse().map(o).join(`L`)}Z`}function y(e){let t=e.clientWidth,n=e.clientHeight;return t<n*1.05?`tall`:n<330?`short`:`wide`}function b(e,t){e.classList.add(`is-static`),e.append(n(`svg`,{class:`t9-fallback`,viewBox:`0 0 320 200`,role:`img`,"aria-label":t},n(`ellipse`,{class:`fb-sh`,cx:160,cy:168,rx:110,ry:12}),n(`path`,{class:`fb-body`,d:`M250 96c-10-26-60-38-118-30-34 5-62 16-80 30l-30-22c4 16 4 34 0 50l30-20c20 14 50 22 84 24 54 3 104-6 114-32z`}),n(`path`,{class:`fb-red`,d:`M232 80c-16-10-44-12-62-6 10 10 34 14 62 6zM150 70c-18-2-40 2-52 10 16 6 38 4 52-10z`}),n(`circle`,{class:`fb-eye`,cx:236,cy:92,r:3})),r(`p`,{class:`visually-hidden`},t))}function x(e,t,n){}var S=1.1,C=1.72,w=-.6199999999999999,T=.68,E=2.4,D=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},O=(e,t,n)=>e+(t-e)*n,k=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};function A(e){return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var j=(e,t,n)=>{let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,1440662683)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function M(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=(e,t,n)=>j(r+e,i+t,a+n),p=O(f(0,0,0),f(1,0,0),l),m=O(f(0,1,0),f(1,1,0),l),h=O(f(0,0,1),f(1,0,1),l),g=O(f(0,1,1),f(1,1,1),l);return O(O(p,m,u),O(h,g,u),d)}var N=(.6/1.45)**.6*.5862068965517242**.85,P=.13;function F(e){return e**.6*(1-e)**.85/N*.87+P*D(.5,1,e)}var I=e=>.035*Math.sin(Math.PI*e)-.01;function L(e,t){let n=F(e),r=Math.cos(t),i=Math.sin(t),a=Math.sign(r)*Math.abs(r)**.85,o=Math.sign(i)*Math.abs(i)**.9;return[S-e*C,I(e)+o*n*(i>0?.33:.26),a*n*.285]}function R(e,t){return k([+(e<.04),t[1]-I(e),t[2]])}function z(e,t,n=1){let r=(M(e[0]*2.6+4,e[1]*2.6,e[2]*2.6)-.5)*.17+(M(e[0]*6.5,e[1]*6.5+9,e[2]*6.5)-.5)*.05;return[t[0]*r*n,t[1]*r*n,t[2]*r*n]}function B(e,t,n){let r=Math.min(1.3,Math.max(0,(S-e)/E));return t*.17*(.1+r*r)*Math.sin(n-r*5.2)}function V(e){return e<=1?[S-e*C,I(e),0]:[w-(e-1)*(T/.35),I(1),0]}var H=()=>({pos:[],uv:[],au:[],raw:[],part:[],idx:[]});function U(e,t=!0){let n=new p;return n.setAttribute(`position`,new m(e.pos,3)),n.setAttribute(`uv`,new m(e.uv,2)),n.setAttribute(`aU`,new m(e.au,1)),n.setAttribute(`aRaw`,new m(e.raw,3)),n.setAttribute(`aPart`,new m(e.part,1)),e.idx.length&&n.setIndex(e.idx),t&&n.computeVertexNormals(),n}function W(e,t){let n=H();for(let r=0;r<=e;r++){let i=(r/e)**1.45;for(let e=0;e<=t;e++){let r=L(i,-Math.PI/2+e/t*Math.PI*2);n.pos.push(...r),n.uv.push(i,e/t),n.au.push(i),n.raw.push(...z(r,R(i,r))),n.part.push(0)}}for(let r=0;r<e;r++)for(let e=0;e<t;e++){let i=r*(t+1)+e,a=i+t+1;n.idx.push(i,i+1,a,a,i+1,a+1)}let r=n.pos.length/3,i=L(1,0);n.pos.push(w,I(1),0),n.uv.push(1,.5),n.au.push(1),n.raw.push(...z(i,[-1,0,0],.3)),n.part.push(0);let a=e*(t+1);for(let e=0;e<t;e++)n.idx.push(r,a+e,a+e+1);return n}function G(){let e=H();for(let t of[1,-1]){let n=L(.075,t>0?.42:Math.PI-.42),r=R(.075,n),i=[n[0]+r[0]*.004,n[1]+r[1]*.004,n[2]+r[2]*.004],a=new s(.03,12,8),o=e.pos.length/3,c=a.attributes.position;for(let t=0;t<c.count;t++)e.pos.push(i[0]+c.getX(t),i[1]+c.getY(t)*.9,i[2]+c.getZ(t)*.7),e.uv.push(0,0),e.au.push(.075),e.raw.push(0,0,0),e.part.push(2);let l=a.index;for(let t=0;t<l.count;t++)e.idx.push(o+l.getX(t));a.dispose()}return e}function K(e,t,n,r,i){let a=e.pos.length/3;for(let a=0;a<=n;a++)for(let o=0;o<=r;o++){let s=a/n,c=o/r,l=t(s,c);e.pos.push(...l),e.uv.push(s,c),e.au.push(i(s));let u=M(l[0]*5,l[1]*5,l[2]*5)-.5;e.raw.push(0,u*.05*s,u*.07*s),e.part.push(1)}for(let t=0;t<n;t++)for(let n=0;n<r;n++){let i=a+t*(r+1)+n,o=i+r+1;e.idx.push(i,o,i+1,i+1,o,o+1)}}function q(e){let t=H(),n=e?6:10,r=e?10:18,i=(e,t,n,r,i,a)=>(o,s)=>{let c=k([O(t[0],n[0],s),O(t[1],n[1],s),O(t[2],n[2],s)]),l=r(s)*o;return[e[0]+i[0]*s+c[0]*l,e[1]+i[1]*s+c[1]*l-a*o*o,e[2]+i[2]*s+c[2]*l]};for(let e of[1,-1])K(t,i(L(.24,e>0?-.62:Math.PI+.62),[.2,-.14,e],[-1,-.16,e*.35],e=>.34*(.68+.32*Math.sin(Math.PI*e)),[-.1,0,0],.05),n,r,()=>.24),K(t,i(L(.56,e>0?-1.12:Math.PI+1.12),[-.15,-1,e*.55],[-1,-.45,e*.25],e=>.17*(.75+.25*Math.sin(Math.PI*e)),[-.06,0,0],.02),n-2,r-6,()=>.56);let a=L(.79,-Math.PI/2);return K(t,i([a[0],a[1]+.01,a[2]],[-.25,-1,0],[-1,-.35,0],e=>.12*(.7+.3*Math.sin(Math.PI*e)),[-.06,0,0],0),n-3,r-8,()=>.79),K(t,(e,t)=>{let n=L(O(.3,.68,t),Math.PI/2),r=.16*D(0,.14,t)*(1-.6*t)*(1-.6*D(.85,1,t))+.008,i=k([-.5,1,0]);return[n[0]+i[0]*r*e,n[1]-.012+i[1]*r*e,n[2]]},n-4,r+6,()=>.48),K(t,(e,t)=>{let n=O(.78,-.72,t),r=T*(.58+.42*Math.abs(2*t-1)**.75),i=1+.15*e;return[-.5899999999999999-Math.cos(n)*r*e,I(1)+(.5-t)*.06+Math.sin(n)*r*e*i,0]},n+2,r+4,e=>1+.35*e),t}function J(e,t,n){let r=new p;return r.setAttribute(`position`,new m(e,3)),r.setAttribute(`aU`,new m(t,1)),r.setAttribute(`aRaw`,new m(n,3)),r}function Y(e){let t=[],n=[],r=[],i=(e,i)=>(t.push(...e),n.push(i),r.push(0,0,0)),a=(e,t)=>{let n=L(e,t),r=R(e,n);return[n[0]+r[0]*.007,n[1]+r[1]*.007,n[2]+r[2]*.007]},o=e?11:16,s=e?20:28;for(let e=1;e<=o;e++){let t=(e/o)**1.3;for(let e=0;e<s;e++)i(a(t,e/s*Math.PI*2),t),i(a(t,(e+1)/s*Math.PI*2),t)}let c=e?10:14;for(let e=0;e<c;e++){let t=e/c*Math.PI*2;for(let e=0;e<40;e++){let n=(e/40)**1.3,r=((e+1)/40)**1.3;i(a(n,t),n),i(a(r,t),r)}}let l=(e,t)=>{let n=O(.78,-.72,t),r=T*(.58+.42*Math.abs(2*t-1)**.75);return[-.5899999999999999-Math.cos(n)*r*e,I(1)+(.5-t)*.06+Math.sin(n)*r*e*(1+.15*e),.004]};for(let e=0;e<=6;e++)for(let t=0;t<8;t++)i(l(t/8,e/6),1+.35*t/8),i(l((t+1)/8,e/6),1+.35*(t+1)/8);for(let e of[.5,1])for(let t=0;t<12;t++)i(l(e,t/12),1+.35*e),i(l(e,(t+1)/12),1+.35*e);return J(t,n,r)}function X(e){let t=A(909),n=e?22:34,r=e?14:20,i=[];for(let e=0;e<=n;e++){let a=[];for(let i=0;i<r;i++){let o=e===0||e===n?0:(t()-.5)*.7,s=e===0?0:(t()-.5)*.7,c=Math.min(1,Math.max(0,((e+o)/n)**1.35)),l=(i+s)/r*Math.PI*2,u=L(c,l),d=R(c,u);a.push({p:[u[0]+d[0]*.008,u[1]+d[1]*.008,u[2]+d[2]*.008],u:c,raw:z(L(c,l),d)})}i.push(a)}let a=[],o=[],s=[],c=(e,t)=>{a.push(...e.p,...t.p),o.push(e.u,t.u),s.push(...e.raw,...t.raw)};for(let e=0;e<=n;e++)for(let a=0;a<r;a++){let o=i[e][a],s=i[e][(a+1)%r];if(e>0&&c(o,s),e<n){let n=i[e+1][a],l=i[e+1][(a+1)%r];c(o,n),t()<.5?c(o,l):c(s,n)}}return J(a,o,s)}function Z(e){let t=U(W(e?44:76,e?24:40)),n=e?24:40,r=t.attributes.normal,i=(e?44:76)+1;for(let e=0;e<i;e++){let t=e*(n+1),i=t+n,a=new f(r.getX(t)+r.getX(i),r.getY(t)+r.getY(i),r.getZ(t)+r.getZ(i)).normalize();r.setXYZ(t,a.x,a.y,a.z),r.setXYZ(i,a.x,a.y,a.z)}return{body:ee(t,U(G())),fins:U(q(e)),wireQuad:Y(e),wireRaw:X(e)}}function ee(e,t){let n=new p;for(let r of Object.keys(e.attributes)){let i=e.attributes[r],a=t.attributes[r],o=new Float32Array(i.array.length+a.array.length);o.set(i.array),o.set(a.array,i.array.length),n.setAttribute(r,new d(o,i.itemSize))}let r=e.index.array,i=t.index.array,a=e.attributes.position.count,o=new Uint32Array(r.length+i.length);o.set(r);for(let e=0;e<i.length;e++)o[r.length+e]=i[e]+a;return n.setIndex(new d(o,1)),e.dispose(),t.dispose(),n}var Q=`
uniform float uSwim;
uniform float uPhase;
float koiS(float x) { return clamp((${S.toFixed(3)} - x) / ${E.toFixed(3)}, 0.0, 1.3); }
vec3 koiBend(vec3 p) {
  float s = koiS(p.x);
  p.z += uSwim * 0.17 * (0.1 + s * s) * sin(uPhase - s * 5.2);
  return p;
}
float koiSlope(float x) {
  float s = koiS(x);
  float d = uSwim * 0.17 * (2.0 * s * sin(uPhase - s * 5.2) - 5.2 * (0.1 + s * s) * cos(uPhase - s * 5.2));
  return -d / ${E.toFixed(3)};
}`,$=`
float leafMask(vec3 o) {
  vec2 q = (o.xy - vec2(0.22, 0.0)) * mat2(0.94, 0.34, -0.34, 0.94);
  float l = length(q * vec2(1.0, 1.9));
  return (1.0 - smoothstep(0.15, 0.2, l)) * smoothstep(0.0, 0.06, o.z);
}`,te=`
${Q}
${$}
uniform float uNoise;
uniform float uDent;
attribute vec3 aRaw;
attribute float aU;
attribute float aPart;
varying vec3 vN;
varying vec3 vW;
varying vec3 vO;
varying vec2 vUv;
varying float vU;
varying float vPart;
void main() {
  vO = position;
  vUv = uv;
  vU = aU;
  vPart = aPart;
  vec3 p = koiBend(position + aRaw * uNoise - normal * uDent * leafMask(position) * 0.07);
  float k = koiSlope(position.x);
  vec3 n = normalize(vec3(normal.x - k * normal.z, normal.y, normal.z));
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,ne=`
uniform vec3 uWhite;
uniform vec3 uRed;
uniform vec3 uInk;
uniform vec3 uShade;
uniform vec3 uClay;
uniform vec3 uRim;
uniform vec3 uSpecC;
uniform vec3 uLight;
uniform float uRimA;
uniform float uFacet;
uniform float uPaint;
uniform float uForm;
uniform vec4 uMapW;
uniform float uSketch;
uniform float uAlpha;
uniform float uGlare;
uniform float uCut;
uniform float uSolid;
uniform vec3 uLeafC;
varying vec3 vN;
varying vec3 vW;
varying vec3 vO;
varying vec2 vUv;
varying float vU;
varying float vPart;
${h}
${$}
// Koi scales: staggered columns of discs, each one's free (tail-side) edge lying over the next column, so the
// eye reads overlapping crescents. Smaller toward head and tail. x = relief (rises toward the free edge), y = edge line.
vec2 koiScales(vec2 uv) {
  float u = uv.x;
  float gx = (u + 0.055 * sin(6.2832 * u)) * 25.0;
  float gy = uv.y * 30.0;
  float c = floor(gx);
  const float R = 1.18;
  // the column in front (toward the head) lies on top
  float c0 = c - 1.0;
  float o0 = 0.5 * mod(c0, 2.0);
  float d0 = length(vec2(gx - c0, fract(gy - o0 + 0.5) - 0.5));
  float o1 = 0.5 * mod(c, 2.0);
  float d1 = length(vec2(gx - c, fract(gy - o1 + 0.5) - 0.5));
  float d = d0 < R ? d0 : d1;
  float h = smoothstep(0.0, R, d) * (1.0 - smoothstep(R - 0.09, R, d));
  float edge = smoothstep(R - 0.16, R - 0.02, d) * (1.0 - smoothstep(R - 0.02, R, d));
  float k = smoothstep(0.1, 0.2, u) * smoothstep(1.0, 0.92, u);
  return vec2(h, edge) * k;
}
void main() {
  bool fin = vPart > 0.5 && vPart < 1.5;
  bool eye = vPart > 1.5;
  if (vO.x < uCut) discard;
  // dissolve in (mesh being formed), with an ink edge
  float fn = n3(vO * 5.0 + 2.0);
  float thr = uForm * 1.2 - 0.1;
  if (fn > thr) discard;
  float formEdge = smoothstep(thr - 0.07, thr, fn) * step(uForm, 0.999);

  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 fnrm = normalize(cross(dFdx(vW), dFdy(vW)));
  n = normalize(mix(n, fnrm, uFacet));

  // paint sweeps from head to tail with a ragged, wet edge
  float E = uPaint * 1.65 - 0.25;
  float en = n3(vO * 7.0) - 0.5;
  float pm = 1.0 - smoothstep(E - 0.06, E + 0.02, vU + en * 0.14);
  float wet = smoothstep(E - 0.14, E - 0.03, vU + en * 0.14) * pm;

  // kohaku pattern: vermilion islands on the back, a cap on the head, white flanks and belly
  float top = smoothstep(0.0, 0.11, vO.y);
  float pn = n3(vO * vec3(2.2, 3.0, 3.0) + vec3(3.1, 0.0, 0.0)) * 0.75 + n3(vO * 6.0 + 11.0) * 0.25;
  float red = smoothstep(0.5, 0.535, pn) * top;
  float cap = smoothstep(0.16, 0.11, length((vO.xz - vec2(0.82, 0.0)) * vec2(1.0, 1.3))) * smoothstep(0.02, 0.09, vO.y);
  red = max(red, cap) * smoothstep(1.06, 0.99, vO.x) * smoothstep(${(-.5799999999999998).toFixed(3)}, ${(-.45999999999999985).toFixed(3)}, vO.x);
  float rays = 0.0;
  if (fin) {
    red = 0.0;
    rays = 1.0 - smoothstep(0.0, 0.32, abs(fract(vUv.y * 13.0) - 0.5) * 2.0);
    rays *= smoothstep(0.05, 0.25, vUv.x);
  }
  vec2 sc = fin || eye ? vec2(0.0) : koiScales(vUv);
  float scl = sc.x;
  // a bad photo bakes its flaws into the texture: a blown-out glare streak that wipes the pattern, the leaf that hid the flank
  vec2 gq = (vO.xy - vec2(0.62, 0.11)) * mat2(0.8, -0.6, 0.6, 0.8);
  float gl = uGlare * (1.0 - smoothstep(0.2, 0.3, length(gq * vec2(1.0, 4.2)))) * smoothstep(0.0, 0.05, vO.z + 0.06);
  float lf = fin || eye ? 0.0 : uGlare * leafMask(vO);
  red *= 1.0 - gl;

  vec3 painted = eye ? uInk : fin ? mix(uWhite, uShade, rays * 0.35 + vUv.x * 0.08) : mix(uWhite, uRed, red);
  // the scale edges: a faint sheen in colour, never a grid
  painted *= 1.0 - sc.y * mix(0.025, 0.05, red);
  float rough = eye ? 0.15 : fin ? 0.62 : mix(0.34, 0.28, red) + (0.5 - scl) * 0.06;
  vec3 albedo = mix(uClay, painted, pm);
  albedo = mix(albedo, albedo * 0.82, wet * 0.6);
  rough = mix(0.92, rough, pm);
  // "solid" viewport look while the topology is being worked on
  albedo = mix(albedo, mix(uClay, uWhite, 0.55), uSolid);
  rough = mix(rough, 0.8, uSolid);
  float lfVein = lf * (1.0 - smoothstep(0.0, 0.012, abs((vO.y - 0.0) - (vO.x - 0.22) * 0.36)));
  albedo = mix(albedo, uLeafC, lf * 0.88);
  albedo = mix(albedo, uLeafC * 0.7, lfVein * 0.6);
  albedo = mix(albedo, uWhite * 1.18 + 0.06, gl);
  rough = mix(rough, 0.08, gl);

  // relief from the scales
  vec3 dpx = dFdx(vW), dpy = dFdy(vW);
  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx);
  float det = dot(dpx, r1);
  float hb = scl * pm * (1.0 - uSolid) * (1.0 - lf) * 0.0021; // world-space relief height
  vec3 grad = sign(det) * (dFdx(hb) * r1 + dFdy(hb) * r2);
  vec3 nb = normalize(abs(det) * n - grad);
  vec3 nb2 = normalize(abs(det) * n - grad * 6.5);

  vec3 L = normalize(uLight);
  vec3 V = normalize(cameraPosition - vW);
  float diff = smoothstep(-0.5, 1.0, dot(nb, L));
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(nb, H), 0.0), mix(110.0, 7.0, rough)) * (1.0 - rough) * 1.25;
  float fres = pow(1.0 - max(dot(n, V), 0.0), 2.5);

  vec3 lit = albedo * mix(uShade, vec3(1.0), diff) + uSpecC * spec;
  lit = mix(lit, uRim, fres * uRimA);
  vec3 colOnly = albedo * (0.86 + 0.14 * diff);
  vec3 roughV = mix(vec3(0.06), vec3(0.88), rough) * (0.8 + 0.2 * diff);
  vec3 bumpV = mix(vec3(0.3), vec3(0.92), smoothstep(-0.4, 1.0, dot(nb2, L)));
  vec3 col = lit * uMapW.x + colOnly * uMapW.y + roughV * uMapW.z + bumpV * uMapW.w;
  col = mix(col, uInk, formEdge * 0.85);

  float a = uAlpha;
  if (fin) a *= mix(0.94, (0.5 + rays * 0.3) * (1.0 - 0.35 * smoothstep(0.75, 1.0, vUv.x)), pm * uMapW.x) ;

  if (uSketch > 0.5) {
    float fs = pow(1.0 - max(dot(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V), 0.0), 1.6);
    float ds = smoothstep(-0.2, 1.0, dot(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), L));
    float line = fin ? 0.1 + rays * 0.3 + fs * 0.25 : smoothstep(0.45, 0.95, fs) * 0.95;
    float shade = fin ? 0.0 : (1.0 - ds) * 0.3;
    if (eye) line = 1.0;
    gl_FragColor = vec4(clamp(line, 0.0, 1.0), red, shade, fin ? 0.55 : 1.0);
    return;
  }
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`,re=`
${Q}
uniform float uNoise;
attribute vec3 aRaw;
attribute float aU;
varying float vU;
void main() {
  vU = aU;
  vec3 p = koiBend(position + aRaw * uNoise);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,ie=`
uniform vec3 uColor;
uniform float uOpacity;
uniform float uReveal;
varying float vU;
void main() {
  float r = 1.0 - smoothstep(uReveal * 1.5 - 0.15, uReveal * 1.5, vU);
  if (r < 0.01) discard;
  gl_FragColor = vec4(uColor, uOpacity * r);
  #include <colorspace_fragment>
}`,ae=class{group=new o;body;fins;wireRaw;wireQuad;U;bodyMat;finMat;rawMat;quadMat;constructor(e){let t=Z(e);this.U={uSwim:{value:0},uPhase:{value:0},uNoise:{value:0},uWhite:{value:new c},uRed:{value:new c},uInk:{value:new c},uShade:{value:new c},uClay:{value:new c},uRim:{value:new c},uSpecC:{value:new c},uLight:{value:new f(-.5,1,.65)},uRimA:{value:0},uFacet:{value:0},uPaint:{value:1},uForm:{value:1},uMapW:{value:new l(1,0,0,0)},uSketch:{value:0},uAlpha:{value:1},uGlare:{value:0},uCut:{value:-9},uSolid:{value:0},uDent:{value:0},uLeafC:{value:new c}};let n=e=>new i({vertexShader:te,fragmentShader:ne,uniforms:this.U,transparent:e,side:2,depthWrite:!e});this.bodyMat=n(!1),this.bodyMat.side=0,this.finMat=n(!0);let r=e=>new i({vertexShader:re,fragmentShader:ie,transparent:!0,depthWrite:!1,uniforms:{uSwim:this.U.uSwim,uPhase:this.U.uPhase,uNoise:this.U.uNoise,uColor:{value:new c(e)},uOpacity:{value:0},uReveal:{value:1}}});this.rawMat=r(`#000`),this.quadMat=r(`#000`),this.body=new a(t.body,this.bodyMat),this.fins=new a(t.fins,this.finMat),this.wireRaw=new u(t.wireRaw,this.rawMat),this.wireQuad=new u(t.wireQuad,this.quadMat),this.body.renderOrder=2,this.fins.renderOrder=3,this.wireRaw.renderOrder=4,this.wireQuad.renderOrder=4,this.group.add(this.body,this.fins,this.wireRaw,this.wireQuad),this.group.traverse(e=>void(e.frustumCulled=!1))}set rawOpacity(e){this.rawMat.uniforms.uOpacity.value=e,this.wireRaw.visible=e>.003}set quadOpacity(e){this.quadMat.uniforms.uOpacity.value=e}set quadReveal(e){this.quadMat.uniforms.uReveal.value=e,this.wireQuad.visible=e>.003&&this.quadMat.uniforms.uOpacity.value>.003}theme(){let n=t.theme===`dark`,r=t=>new c(e(t)),i=this.U;i.uWhite.value=r(n?`--ink`:`--card`),i.uRed.value=r(`--vermilion`),i.uInk.value=r(n?`--paper`:`--ink`),i.uShade.value=n?r(`--stone`).multiplyScalar(.9):r(`--stone`),i.uClay.value=r(n?`--stone`:`--stone-2`),i.uRim.value=r(n?`--moss`:`--card`),i.uSpecC.value=n?r(`--ink`).multiplyScalar(.8):new c(1,.98,.94),i.uRimA.value=n?.55:.3,i.uLeafC.value=r(`--moss-2`),this.rawMat.uniforms.uColor.value=r(`--ink-2`),this.quadMat.uniforms.uColor.value=r(`--moss`)}};export{A as a,v as c,_ as d,b as f,M as i,x as l,w as n,V as o,B as r,h as s,ae as t,y as u};