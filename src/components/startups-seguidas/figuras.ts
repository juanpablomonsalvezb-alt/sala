// Generado desde design/reference/startups-seguidas-referencia.html (diseño aprobado).
// Figuras y shaders copiados sin cambios: no editarlos a mano.
/* eslint-disable */
// @ts-nocheck
const PI = Math.PI, R = Math.random
export const G = () => (R() + R() + R() - 1.5) * 1.15
const seg = (p, q) => { const t = R(); return p.map((v, i) => v + (q[i] - v) * t); };
const box = (cx, cy, cz, w, h, d) => {
const s = () => (R() < 0.5 ? -1 : 1), t = R();
if (t < 0.4) { const e = (R() * 3) | 0, c = [s() * w, s() * h, s() * d]; c[e] = (R() * 2 - 1) * [w, h, d][e]; return [cx + c[0], cy + c[1], cz + c[2], 0]; }
const m = Math.round((R() * 2 - 1) * 7) / 7, y = (R() * 2 - 1) * h;
return R() < 0.5 ? [cx + m * w, cy + y, cz + s() * d, 0.55 + R() * 0.45] : [cx + s() * w, cy + y, cz + m * d, 0.55 + R() * 0.45];
};
export const FIG = {
archinode() {
const k = (R() * 3) | 0, off = [0, 0.09, -0.02][k], y = [-0.62, 0, 0.62][k];
if (R() < 0.09) { const yy = [-0.31, 0.31][(R() * 2) | 0], w = 0.36, s = () => (R() < 0.5 ? -1 : 1), t = R() * 2 - 1; return R() < 0.5 ? [t * w + 0.03, yy, s() * w, 2] : [s() * w + 0.03, yy, t * w, 2]; }
if (R() < 0.1) { const a = R() * 2 * PI, r = 0.4 + R() * 0.8; return [Math.cos(a) * r, -0.93, Math.sin(a) * r, 1]; }
return box(off, y, -off, 0.33, 0.275, 0.33);
},
barkley() {
if (R() < 0.2) { const h = R(), a = h * 9 + R() * 0.7, r = 0.08 + h * 0.5; return [Math.cos(a) * r, -0.1 + h * 1.15, Math.sin(a) * r, 1 + R()]; }
const s = R() < 0.5 ? -1 : 1, u = Math.pow(R(), 0.8), l = Math.floor(R() * 4) * 0.028, text = R() < 0.5;
let z = (R() * 2 - 1) * 0.62; if (text) z = Math.round(z * 9) / 9;
return [s * u * 0.95, -0.42 + 0.3 * Math.sin(PI * Math.min(1, u * 0.92 + 0.05)) - (text ? 0 : l), z, text ? 0 : 1];
},
inspectars() {
const w = 0.62, d = 0.5, h = 0.36, y0 = -0.22, t = R(), s = R() < 0.5 ? -1 : 1, z = R() < 0.5 ? -1 : 1;
if (t < 0.4) return box(0, y0, 0, w, h, d);
const e = y0 + h, top = e + 0.46;
if (t < 0.58) return [...seg([s * (w + 0.1), e, z * (d + 0.06)], [0, top, z * (d + 0.06)]), 0];
if (t < 0.64) return [0, top, (R() * 2 - 1) * (d + 0.06), 0];
if (t < 0.86) { const k = R(); return [s * (w + 0.1) * (1 - k), e + 0.46 * k, Math.round((R() * 2 - 1) * 6) / 6 * (d + 0.06), 0.8]; }
const q = R() * 4, m = q % 1, a = 0.13, b = 0.13, p = q < 1 ? [-a + 2 * a * m, b] : q < 2 ? [a, b - 2 * b * m] : q < 3 ? [a - 2 * a * m, -b] : [-a, -b + 2 * b * m];
return [s * 0.3 + p[0], y0 + 0.03 + p[1], d + 0.01, 2];
},
spot() {
if (R() < 0.3) { const k = 1 + ((R() * 4) | 0), a = R() * 2 * PI, r = k * 0.25; return [Math.cos(a) * r, -0.74 + 0.02 * Math.sin(a * 6), Math.sin(a) * r, k === 1 ? 2 : 1]; }
const a = R() * 2 * PI;
if (R() < 0.1) { const b = R() * 2 * PI, r = 0.17; return [Math.cos(b) * r, 0.38 + Math.sin(b) * r, 0.41, 2]; }
const v = R(); let y, r;
if (v < 0.66) { const c = R() * 1.45 - 0.45; y = 0.38 + 0.44 * c; r = 0.44 * Math.sqrt(Math.max(0, 1 - c * c)); } else { const k = Math.sqrt(R()); y = -0.72 + k * 0.9; r = 0.39 * k; }
return [Math.cos(a) * r, y, Math.sin(a) * r, R()];
}
};
export const VS = `attribute vec4 f;attribute vec4 g;attribute vec4 r;uniform float T,time,dpr,scan;uniform vec2 C,S,rot;uniform vec3 A,B,K;varying vec4 c;
void main(){float t=clamp(T*1.5-r.x*.5,0.,1.);float e=t*t*(3.-2.*t);vec4 q=mix(f,g,e);vec3 p=q.xyz;float s=sin(e*3.14159);
p+=s*.42*vec3(sin(p.y*3.+r.y*6.28+time*.6),cos(p.x*3.+r.z*6.28+time*.5),sin(p.x*2.+p.y*2.+r.w*6.28));
p+=.011*vec3(sin(time*.9+r.y*30.),cos(time*.8+r.z*30.),sin(time*.7+r.w*30.));
float a=rot.x,b=rot.y;p.xz=vec2(p.x*cos(a)+p.z*sin(a),-p.x*sin(a)+p.z*cos(a));p.yz=vec2(p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));
float z=3.4/(3.4-p.z);gl_Position=vec4(C+p.xy*z*S,0.,1.);
float k=clamp(q.w-1.,0.,1.);vec3 col=mix(mix(A,B,clamp(q.w,0.,1.)),K,k);
float hit=scan*smoothstep(.07,0.,abs(q.y-sin(time*.9)*.62));col=mix(col,vec3(1.),hit);
float tw=.65+.35*sin(time*(1.+r.y*2.)+r.z*40.);float dep=smoothstep(-1.3,1.,p.z);
gl_PointSize=dpr*z*(1.3+2.6*r.y*r.y+k*1.1+hit*1.5+(r.w>.985?5.:0.));c=vec4(col,(.26+.6*dep)*tw*(1.+hit)+k*.2);}`;
export const FS = `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);gl_FragColor=vec4(c.rgb*c.a*a,1.);}`;
export const VB = `attribute vec2 f;void main(){gl_Position=vec4(f,0.,1.);}`;
export const FB = `precision highp float;uniform vec2 res,cen;uniform float time;uniform vec3 g;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 p=(gl_FragCoord.xy-cen)/res.y;float t=time*.025;vec2 q=vec2(fb(p*1.8+t),fb(p*1.8-t+4.));float v=fb(p*2.2+q*1.7);
float m=exp(-dot(p,p)*2.6);vec3 col=vec3(.043,.039,.039)+g*(pow(v,2.)*m*2.1+m*.12)+g.brg*pow(q.y,4.)*m*.35;
vec2 sp=floor(gl_FragCoord.xy/2.);float s=fract(sin(dot(sp,vec2(12.9898,78.233)))*43758.5453);col+=step(.9992,s)*(.35+.3*sin(time+s*9000.));gl_FragColor=vec4(col,1.);}`;
