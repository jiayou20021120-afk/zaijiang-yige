function makePorch(T,stage,cabin,cam,reduced,ring){
 const {sin,cos,min,max,PI}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 const limit=(v,a=0,b=1)=>min(b,max(a,v));
 const ease=x=>{const t=limit(x);return t*t*(3-2*t);};
 const knock=stage.querySelector('#skyKnock'),back=stage.querySelector('#porchBack'),lens=stage.querySelector('#porchLens');
 const root=cabin.root,view=stage.querySelector('.bound-world');
 const home=new T.Vector3(0,11.7,20),center=new T.Vector3(0,1.7,0),eye=new T.Vector3(),focus=new T.Vector3();
 const hint=stage.querySelector('#porchHint');
 let cat,spot,sun,entering=false,elapsed=0,near=false,detail=0,azimuth=0,elevation=0,pan=0,rise=0,pet=3;
 let arrival=0,readyAt=2.51;
 let yaw0,tilt0,startX,startY,wasCat,gaze=0,lookUp=0,gazeTarget=0,liftTarget=0;
 const label=view.getAttribute('aria-label');
 function follow(x,y){
  gazeTarget=limit(x/view.clientWidth-.5,-.34,.34);
  liftTarget=limit((.55-y/view.clientHeight)*.68,-.2,.22);
 }
 function setLens(close){
  near=close;lens.textContent=close?'看小屋':'靠近看';
  hint.textContent=close?'摸摸它的头':'拖动看看小屋';
 }
 function approach(){
  if(!cat){
   cat=makePorchCat(T);
   cat.root.visible=false;
   root.add(cat.root);
   const shade=document.createElement('canvas');shade.width=shade.height=128;
   const pen=shade.getContext('2d'),fall=pen.createRadialGradient(64,64,0,64,64,64);
   fall.addColorStop(0,'#361117ec');fall.addColorStop(.48,'#35152099');fall.addColorStop(1,'#34142a00');
   pen.fillStyle=fall;pen.fillRect(0,0,128,128);
   spot=new T.Mesh(new T.PlaneGeometry(.48,.322),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));
   spot.visible=false;spot.rotation.x=-PI/2;root.add(spot);
   const c=document.createElement('canvas');c.width=c.height=128;
   const g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
   v.addColorStop(0,'#ffcb72');v.addColorStop(.51,'#ed9b4160');v.addColorStop(1,'#eb633000');g.fillStyle=v;g.fillRect(0,0,128,128);
   const tex=new T.CanvasTexture(c);tex.colorSpace='srgb';
   sun=new T.Mesh(new T.PlaneGeometry(1.48,2.51),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   sun.visible=false;sun.rotation.x=-PI/2;sun.position.set(.01,.052,1.036);root.add(sun);
  }
  view.setAttribute('aria-label','松林小屋，拖动或按方向键看四周，回车或空格摸摸橘猫，Esc 回到书上');
  gazeTarget=liftTarget=gaze=lookUp=0;
  readyAt=arrival>0?1.73:2.51;
  entering=true;pan=rise=0;pet=3;setLens(false);
  stage.classList.add('visiting');stage.classList.remove('at-door');
  view.focus({preventScroll:true});ring('knock');
 }
 function leave(){
  view.setAttribute('aria-label',label);
  if(entering&&arrival>=2.74)pet=0;
  entering=false;stage.classList.remove('at-door');
  if(!elapsed)stage.classList.remove('visiting');
  view.focus({preventScroll:true});
 }
 function petCat(){
  if(!entering||elapsed<readyAt)return;
  if(!near)setLens(true);
  if(pet<.71)return;
  pet=0;ring('purr');hint.textContent='';
 }
 function toggle(){
  setLens(!near);
 }
 knock.onclick=approach;back.onclick=leave;lens.onclick=toggle;
 function overCat(x,y){
  if(!entering||elapsed<readyAt)return false;
  const c=eye.set(0,.49,0).applyMatrix4(cat.root.matrixWorld).project(cam);
  const dx=x-(1+c.x)*view.clientWidth*.5,dy=y-(1-c.y)*view.clientHeight*.5;
  const size=cat.root.getWorldScale(focus).x*view.clientHeight/(2*Math.tan(cam.fov*PI/360)*cam.position.distanceTo(cat.root.getWorldPosition(eye)));
  return (dx/max(26,size*.53))**2+(dy/max(28,size*.64))**2<1;
 }
 function begin(x,y){
  startX=x;startY=y;yaw0=pan;tilt0=rise;wasCat=overCat(x,y);
  if(wasCat){follow(x,y);petCat();}
 }
 function move(dx,dy){
  if(wasCat){follow(startX+dx,startY+dy);return;}
  const scale=min(view.clientWidth,view.clientHeight);
  pan=limit(yaw0-dx/scale*2.45,-1.27,1.31);rise=limit(tilt0+dy/scale*.87,-.09,.68);
 }
 function key(k){
  if(k==='Escape'){leave();return;}
  if(k==='Enter'||k===' '){petCat();return;}
  if(k==='Home'){pan=rise=0;setLens(false);return;}
  if(k==='ArrowLeft'||k==='ArrowRight')pan=limit(pan+(k==='ArrowLeft'?-.17:.17),-1.27,1.31);
  if(k==='ArrowUp'||k==='ArrowDown')rise=limit(rise+(k==='ArrowUp'?.1:-.1),-.09,.68);
 }
 function step(dt,t){
  const last=elapsed;
  elapsed=reduced?(entering?3.55:0):limit(elapsed+dt*(entering?1:-2.67),0,3.55);
  if(!arrival&&entering&&elapsed>=1.42){
   arrival=elapsed;ring('door');
  }else if(arrival>0)arrival=reduced?3.55:min(3.55,arrival+dt);
  if(entering&&last<readyAt&&elapsed>=readyAt){
   stage.classList.add('at-door');setLens(true);ring('welcome');
   if(readyAt===1.73)pet=0;
  }
  if(last>0&&!elapsed){
   stage.classList.remove('visiting');detail=azimuth=elevation=0;
  }
  const open=ease((arrival-1.42)/.71);
  cabin.tick(t,open);
  if(!arrival)return ease(elapsed/1.67);
  const k=reduced?1:1-Math.exp(-dt*6.9);
  detail+=((near&&elapsed?1:0)-detail)*(reduced?1:1-Math.exp(-dt*3.1));
  azimuth+=((elapsed?pan:0)-azimuth)*k;
  elevation+=((elapsed?rise:0)-elevation)*k;
  pet+=dt;
  const walk=ease((arrival-2.01)/.94);
  const bounce=sin(walk*4*PI);
  cat.root.visible=spot.visible=open>0;
  cat.root.scale.set(.536*(.76+.24*walk),.536,.536);
  cat.root.position.set(.024+.024*bounce,.234+.017*bounce*bounce,.108+.733*walk);
  cat.root.rotation.set(-bounce*.056,.06*bounce+.24*azimuth,.063*bounce);
  spot.position.set(cat.root.position.x,.235,cat.root.position.z-.035);
  sun.visible=open>0;sun.material.opacity=.46*open;
  gaze+=(gazeTarget-gaze)*k;lookUp+=(liftTarget-lookUp)*k;
  const joy=sin(PI*limit(pet/1.27));
  cat.tick(t,joy,bounce,detail*(gaze+.25*azimuth),detail*(lookUp+.42*elevation),entering?0:joy*sin(pet*16));
  return ease(elapsed/1.67);
 }
 function compose(blend,width,height,bookX,bookY,unit){
  const close=detail*ease((elapsed-1.2)/1.54),aspect=width/height;
  const side=mix(-.37,-.074,close)+azimuth*(1-.48*close);
  const tilt=mix(.219,.124,close)+elevation*(1-.31*close);
  const size=mix(max(3.72,3.36/aspect),max(1.52,1.17/aspect),close);
  const d=.86*size/(2*Math.tan(PI*17/180));
  root.updateWorldMatrix(true,false);
  focus.set(mix(-.13,.022,close),mix(1.23,.624,close),mix(.26,.894,close)).applyMatrix4(root.matrixWorld);
  eye.set(sin(side)*cos(tilt),sin(tilt),cos(side)*cos(tilt)).transformDirection(root.matrixWorld)
   .multiplyScalar(d).add(focus);
  cam.position.lerpVectors(home,eye,blend);
  cam.lookAt(focus.lerp(center,1-blend));
  cam.fov=mix(360/PI*Math.atan(height/(2*unit*Math.sqrt(500))),34,blend);
  cam.setViewOffset(width,height,(width*.5-bookX)*(1-blend),(height*.5-bookY)*(1-blend),width,height);
 }
 return {approach,leave,step,compose,begin,move,follow,overCat,key,get active(){return entering||elapsed>0;}};
}

