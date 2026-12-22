// Shader: macht aus gemalter Pigmentdichte eine handverlegte, glasierte Fliesenwand.
import * as THREE from 'three';

const rgb = h => { const c = new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };
const ramp5 = a => a.map(rgb);
export const DIST = 24.3;                       // Kameraabstand, bei dem 13 Einheiten Höhe sichtbar sind
export const U = {                              // von allen Materialien geteilt
  uCam: { value: new THREE.Vector3(0, 5, DIST) }, uFront: { value: -30 }, uDusk: { value: 0 }, uTime: { value: 0 }, uNoise: { value: null },
  uSky: { value: ramp5(['#fff', '#ccc', '#999', '#555', '#000']) }, uGold: { value: ramp5(['#ffd65c', '#ed9e1f']) }, uMode: { value: 0 }, uGrout: { value: rgb('#99a1a8') }, uTint: { value: rgb('#b2c7fa') }, uStars: { value: 1 }, uPave: { value: 0 }, uMotif: { value: null },
};
let base = null;
export function setTheme(T, motif = null) { U.uMotif.value = motif || blank; base = ramp5(T.base); U.uSky.value = ramp5(T.sky); U.uGold.value = ramp5(T.gold); U.uMode.value = T.mode; U.uGrout.value = rgb(T.grout); U.uTint.value = rgb(T.tint); U.uStars.value = T.stars; U.uPave.value = T.paving; }

