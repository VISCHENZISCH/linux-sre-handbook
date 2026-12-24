import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
let R;const G=0x05ad5c;
function env(sombre){const s=new T.Scene();const room=new T.Mesh(new T.BoxGeometry(20,14,20),new T.MeshBasicMaterial({side:T.BackSide,color:sombre?0x101113:0xc4c6cb}));s.add(room);
 const b=(w,h,p,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
 if(sombre){b(5,2.2,[0,6.5,1],9);b(1.1,9,[-9,1,3],7);b(.5,9,[-7.5,1,6],5);b(1.6,8,[9,2,-2],6);b(8,.5,[0,-1,9],2.2);b(6,1,[3,3,-9],5);b(.7,6,[5,3,8],4);b(9,2.4,[-1,4,9],1.1);b(3,5,[-8,3,-6],3)}
 else{b(11,9,[0,6.8,0],2.6);b(4,8,[-9,2,2],2.4);b(4,8,[9,3,-1],2);b(1.1,10,[-6,0,8],.02,0x111111);b(1.6,10,[7,0,7],.05,0x222222);b(14,1.2,[0,-3,9],.06,0x222222);b(10,1,[0,1,-9.5],.05,0x222222)}
 const g=new T.PMREMGenerator(R);return g.fromScene(s,sombre?.004:.012,.1,100,{size:1024}).texture}
function mats(s){const M=o=>new T.MeshPhysicalMaterial(o);return s?{
 metal:M({color:0xb9babd,metalness:1,roughness:.1}),corps:M({color:0x55575d,metalness:1,roughness:.26}),blanc:M({color:0xe4e5e8,metalness:1,roughness:.34,side:T.DoubleSide}),
 vert:M({color:0x3fcf88,metalness:1,roughness:.2,side:T.DoubleSide}),noir:M({color:0x060607,metalness:.6,roughness:.3})}:{
 metal:M({color:0xd4d6da,metalness:1,roughness:.2}),corps:M({color:0xf0f0f2,roughness:.38,clearcoat:.6,clearcoatRoughness:.2}),blanc:M({color:0xf5f5f6,roughness:.5,side:T.DoubleSide,clearcoat:.25}),
 vert:M({color:G,roughness:.28,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide}),noir:M({color:0x17181a,roughness:.32,clearcoat:.6})}}
const add=(g,geo,m,f)=>{const x=new T.Mesh(geo,m);x.castShadow=x.receiveShadow=true;f&&f(x);g.add(x);return x};
function ruban(pts,cote,prof,m,g){ // balaye un profil rectangulaire arrondi le long d'une boucle
 const n=pts.length,k=prof.length,pos=[],idx=[];for(let i=0;i<n;i++){const {p,b}=pts[i];for(const [u,v] of prof)pos.push(p.x+b.x*(cote+u),p.y+v,p.z+b.z*(cote+u))}
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k,c=((i+1)%n)*k+j,d=((i+1)%n)*k+(j+1)%k;idx.push(a,b,c,b,d,c)}
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setIndex(idx);ge.computeVertexNormals();const mm=m.clone();mm.side=T.DoubleSide;add(g,ge,mm)}
const O={
 boucle(m){const g=new T.Group(),N=900,L=4.6,W=.86,P=[];const f=t=>{const d=1+Math.sin(t)**2;return new T.Vector3(L*Math.cos(t)/d,.42*Math.sin(t)+.75,L*1.25*Math.sin(t)*Math.cos(t)/d)};
  for(let i=0;i<N;i++){const t=i/N*2*Math.PI,p=f(t),q=f(t+.001).sub(p).setY(0).normalize();P.push({p,b:new T.Vector3(-q.z,0,q.x)})}
  const r=.085,geo=new T.CylinderGeometry(r,r,W*2-.1,28);let acc=0;const pts=[];for(let i=0;i<N;i++){const a=P[i].p,b=P[(i+1)%N].p;acc+=a.distanceTo(b);if(acc>=.196){acc=0;pts.push(P[i])}}
  const im=new T.InstancedMesh(geo,m.metal,pts.length);im.castShadow=im.receiveShadow=true;const q=new T.Quaternion(),up=new T.Vector3(0,1,0);pts.forEach(({p,b},i)=>{q.setFromUnitVectors(up,b);im.setMatrixAt(i,new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)))});g.add(im);
  const pr=(w,h0,h1)=>{const c=[],e=.035;for(const [x,y,a] of [[w,h1,0],[-w,h1,1],[-w,h0,2],[w,h0,3]])for(let k=0;k<=5;k++){const z=(a+k/5)*Math.PI/2;c.push([x-Math.sign(x)*e+Math.cos(z)*e,(y===h1?y-e:y+e)+Math.sin(z)*e])}return c};
  for(const s of [-1,1]){ruban(P,s*W,pr(.075,-.2,.15),m.vert,g);ruban(P,s*(W+.11),pr(.03,-.24,.05),m.corps,g)}
  return{g,cam:[-3.6,5.6,8.6],at:[.1,.1,.35],fov:43,ar:1.7}},
 cadenas(m){const g=new T.Group();const pl=(y,h,mm,s=0)=>add(g,new RoundedBoxGeometry(2.7-s,h,1.15-s,8,Math.min(h/2-.001,.16)),mm,x=>x.position.y=y);
  pl(-.95,.5,m.corps);pl(-.62,.1,m.vert,.12);pl(-.2,.68,m.corps);pl(.22,.1,m.metal,.12);pl(.55,.5,m.corps);
  const c=new T.CurvePath();c.add(new T.LineCurve3(new T.Vector3(-.82,.6,0),new T.Vector3(-.82,1.5,0)));
  class A extends T.Curve{getPoint(t){const a=Math.PI*(1-t);return new T.Vector3(.82*Math.cos(a),1.5+.82*Math.sin(a),0)}}c.add(new A());c.add(new T.LineCurve3(new T.Vector3(.82,1.5,0),new T.Vector3(.82,.6,0)));
  add(g,new T.TubeGeometry(c,220,.2,40),m.metal);
  const rg=add(g,new T.TorusGeometry(.27,.055,24,80),m.metal,x=>x.position.set(0,-.18,.59));add(g,new T.CylinderGeometry(.25,.25,.05,60),m.noir,x=>{x.rotation.x=Math.PI/2;x.position.set(0,-.18,.575)});
  add(g,new RoundedBoxGeometry(.07,.27,.06,4,.02),m.vert,x=>x.position.set(0,-.18,.605));
  g.rotation.y=-.5;g.position.y=1.2;return{g,cam:[0,3,8.6],at:[0,1.42,0],fov:32,ar:1.15}},
 radar(m){const g=new T.Group();const an=(r,w,h,mm,rx,rz)=>{const e=.03,p=[];for(const [x,y,a] of [[w,h,0],[-w,h,1],[-w,-h,2],[w,-h,3]])for(let k=0;k<=4;k++){const z=(a+k/4)*Math.PI/2;p.push(new T.Vector2(r+x-Math.sign(x)*e+Math.cos(z)*e,y-Math.sign(y)*e+Math.sin(z)*e))}p.push(p[0].clone());p.reverse();const mk=mm.clone();mk.side=T.DoubleSide;add(g,new T.LatheGeometry(p,220),mk,o=>{o.rotation.set(rx,0,rz)})};
  an(2.15,.09,.2,m.corps,1.2,.25);an(1.78,.05,.15,m.metal,.55,-.5);an(1.45,.07,.11,m.vert,1.75,.5);an(1.14,.05,.13,m.metal,.1,.35);
  add(g,new T.SphereGeometry(.68,96,64),m.noir);add(g,new T.TorusGeometry(.45,.03,16,90),m.vert,o=>o.position.set(-.1,.12,.53));
  g.children.at(-1).scale.setScalar(.42);g.children.at(-1).position.set(-.12,.12,.67);
  g.position.y=2.25;return{g,cam:[-1,3.2,9],at:[0,2.2,0],fov:33,ar:1.15}},
 puce(m){const g=new T.Group();const d=(y,s,h,mm,r=.09)=>add(g,new RoundedBoxGeometry(s,h,s,8,Math.min(r,h/2-.001)),mm,x=>x.position.y=y);
  d(.2,3.1,.2,m.corps);for(let i=-6;i<=6;i++)for(const [a,b,rt] of [[i*.215,1.66,0],[i*.215,-1.66,0],[1.66,i*.215,1],[-1.66,i*.215,1]])add(g,new RoundedBoxGeometry(rt?.36:.1,.06,rt?.1:.36,3,.02),m.metal,x=>x.position.set(a,.2,b));
  d(.72,2.6,.09,m.vert);d(1.2,2.5,.2,m.corps);for(let i=0;i<5;i++)for(let j=0;j<5;j++)add(g,new RoundedBoxGeometry(.36,(i*7+j*3)%5==0?.26:.13,.36,4,.03),(i*3+j*5)%7==0?m.vert:m.metal,x=>x.position.set((i-2)*.45,1.36,(j-2)*.45));
  d(2.05,2.3,.2,m.metal,.09);d(2.17,1.2,.06,m.noir,.02);
  for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]])add(g,new T.CylinderGeometry(.045,.045,1.85,24),m.metal,o=>o.position.set(x*1.02,1.12,z*1.02));
  g.rotation.y=.7;return{g,cam:[0,5,8],at:[0,1.05,0],fov:31,ar:1.15}},
 livre(m){const g=new T.Group(),L=2.7,H=3.4,N=44;const feu=(a,mm,l=L,ep=.016,kk=.62)=>{const n=44,p=[];let x=0,y=0;const c=[];for(let i=0;i<=n;i++){const t=i/n,an=Math.PI/2+(a-Math.PI/2)*(.55+kk*t);c.push([x,y,an]);x+=Math.cos(an)*l/n;y+=Math.sin(an)*l/n}
   const s=new T.Shape();c.forEach(([x,y,an],i)=>{const X=x-Math.sin(an)*ep,Y=y+Math.cos(an)*ep;i?s.lineTo(X,Y):s.moveTo(X,Y)});for(const [x,y,an] of [...c].reverse())s.lineTo(x+Math.sin(an)*ep,y-Math.cos(an)*ep);
   const ge=new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false,curveSegments:1});ge.translate(0,0,-H/2);add(g,ge,mm)};
  for(let i=0;i<N;i++){const t=i/(N-1);feu(.13+t*(Math.PI-.26),i===13||i===30?m.vert:m.blanc)}
  feu(.02,m.corps,L+.16,.05,.5);feu(Math.PI-.02,m.corps,L+.16,.05,.5);
  g.rotation.y=.42;g.position.y=.22;return{g,cam:[-.6,4.6,8.6],at:[0,1.15,0],fov:34,ar:1.5}},
};
function maille(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=w/2600;const n=92,k=260;const f=(u,v)=>{const a=u*Math.PI*2.1-.4,r=.23+.13*Math.sin(3*u*Math.PI+v*2.6)+.17*v;return[.5+Math.cos(a+v*.9)*r*1.12+.1*Math.sin(v*5+u*3),.52+Math.sin(a*1.02+v*.5)*r*.95+.07*Math.cos(u*7+v*2)]};
 for(let i=0;i<n;i++){const v=i/n;x.globalAlpha=.16+.6*Math.abs(Math.sin(v*3.6));x.beginPath();for(let j=0;j<=k;j++){const [a,b]=f(j/k,v);j?x.lineTo(a*w,b*h):x.moveTo(a*w,b*h)}x.stroke()}
 for(let j=0;j<70;j++){x.globalAlpha=.2;x.beginPath();for(let i=0;i<=n;i++){const [a,b]=f(j/70,i/n);i?x.lineTo(a*w,b*h):x.moveTo(a*w,b*h)}x.stroke()}return c.toDataURL('image/webp',.9)}
