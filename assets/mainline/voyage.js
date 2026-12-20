const RiverVoyage = (() => {
 const T=RiverThree, PI=Math.PI, {sin,cos,abs,min,max}=Math;
 const mix=(a,b,f)=>a+(b-a)*f;
 const clamp=(a,l=0,h=1)=>max(l,min(h,a));
 const ease=t=>t*t*(3-2*t);
 const L=104;
 function course(line){
  // Each ink sample sits on a cross-section. Monotone Hermite slopes keep corners inside the ink bounds.
  const xs=line.map(y=>(y-.5)*31);
  const tangents=xs.map((x,i)=>{
   const a=x-xs[i-1],b=xs[i+1]-x;
   return a*b>0?2*a*b/(a+b):0;
  });
  function x(d){
   const z=clamp(d/L)*(xs.length-1),i=min(xs.length-2,Math.floor(z)),t=z-i;
   return mix(xs[i],xs[i+1],ease(t))+t*(1-t)*((1-t)*tangents[i]-t*tangents[i+1]);
  }
  const slope=d=>(x(d+2)-x(d-2))/4;
  const half=d=>5.1+.36*sin(d*.4)+1.45*min(1.6,abs(slope(d)));
  return {x,slope,half};
 }
 function batch(world){
  const primitives=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),new T.DodecahedronGeometry(1,0),new T.CylinderGeometry(1,1,1,10),new T.ConeGeometry(1,1,12),new T.SphereGeometry(1,24,16),new T.SphereGeometry(1,10,7),
   new T.SphereGeometry(1,8,6),new T.SphereGeometry(1,6,4),new T.CylinderGeometry(1,1,1,5,1,true)];
  const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler(),color=new T.Color();
  const pos=[],colors=[],normals=[],indices=[];
  function piece(k,c,X,Y,Z,w,h,l,ry=0,rz=0,rx=0){
   q.setFromEuler(rot.set(rx,ry,rz,'YXZ'));
   const shape=primitives[k],a=shape.attributes.position.array,b=shape.attributes.normal.array;
   const start=pos.length/3;
   color.set(c);
   for(let i=0;i<a.length;i+=3){
    v.set(a[i]*w,a[i+1]*h,a[i+2]*l).applyQuaternion(q);
    pos.push(X+v.x,Y+v.y,Z+v.z);
    const shade=k===6||k===8?.88+.19*a[i+1]:1;
    colors.push(color.r*shade,color.g*shade,color.b*shade);
    v.set(b[i]/w,b[i+1]/h,b[i+2]/l).normalize().applyQuaternion(q);
    normals.push(v.x,v.y,v.z);
   }
   if(shape.index)for(const j of shape.index.array)indices.push(start+j);
   else for(let i=0;i<a.length/3;i++)indices.push(start+i);
  }
  const edge=new T.Vector3(),normal=new T.Vector3();
  function tri(c,a,b,d){
   const j=pos.length/3;
   pos.push(...a,...b,...d);indices.push(j,j+1,j+2);color.set(c);
   normal.fromArray(b).sub(v.fromArray(a)).cross(edge.fromArray(d).sub(v)).normalize();
   for(let i=0;i<3;i++){
    colors.push(color.r,color.g,color.b);normals.push(normal.x,normal.y,normal.z);
   }
  }
  function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,d,e,a);}
  function bake(parent=world,mat=matte){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setIndex(indices);
   const m=new T.Mesh(g,mat);parent.add(m);pos.length=colors.length=normals.length=indices.length=0;
   m.receiveShadow=mat===matte;
   return m;
  }
  function curve(c,fn,r,n){
   let a=fn(0);
   for(let i=1;i<=n;i++){
    const b=fn(i/n);pole(a,b,r,c);a=b;
   }
  }
  function pole(a,b,r,c){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
   piece(r<.09?9:3,c,a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,r,len,r,-Math.atan2(dz,dx),-Math.acos(dy/len));
  }
  return {primitives,matte,bright,piece,tri,quad,bake,curve,pole,pos,colors,normals,indices};
 }
 function launch({line,reduce,weather,send,note,onBack}){
  const dialog=document.createElement('dialog');
  const title=onBack?'沿着书里的河，去找小灯':'你画的河，流起来了';
  dialog.className='ink-trip';dialog.setAttribute('aria-label','小灯的河上旅行');
  dialog.innerHTML=`<canvas class="trip-view" aria-label="沿河航行，左右拖动改变船的位置"></canvas>
  <div class="trip-top"><button data-back>‹　回去画</button><button class="trip-map" data-map aria-label="俯瞰整条河"><canvas width="410" height="112"></canvas><span>俯瞰</span></button></div>
  <div class="trip-caption"><strong>${title}</strong><span>左右拖动小船，去碰水上的花灯</span></div>
  <div class="trip-foot"><div class="trip-count" aria-live="polite"><i></i><i></i><i></i><span>0 / 3</span></div><button data-go>出发　›</button><button data-replay hidden>再游一次</button><button data-finish hidden>递给小灯　›</button></div>`;
  document.body.append(dialog);
  const get=s=>dialog.querySelector(s),view=get('.trip-view'),cart=get('.trip-map canvas'),map=cart.getContext('2d');
  const go=get('[data-go]'),finish=get('[data-finish]'),replay=get('[data-replay]'),caption=get('.trip-caption'),overview=get('[data-map]');
  const {x,slope,half}=course(line);
  const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
  dialog.showModal();
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.08,360);
  const world=new T.Group();scene.add(world);
  const mist=weather==='fog';
  scene.fog=new T.FogExp2(mist?0xffe4cd:0xffd5ac,mist?.032:.021);
  const sunlight=new T.DirectionalLight(0xffddb0,2.37);
  sunlight.position.set(-38,55,-26);scene.add(sunlight,new T.HemisphereLight(0xfff3ec,0x9694b7,1.41));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  sunlight.castShadow=true;
  sunlight.position.set(-42,69,-96);
  sunlight.target.position.set(0,0,-52);scene.add(sunlight.target);
  const shade=sunlight.shadow;
  shade.mapSize.set(2048,2048);
  Object.assign(shade.camera,{left:-61,right:61,top:61,bottom:-61,near:1,far:185});
  shade.camera.updateProjectionMatrix();shade.bias=-.00032;shade.normalBias=.047;shade.radius=1.53;
  const mirror=new T.WebGLRenderTarget(640,360);
  const uniforms={clock:{value:0},size:{value:[1,1]},ref:{value:mirror.texture},flip:{value:1}};
  const marginCanvas=document.createElement('canvas');
  marginCanvas.width=512;marginCanvas.height=1;
  const ctx=marginCanvas.getContext('2d'),banks=ctx.createImageData(512,1);
  for(let j=0;j<512;j++){
   const d=j/511*156-20;
   const center=Math.round(1024*(x(d)+16));
   banks.data.set([center>>8,center&255,Math.round(half(d)*30),255],4*j);
  }
  ctx.putImageData(banks,0,0);
  const coast=new T.CanvasTexture(marginCanvas);
  coast.needsUpdate=true;
  uniforms.speed={value:0};uniforms.jump={value:new T.Vector3()};uniforms.banks={value:coast};uniforms.hull={value:new T.Vector3()};
  const sky=new T.Mesh(new T.SphereGeometry(260,36,18),new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,depthWrite:false,
   vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 v;uniform float flip;
   void main(){
    vec3 d=normalize(v);d.y*=flip;
    float h=max(0.,d.y);
    vec3 c=mix(vec3(1.,.82,.62),vec3(.98,.58,.51),smoothstep(0.,.23,h));
    c=mix(c,vec3(.32,.48,.69),smoothstep(.13,.55,h));
    c=mix(c,vec3(.1,.22,.43),smoothstep(.5,1.,h));
    float a=length(d-normalize(vec3(-.29,.205,-1.)));
    c+=vec3(.44,.36,.18)*exp(-a*6.);
    float veil=.5+.5*sin(55.*h+2.*sin(d.x*5.+d.z*11.)+4.*cos(11.*d.x+6.*d.z));
    c+=vec3(.15,.14,.088)*smoothstep(.24,.97,veil)*smoothstep(.04,.28,h)*(1.-smoothstep(.23,.48,h));
    c=mix(c,vec3(1.,.99,.82),1.-smoothstep(.061,.063,a));
    gl_FragColor=vec4(c,1.);}`
  }));sky.renderOrder=-10;scene.add(sky);
  const water=new T.Mesh(new T.PlaneGeometry(190,250),new T.ShaderMaterial({
   uniforms,vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`varying vec3 wp;uniform sampler2D ref,banks;uniform vec3 hull,jump;uniform float speed,clock;uniform vec2 size;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
   void main(){
    vec2 p=wp.xz,uv=gl_FragCoord.xy/size;float t=clock;
    float a=noise(p*vec2(1.2,7.1)+vec2(t*.4,t*1.7));
    float b=noise(p*vec2(.49,3.)-vec2(t*.22,t*.98));
    vec2 keel=mat2(cos(hull.z),sin(hull.z),-sin(hull.z),cos(hull.z))*(p-hull.xy);
    float run=clamp((keel.y+.6)*.21,0.,1.);
    float wake=abs(keel.x)-.394-1.27*sqrt(run);
    float wash=smoothstep(0.,.16,run)*(1.-smoothstep(.26,1.,run))*speed;
    float ripples=exp(-9.*abs(wake+.13*(a-b)))*wash;
    float h=(a+b-1.)+.27*ripples*sin(wake*29.+4.*t);
    float dist=distance(cameraPosition,wp);
    vec3 refl=texture2D(ref,uv+vec2(.0034,.021)*h).rgb;
    float f=clamp(cameraPosition.y/dist,0.,1.);
    vec3 blue=mix(vec3(.24,.59,.62),vec3(.04,.31,.39),smoothstep(.1,.9,f));
    blue+=vec3(.15,.23,.18)*noise(p*.44+t*.09);
    vec3 c=mix(blue,refl,.21+.46*pow(1.-f,2.));
    float sun=abs(normalize(wp-cameraPosition).x+.275+h*.14);
    c+=vec3(1.,.68,.29)*smoothstep(.04,.61,h)*exp(-sun*6.)*(1.-f);
    float near=1.-smoothstep(13.,42.,dist);
    float glint=smoothstep(.524,.653,h)*near;
    c+=vec3(.68,.76,.66)*glint*smoothstep(.025,.69,a-b+.14);
    float filaments=abs(sin(19.*wake+2.*sin(keel.y*3.+a)+1.5*h-5.*t));
    c+=vec3(.59,.78,.725)*ripples*(.15+.79*smoothstep(.67,.96,filaments))*(.19+1.1*b);
    c+=vec3(.13,.22,.24)*wash*exp(-19.*abs(wake-.32))*(.51+b);
    float eye=length((p-jump.xy)*vec2(.49,.95));
    c*=1.-.43*jump.z*exp(-eye*eye);
    c+=vec3(.66,.81,.78)*jump.z*(1.-smoothstep(.02,.12,abs(eye-1.4+a*.2)))*b;
    float row=clamp((-p.y+20.)/156.,0.,1.)*511.;
    vec3 sampleBank=mix(texelFetch(banks,ivec2(int(row),0),0).rgb,texelFetch(banks,ivec2(min(511,int(row)+1),0),0).rgb,fract(row))*255.;
    vec2 margin=vec2((sampleBank.r*256.+sampleBank.g)/1024.-16.,sampleBank.b/30.);
    float shore=max(0.,margin.y-abs(p.x-margin.x));
    c=mix(c,vec3(.17,.52,.44),.54*exp(-shore*1.38));
    c+=vec3(.28,.39,.33)*(1.-smoothstep(.02,.093,abs(shore-.15-.21*h)))*smoothstep(.29,.73,b);
    float radius=length(keel*vec2(1.6,.67));
    c*=1.-.56*exp(-1.6*radius*radius);
    c+=vec3(1.,.62,.14)*.31*exp(-3.*dot(keel,keel))*(1.+h);
    c+=vec3(.26,.41,.37)*exp(-23.*abs(radius-.784-h*.072))*(.13+.72*b);
    gl_FragColor=vec4(mix(c,vec3(1.,.8,.65),smoothstep(26.,83.,dist)*(1.-smoothstep(5.,29.,cameraPosition.y))),1.);}`
  }));
  water.rotation.x=-PI/2;water.position.z=-52;scene.add(water);
  let seed=87412;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const {primitives,matte,bright,piece,tri,quad,bake,curve,pole,pos,colors,normals,indices}=batch(world);
  const gold=0xffcc71,ink=0x34475a,wood=0x734537;
  const tint=new T.Color(),edgeA=new T.Vector3(),edgeB=new T.Vector3(),pt=new T.Vector3();
  // Indexed cross sections share normals along the seams and stay in the current batch.
  function skin(rows,steps,point,loop=false){
   const base=pos.length/3,stride=loop?steps:steps+1;
   for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
    const [a,b,c,color,shade=1]=point(j/rows,i/steps);
    tint.set(color);
    pos.push(a,b,c);colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
   }
   for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
    const idx=base+j*stride+i;
    const prev=i?idx-1:loop?idx+stride-1:idx,next=i<stride-1?idx+1:loop?idx-stride+1:idx;
    edgeA.fromArray(pos,next*3).sub(pt.fromArray(pos,prev*3));
    edgeB.fromArray(pos,3*(j<rows?idx+stride:idx)).sub(pt.fromArray(pos,3*(j?idx-stride:idx)));
    edgeA.cross(edgeB).normalize();
    normals.push(edgeA.x,edgeA.y,edgeA.z);
    if(j<rows&&i<steps)indices.push(idx,next,idx+stride,next,next+stride,idx+stride);
   }
  }
  const lampGlass=[];
  function paperLamp(X,Y,Z,r){
   lampGlass.push([X,Y,Z,r]);
   for(let j=0;j<10;j++){
    const a=j*PI/5;
    curve(0xc74719,t=>{
     const radial=r*1.03*sin(.49+2.16*t);
     return [X+radial*cos(a),Y+r*1.45*cos(.49+2.16*t),Z+radial*sin(a)];
    },r*.037,7);
   }
   for(const s of [-1,1]){
    piece(3,0x913b23,X,Y+s*r*1.33,Z,r*.55,r*.22,r*.55);
    piece(3,0xeaa540,X,Y+s*r*1.23,Z,r*.61,r*.11,r*.61);
   }
   for(const k of [-1,1]){
    piece(3,0xe8672c,X,Y+k*r*.944,Z,.81*r,.09*r,.81*r);
    piece(3,0xffbf5b,X,Y+k*r*1.08,Z,.727*r,.045*r,.727*r);
   }
   for(let j=0;j<5;j++){
    const a=j*1.256637;
    pole([X,Y-1.37*r,Z],[X+cos(a)*r*.166,Y-2.21*r,Z+sin(a)*r*.166],r*.033,0xc54a26);
    piece(8,gold,X+cos(a)*r*.166,Y-2.225*r,Z+sin(a)*r*.166,.044*r,.109*r,.044*r);
   }
   shine(world,X,Y,Z,7*r);
  }
  const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=96;
  const brush=glowMap.getContext('2d'),glow=brush.createRadialGradient(48,48,0,48,48,48);
  for(const [i,a] of [[0,1],[.14,.7],[.38,.22],[1,0]])glow.addColorStop(i,'rgba(255,255,255,'+a+')');
  brush.fillStyle=glow;brush.fillRect(0,0,96,96);
  const glowTex=new T.CanvasTexture(glowMap);
  const bloom=new T.SpriteMaterial({map:glowTex,color:0xffb147,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  function shine(parent,X,Y,Z,r){const s=new T.Sprite(bloom);s.position.set(X,Y,Z);s.scale.setScalar(r);parent.add(s);return s;}
  const crowns=[];
  function crown(c,X,Y,Z,w,h,l){
   crowns.push({c,X,Y,Z,w,h,l});
  }
  function leaves(){
   let leafSeed=713;
   const random=()=>((leafSeed=leafSeed*16807%2147483647)/2147483647);
   const pigment=new T.Color(),sun=new T.Color(0xffcf61);
   const foliage=matte.clone();
   foliage.onBeforeCompile=s=>{
    s.uniforms.windTime=uniforms.clock;
    s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wind=sin(position.x*.82+position.z*.77+windTime*1.8)+.49*cos(position.y*5.+windTime*3.12);
     transformed.x+=.052*wind*smoothstep(.48,3.,position.y);
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal*=faceDirection;
    `).replace('#include <opaque_fragment>',`
     float gold=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     outgoingLight+=vec3(1.,.54,.13)*gold*max(0.,n.y*.6-n.x*.44-n.z*.38)*.42;
     #include <opaque_fragment>
    `);
   };
   function finishCrowns(){
    const mesh=bake(world,foliage);
    mesh.castShadow=mesh.receiveShadow=true;
   }
   // Spatial batches let the frustum drop trees behind the boat.
   crowns.sort((a,b)=>a.Z-b.Z);
   let edge=crowns[0].Z+9;
   for(const {c,X,Y,Z,w,h,l} of crowns){
    if(Z>edge){finishCrowns();edge=Z+9;}
    const size=Math.min(w,h,l);
    for(let j=0;j<4;j++){
     const a=j*2.4+.67*X,t=j*.36-.46,span=Math.sqrt(1-t*t);
     const scale=.28+random()*.22;
     pigment.set(c).multiplyScalar(.95+.2*t+random()*.15);
     piece(8,pigment,X+w*.8*span*cos(a),Y+h*t,Z+l*.8*span*sin(a),w*scale,h*scale,l*scale);
    }
    const start=pos.length;
    piece(7,c,X,Y,Z,w,h,l);
    for(let i=start;i<pos.length;i+=3){
     const a=(pos[i]-X)/w,b=(pos[i+1]-Y)/h,z=(pos[i+2]-Z)/l;
     const bump=.963+.096*sin(5*a+3*Y)*cos(6*z+4*b+X);
     pos[i]=X+w*a*bump;pos[i+1]=Y+h*b*bump;pos[i+2]=Z+l*z*bump;
     const light=.73+.4*b+.16*sin(a*7+z*5);
     for(let j=i;j<i+3;j++)colors[j]*=light;
     normals[i]=a;normals[i+1]=b;normals[i+2]=z;
    }
    const count=size<.55?35:64;
    for(let j=0;j<count;j++){
     const az=j*2.4,ny=(j+.5)*2/count-1,t=Math.sqrt(1-ny*ny);
     const nx=t*cos(az),nz=t*sin(az),r=.913+random()*.108;
     const px=X+r*w*nx,py=Y+r*h*ny,pz=Z+r*l*nz;
     const length=min(1.32,size+.17)*(.165+random()*.135);
     pigment.set(c).lerp(sun,random()**3*.24).multiplyScalar(.77+.39*ny+random()*.48);
     const a=az+random()*2.6-1.3;
     const dx=length*cos(a),dz=length*sin(a),dy=length*(ny*.42+random()*.64-.46);
     const i=pos.length/3;
     pos.push(px-dx*.53,py-dy*.53,pz-dz*.53,px-dz*.57,py+length*.23,pz+dx*.57,
              px+dx*.62-dz*.36,py+dy*.77,pz+dz*.62+dx*.36,
              px+dx*.84,py+dy,pz+dz*.84,px+dx*.5+dz*.46,py+dy*.52,pz+dz*.5-dx*.46,
              px+dz*.57,py,pz-dx*.57);
     indices.push(i,i+1,i+2,i,i+2,i+3,i,i+3,i+4,i,i+4,i+5);
     for(const f of [.46,.92,1.14,1.44,1.05,.73]){
      colors.push(pigment.r*f,pigment.g*f,pigment.b*f);
      normals.push(nx,ny+.18,nz);
     }
    }
   }
   finishCrowns();
   crowns.length=0;
  }
  function bough(A,B,r,hue,bend){
   const [x,y,z]=A,[dx,dy,dz]=B.map((p,i)=>p-A[i]);
   skin(3,6,(t,u)=>{
    const a=2*PI*u+z*2.1+.25*t,w=r*(1-.68*t)*(1+.35*(1-t)**4);
    return [x+t*dx+cos(a)*w+bend*sin(t*PI),y+t*dy,z+t*dz+sin(a)*w,hue,.75+.16*t+.18*sin(a*2)];
   },true);
  }
  function tree(X,Y,Z,s,autumn){
   const bark=0x604438;
   piece(3,0x587b4d,X+s*.34,.484,Z+.32,s*1.74,.012,s*1.26,Z);
   piece(3,0x466747,X,.496,Z,s*.84,.012,s*.72,Z);
   bough([X,Y,Z],[X+.22*s,Y+s*3.08,Z],s*.209,bark,s*.12*cos(Z));
   for(let j=0;j<3;j++){
    const a=j*PI*.666+Z;
    bough([X,Y+s*.752,Z],[X+.42*s*cos(a),.423,Z+.42*s*sin(a)],s*.103,0x724737,.066*s);
   }
   const shades=autumn?[0xe36f47,0xffac54,0xcd4f39,0xffc262]:[0x347567,0x618e55,0x8eaf60,0x21635f];
   for(let i=0;i<5;i++){
    const a=i*2.4,r=i===4?0:s*(.75+rnd()*.48),px=X+cos(a)*r,pz=Z+sin(a)*r,py=Y+s*(i===4?4.1:2.45+.95*rnd());
    const fork=[X+s*(.09+.12*cos(Z)),Y+s*(1.05+.23*i),Z];
    const elbow=[mix(fork[0],px,.52),mix(fork[1],py,.52),mix(Z,pz,.52)];
    bough(fork,[px,py,pz],.116*s,bark,.07*s*cos(a));
    bough(elbow,[px+.63*s*sin(a),py-.23*s,pz+.37*s*cos(a)],.058*s,0x764731,.09*s);
    crown(shades[i===4?2:i%4],px,py,pz,s*(1.18+rnd()*.64),s*(.91+rnd()*.57),s*1.42);
   }
  }
  function home(X,Z,s,side){
   const y=.46,wall=pick([0xffefd2,0xf3ddbd,0xf8eacd]),roof=pick([0x34435a,0x354e5b,0x32445c]);
   const stories=rnd()<.44?2:1;
   piece(0,0x667685,X,y+.091*s,Z,4.33*s,.43*s,4.52*s);
   for(let f=0;f<stories;f++){
    const base=y+f*2.45*s,w=(f?1.8:2.04)*s,h=2.51*s;
    piece(0,wall,X,base+h/2,Z,w*2,h,4.25*s);
    for(const u of [-1,1]){
     piece(0,wood,X+w*u,base+h/2,Z+2.13*s,s*.18,h,s*.15);
     piece(0,wood,X-side*w,base+h/2,Z+u*2.13*s,s*.18,h,s*.15);
     for(let j=-1;j<=1;j++){
      const a=j*1.11*s;
      piece(0,wood,X+a,base+1.34*s,Z+u*2.14*s,.89*s,1.39*s,.06*s);
      piece(0,0xffb554,X+a,base+1.37*s,Z+u*2.19*s,.69*s,1.13*s,.05*s);
      piece(0,wood,X+a,base+1.36*s,Z+u*2.23*s,.051*s,1.19*s,.05*s);
      piece(0,wood,X-side*(w+.028),base+1.34*s,Z+a,.09*s,1.48*s,.93*s);
      piece(0,gold,X-side*(w+.08),base+1.34*s,Z+a,.03*s,1.21*s,.72*s);
      piece(0,wood,X-side*(w+.1),base+1.34*s,Z+a,.04*s,1.32*s,.06*s);
     }
    }
    const top=base+h;
    const shoreX=X-side*(w+.182*s);
    for(const v of [-1,1]){
     piece(0,0x93432d,shoreX,base+(1.38+.823*v)*s,Z,.123*s,.132*s,4.28*s);
     piece(0,0xb76436,X,base+(1.38+.823*v)*s,Z+2.247*s,w*2+.15*s,.117*s,.132*s);
     for(let j=-1;j<=1;j++){
      const t=1.11*j*s;
      piece(0,wood,X+t+.199*s*v,base+1.36*s,Z+2.232*s,.028*s,1.19*s,.031*s);
      piece(0,wood,X-side*(w+.105),base+1.36*s,Z+t+.193*s*v,.041*s,1.24*s,.027*s);
     }
     const cornerX=X+v*w;
     piece(0,0x763427,cornerX,top-.177*s,Z+2.47*s,.22*s,.179*s,1.033*s);
     piece(0,0xc9773b,cornerX,top-.295*s,Z+2.38*s,.244*s,.081*s,.711*s);
     piece(0,wood,X+v*(w+.052*s),top+.21*s,Z,.08*s,.474*s,.085*s);
     for(const q of [-1,1])pole([X+v*(w+.062*s),top+.626*s,Z],[X+v*(w+.062*s),top,Z+q*1.15*s],.048*s,wood);
    }
    for(let j=-1;j<=1;j++){
     for(const v of [-1,1]){
      piece(0,wood,X+j*1.11*s,base+(1.34+v*.366)*s,Z+2.23*s,.77*s,.052*s,.064*s);
      piece(0,wood,X-side*(w+.121),base+(1.34+v*.366)*s,Z+j*1.11*s,.043*s,.053*s,.79*s);
     }
    }
    piece(0,wood,X,top-.11*s,Z,w*2+.3*s,.23*s,4.7*s);
    for(const u of [-1,1]){
     for(let j=-4;j<4;j++){
      const e=(j,t)=>[X+j*(w+.65*s)/4,top+s*(1.2*(1-t)+.32*(j/4)**4*t),Z+u*2.93*s*t];
      for(let c=0;c<2;c++){
       const a=e(j,c*.5),b=e(j+1,c*.5),d=e(j+1,(c+1)*.5),k=e(j,(c+1)*.5);
       if(c===0){d[1]-=.24*s;k[1]-=.24*s;}else{a[1]-=.24*s;b[1]-=.24*s;}
       quad(roof,a,b,d,k);pole(a,k,.045*s,0x506072);
       if(c===1){
        pole(k,d,.095*s,ink);
        for(const p of [k,[(d[0]+k[0])*.5,(k[1]+d[1])*.5,k[2]]])
         piece(3,0x5c7082,p[0],p[1],p[2],.091*s,.31*s,.091*s,0,0,1.25*u);
       }
      }
     }
     tri(wall,[X+u*w,top,Z+2.11*s],[X+u*w,top,Z-2.11*s],[X+u*w,top+1.18*s,Z]);
    }
    piece(0,ink,X,top+1.2*s,Z,w*2+1.56*s,.22*s,.22*s);
    piece(0,0x597989,X,top+1.327*s,Z,w*2+1.67*s,.067*s,.21*s);
    for(const k of [-1,1]){
     const end=X+k*(w+.71*s);
     curve(ink,t=>[end+k*.44*s*t,top+(1.24+.318*t*t)*s,Z],.093*s,4);
     piece(7,gold,end+k*.441*s,top+1.591*s,Z,.087*s,.125*s,.087*s);
     const tip=(t,q)=>[X+k*(w+.657*s),top+s*(1.2*(1-t)+.32*t-.48*min(t,1-t)),Z+q*2.93*s*t];
     for(const q of [-1,1]){
      for(let j=0;j<8;j++){
       const a=tip(j/8,q),b=tip((j+1)/8,q);
       pole(a,b,.084*s,0x435a72);piece(1,0x6f8a98,...a,.111*s,.066*s,.089*s);
      }
     }
    }
   }
  }
  function bridge(d){
   const center=x(d),r=half(d)+1.9;
   function arc(t){return .46+3.28*(1-t*t);}
   for(let i=-16;i<16;i++){
    const a=i/16,b=(i+1)/16,X=center+r*a,Y=arc(a),X2=center+r*b,Y2=arc(b);
    piece(0,i%2?0xaf7150:0xc58c62,(X+X2)/2,(Y+Y2)/2,-d,r/16+.05,.43,2.45,0,Math.atan2(Y2-Y,X2-X));
    for(const side of [-1,1]){
     const Z=-d+side*1.19;
     pole([X,Y-.28,Z],[X2,Y2-.28,Z],.054,0xe9a252);
     const face=Z+side*.092;
     quad(i%2?0xa94a27:0x993326,[X,Y+.136,face],[X2,Y2+.136,face],[X2,Y2-.153,face],[X,Y-.153,face]);
     pole([X,Y+.182,face],[X2,Y2+.182,face],.041,0xffbb61);
     if(i%2===0){
      piece(8,0xffcc80,X,Y,face+side*.042,.049,.049,.029);
      piece(0,0x5d3328,X,Y-.219,-d,.11,.223,2.701,0,Math.atan2(Y2-Y,X2-X));
     }
     pole([X,Y+1.019,Z],[X2,Y2+1.019,Z],.035,0xffad5e);
     if(i%2)piece(0,0xb84422,X,Y+.64,Z,.061,.67,.093);
     if(!(i%2)){
      piece(0,0x993d29,X,Y+.55,Z,.14,1.35,.14);
      piece(0,0x683833,X,Y+1.21,Z,.23,.066,.23);
      piece(8,0xffc264,X,Y+1.3,Z,.084,.125,.084);
      piece(3,0xe08832,X,Y+1.226,Z,.113,.062,.113);
      piece(0,0x71352e,X,Y+1.153,Z,.194,.103,.192);
      piece(0,0xe2a04c,X,Y+.19,Z,.179,.12,.179);
     }
     pole([X,Y-.16,Z],[X2,Y2-.16,Z],.104,0x672f26);
     if(i%4===0&&i!==-16){
      piece(0,0xab4930,X,Y+.52,Z,.34,.34,.08,0,.785);
      piece(0,0xffc162,X,Y+.52,Z,.145,.145,.1,0,.785);
     }
     for(const h of [.34,.94])pole([X,Y+h,Z],[X2,Y2+h,Z],.086,0xae422e);
    }
   }
   for(const side of [-1,1]){
    if(side===1)for(const s of [-1,1]){
     const end=center+r;
     piece(0,0x993d29,end,1.01,-d+s*1.19,.14,1.35,.14);
     piece(0,0x683833,end,1.67,-d+s*1.19,.23,.066,.23);
     piece(6,0xffc264,end,1.76,-d+s*1.19,.086,.1,.086);
    }
    const X=center+side*(r-1.6);
    piece(0,wood,X,1,-d,.45,3,2.22);
    piece(0,0x805941,X,.188,-d,.926,.644,2.76);
    piece(0,0xa37853,X,.518,-d,1.024,.153,2.876);
    for(const k of [-1,1]){
     pole([X,.41,-d+k*1.09],[X-side*2.27,2.54,-d+k*1.09],.138,0x732c22);
     pole([X,.39,-d+k*1.09],[X-side*2.56,2.512,-d+k*1.09],.038,0xcb6644);
     for(let j=0;j<3;j++){
      const u=1.4+j*.313;
      piece(0,j%2?0xa3472b:0x7f3729,X-side*.33,u,-d+k*1.102,1.68-.18*j,.174,.291);
     }
     piece(3,0x784333,X,.59,-d+k*1.084,.334,1.7,.334);
     for(let j=0;j<3;j++)piece(3,gold,X,.82+j*.104,-d+k*1.084,.348,.061,.348);
    }
    piece(0,0x66382d,X,3.04,-d+1.21,.17,2.7,.17);
    paperLamp(X,4.48,-d+1.21,.34);
   }
  }
  function rock(X,Y,Z,w,h,l,hue){
   skin(4,8,(t,v)=>{
    const a=v*2*PI,r=[.92,1.03,.94,.645,.005][t*4]*(1+.122*sin(a*3+X)+.1*cos(5*a-Z));
    return [X+r*w*cos(a),Y+h*(t*1.61-.666+.09*sin(a+Z)*r),Z+l*r*sin(a),hue,.46+.63*t+.08*sin(a*4+Z)];
   },true);
  }
  function pad(X,Y,Z,r,a,hue){
   const leaf=(t,v)=>{
    const b=2*(PI-.171)*v+a,p=t*r*(1+.049*cos(4*b+X));
    return [X+p*cos(b),Y+p*(.079+.075*sin(3*b)*t),Z+p*.861*sin(b)];
   };
   skin(2,16,(t,v)=>[...leaf(.018+.982*t,v),hue,.67+.45*t+.091*cos(5*PI*v)]);
   for(let j=0;j<6;j++){
    const a=(j+.5)/6,p=leaf(.06,a),q=leaf(.77,a-.015),s=leaf(.79,a+.011);
    p[1]+=.006;q[1]+=.006;s[1]+=.006;tri(0xa2be62,p,q,s);
   }
  }
  const petalHue=new T.Color(0xfff4d2);
  function lotus(X,Y,Z,r,a,layer,hue){
   const width=layer?.294:.421,span=layer?.736:1.02;
   skin(r>.5?8:4,4,(t,v)=>{
    const w=r*width*(v*2-1)*(.04+sin(t*PI)**.797),z=r*(.045+span*t);
    return [X+sin(a)*z+cos(a)*w,Y+r*(t*t*(layer?.861:.542)+.122*(v*2-1)**2+.066*sin(t*PI)),
     Z+cos(a)*z-sin(a)*w,tint.set(hue).lerp(petalHue,(layer?.42:.063)+t*.512),.77+.32*t];
   });
  }
  const tone=new T.Color(),cliffLight=new T.Color(0x9aac88);
  const arches=[29,73,113];
  for(const side of [-1,1]){
   const bank=(d,r,y)=>[x(d)+side*(half(d)+r),y,-d];
   for(let i=-40;i<273;i++){
    if(i%64===0)bake().castShadow=true;
    const a=i/2,b=a+.5;
    quad(0xa77457,bank(a,0,-.48),bank(b,0,-.48),bank(b,.18,.28),bank(a,.18,.28));
    quad(0xe6ba77,bank(a,.18,.28),bank(b,.18,.28),bank(b,.75,.47),bank(a,.75,.47));
    quad(0x779954,bank(a,.75,.47),bank(b,.75,.47),bank(b,46,.47),bank(a,46,.47));
    if(i%2===0){
     const atPier=side===1&&abs(a-103.5)<4.3;
     const [X,,Z]=bank(a,(atPier?3.7:.88)+rnd()*1.65,0);
     crown(pick([0x528150,0x9caa3e,0x3c7658,0xca9041]),X,.59,Z,1+rnd(),.34+rnd()*.65,1.18);
     if(rnd()<.54){
      const hue=pick([0x788783,0x526578,0xabb2a1]),x0=x(a)+side*(half(a)-rnd()*.28)+(atPier?2.55:0);
      const w=.2+rnd()*.6,h=.18+rnd()*.42,l=.32+rnd()*.5;
      rock(x0,.07,Z,w,h,l,hue);
      rock(x0-side*.45,.031,Z+.264,.331*w,.51*h,.52*l,0x8c9994);
     }
    }
    if(rnd()<.48){
     const [X,,Z]=bank(a,(side===1&&abs(a-103.5)<3.3?2.72:-.15)-rnd()*1.12,0);
     for(let j=0;j<5;j++){
      const h=.48+rnd()*.83;
      const hue=pick([0xc4b75f,0x7a9846,0x508253]),bend=rnd()-.5,z=Z+j*.13;
      skin(3,2,(t,v)=>[X+bend*t*t+(v-.5)*(.144*(1-t*t)+.003),h*t,z+.35*t*t-.03*sin(PI*v),hue,.43+.986*t]);
     }
     if(rnd()>.42)pad(X-side*.57,.025,Z,.422,a,0x679454);
     if(i%6===0){
      pole([X,.015,Z],[X+.15,1.31,Z],.019,0x929543);
      piece(7,0xb06d34,X+.155,1.347,Z,.043,.208,.043,0,-.123);
     }
    }
   }
   for(let d=-8;d<123;d+=2.2+rnd()*3.9){
    const lot=side*max(...[-3,-1.5,0,1.5,3].map(v=>side*x(d+v)+half(d+v)));
    const X=lot+side*(3.4+2*rnd());
    if(rnd()<.32&&arches.every(v=>abs(v-d)>4))home(X,-d,.72+rnd()*.39,side);
    else tree(X-side*1.1,.33,-d,.75+rnd()*.97,rnd()<.37);
    tree(X+side*6,.28,-d+1.3,1.1+rnd()*1.79,rnd()<.2);
    const rockColor=pick([0x426d70,0x70877a,0x4f8280]),height=5+rnd()*13;
    skin(6,11,(t,v)=>{
     const a=2*PI*v,r=Math.sqrt(1-t*t)*(.87+.156*sin(3*a+d)+.064*cos(5*a+3*t))+.005;
     return [X+side*(19+.65*t)+10*r*cos(a),-1+height*t,11*r*sin(a)-d+2*t,
      tone.set(rockColor).lerp(cliffLight,.46*t),.58+.445*t+.075*sin(3*a-d)];
    },true);
   }
   bake().castShadow=true;
   for(let i=0;i<14;i++){
    const d=3.8+i*7.8+side*1.1;
    if(arches.some(v=>abs(d-v)<2.6))continue;
    const [X,,Z]=bank(d,.06,.12);
    piece(3,0x635450,X,.139,Z,.171,.588,.171);
    piece(3,0xca9356,X,.443,Z,.195,.102,.195);
    pole([X,2.166,Z],[X-side*.414,2.59,Z],.038,0x8c482a);
    for(const y of [.551,2.117,2.436,2.639])piece(3,0xe59849,X,y,Z,.096,.055,.096);
    piece(3,wood,X,1.29,Z,.08,2.75,.08);piece(0,wood,X-side*.35,2.58,Z,.98,.09,.09);
    piece(3,0xa95830,X-side*.7,2.35,Z,.023,.42,.023);
    paperLamp(X-side*.7,1.96,Z,.235);piece(3,wood,X-side*.7,1.65,Z,.11,.067,.11);

    const lx=X-side*.7;
    piece(3,0xb63924,lx,1.49,Z,.036,.291,.036);piece(2,gold,lx,1.54,Z,.047,.055,.047);
   }
  }
  for(const d of arches)bridge(d);
  for(const side of [-1,1]){
   for(let i=0;i<460;i++){
    const d=rnd()*119,r=rnd()*2.7+1.7;
    const X=x(d)+side*(half(d)+r)+(side===1&&abs(d-103.5)<2.82?2.7:0);
    const tint=pick([0xbec165,0x94b24e,0x446f44,0xe0b353]);
    for(let j=0;j<4;j++){
     const a=X+j*.082;
     tri(tint,[a,.47,-d],[a+.09,.47,-d],[a+rnd()*.37-.11,.6+rnd()*.44,-d+.1]);
    }
    if(i%5===0)piece(1,pick([0xffe79b,0xff9f71,0xf4bb74]),X,.91,-d,.11,.12,.12);
   }
  }
  for(let i=0;i<13;i++){
   const z=-101.5-i*.33;
   piece(0,i%2?0x9c623e:0xbb8151,3.71,.33,z,4.6,.17,.304);
   for(const X of [1.75,5.33])piece(7,0x523e33,X,.414,z,.042,.012,.042);
   for(let n=0;n<3;n++){
    const X=2.23+1.23*n+.31*sin(i);
    curve(i%2?0x8e5037:0xaa6f40,t=>[X-.37+.823*t,.413,z+.101*cos(i+n)+.015*sin(i+8*t)],.006,5);
   }
  }
  for(const X of [1.627,5.519])piece(0,0x6f3f2e,X,.167,-103.489,.21,.207,4.12);
  for(const X of [1.54,5.62])for(const d of [101.5,105.33])piece(3,wood,X,.25,-d,.114,1.43,.114);
  piece(0,wood,2.13,1.65,-104,.15,2.55,.15);
  piece(0,wood,1.8,2.8,-104,.98,.1,.13);
  paperLamp(1.52,2.37,-104,.3);
  piece(0,0xc54a32,3.55,1.33,-104,1.03,1.76,.81);
  for(const y of [.548,.664,2.094])piece(0,0xb2402a,3.55,y,-104,1.169,.074,.937);
  for(let j=0;j<5;j++)piece(0,0xe77542,3.017,1.28,-103.723-j*.14,.036,1.267,.017);
  for(const k of [-1,1]){
   for(let i=-3;i<=3;i++){
    const z=-104+.2*i;
    pole([3.55,2.72,z],[3.55+k*.737,2.296,z],.048,0x425679);
    piece(7,0x627c8f,3.55+k*.731,2.29,z,.064,.067,.065);
   }
   for(const y of [.782,1.752])piece(7,gold,3.55+k*.413,y,-103.569,.037,.039,.029);
  }
  pole([3.55,2.72,-104.696],[3.55,2.72,-103.304],.076,0x415676);
  piece(5,gold,3.55,2.799,-103.381,.073,.094,.073);
  piece(0,ink,3.55,2.24,-104,1.21,.19,1);
  piece(0,0x43282a,3.55,1.88,-103.58,.72,.112,.05);
  piece(0,0xffedb2,3.55,1.31,-103.57,.62,.39,.037);
  for(const k of [-1,1])pole([3.55+k*.31,1.49,-103.544],[3.55,1.23,-103.544],.024,0xb86243);
  for(const k of [-1,1]){
   piece(0,0xf19e4b,3.55+k*.459,1.33,-103.58,.038,1.68,.056);
   piece(0,0x8c3427,3.55,1.33+k*.753,-103.574,1.08,.087,.105);
   for(const z of [-101.5,-105.33]){
    const px=3.58+k*2.04;
    piece(3,0xb87640,px,.972,z,.16,.098,.16);
    for(let j=0;j<4;j++)piece(3,0xd8a366,px,.702+.052*j,z,.132,.043,.132);
   }
   pole([3.55,2.65,-104],[3.55+k*.72,2.244,-104],.081,ink);
   piece(0,0x344361,3.55+k*.34,2.45,-104,.808,.099,1.28,0,-k*.53);
  }
  tri(0x8a3225,[2.99,2.298,-103.55],[3.55,2.622,-103.55],[4.11,2.298,-103.55]);
  piece(5,gold,3.55,1.229,-103.531,.081,.081,.032);
  piece(0,0xf4b863,3.55,1.993,-103.518,.814,.043,.129);
  for(let j=0;j<37;j++){
   const a=j*2.4;
   const hue=pick([0x3e667a,0x567989,0x85938c]),w=12+rnd()*17,h=12+rnd()*33,l=15+rnd()*17;
   skin(8,15,(t,u)=>{
    const b=u*2*PI,r=(.91+.14*cos(3*b+a)+.113*sin(5*b-t*2))*Math.sqrt(1-t*t)+.004;
    return [cos(a)*79+w*(r*cos(b)-.31*t),-5+h*t,96*sin(a)-54+l*r*sin(b)-32*ease(clamp((-sin(a)-.681)*3.2)),tone.set(hue).lerp(cliffLight,.34*t),.691+.482*t];
   },true);
  }
  bake().castShadow=true;
  for(let i=0;i<26;i++){
   const X=rnd()*118-59,Y=9+rnd()*19,Z=-30-rnd()*125;
   for(let j=0;j<5;j++)piece(6,0xffe3bb,X+j*2,Y+rnd(),Z,3+rnd()*5,.3+rnd()*1.4,2.2);
  }
  const clouds=bake(world,bright.clone());clouds.material.transparent=true;clouds.material.depthWrite=false;
  for(let j=0;j<1300;j++){
   const d=rnd()*129-12;
   piece(0,pick([0xacddd1,0x9accbc,0xffde98]),x(d)+(rnd()-.5)*half(d)*1.9,.013,-d,.08+rnd()*.47,.006,.012+rnd()*.019,rnd()*.16);
  }
  bake(world,bright);
  for(const side of [-1,1]){
   for(let i=0;i<44;i++){
    const d=i*2.63+.93+side*.92,X=x(d)+side*(half(d)-.95-rnd()*.97),Z=-d;
    if(side===1&&abs(d-103.5)<3){rnd();continue;}
    const r=.23+rnd()*.26;
    for(let k=0;k<3;k++){
     const s=k?r*.69:r,px=X+k*.39*side,pz=Z+k*.34;
     pad(px,.041+.011*k,pz,s,k+i*.61,k?0x548e64:0x39785a);
    }
    if(i%3===1)continue;
    pole([X,0,Z],[X,.194,Z],.018,0x53834b);
    for(let k=0;k<12;k++){
     const a=k*PI/3+(k>5?.52:0);
     lotus(X,k>5?.091:.068,Z,.351,a,k>5,k>5?0xffb082:0xf76c78);
    }
    piece(7,0xffbd49,X,.239,Z,.107,.159,.107);
   }
   bake();
   for(let j=0;j<7;j++){
    const d=6+j*16.6+(side===1?4.5:0);
    if(arches.some(v=>abs(d-v)<3.9))continue;
    const X=x(d)+side*(half(d)+.89),Z=-d;
    bough([X,.27,Z],[X-.36*side,3.81,Z],.255,0x755136,.31*side);
    for(let k=0;k<13;k++){
     const a=k*2.4,r=1.04+rnd()*1.32;
     const z=Z+cos(a)*r;
     const edge=x(-z)+side*(half(-z)-.43);
     const top=[side*max(side*edge,side*(X+sin(a)*r)-.65),3.96+rnd()*1.32,z];
     bough([X-.31*side,3.36,Z],top,.103,0x755136,.17*sin(a));
     crown(0x809e4d,...top,.94,.6,.78);
     for(let n=0;n<3;n++){
      const v=top[2]+.23*(n-1),l=.95+2.45*rnd();
      const u=side*max(side*x(-v)+half(-v)-.47,side*(top[0]+.33*(n-1)));
      const droop=t=>[u+.175*sin(t*3.45+a)*t,top[1]-l*t,v+.126*t*cos(a+t*4)];
      curve(0x96a048,droop,.009,4);
      for(let i=0;i<13;i++){
       const t=i/13,[x,y,z]=droop(t),m=i%2?1:-1,q=.25*(1.2-.36*t);
       const p=[x+.135*m,y-.49*q,z+.061*sin(a)],hue=i%3?0x86a850:0xc1c963;
       quad(hue,[x,y,z],[p[0]-.046,p[1],p[2]],[p[0]+.091*m,y-q*1.37,z],[p[0]+.044,p[1],p[2]+.046]);
      }
     }
    }
   }
  }
  bake();
  leaves();
  for(const [X,Y,Z,r] of lampGlass)piece(6,0xffb337,X,Y,Z,r,r*1.45,r);
  bake(world,bright);
  const koi=[];
  for(let i=0;i<18;i++){
   const fish=new T.Group();world.add(fish);
   skin(16,12,(u,v)=>{
    const a=v*PI*2,r=.008+.116*sin(PI*(u**.742))**.869;
    const f=sin(a),q=cos(a),patch=(u-.31)**2+.02*(1-f)<.016||(u-.658)**2+.03*(1-f)<.016;
    return [r*q,.848*r*f,.641*u-.32,patch?(i%4?0xe95224:0x343e49):0xffe0a5,1+.24*f];
   },true);
   for(const side of [-1,1]){
    piece(7,ink,side*.084,.04,-.19,.022,.024,.024);
    piece(8,0xfff9ba,side*.093,.05,-.21,.009,.01,.01);
    skin(5,4,(t,v)=>[side*(.039*t+.102*v*t),.02*t+.032*sin(PI*v),.241+t*(.134+.107*v),0xf8843e,1+.25*t]);
    skin(5,3,(t,v)=>[side*(.078+.141*t),.022*sin(t*PI)-.013*v,-.082+.13*t*(.55+v),0xffaf49,.8+.36*t]);
   }
   bake(fish);
   koi.push(fish);
  }
  const petals=new T.Group();world.add(petals);
  for(let j=0;j<620;j++){
   const d=rnd()*116;
   piece(1,j%3?0xffc466:0xffe8ba,x(d)+rnd()*14-7,rnd()*5.7+.34,-d,.018+rnd()*.028,.014,.067,j,j*.48,j*.71);
  }
  const flakes=bright.clone();flakes.transparent=true;flakes.depthWrite=false;
  flakes.onBeforeCompile=s=>{
   s.vertexShader='varying float soft;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    soft=smoothstep(1.2,4.5,-mvPosition.z);
   `);
   s.fragmentShader='varying float soft;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=soft;
    #include <opaque_fragment>
   `);
  };
  bake(petals,flakes);
  const rings=[];
  for(let j=0;j<4;j++){
   for(let k=0;k<4;k++){
    const a=k*PI*.5,b=a+1.35-.139*cos(j+k);
    skin(12,1,(t,u)=>{
     const r=1+.046*sin(3*a+t*4+j)+(u-.5)*.068*(.082+sin(t*PI));
     return [r*sin(mix(a,b,t)),0,r*cos(mix(a,b,t)),j%2?0xc8f9e8:0xacded8];
    });
   }
   rings.push(bake(world,bright));
  }
  const boat=new T.Group();world.add(boat);
  const tip=[0,.73,-1.61],tail=[0,.67,1.5],crest=[0,.96,-.23];
  const between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  for(const side of [-1,1]){
   const port=[side*.69,.31,.04],keel=[side*.42,-.08,.09];
   tri(0xffefc4,tip,port,keel);tri(0xeeb780,tail,keel,port);
   tri(0xd68e5a,tip,keel,[0,-.18,.11]);tri(0xc47049,tail,[0,-.18,.11],keel);
   tri(0xfff1c7,tail,port,[0,.2,.1]);tri(0xe6a469,tip,[0,.2,.1],port);
   tri(side===1?0xffefbe:0xe8ac71,crest,port,[0,.27,.47]);
   tri(0xfff6da,crest,port,tip);
   pole(tip,port,.019,0xffffdf);pole(tail,port,.019,0xffffdf);
   for(const end of [tip,tail]){
    const from=between(end,keel,.159),to=between(port,keel,.17);
    from[0]+=.006*side;to[0]+=.006*side;
    pole(from,to,.011,0xbd5935);
    for(let j=1;j<12;j++){
     const p=between(from,to,j/12);p[1]-=.045;p[0]+=.003*side;
     piece(6,0xffeb98,...p,.014,.016,.025);
    }
   }
   const flap=(u,v)=>between(between(crest,port,u),between(crest,[0,.27,.47],u),v);
   const hem=(u,v)=>{const p=flap(u,v);p[0]+=.006*side;p[2]+=.009;return p;};
   for(const h of [.19,.27,.77]){
    const a=between(crest,port,h),b=between(crest,[0,.27,.47],h);
    pole(a,b,.008,0xb87c50);
   }
   for(let j=0;j<7;j++){
    const u=j/7;
    quad(j%2?0x44868a:0xd25738,hem(.804,u),hem(.805,u+.063),hem(.874,u+.121),hem(.874,u+.058));
   }
   const star=[hem(.426,.47),hem(.565,.152),hem(.714,.47),hem(.565,.788)];
   const mid=hem(.565,.47);
   for(let j=0;j<4;j++){
    const a=star[j],b=star[(j+1)%4],rim=between(mid,between(a,b,.5),.52);
    tri(0xd56435,mid,a,rim);tri(0xe48436,mid,rim,b);
   }
   for(const edge of [tip,tail]){
    const seam=between(edge,keel,.058);seam[0]+=.008*side;
    pole(seam,between(port,keel,.076),.012,0xcf703b);
   }
   const bow=(u,v)=>between(between(crest,port,u),between(crest,tip,u),v);
   for(let j=1;j<=7;j++){
    const u=.16+j*.087,p=bow(u,.115),q=bow(u,j%3?.73:.5);
    p[0]+=.008*side;q[0]+=.008*side;
    pole(p,q,.004,0xe0bd93);
   }
   pole(crest,port,.016,0xfff5cb);
   pole([side*.019,.635,1.42],port,.012,0xe09350);
   piece(5,0xb03720,side*.425,.34,.345,.049,.046,.05);
  }
  pole(tip,crest,.016,0xfff2c4);
  piece(5,0x9f291f,0,.565,1.13,.119,.041,.115,0,0,-.321);
  piece(5,0xe14528,0,.586,1.125,.098,.04,.099,0,0,-.321);
  for(const side of [-1,1])pole([side*.059,.606,1.082],[0,.629,1.16],.01,0xffcd78);
  bake(boat);
  const oars=[-1,1].map(side=>{
   const oar=new T.Group();boat.add(oar);oar.position.set(side*.43,.36,.37);
   const at=t=>[side*t,-.395*t,.468*t];
   pole(at(-.21),at(.86),.032,wood);
   for(let i=0;i<7;i++)pole(at((i-3)*.025),at((i-3)*.025+.018),.045,0xebaf59);
   skin(14,12,(u,v)=>{
    const a=2*PI*v,t=.48+.623*u,r=.019+.13*sin(u*PI)**.67*(.6+.82*u);
    return [side*(t-r*.468*cos(a)),-.395*t+.306*r*sin(a),.468*t+r*cos(a),u>.82?0xb64d2f:0xac6136,1+.17*cos(a)];
   },true);
   pole(at(.496),at(1.014),.015,0xe0a055);
   pole(at(.87),at(.914),.05,0xe6a559);
   bake(oar);return oar;
  });
  const lamp=new T.Group();boat.add(lamp);
  piece(5,0x183958,0,0,0,.151,.138,.222);
  piece(5,0xe25839,0,.057,-.117,.182,.163,.133);
  piece(5,0x243751,0,.101,-.253,.193,.184,.16);
  curve(0xefa37b,t=>[(t-.5)*.091,.06-.022*sin(PI*t),-.407],.004,9);
  for(const k of [-1,1]){
   curve(ink,t=>[k*(.071+.162*t-.029*t*t),.187+.261*t-.104*t**4,-.25-.086*t],.011,9);
   piece(6,0xfac865,k*.204,.344,-.336,.023,.034,.026,-k*.45,k*.57);
   piece(5,0x43617c,k*.123,.128,-.351,.072,.087,.057,-k*.36);
   piece(5,0x0e1d34,k*.124,.128,-.367,.066,.08,.062,-k*.36);
   piece(6,0xfffddf,k*.139,.156,-.419,.021,.025,.014);
   piece(7,0x79cbd9,k*.111,.095,-.421,.009,.009,.007);
   piece(6,0xe68564,k*.144,.048,-.342,.03,.013,.012,-k*.625);
   for(let i=0;i<3;i++){
    const z=i*.076-.106,y=-.076+.019*(i-1);
    const knee=[k*(.188+.024*sin(i)),y,z+.04*(i-1)];
    const foot=[k*.186,y-.07,z+.067*(i-1)];
    pole([k*.108,0,z],knee,.011,ink);
    pole(knee,foot,.009,ink);
    piece(7,ink,...foot,.015,.012,.018);
   }
   piece(5,0x1d3d61,k*.084,.113,.034,.085,.064,.247,-k*.211);
   for(const j of [.01,.038]){
    curve(j<.02?0x5191a0:0x296079,t=>{
     const a=-1.2+t*2.49;
     return [k*(.087+j-.052*sin(a)),.112+.064*cos(a),.036+.224*sin(a)];
    },.005,11);
   }
  }
  bake(lamp);
  const lemon=new T.Color(0xffffb1),ivory=new T.Color(0xfffcd6);
  skin(18,22,(t,v)=>{
   const a=v*PI*2,r=.004+.149*sin(PI*t)**.64;
   return [cos(a)*r,-.023+r*.914*sin(a),.07+.357*t,tint.set(0xe8cb43).lerp(lemon,ease(t))];
  },true);
  bake(lamp,bright);
  const glowBug=shine(lamp,0,0,.296,.98);
  const wingFilm=matte.clone();wingFilm.transparent=true;wingFilm.opacity=.74;wingFilm.depthWrite=false;
  const wings=[-1,1].map(k=>{
   const w=(t,u)=>{
    const span=(.002+.134*sin(t*PI)**.63)*(.65+.55*t);
    return [k*(.486*t-.115*u*span),.052*sin(PI*t)-.053*t*t+.025*(1-u*u),.252*t-.051*sin(PI*t)+u*span];
   };
   skin(20,8,(t,u)=>[...w(t,u*2-1),tint.set(0x95c9d6).lerp(ivory,.32+.67*t)]);
   for(const j of [-1,0,1])curve(j===0?0xbd9359:0xe9b767,t=>w(t,j),j===-1?.006:.003,16);
   for(let j=1;j<=4;j++){
    const n=.168*j;
    for(const u of [-1,1])curve(0xfadea6,t=>w(n+t*.157,t*u),.0025,5);
   }
   const wing=bake(lamp,wingFilm);wing.position.set(k*.108,.086,-.083);return wing;
  });
  const lights=[.18,.55,.865].map((u,i)=>{
   const obj=new T.Group(),d=u*L,shift=[-1.52,1.48,-1.32][i];world.add(obj);
   obj.position.set(x(d)+shift,0,-d);
   for(let j=0;j<9;j++){
    const a=j*2*PI/9;
    lotus(0,.071,0,.791,a,false,0xf45847);
    lotus(0,.083,0,.563,a+.348,true,0xff7e2d);
   }
   pad(0,.045,0,.696,0,0x36795b);bake(obj);
   piece(5,0xfff69a,0,.516,0,.258,.343,.258);bake(obj,bright);
   for(let j=0;j<10;j++){
    const a=j*PI/5;
    curve(0xea732d,t=>{
     const r=.268*sin(.44+2.26*t);
     return [r*cos(a),.516+.343*cos(.44+2.26*t),r*sin(a)];
    },.011,8);
   }
   piece(3,0xda5a28,0,.833,0,.16,.071,.16);
   piece(5,gold,0,.909,0,.062,.077,.062);bake(obj);
   shine(obj,0,.68,0,3.25);
   const lamp=new T.Group(),paint=[0xe25634,0xf5a12c,0xdb587a][i];
   boat.add(lamp);lamp.visible=false;
   lamp.position.set(.445*(i-1),1.195-.22*abs(i-1),1.32-.24*abs(i-1));
   piece(5,0xffed98,0,-.241,0,.139,.18,.139);bake(lamp,bright);
   for(let k=0;k<8;k++)curve(paint,t=>{
    const r=.144*sin(PI*t);
    return [r*cos(k*PI/4),-.241+.18*cos(PI*t),r*sin(k*PI/4)];
   },.009,7);
   pole([0,0,0],[0,-.075,0],.012,gold);
   for(const y of [-.074,-.408])piece(3,paint,0,y,0,.082,.03,.082);
   for(let k=-1;k<=1;k++)pole([0,-.4,0],[.022*k,-.515+.016*abs(k),0],.011,paint);
   bake(lamp);shine(lamp,0,-.24,0,.93);
   return {obj,d,shift,lamp,lit:false};

  });
  for(const {lamp} of lights){
   const {x,y,z}=lamp.position;
   const foot=x===0?[0,.653,1.43]:[x*.98,.446,.58];
   pole(foot,[x,y,z],.017,wood);
   piece(7,0xcc6138,...foot,.046,.036,.042);
   piece(7,gold,x,y-.042,z,.023,.036,.021);
   piece(6,gold,x,y,z,.039,.04,.039);
  }
  bake(boat);
  const whale=new T.Group();world.add(whale);
  const pearl=0xffedc7;
  // A continuous back, belly and tail stock. X increases from tail to nose.
  const body=[
   [-2.94,.43,.015,.013],[-2.79,.392,.15,.16],[-2.55,.303,.21,.223],
   [-2.08,.112,.265,.304],[-1.68,.024,.43,.459],[-1.26,-.007,.676,.681],
   [-.75,-.025,.919,.9],[-.08,-.015,1.09,1.037],[.62,.016,1.115,1.051],
   [1.21,.048,1.004,.933],[1.69,.055,.795,.741],[1.991,.069,.502,.46],
   [2.124,.066,.223,.214],[2.151,.07,.009,.009]
  ];
  const inkBlue=new T.Color(0x295989),aqua=new T.Color(0x61bfd3);
  function skinAt(t,a,s=1){
   const n=body.length-1,z=n*t,i=min(n-1,Math.floor(z)),u=z-i;
   const A=body[max(0,i-1)],B=body[i],C=body[i+1],D=body[min(n,i+2)];
   const v=j=>mix(B[j],C[j],ease(u))+.5*u*(1-u)*((1-u)*(C[j]-A[j])-u*(D[j]-B[j]));
   return [v(0),v(1)+cos(a)*v(2)*s,sin(a)*v(3)*s];
  }
  const lip=t=>1.806+.088*cos(t*6.8)+.108*sin(t*14);
  for(const k of [-1,1]){
   skin(52,23,(t,u)=>[...skinAt(t,k*lip(t)*u),
    tint.copy(inkBlue).lerp(aqua,.47*(1-u)**2+.14*sin(t*PI)),1-.17*u]);
   skin(52,16,(t,u)=>[...skinAt(t,k*mix(lip(t),PI,u)),0xe2f3de,1-.22*u]);
   for(let i=0;i<10;i++)curve(0x88b9c1,u=>{
    const t=.57+i*.039-.052*u;
    return skinAt(t,k*mix(lip(t)+.04,PI-.008,u),1.003);
   },.008,13);
   for(let j=0;j<26;j++){
    const t=.193+.614*j/26,a=k*(.91+.131*sin(18*t)+.09*cos(j*3.4));
    const r=j%6===3?.046:.019+.012*sin(j*.58);
    piece(7,j%3===1?pearl:0x81d5de,...skinAt(t,a),r*1.27,r,r);
   }
   const eye=skinAt(.732,k*1.539,1.018);
   piece(5,0x1b4664,...eye,.167,.183,.101,k*.25);
   piece(5,0x102039,eye[0]+.013,eye[1]+.013,eye[2]+k*.035,.141,.15,.095,k*.25);
   piece(6,0xfffee0,eye[0]+.056,eye[1]+.065,eye[2]+k*.11,.045,.048,.028);
   piece(6,0x74cef4,eye[0]-.037,eye[1]-.058,eye[2]+k*.127,.021,.023,.016);
   piece(5,0xffad89,...skinAt(.692,k*1.736,1.012),.137,.057,.021,k*.23);
   curve(0x213e61,t=>skinAt(.792+t*.208,k*(1.715+.186*sin(t*PI)),1.007),.017,20);
   curve(0x204163,t=>skinAt(.708+.037*t,k*(1.284-.044*sin(PI*t)),1.006),.017,7);
  }
  skin(15,14,(u,v)=>{
   const a=2*PI*v,r=(1-u)**1.1+.014;
   return [-.648-.53*u+.478*r*cos(a),.786+.645*u-.18*u*u,.114*r*sin(a),0x316c99,1+.39*u];
  },true);
  bake(whale);
  const fluke=new T.Group();whale.add(fluke);fluke.position.set(-2.71,.358,0);
  const fins=[];
  for(const k of [-1,1]){
   skin(22,18,(u,v)=>{
    const r=(.43*(1-u)**.58+.178*sin(u*PI)+.006),a=v*2*PI;
    return [-.201-.946*u**1.66+r*cos(a),.081+.393*u**2+.28*r*sin(a),k*u*1.467,
     tint.set(0x265582).lerp(aqua,u**4*.87),1+.21*sin(a)];
   },true);
   for(let j=0;j<4;j++){
    const u=.55+j*.089;
    piece(7,0xa9dbd4,-.22-.946*u**1.66,.125+.39*u*u+.08*(1-u),k*u*1.467,.029,.03,.048);
   }
   bake(fluke);
   const fin=new T.Group();whale.add(fin);fin.position.set(-.19,-.31,k*.935);
   skin(20,18,(u,v)=>{
    const a=v*2*PI,r=.018+.31*(1-u)**.69+.22*sin(PI*u);
    return [-.91*u+r*cos(a),-.33*sin(u*PI*.86)+.38*r*sin(a),k*(1.059*u-.1),
      sin(a)<-.1?0x9cd7d3:tint.set(0x225180).lerp(aqua,.75*u**3),1+.15*u];
   },true);
   bake(fin);fins.push(fin);
  }
  const spray=[];
  for(let j=0;j<30;j++){
   piece(1,0xc9f3e6,0,0,0,.06+rnd()*.13,.22,.08);spray.push(bake(world,bright));
  }
  const length=[0];
  for(let j=1;j<=416;j++)length.push(length[j-1]+Math.hypot(.25,x(j/4)-x((j-1)/4)));
  const total=length.at(-1);
  function distanceAt(s){
   let a=0,b=416;
   while(b-a>1){const m=(a+b)>>1;if(length[m]<=s)a=m;else b=m;}
   return (a+clamp((s-length[a])/(length[b]-length[a])))/4;
  }
  let time=0,dist=0,d=0,offset=0,goal=0,speed=0,run=false,done=false,atlas=false,air=reduce?0:1,score=0;
  let raf,last=performance.now(),drag=null,key=0,orbit=0,heading=0;
  let lift=0;
  function layout(){
   const w=dialog.clientWidth,h=dialog.clientHeight;
   const density=min(devicePixelRatio,1.65,Math.sqrt(2350000/(w*h)));
   if(Math.floor(w*density)===view.width&&Math.floor(h*density)===view.height)return;
   renderer.setDrawingBufferSize(w,h,density);
   cam.aspect=w/h;cam.fov=w<h?67:54;cam.updateProjectionMatrix();
   mirror.setSize(Math.round(view.width*.48),Math.round(view.height*.48));uniforms.size.value=[view.width,view.height];
  }
  layout();const observer=new ResizeObserver(layout);observer.observe(dialog);
  const routePt=t=>[19+372*t,55+x(t*L)*2.62];
  function drawMap(){
   map.clearRect(0,0,410,112);map.lineCap='round';map.lineJoin='round';
   for(const [w,c,n] of [[11,'#718e86',1],[5,'#ffe196',d/L]]){
    map.beginPath();for(let i=0;i<=145;i++)map.lineTo(...routePt(i*n/145));map.strokeStyle=c;map.lineWidth=w;map.stroke();
   }
   function dot(t,r,c){map.beginPath();map.arc(...routePt(t),r,0,PI*2);map.fillStyle=c;map.fill();}
   for(const l of lights)dot(l.d/L,6,l.lit?'#fff8cc':'#ff9a62');
   dot(d/L,11,'#17383a');dot(d/L,8,'#ffefad');
  }
  function say(head,desc){caption.children[0].textContent=head;caption.children[1].textContent=desc;caption.hidden=false;}
  function mark(){
   get('.trip-count span').textContent=score+' / 3';
   dialog.querySelectorAll('.trip-count i').forEach((el,i)=>el.classList.toggle('lit',i<score));
  }
  function setMap(on){
   atlas=on;go.hidden=done||on;overview.querySelector('span').textContent=on?'回船上':'俯瞰';
   overview.setAttribute('aria-label',on?'回到船上':'俯瞰整条河');
   if(!done){if(on)say('从露珠到星光',onBack?'找一找，三盏花灯藏在哪几个河弯？':'每一道弯，都是你刚才画的。');else if(run)caption.hidden=true;else say(title,'左右拖动小船，去碰水上的花灯');}
  }
  overview.onclick=()=>setMap(!atlas);
  function play(){
   if(done)return;

   run=!run;go.textContent=run?'停一停':'继续划　›';caption.hidden=run;
   if(!run)say('在这里歇一会儿','左右拖动看看两岸，也可以俯瞰整条河。');
   else {orbit=0;note(392,.22);}
  }
  go.onclick=play;
  replay.onclick=()=>{
   done=false;dist=d=goal=offset=score=orbit=speed=0;
   for(const l of lights){l.lit=false;l.lamp.visible=false;l.obj.visible=true;l.obj.position.y=0;}mark();
   finish.hidden=replay.hidden=true;go.hidden=false;setMap(false);play();
  };
  function exit(forward){
   cancelAnimationFrame(raf);observer.disconnect();dialog.close();dialog.remove();
   const geo=new Set(primitives),mats=new Set();
   scene.traverse(o=>{if(o.geometry&&!o.isSprite)geo.add(o.geometry);if(o.material)mats.add(o.material);});
   geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());glowTex.dispose();shade.dispose();coast.dispose();mirror.dispose();renderer.dispose();renderer.forceContextLoss();
   if(forward)send(lights.flatMap((l,i)=>l.lit?[i]:[]));else onBack?.();
  }
  if(onBack)get('[data-back]').textContent='‹　回到星空';
  finish.onclick=()=>exit(true);get('[data-back]').onclick=()=>exit(false);
  dialog.oncancel=e=>{e.preventDefault();exit(false);};
  dialog.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){e.preventDefault();key=['ArrowLeft','a','A'].includes(e.key)?-1:1;}
   if(e.key===' '&&!e.repeat&&!e.target.closest('button')){e.preventDefault();play();}
  };
  dialog.onkeyup=()=>key=0;
  view.onpointerdown=e=>{
   if(!e.isPrimary||atlas)return;
   view.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:e.clientX,initial:run?goal:orbit};
  };
  view.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   const dx=(e.clientX-drag.start)/min(dialog.clientWidth,740);
   if(run)goal=clamp(drag.initial+dx*11,-2.95,2.95);else orbit=clamp(drag.initial+dx*2.6,-1.4,1.4);
  };
  view.onpointercancel=view.onlostpointercapture=view.onpointerup=()=>drag=null;
  function tick(now){
   const dt=min(.085,(now-last)/1000);last=now;time+=dt;
   const active=run&&!atlas&&!document.hidden;
   if(active)goal=clamp(goal+key*dt*5.3,-2.95,2.95);
   else if(!atlas)orbit=clamp(orbit+key*dt*1.45,-1.4,1.4);
   offset=mix(offset,goal,1-Math.exp(-dt*6.3));
   speed=mix(speed,active?6.5:0,1-Math.exp(-dt*5.1));
   if(active&&air<.25)dist=min(total,dist+dt*speed*(reduce?1:1-.39*max(0,1-abs(d-47)/7)));
   d=distanceAt(dist);
   if(!done&&dist>=total){
    run=false;done=true;go.hidden=true;finish.hidden=replay.hidden=false;
    say('小灯到岸啦',score?'你带回了'+score+'盏花灯。':onBack?'小灯在窗边等你呢。':'河水记住了你画的每一道弯。');note(784,.68);
   }
   const arrival=ease(clamp((d-96)/8));
   const X=x(d)+mix(offset,.086,arrival);
   heading=mix(heading,Math.atan(slope(d)),1-Math.exp(-dt*6));
   oars.forEach((o,i)=>{o.rotation.y=(i?1:-1)*(sin(time*4.1)*speed*.047-.87*arrival);o.rotation.z=(i?1:-1)*cos(time*4.1)*speed*.027;});
   boat.position.set(X,.07+.038*sin(time*3.13),-d);
   boat.rotation.set(.034*sin(time*2.82),-heading-.13*(goal-offset),.048*sin(time*2.51)-.052*(goal-offset),'YXZ');
   lamp.position.set(.14*sin(time*2.1),1.24+.086*cos(time*3.44),-.19);
   lamp.rotation.y=.25*sin(time*1.46)-.3*(goal-offset);
   lamp.rotation.z=.12*sin(time*2.1);
   glowBug.scale.setScalar(1.05+.215*sin(time*4.8));
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.48+.582*sin(time*29)));
   uniforms.speed.value=speed/6.5;
   for(const [i,l] of lights.entries()){
    if(!l.lit&&abs(d-l.d)<1.5&&abs(offset-l.shift)<1.29){
     l.lit=true;score++;mark();note([523,659,784][i],.56);
    }
    if(l.lit){
     l.obj.position.y+=dt*4;
     const fade=ease(clamp(l.obj.position.y/3.2));
     l.lamp.visible=true;
     l.lamp.rotation.z=.14*sin(time*3.24+i);l.lamp.rotation.x=.11*cos(time*2.34+i);
     l.lamp.scale.setScalar(fade+.28*sin(fade*PI));
     l.obj.scale.setScalar(1-fade);l.obj.visible=fade<1;
    }else{
     l.obj.scale.setScalar(1);l.obj.position.y=.048*sin(time*3+i);
    }
    l.obj.rotation.y=time*.67+i;
   }
   const jump=clamp((d-39)/12);
   whale.visible=jump>0&&jump<1;
   whale.position.set(x(54)+(jump-.5)*9,-1.7+sin(jump*PI)*4.9,-54);
   uniforms.jump.value.set(whale.position.x,whale.position.z,sin(jump*PI));
   whale.rotation.z=1.02-2.04*jump;whale.rotation.x=.33*sin(jump*2*PI)-.14;
   fluke.rotation.z=.39*sin(jump*PI*3);fluke.rotation.x=.58*sin(jump*PI);
   fins.forEach((fin,i)=>fin.rotation.x=(i?1:-1)*(.16+.68*sin(jump*PI*2)));
   spray.forEach((obj,i)=>{
    const p=(jump<.52?jump-.06:jump-.74)*3.3-(i%6)*.041;
    obj.visible=p>0&&p<1;
    if(obj.visible)obj.position.set(x(54)+(jump<.52?-3:3)+sin(i*1.88)*p*4,sin(p*PI)*(1+i%4*.54),-54+p*cos(i*1.88)*3.5);
   });

   petals.position.set(.44*sin(time*.84),.235*sin(time*.96),.57*cos(time*.63));
   for(const [i,fish] of koi.entries()){
    const phase=time*.79+i,at=4+6*i+1.53*sin(phase);
    const side=i%2?1:-1;
    fish.position.set(x(at)+side*(2.79+.69*cos(phase)),.015+.048*sin(time*3+i),-at);
    fish.rotation.y=Math.atan2(side*.69*sin(phase)-slope(at)*1.53*cos(phase),1.53*cos(phase))+.15*sin(time*8+i);
    fish.visible=abs(at-d)<22;
   }
   for(const [j,ring] of rings.entries()){
    const v=(time*4.1/(2*PI)+.47+.5*(j>>1))%1,side=j%2?1:-1;
    const z=distanceAt(max(0,dist-.85-3.87*v));
    ring.position.set(x(z)+mix(offset,.19,arrival)+side*(1.02+.41*v),.026,-z);
    ring.scale.set(.08+.69*v,1,.14+.532*v);ring.visible=speed>.8&&v<.96;
   }
   const high=arches.reduce((y,v)=>min(y,clamp((abs(d-v-5)-2)/5)),1);
   const angle=Math.atan((x(d+4)-x(d-4))/8)+orbit;
   const posZ=-d+6.45*cos(angle)+(cam.aspect<.9?.822*arrival:0);
   const behind=x(-posZ),limit=half(-posZ)-1.1;
   const posX=clamp(mix(X-6.45*sin(angle),1.63-5*sin(orbit),arrival),behind-limit,behind+limit);
   const ahead=3.4;
   const target=new T.Vector3(X+(X-posX)*ahead/6.45,.9+high*.46,-d-cos(angle)*ahead);
   const framing=arrival*(1-ease(clamp(abs(orbit)*1.5)));
   target.lerp(new T.Vector3(cam.aspect<.9?1.702:2.23,1.29,-104),framing);
   const elevation=1.82+high*2.07+framing*.54;
   const intro=reduce?0:onBack?1-ease(clamp(time/2.55)):1-ease(clamp((time-1.25)/3.45));
   lift=clamp(lift+(atlas?1:-1)*dt*.82);
   air=reduce?+atlas:max(ease(lift),onBack?0:intro);
   const u=air,portrait=cam.aspect<.9;
   scene.fog.density=mix(mist?.032:.021,.003,Math.sqrt(u));
   const height=max(52,(portrait?max(68,27/cam.aspect):65/cam.aspect)/Math.tan((portrait?67:54)*PI/360));
   const glide=ease(clamp((u-.14)/.86));
   cam.position.set(mix(posX,portrait?0:height*.14,glide),mix(elevation,height,u),mix(posZ,portrait?-51:-52,glide));
   clouds.material.opacity=1-ease(clamp((cam.position.y-4)/5));clouds.visible=clouds.material.opacity>0;
   cam.fov=(portrait?67:54)+(1-u)*framing*(portrait?14:0);cam.updateProjectionMatrix();
   cam.up.set(u*(portrait?0:-1),1-u,portrait?-u:0).normalize();
   target.lerp(new T.Vector3(0,0,-52),glide);
   if(onBack&&intro>0){
    const dive=intro*(1-ease(lift));
    cam.position.lerp(new T.Vector3(x(0)+2,portrait?22:29,7),dive);
    target.lerp(new T.Vector3(x(9),0,-9),dive);
    cam.up.lerp(new T.Vector3(0,1,0),dive).normalize();
   }
   cam.lookAt(target);sky.position.copy(cam.position);
   uniforms.clock.value=time;uniforms.hull.value.set(X,-d,boat.rotation.y);
   water.visible=false;world.scale.y=-1;uniforms.flip.value=-1;
   renderer.setRenderTarget(mirror);renderer.render(scene,cam);
   if(!shade.map)renderer.shadowMap.needsUpdate=true;
   water.visible=true;world.scale.y=1;uniforms.flip.value=1;
   renderer.setRenderTarget(null);renderer.render(scene,cam);
   drawMap();raf=requestAnimationFrame(tick);
  }
  tick(last);
  if(onBack&&!reduce){
   dialog.style.setProperty('background','#fbeaba');
   view.animate([{opacity:0},{opacity:1}],{duration:460,easing:'ease-out'});
  }
 }
 return {launch,course,batch};
})();