function makePorchCat(T){
 const {sin,cos,sqrt,PI,abs,max,min,exp}=Math,TAU=PI*2;
 const clamp=t=>max(0,min(1,t));
 const ease=t=>clamp(t)**2*(3-2*clamp(t));
 const oval=(x,y)=>exp(-(x*x+y*y));
 const root=new T.Group(),head=new T.Group();
 root.add(head);
 let seed=674;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512;
 const c=sheet.getContext('2d');
 c.fillStyle='#f4f2eb';c.fillRect(0,0,1024,512);
 for(let j=0;j<3400;j++){
  const x=rand()*1024,y=rand()*512,s=(j<740?33:13)*(.63+.61*rand()),a=.38*cos(x*.015)+.3*(rand()-.5);
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=j%3?'#826547':'#fffbd9';
  c.globalAlpha=.044+.071*rand();c.beginPath();
  c.moveTo(-.23*s,0);c.lineTo(-.075*s,-.64*s);c.lineTo(.18*s,-.4*s);c.lineTo(.09*s,.28*s);c.lineTo(-.17*s,.54*s);c.fill();
  for(let k=0;k<3;k++)c.fillRect(s*(rand()-.5)*.6,-s*rand(),1+rand(),s*(.54+rand()));
  c.restore();
 }
 const texture=new T.CanvasTexture(sheet);texture.colorSpace='srgb';
 const fur=new T.MeshLambertMaterial({vertexColors:true,map:texture,side:T.DoubleSide,emissive:0x271116});
 const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const orange=0xffa346,cream=0xfff4df,russet=0xb44d22;
 const color=new T.Color(),base=new T.Color();
 function coat(patch,band,blush=0,shade=1){
  return color.set(orange).lerp(base.set(russet),clamp(band))
   .lerp(base.set(cream),clamp(patch)).lerp(base.set(0xff9b87),clamp(blush)).multiplyScalar(shade);
 }
 const vertices=[],colors=[],uv=[],indices=[];
 function grid(n,m,fn){
  const start=vertices.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const [x,y,z,hue]=fn(i/n,j/m);
   vertices.push(x,y,z);uv.push(i/n,j/m);
   const col=typeof hue==='number'?color.set(hue):hue;colors.push(col.r,col.g,col.b);
   if(i<n&&j<m){
    const k=start+i*(m+1)+j;
    indices.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2);
   }
  }
 }
 function bake(group,material=fur){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const obj=new T.Mesh(geo,material);obj.castShadow=material===fur;group.add(obj);
  vertices.length=colors.length=uv.length=indices.length=0;return obj;
 }
 function sample(rows,v){
  const t=v*(rows.length-1),i=min(rows.length-2,Math.floor(t)),u=t-i;
  const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)];
  return b.map((f,k)=>f+(c[k]-f)*ease(u)+.5*u*(1-u)*((1-u)*(c[k]-a[k])-u*(d[k]-f)));
 }
 function bead(x,y,z,w,h,d,tint,n=12,m=8){
  grid(n,m,(u,v)=>{
   const a=u*TAU,b=(v-.5)*PI;
   return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b),tint];
  });
 }
 function curl(points,r,tint,n=8,m=5){
  grid(n,m,(u,v)=>{
   const [x,y,z]=sample(points,u),a=v*TAU,s=r*(1-.65*u);
   return [x,y+s*sin(a),z+s*cos(a),tint];
  });
 }
 // A single profile joins chin, cheeks, brow and crown. The muzzle pushes the fur forward.
 const skull=[[-.207,0,0,.06],[-.187,.14,.134,.056],[-.148,.226,.188,.023],
  [-.077,.279,.214,.01],[.016,.274,.215,0],[.106,.244,.187,-.01],
  [.172,.171,.132,-.007],[.203,.078,.058,0],[.209,0,0,0]];
 grid(100,44,(u,v)=>{
  const [y,w,d,cz]=sample(skull,v),a=(u-.5)*TAU,f=cos(a),x=sin(a)*w,X=abs(x);
  const forward=clamp(f*1.4),nose=oval(x/.049,(y+.041)/.061);
  const pads=oval((X-.043)/.085,(y+.088)/.07);
  const mask=ease((-.055-y+.49*X*X+.095*oval(x/.061,(y+.06)/.14))/.036)*forward;
  const crown=abs(a)*(.88+.34*y);
  const marks=ease((y-.074+.032*cos(crown*9))/.046)*ease((.164-abs(crown-.67*sin(PI*v)*.56-.14))/.08);
  const blaze=ease((y-.072)/.045)*ease((.122-abs(a))/.065);
  const stripes=max(marks*.75,blaze,.79*ease((sin(6*a+1.1*y)-.38)/.51)*ease((-f+.2)/.6));
  const lines=oval((abs(a)-1.112)/.324,(y-.051-.057*(abs(a)-1.18))/.017)
   +oval((abs(a)-1.316)/.396,(y+.011-.073*(abs(a)-1.22))/.018);

  const mark=max(stripes,.93*lines);
  const flush=.56*oval((X-.178)/.043,(y+.069)/.024)*forward;
  return [x,y,cz+d*f+forward*(.047*pads+.021*nose),coat(mask,mark,flush,1.14+.07*f)];
 });
 for(const k of [-1,1]){
  for(let i=0;i<4;i++){
   const y=-.121+i*.03;
   grid(6,6,(u,v)=>{
    const a=v*TAU,r=(1-u)**.76,tip=.034*cos(i*3);
    return [k*(.213+.085*u+tip*u*.32),y+.008*u+.021*u*u+.028*r*sin(a),.083-.06*u+.048*r*cos(a),
     coat(i<2?.97:1-ease(u*.8+i*.46-.8),.23,0,.84+.24*r)];
   });
  }
 }
 bake(head);
 const ears=[];
 for(const k of [-1,1]){
  // Rolled outer rims enclose recessed pink ear bowls.
  grid(26,18,(u,v)=>{
   const a=(u-.5)*TAU,h=(1-v)**.72,p=cos(a);
   const x=.127+.118*v+.109*h*sin(a);
   const y=.072+.24*v+.009*h*sin(a);
   const z=.03-.024*v+h*(.114*p-.034*sin(a)-.039*max(0,p)**3);
   const inside=ease((p-.483)/.31)*ease((v-.07)/.09)*ease((.92-v)/.22);
   return [k*x,y,z,color.set(0xf28b38).lerp(base.set(0xb34f2e),v*v)
    .lerp(base.set(0xffefcd),ease((p-.22)/.39)).lerp(base.set(0xec8d73),inside)];
  });
  for(let i=0;i<6;i++){
   const x=.126+.016*i;
   grid(1,2,(u,v)=>[k*(x+v*.04+(2*u-1)*.013*(1-v)),.105+v*(.052+.018*sin(i*5)),.131-.059*v-.0082*i,cream]);
  }
  const pinna=bake(head);
  pinna.geometry.translate(-k*.134,-.1,0);pinna.position.set(k*.134,.1,0);
  ears.push(pinna);
 }
 const eyes=[],lids=[],pupils=[];
 for(const k of [-1,1]){
  const eye=new T.Group();head.add(eye);eye.position.set(.121*k,-.009,.192);eye.rotation.y=.37*k;
  bead(0,0,0,.054,.061,.026,0x633217,24,16);
  grid(38,14,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5);
   return [.049*sin(a)*cos(b),-.002+.055*sin(b),.004+.026*cos(a)*cos(b),
    color.set(0x723926).lerp(base.set(0xffba52),ease(.64-.63*sin(b))*(.94+.06*cos(a*15)))];
  });
  bake(eye,ink);
  bead(-.003*k,.004,.012,.036,.044,.023,0x281923,20,14);
  bead(-.014,.022,.031,.014,.014,.006,0xfff9eb);
  bead(.019,-.013,.031,.005,.005,.004,0xf5d1a0);
  pupils.push(bake(eye,ink));eyes.push(eye);
  curl([[.074*k,-.019,.215],[.109*k,.001,.207],[.141*k,.002,.195],[.171*k,-.012,.177]],.008,0x542438,10,7);
  lids.push(bake(head,ink));
 }
 for(const k of [-1,1]){
  for(let j=0;j<3;j++){
   const dy=(j-1)*.027;
   curl([[k*.083,-.091+dy*.42,.248],[k*.19,-.096+dy,.226],[k*.278,-.101+dy*1.68,.192],[k*(.36-.008*abs(j-1)),-.11+dy*2.22,.152]],.0026,0xffebca,9,4);
   bead((.071+.011*abs(j-1))*k,-.087+.015*(j-1),.257-.004*abs(j-1),.004,.0035,.003,0xb56b47,6,4);
  }
  curl([[0,-.093,.273],[.016*k,-.111,.275],[.034*k,-.11,.273],[.049*k,-.098,.27]],.004,0x77363c);
  curl([[.094*k,.065,.185],[.117*k,.071,.177],[.145*k,.066,.163]],.006,0xffdda3);
 }
 grid(20,8,(u,v)=>[.03*sin(TAU*u)*sqrt(v),-.089+.028*v,.277+.012*cos(TAU*u)*sqrt(v),v>.33?0xbe6461:0x763344]);
 bead(-.007,-.068,.29,.007,.003,.002,0xffc1aa);
 curl([[0,-.082,.28],[0,-.101,.273]],.004,0x753036,3,6);
 bake(head,ink);
 const frame=new T.Group();root.add(frame);frame.scale.y=.864;head.scale.setScalar(1.088);
 const trunk=new T.Group();frame.add(trunk);
 const chest=[[.022,0,0,-.082],[.056,.167,.19,-.085],[.148,.208,.215,-.059],
  [.288,.183,.188,-.036],[.437,.148,.147,.026],[.54,.138,.127,.021],[.624,.072,.083,.035]];
 grid(52,28,(u,v)=>{
  const [y,w,d,z]=sample(chest,v),a=(u-.5)*TAU,f=cos(a);
  const bib=ease((f-.72-.08*cos(18*y))/.14);
  const stripe=ease((.48-f)/.37)*ease((cos(48*y+f*2.78)-.025)/.72);
  return [w*sin(a),y,z+d*f,coat(bib,stripe*.89,0,1-.42*ease((y-.359)/.161))];
 });
 const lap=[[.004,0,0],[.04,.115,.14],[.128,.122,.168],[.205,.101,.128],[.258,.043,.08],[.27,0,0]];
 for(const k of [-1,1]){
  grid(26,18,(u,v)=>{
   const [y,w,d]=sample(lap,v),a=u*TAU;
   return [k*(.123+.017*cos(v*PI))+w*sin(a),y,-.055+d*cos(a),coat(0,.84*ease((sin(y*54+cos(a)*1.7)-.18)/.67))];
  });
  bead(k*.173,.041,.084,.086,.042,.117,cream,16,8);
 }
 bake(trunk);
 const scarf=new T.Group();frame.add(scarf);
 grid(44,14,(u,v)=>{
  const a=TAU*u,b=TAU*v,x=sin(a),z=cos(a);
  return [x*(.17+.024*cos(b)),.458-.036*z+.044*sin(b)+.008*x,
   .046+z*(.174+.024*cos(b)),color.set(0x065964).lerp(base.set(0x29adb1),.51+.36*sin(b)+.1*cos(a*16))];
 });
 for(const k of [-1,1]){
  grid(10,6,(u,v)=>{
   const a=TAU*v,w=(1-u)**.71;
   return [.105+(.089+.049*k)*u+.019*w*sin(a),.436+u*(k*.067-.038)+.044*w*cos(a),.186-u*.04+.015*w*sin(a),
    color.set(0x12656a).lerp(base.set(0x47c0aa),.45+.43*cos(a))];
  });
 }
 bead(.122,.436,.19,.039,.042,.035,0x188484);
 for(let i=-4;i<=4;i++){
  const a=i*.23;
  bead(.191*sin(a),.467-.036*cos(a),.046+.196*cos(a),.01,.004,.006,0xffd081,6,4);
 }
 bake(scarf);
 const charm=new T.Group();frame.add(charm);charm.position.set(0,.414,.246);
 bead(0,.002,0,.012,.022,.009,0xed9430);
 bead(0,-.038,0,.047,.046,.043,0xf7a234,24,14);
 bead(0,-.032,0,.05,.007,.047,0xffdb73,22,6);
 bake(charm);
 bead(-.014,-.018,.035,.011,.007,.005,0xfff4ba);
 bead(0,-.052,.041,.009,.009,.004,0x79402a);
 bead(0,-.064,.034,.003,.012,.005,0x79402a);
 bake(charm,ink);
 const paws=[];
 for(const k of [-1,1]){
  const paw=new T.Group();frame.add(paw);paws.push(paw);paw.position.set(k*.083,.362,.085);
  const leg=[[.002,0,0,.12],[.014,.069,.085,.118],[.059,.076,.093,.108],[.112,.065,.062,.073],[.219,.067,.082,.029],[.292,.072,.114,-.018],[.354,.056,.085,-.046],[.386,0,0,-.074]];
  grid(24,18,(u,v)=>{
   const [y,w,d,z]=sample(leg,v),a=u*TAU;
   return [w*sin(a),y-.362,z+d*cos(a)-.033*ease((y-.199)/.156),coat(max(ease((.143-y+.011*cos(2*a))/.052),.8*ease((y-.186)/.11)*ease((.459-sin(a)*k)/.66)),.7*ease((cos(48*y+sin(a))-.15)/.87))];
  });
  for(let j=-1;j<=1;j++)bead(j*.036,-.322,.183-.011*abs(j),.034,.033,.041,cream,8,6);
  if(k<0){
   bead(0,-.359,.12,.039,.008,.034,0xf8a29d,10,6);
   for(let j=-1;j<=1;j++)bead(j*.037,-.354,.178-.009*abs(j),.014,.006,.018,0xffbaa9,8,5);
  }
  bake(paw);
 }
 const tailRoot=new T.Group();frame.add(tailRoot);
 tailRoot.position.set(.172,.092,-.192);
 const tailLine=[[-.049,.01,.031],[.058,.018,.062],[.111,.002,.125],[.176,-.003,.191],[.254,.045,.222],[.306,.119,.209],[.321,.198,.173],[.293,.262,.137],[.249,.297,.131]];
 grid(34,12,(u,v)=>{
  const p=sample(tailLine,u),a=sample(tailLine,max(0,u-.025)),b=sample(tailLine,min(1,u+.025));
  const tangent=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
  const side=tangent.clone().cross(new T.Vector3(0,0,1)).normalize();
  const radial=tangent.clone().cross(side);
  const r=.056*sqrt(clamp((1-u)*8)*clamp(u*6));
  const q=new T.Vector3().fromArray(p).addScaledVector(side,r*sin(v*TAU)).addScaledVector(radial,r*cos(v*TAU));
  return [q.x,q.y,q.z,coat(ease((u-.834)/.08),.95*ease((cos(9*PI*u)-.12)/.64))];
 });
 const tip=bake(tailRoot),positions=tip.geometry.attributes.position,rest=positions.array.slice();
 function tick(t,joy=0,stride=0,gaze=0,lookUp=0,wave=0){
  const blink=max(joy,ease(1-abs(t%5.84-3.72)/.148),ease(1-abs(t%9.2-6.9)/.14));
  const rise=.008*sin(t*3.41);
  trunk.scale.y=1+rise*2;
  head.position.set(.029*joy,.617+rise+.015*joy,.057+.049*joy);
  head.rotation.set(-.164+.036*cos(t*1.53)-.116*joy-lookUp,.067*sin(t*.84)+.208*joy+gaze,.041*cos(t*1.09)-.227*joy-.15*gaze,'YXZ');
  for(let j=0;j<2;j++){
   eyes[j].visible=blink<.79;lids[j].visible=!eyes[j].visible;
   eyes[j].scale.y=1-.87*blink;
   pupils[j].position.set(.019*gaze,.017*lookUp,0);
   const twitch=ease(1-abs((t+j*.37)%6.7-1.8)/.33);
   ears[j].rotation.z=(j?1:-1)*(-.27*twitch-.24*joy+.11*gaze);
   ears[j].rotation.x=.13*twitch-.21*joy;
  }
  paws[0].rotation.x=-1.066*joy-.52*stride;paws[0].rotation.z=-.36*joy+.29*wave;
  paws[1].rotation.x=.52*stride;
  paws[0].position.y=.362+.061*max(0,stride);
  paws[1].position.y=.362-.061*min(0,stride);
  scarf.position.y=rise;
  charm.rotation.z=.04*sin(t*3.1)-.56*joy+.43*stride;
  charm.position.y=.414+rise+.013*joy;
  for(let row=0;row<=34;row++){
   const u=row/34,curl=ease((u-.38)/.62),v=sin(t*3.4-u*3.1);
   for(let j=0;j<=12;j++){
    const i=(row*13+j)*3;
    positions.array[i]=rest[i]+.042*curl*v;
    positions.array[i+2]=rest[i+2]+.11*curl*cos(t*2.95-u*2.8);
   }
  }
  positions.needsUpdate=true;
  tailRoot.rotation.x=-.084*sin(t*2.96)-.091*joy;
  tailRoot.rotation.y=.138*cos(t*2.13)-.022;
  tailRoot.rotation.z=-.18+.16*sin(t*2.17)+.419*joy;
 }
 tick(0);return {root,tick};
}