window.rendu=(nom,sombre,w,N)=>{if(nom==='maille')return maille(w,Math.round(w*.75));
 R??=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;
 const s=new T.Scene(),{g,cam,at,fov,ar}=O[nom](mats(sombre));s.add(g);s.environment=env(sombre);s.environmentIntensity=sombre?1.25:.8;
 const h=Math.round(w/ar);R.setPixelRatio(1);R.setSize(w,h,false);const c=new T.PerspectiveCamera(fov,ar,.1,100);c.position.set(...cam);c.lookAt(...at);
 if(!sombre){const sol=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.62}));sol.rotation.x=-Math.PI/2;sol.position.y=-.01;sol.receiveShadow=true;s.add(sol)}
 const l=new T.DirectionalLight(0xffffff,sombre?2.4:2.0);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:40});l.shadow.bias=-.0006;l.shadow.normalBias=.02;s.add(l,l.target);l.target.position.set(0,1,0);
 const o={type:T.HalfFloatType,format:T.RGBAFormat},a=new T.WebGLRenderTarget(w,h,{...o}),b=new T.WebGLRenderTarget(w,h,{...o,type:T.FloatType,depthBuffer:false});
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);const add1=new T.ShaderMaterial({uniforms:{t:{value:a.texture},k:{value:1/N}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec4 c=texture2D(t,v);gl_FragColor=min(c,vec4(6.))*k;}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,depthTest:false,depthWrite:false});
 const fin=new T.ShaderMaterial({uniforms:{t:{value:b.texture}},vertexShader:add1.vertexShader,fragmentShader:`uniform sampler2D t;varying vec2 v;vec3 f(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec4 c=texture2D(t,v);vec3 r=c.a>.001?c.rgb/c.a:vec3(0.);r=${sombre?'f(r*.8)':'min(r*.92,vec3(1.))-max(r*.92-.75,vec3(0.))*.28'};r=pow(clamp(r,0.,1.),vec3(1./2.2));vec2 e=smoothstep(vec2(0.),vec2(.09),v)*smoothstep(vec2(0.),vec2(.09),1.-v);c.a*=e.x*e.y;gl_FragColor=vec4(r*c.a,c.a);}`,blending:T.NoBlending,depthTest:false});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),add1);qs.add(q);R.autoClear=false;R.setClearColor(0,0);R.setRenderTarget(b);R.clear();
 const H=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
 for(let i=1;i<=N;i++){const u=H(i,2),v=H(i,3),key=i%3===0;let d;if(key)d=new T.Vector3(-5+u*2.4,9,5+v*2.4).normalize();else{const p=2*Math.PI*v,z=Math.sqrt(1-u*.93),q=Math.sqrt(1-z*z);d=new T.Vector3(q*Math.cos(p),z,q*Math.sin(p))}
  l.position.copy(d.multiplyScalar(18)).add(l.target.position);c.setViewOffset(w,h,H(i,5)-.5,H(i,7)-.5,w,h);R.setRenderTarget(a);R.clear();R.render(s,c);R.setRenderTarget(b);R.render(qs,qc)}
 q.material=fin;R.setRenderTarget(null);R.clear();R.render(qs,qc);const url=R.domElement.toDataURL('image/webp',.88);a.dispose();b.dispose();return url};