function noiseTexture() {                       // kachelbares Rauschen für Lasur und Pinselzüge
  const n = 256, d = new Uint8Array(n * n * 4), lat = {};
  const rnd = (o, x, y) => lat[o + ',' + x + ',' + y] ??= Math.random(), sm = t => t * t * (3 - 2 * t);
  const val = (x, y, fx, fy, o) => { const u = x / n * fx, v = y / n * fy, a = u | 0, b = v | 0, s = sm(u - a), t = sm(v - b), a1 = (a + 1) % fx, b1 = (b + 1) % fy; return (rnd(o, a, b) * (1 - s) + rnd(o, a1, b) * s) * (1 - t) + (rnd(o, a, b1) * (1 - s) + rnd(o, a1, b1) * s) * t; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    d[i] = 255 * (val(x, y, 6, 6, 1) * .5 + val(x, y, 14, 14, 2) * .3 + val(x, y, 34, 34, 3) * .2);
    d[i + 1] = 255 * (val(x, y, 5, 40, 4) * .6 + val(x, y, 11, 90, 5) * .4);
    d[i + 2] = 255 * val(x, y, 90, 90, 6); d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
U.uNoise.value = noiseTexture();
const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true; U.uMotif.value = blank;

const VERT = `
varying vec2 vUv; varying vec3 vW; varying vec3 vN;
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;

const COMMON = `
precision highp float;
varying vec2 vUv; varying vec3 vW; varying vec3 vN;
uniform vec3 uCam,uGrout,uTint; uniform vec3 uSky[5]; uniform vec3 uGold[2]; uniform float uFront,uDusk,uTime,uMode,uStars,uPave; uniform sampler2D uNoise,uMotif;
// Fliesenarten: 0 Quadrat, 1 Reliefziegel, 2 Raute, 3 Moderne, 4 Corda seca, 5 Einzelfiguren, 6 Jugendstil-Relief, 7 Oktogon und Punkt
#define MODE(k) (abs(uMode-k)<.5)
#define RELIEF (MODE(1.)||MODE(6.))
const float PI=3.14159265;
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float gFoe=0.;
vec3 ladder(vec3 r[5],float d){                      // Farbleiter: Glasur, Lasur, Vollton, Schatten, Kontur
  vec3 c=mix(r[0],r[1],smoothstep(0.,.26,d)); c=mix(c,r[2],smoothstep(.2,.52,d)); c=mix(c,r[3],smoothstep(.48,.76,d)); return mix(c,r[4],smoothstep(.74,1.,d)); }
vec3 pigment(vec3 t,vec2 w,float rnd,vec3 r5[5],vec3 au[2]){
  float d=1.-t.r, y=clamp(t.r-t.b,0.,1.);
  if(MODE(3.)&&gFoe<.5){                             // Moderne: Farbe in klaren Stufen
    d=floor(d*7.+.5)/7.; vec3 g=mix(au[0],au[1],step(.12,d)); return mix(ladder(r5,d),mix(g,r5[4],smoothstep(.5,.8,d)),step(.35,y/max(t.r,.15))); }
  vec4 n=texture2D(uNoise,w*.11), m=texture2D(uNoise,w*.37+.3);
  float wash=(n.r-.5)*.55+(m.g-.5)*.42; if(MODE(4.)){ wash*=.35; d=mix(d,floor(d*6.+.5)/6.,.7); }
  d=clamp(d+wash*smoothstep(.02,.4,d)*(1.-d*.55)+(rnd-.5)*.07*smoothstep(0.,.3,d),0.,1.);
  vec3 c=ladder(r5,d);
  vec3 gold=mix(au[0],au[1],clamp(d*1.6+wash*.6,0.,1.));
  return mix(c,mix(gold,mix(r5[4],vec3(.45,.24,.07),.5),smoothstep(.5,1.,d)),smoothstep(.12,.6,y/max(t.r,.15)));
}
vec3 skyCol(float h){                               // h: 0 Horizont, 1 Zenit
  return ladder(uSky,mix(mix(.015,.27,h),mix(.46,.93,h),uDusk)); }
vec2 grid(vec2 w){                                  // Kachelform der Region
  if(uMode>.5&&uMode<1.5){ vec2 g=w*vec2(.5,1.); g.x+=.5*mod(floor(g.y),2.); return g; }
  if(uMode>1.5&&uMode<2.5) return vec2(w.x+w.y,w.y-w.x)*.7071; return w; }
vec2 ungrid(vec2 d){ if(uMode>.5&&uMode<1.5) return d*vec2(2.,1.); if(uMode>1.5&&uMode<2.5) return vec2(d.x-d.y,d.x+d.y)*.7071; return d; }
float tri(vec2 f,vec2 id){ return step(0.,hash(id+4.)>.5?f.x+f.y:f.x-f.y)*2.-1.; }
float flipAngle(float x,float z,float rnd){         // Kacheln drehen sich um, sobald der Galo naht
  float sx=uCam.x+(x-uCam.x)*uCam.z/(uCam.z-z);
  return smoothstep(0.,1.,(uFront-sx+rnd*3.2)/2.2)*PI; }
vec3 glaze(vec3 c,vec2 f,float ts,vec2 id,float px){ // Fase, Fuge, Glanz
  float e=.5-max(abs(f.x),abs(f.y)); float rnd=hash(id+7.7); vec2 tilt=vec2(rnd,hash(id+3.1))-.5;
  if(MODE(7.)) e=min(e,abs(.80-abs(f.x)-abs(f.y))*.7071);
  bool rel=RELIEF; float b=smoothstep(rel?.12:.075,.0,e)*(rel?(MODE(6.)?1.:1.7):MODE(3.)?.35:MODE(4.)?1.5:1.); float s=(abs(f.x)>abs(f.y)?-sign(f.x):sign(f.y));
  c+=b*s*.10*(1.-px*6.);
  float sh=sin((vW.x-uCam.x)*.27+(vW.y-uCam.y)*.42+tilt.x*1.5+f.x*.5+1.); c+=pow(max(sh,0.),14.)*(.06+.09*rnd)*(MODE(3.)?.5:MODE(4.)?1.9:1.);
  c*=1.+tilt.y*.055; c+=vec3(.012,.0,-.014)*tilt.x*2.;
  float g=smoothstep(.013+px,.013-px*.3,e); return mix(c,uGrout*mix(1.,.55,uDusk*uStars),g*clamp(1.-px*7.,.18,.85)); }
`;
const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

export function tex(canvas, repeat) {
  const t = new THREE.CanvasTexture(canvas); t.premultiplyAlpha = true; t.anisotropy = 8;
  if (repeat) t.wrapS = THREE.RepeatWrapping; if (repeat === 2) t.wrapT = THREE.RepeatWrapping; return t;
}

// Freigestelltes Fliesenbild
export function cutout(map, w, h, { ts = 1, haze = 0, flip = 1, ramp = null, gold = null } = {}) {
  return new THREE.ShaderMaterial({
    ...blend, vertexShader: VERT, uniforms: { ...U, map: { value: map }, size: { value: new THREE.Vector2(w, h) }, ts: { value: ts }, haze: { value: haze }, off: { value: new THREE.Vector2() }, flip: { value: flip }, lift: { value: 0 }, foe: { value: 0 }, r5: { value: ramp ? ramp5(ramp) : base }, au: { value: gold ? ramp5(gold) : U.uGold.value } },
    fragmentShader: COMMON + `
uniform sampler2D map; uniform vec2 size,off; uniform float ts,haze,flip,lift,foe; uniform vec3 r5[5]; uniform vec3 au[2];
void main(){ gFoe=foe;
  vec2 w=vUv*size, gw=grid(w/ts), id=floor(gw), f=fract(gw)-.5; float rnd=hash(id+floor(size)); float px=fwidth(w.y/ts);
  vec2 dx=dFdx(vUv),dy=dFdy(vUv);
  float a=flip>.5?flipAngle(vW.x-ungrid(f).x*ts,vW.z,rnd):PI; float co=cos(a), q=max(abs(co),.03), lx=f.x/q;
  float al=textureGrad(map,vUv+off,dx,dy).a; if(al<.004) discard;
  vec2 uv=vUv+off+ungrid(vec2(lx-f.x,0.))*ts/size+(vec2(rnd,hash(id+9.))-.5)*.035*ts/size;
  vec4 t=textureGrad(map,uv,dx,dy); vec3 c; vec3 raw=t.rgb/max(t.a,.01);
  if(abs(lx)>.5) c=vec3(.40,.45,.55);
  else { c=co<0.?pigment(t.a>.01?t.rgb/t.a:vec3(1.),w,rnd,r5,au):r5[0]*(.965+.03*rnd);
    if(RELIEF&&co<0.){ vec2 o=vec2(-.045,.045)/size; vec4 q0=textureGrad(map,uv+o,dx,dy),q1=textureGrad(map,uv-o,dx,dy); c+=clamp((q1.r/max(q1.a,.05)-q0.r/max(q0.a,.05)),-.6,.6)*.26*min(q0.a,q1.a); }
    if(MODE(3.)) c*=1.+.055*tri(vec2(lx,f.y),id)*(flip); if(foe<.5) c=glaze(c,vec2(lx,f.y),ts,id,px); c*=.72+.28*q; }
  c=mix(c,vec3(.87,.13,.09),foe*smoothstep(.35,.7,raw.r-raw.b));
  c=mix(c,skyCol(.12),haze*(1.-lift)); c=mix(c,c*uTint,uDusk*.5*(1.-lift));
  gl_FragColor=vec4(c*al,al);
}`,
  });
}
// Weicher Schlagschatten eines Ausschnitts, wie im Papiertheater
export function shade(map, k = .3) {
  return new THREE.ShaderMaterial({ ...blend, vertexShader: VERT, uniforms: { ...U, map: { value: map }, k: { value: k } }, fragmentShader: COMMON + `
uniform sampler2D map; uniform float k; void main(){ float a=(textureLod(map,vUv,4.).a+textureLod(map,vUv,5.).a)*.5*k; vec2 e=smoothstep(0.,.03,vUv)*smoothstep(0.,.03,1.-vUv); a*=e.x*e.y; gl_FragColor=vec4(uSky[4]*.8*a,a); }` });
}
// Himmel als riesige, frei gemalte Fliesenwand
export const sky = () => new THREE.ShaderMaterial({
  vertexShader: VERT, depthWrite: false, uniforms: { ...U }, fragmentShader: COMMON + `
void main(){
  const float ts=2.6; vec2 w=vW.xy, gw=grid(w/ts), id=floor(gw), f=fract(gw)-.5; float rnd=hash(id), px=fwidth(w.y/ts);
  float h=clamp((w.y+4.)/30.,0.,1.); vec4 n=texture2D(uNoise,w*vec2(.007,.016)), m=texture2D(uNoise,w*vec2(.02,.05));
  float d=mix(mix(.0,.30,pow(h,1.2)),mix(.40,.94,h),uDusk);
  d+=(n.r-.5)*.30*(.35+h)+(m.g-.5)*.16*(.3+h)+(rnd-.5)*.035;
  if(uMode>3.5){ vec2 k=vec2(floor(hash(id+11.3)*4.),floor(hash(id+5.7)*4.)); float q=1.-textureGrad(uMotif,(k+f+.5)/4.,dFdx(gw)/4.,dFdy(gw)/4.).r; d+=q*(MODE(5.)?.46:MODE(4.)?.34:.24)*mix(1.,.7,uDusk); if(MODE(7.)) d+=.3*step(.80,abs(f.x)+abs(f.y)); }
  if(MODE(3.)){ float hh=clamp(((id.y+.5)*ts+4.)/30.,0.,1.); d=mix(mix(.0,.42,hh),mix(.2,.75,hh),uDusk)+(rnd-.5)*.2+.075*tri(f,id); if(hash(id+8.)>.86) d+=.13*step(length(f-vec2(-.5)),.98); d=floor(clamp(d,0.,1.)*16.+.5)/16.; }
  vec3 c=ladder(uSky,clamp(d,0.,1.));
  float r=length(f), an=atan(f.y,f.x), st=step(.8,hash(id+2.))*smoothstep(.0,.03,.05+.13*pow(abs(cos(an*2.)),9.)*(.8+.2*sin(uTime*1.4+rnd*40.))-r);
  c=mix(c,vec3(1.,.93,.70),st*smoothstep(.35,.8,uDusk)*smoothstep(.2,.45,h)*uStars);
  gl_FragColor=vec4(glaze(c,f,ts,id,px),1.);
}`,
});
// Mauern: Musterkacheln vorne, Calçada portuguesa oben
export function wall(pat, border, top, { ts = 1, onlyBorder = 0, plain = 0, ramp = null, gold = null } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { ...U, pat: { value: pat }, border: { value: border }, top: { value: top }, ts: { value: ts }, onlyBorder: { value: onlyBorder }, plain: { value: plain }, r5: { value: ramp ? ramp5(ramp) : base }, au: { value: gold ? ramp5(gold) : U.uGold.value }, offY: { value: 0 } }, fragmentShader: COMMON + `
uniform sampler2D pat,border; uniform float top,ts,onlyBorder,plain,offY; uniform vec3 r5[5]; uniform vec3 au[2];
void main(){
  vec3 c;
  if(vN.y>.5){                                       // Straßenpflaster mit Wellenmuster
    vec2 p=vec2(vW.x,vW.z)/.17; p.x+=.5*mod(floor(p.y),2.); vec2 i=floor(p), g=fract(p)-.5; float r=hash(i);
    vec2 q=(i+.5)*.17; float wv=sin(q.x*1.9+sin(q.y*2.6)*1.5); float dark=smoothstep(.45,.6,wv);
    c=mix(vec3(.93,.92,.87),mix(uSky[4],vec3(.14,.20,.38),.5),dark*(1.-plain)); 
    if(uPave>.5&&uPave<1.5) c=mix(vec3(.62,.60,.57),vec3(.80,.77,.71),hash(floor(q*vec2(1.2,2.2))+3.));                  // Granit
    if(uPave>1.5&&uPave<2.5) c=mix(vec3(.86,.62,.36),vec3(.93,.76,.48),texture2D(uNoise,vW.xz*.16).r*1.4-.2);          // Lehmweg
    if(uPave>3.5) c=mix(vec3(.42,.47,.40),vec3(.55,.60,.47),hash(floor(q*vec2(1.4,2.4))+3.)), c=mix(c,vec3(.36,.55,.25),smoothstep(.45,.7,texture2D(uNoise,vW.xz*.13).r));   // bemooster Stein
    if(uPave>4.5) c=mix(vec3(.50,.68,.28),vec3(.66,.80,.38),step(.5,fract(vW.x*.25+.5*step(.5,fract(vW.z*.5)))));       // Rasen, gemäht
    if(uPave>2.5&&uPave<3.5) c=mix(vec3(.96,.82,.55),vec3(1.,.93,.74),step(.5,fract(vW.z*1.1+sin(vW.x*1.3)*.22)));                   // Sand mit Rippeln
    bool soft=uPave>1.5&&uPave<3.5||uPave>4.5; if(plain>.5) c=r5[0]*.97; c*=.86+.2*r*(soft?.5:1.); float px=fwidth(p.x)+fwidth(p.y);
    c=mix(c,vec3(.52,.54,.58),smoothstep(.36,.5,max(abs(g.x),abs(g.y)))*clamp(1.-px*.9,0.,.7)*(soft?0.:1.));
    c*=mix(.62,1.,smoothstep(-3.,.3,vW.z)); 
  } else {
    bool side=abs(vN.x)>.5; vec2 w=vec2(side?vW.z:vW.x,vW.y-top-offY)/ts; vec2 id=floor(w), f=fract(w)-.5; float rnd=hash(id), px=fwidth(w.y);
    vec2 dx=dFdx(w)*.5, dy=dFdy(w)*.5; float a=flipAngle(side?vW.x:vW.x-f.x*ts,vW.z,rnd), co=cos(a), q=max(abs(co),.03), lx=f.x/q;
    if(abs(lx)>.5) c=vec3(.36,.41,.52);
    else { vec2 uv=(id+.5+vec2(lx,f.y)+(vec2(rnd,hash(id+5.))-.5)*.03)*.5; bool bo=id.y>-1.5||onlyBorder>.5;
      vec3 t=bo?textureGrad(border,uv,dx,dy).rgb:textureGrad(pat,uv,dx,dy).rgb;
      if(!bo) t=mix(vec3(1.),t,.80);
      c=co<0.?pigment(t,w*ts*1.7,rnd,r5,au):r5[0]*(.96+.03*rnd);
      if(RELIEF&&co<0.){ vec2 o=vec2(-.014,.014); float q0=(bo?textureGrad(border,uv+o,dx,dy):textureGrad(pat,uv+o,dx,dy)).r,q1=(bo?textureGrad(border,uv-o,dx,dy):textureGrad(pat,uv-o,dx,dy)).r; c+=(q1-q0)*.42; } c=glaze(c,vec2(lx,f.y),1.,id,px); c*=.72+.28*q; }
    float dp=clamp((top-vW.y-1.2)/6.,0.,1.); c=mix(c,mix(r5[3],r5[4],.6),dp*(uMode>1.5?.45:.62)); if(side) c*=.55; if(vN.y<-.5) c*=.4;
  }
  c=mix(c,c*uTint,uDusk*.55); gl_FragColor=vec4(c,1.);
}` });
}
// Farbige Figuren und Effekte
export function sprite(map) {
  return new THREE.ShaderMaterial({ ...blend, vertexShader: VERT, uniforms: { map: { value: map }, tint: { value: new THREE.Vector4(1, 1, 1, 1) }, glow: { value: 0 } }, side: THREE.DoubleSide, fragmentShader: `
varying vec2 vUv; uniform sampler2D map; uniform vec4 tint; uniform float glow; void main(){ vec4 t=texture2D(map,vUv); t.rgb=mix(t.rgb,vec3(t.a),glow); gl_FragColor=t*vec4(tint.rgb,1.)*tint.a; }` });
}
// Die Landkarte: ein gerahmtes Fliesenbild, das nur rund um freigespielte Orte bemalt ist
export function mural(map, border, field, box, spots) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { ...U, map: { value: map }, border: { value: border }, field: { value: field }, box: { value: new THREE.Vector4(...box) }, spots, r5: { value: base }, au: { value: U.uGold.value } }, fragmentShader: COMMON + `
uniform sampler2D map,border,field; uniform vec4 box; uniform vec4 spots[${spots.value.length}]; uniform vec3 r5[5]; uniform vec3 au[2];
void main(){
  vec2 w=vW.xy, id=floor(w), f=fract(w)-.5, dx=dFdx(w), dy=dFdy(w); float rnd=hash(id), px=fwidth(w.y); vec3 c;
  vec2 o=max(box.xy-w,w-box.zw); float out1=max(o.x,o.y);
  if(out1>0.){                                       // Bordüre, dahinter die Wand
    vec2 uv=(o.x>o.y?vec2(w.y,o.x>0.&&w.x<box.x?-o.x:o.x):vec2(w.x,w.y<box.y?-o.y:o.y))*.5; vec3 t=out1<1.?textureGrad(border,uv,dx*.5,dy*.5).rgb:mix(vec3(1.),textureGrad(field,w*.5,dx*.5,dy*.5).rgb,.5);
    c=pigment(t,w,rnd,r5,au); if(out1>1.) c*=mix(.72,1.,smoothstep(1.,1.7,out1)); c=glaze(c,f,1.,id,px);
  } else {
    float k=-9.; for(int i=0;i<${spots.value.length};i++) { float d=distance(id+.5,spots[i].xy)+rnd*1.1; if(d<spots[i].w) k=max(k,spots[i].z-d); }
    float a=smoothstep(0.,1.,k)*PI, co=cos(a), q=max(abs(co),.03), lx=f.x/q; vec2 sz=box.zw-box.xy;
    if(abs(lx)>.5) c=vec3(.40,.45,.55);
    else { vec3 t=textureGrad(map,(id+.5+vec2(lx,f.y)+(vec2(rnd,hash(id+9.))-.5)*.05*step(co,0.)-box.xy)/sz,dx/sz,dy/sz).rgb;
      if(co<0.){ vec4 n=texture2D(uNoise,w*.09), m=texture2D(uNoise,w*.33); c=t*(1.+(n.r-.5)*.34+(m.g-.5)*.22)*(1.+(rnd-.5)*.07); }
      else c=mix(vec3(.955,.96,.94),vec3(.42,.50,.72),(1.-dot(t,vec3(.33)))*.30)*(.97+.03*rnd);   // Vorzeichnung unter der blanken Glasur
      c=glaze(c,vec2(lx,f.y),1.,id,px); c*=.72+.28*q; }
  }
  gl_FragColor=vec4(c,1.);
}` });
}
