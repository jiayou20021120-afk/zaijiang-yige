function starBook(stage,{line,lights,reduced,ring,sail}) {
 const T=RiverThree,{PI,sin,cos,sqrt,abs,pow,min,max}=Math,TAU=PI*2;
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 let seed=22401;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(roll()*a.length)];
 const view=stage.querySelector('.bound-world'),sky=stage.querySelector('.deep-sky'),ink=stage.querySelector('.star-ink');
 const small=stage.clientWidth<720;
 const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.4,80);
 const group=parent=>{const g=new T.Group();parent.add(g);return g;};
 const pivot=group(scene),world=group(pivot);
 const {primitives,matte,bright,piece,tri,quad,bake,curve,pole}=RiverVoyage.batch(world);
 const key=new T.DirectionalLight(0xffdeb1,2.1),rim=new T.DirectionalLight(0x71dffa,2.46);
 key.position.set(-6,10,6);rim.position.set(4,3,-7);
 scene.add(key,rim,new T.HemisphereLight(0xfff4ef,0xa6a2e4,1.7));
 renderer.shadowMap.enabled=true;
 key.castShadow=true;
 const resolution=small?1024:1536;
 key.shadow.mapSize.set(resolution,resolution);key.shadow.bias=-.00024;key.shadow.normalBias=.013;
 Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:30});
 key.shadow.camera.updateProjectionMatrix();
 const gild=0xe1a361,linen=0xf7e1b2,spine=0x194153;
 function page(x,z){
  return .085+.37*(1-Math.exp(-abs(x)*1.68))-.049*abs(x)+.044*cos(.68*z+.5*x);
 }
 // A continuous cross-section joins the cover, double gilt and folded signatures.
 const binding=[
  [-.878,6.008,3.732,0x112e40],[-.848,6.06,3.78,spine],
  [-.812,6.06,3.78,0x90562f],[-.797,6.071,3.792,0xe4ac58],
  [-.775,6.071,3.792,0xfedb82],[-.768,6.06,3.78,spine],
  [-.704,6.06,3.78,0x286172],[-.665,6.007,3.731,0x235061],
  [-.665,5.951,3.675,0xa26639],[-.617,5.951,3.675,0xe9a853],
  [-.602,5.849,3.577,0x92613f]
 ];
 for(let i=0;i<10;i++){
  const y=-.6+.06*i,d=.009*sin(i*2.36),w=.022*sin(i*1.76+.21);
  binding.push([y+.003,5.841+w,3.574+d,0xba895f],
   [y+.017,5.869+w,3.6+d, i%3===0?0xf3d296:0xffe3ae],
   [y+.047,5.872+w,3.6+d,0xffedbe],
   [y+.056,5.86+w,3.592+d,0xbb8049]);
 }
 binding.push([0,5.866,3.601,linen]);
 const columnsX=small?13:18,columnsZ=small?7:9;
 for(const side of [-1,1]){
  function corner(x,z,[h,w,d]){
   const X=x*w*side,Z=z*d;
   return [X,page(X,Z)+h+.018*x**3*sin(3*z+h*12)*sin(h*5.2),Z];
  }
  for(let j=1;j<binding.length;j++){
   const a=binding[j-1],b=binding[j];
   for(const z of [-1,1])for(let i=0;i<columnsX;i++){
    const x=(i/columnsX)**1.33,u=((i+1)/columnsX)**1.33;
    quad(a[3],corner(x,z,a),corner(x,z,b),corner(u,z,b),corner(u,z,a));
   }
   for(let i=0;i<columnsZ;i++){
    const z=2*i/columnsZ-1,u=2*(i+1)/columnsZ-1;
    quad(a[3],corner(1,z,a),corner(1,z,b),corner(1,u,b),corner(1,u,a));
   }
  }
  for(const edge of [binding[0],binding.at(-1)])for(let j=0;j<columnsX;j++)for(let k=0;k<columnsZ;k++){
   const u=(j/columnsX)**1.33,v=((j+1)/columnsX)**1.33,a=2*k/columnsZ-1,b=2*(k+1)/columnsZ-1;
   quad(edge[3],corner(u,a,edge),corner(u,b,edge),corner(v,b,edge),corner(v,a,edge));
  }
  const edge=(x,z)=>[side*x,page(side*x,z)+.012,z];
  for(const k of [-1,1]){
   for(const d of [.035,.115]){
    for(let i=0;i<31;i++){
     const a=.27+i*.17,b=a+.17;
     quad(0xc99453,edge(a,k*(3.48-d)),edge(a,k*(3.498-d)),edge(b,k*(3.498-d)),edge(b,k*(3.48-d)));
    }
    for(let i=0;i<14;i++){
     const z=.235*i;
     quad(0xba8342,edge(5.73-d,k*z),edge(5.73-d,k*(z+.235)),edge(5.747-d,k*(z+.235)),edge(5.747-d,k*z));
    }
   }
   const x=side*5.92,z=k*3.685,y=page(x,z)-.765;
   piece(0,0xbb7641,x,y,z,.313,.207,.231);
   piece(0,0xebb969,x,y+.018,z,.327,.132,.247);
   for(const m of [-1,1])piece(7,0x92502d,x+m*.085,y+.016,k*3.808,.024,.025,.011);
   const seal=(a,b)=>edge(5.568+a,k*(3.322+b));
   for(let j=0;j<8;j++){
    const p=i=>seal((i%2?.056:.173)*cos(i*PI/4),(i%2?.056:.173)*sin(i*PI/4));
    tri(j%2?0xb67a38:0xe1a850,seal(0,0),p(j),p(j+1));
   }
  }
 }
 piece(3,0x123342,0,-.408,0,.45,7.59,.472,0,0,PI/2);
 for(const z of [-3.72,-3.58,3.58,3.72])piece(3,gild,0,-.41,z,.466,.055,.49,0,0,PI/2);
 const ribbon=(u,s,front=0)=>[-3.45+s*(.279-.017*sin(5*u))+.191*sin(4*u),
  .084-1.246*u+.13*sin(u*TAU)+s*.023*sin(u*8)+front*.37,
  3.531+.92*u+.151*sin(u*TAU)+.039*cos(s*3.19)-.035*s+front];
 for(let j=0;j<39;j++){
  const u=j/39,v=(j+1)/39;
  for(let k=0;k<8;k++){
   const a=k/4-1,b=a+.25;
   const stain=[0xa52a2c,0xbd3532,0xcf4236,0xd94838,0xe24f3d,0xd64338,0xc33832,0xa1292e][k];
   quad(stain,ribbon(u,a),ribbon(v,a),ribbon(v,b),ribbon(u,b));
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<28;j++){
   const u=j/28,v=u+.033;
   quad(0xffbc67,ribbon(u,side*.84,.005),ribbon(v,side*.84,.005),ribbon(v,side*.91,.005),ribbon(u,side*.91,.005));
  }
  tri(0xac292e,ribbon(1,0),ribbon(1,side),ribbon(1.123,side));
 }
 for(const [u,r] of [[.36,.047],[.57,.136],[.78,.047]])for(let j=0;j<8;j++){
  const pt=i=>{const a=i*PI/4,l=r*(i%2?.31:1);return ribbon(u+l*sin(a),3.38*l*cos(a),.014);};
  tri(j%2?0xffbf62:0xffdd97,ribbon(u,0,.014),pt(j),pt(j+1));
 }
 bake();
 const cx=z=>{
  const offset=(LeafAtlas.bend(line,clamp(.5-z/7.2))-.5)*4.65;
  return offset/(1+.6*max(0,abs(offset)-1.14)*smooth(2.87-abs(z)));
 };
 const span=z=>.663+.088*sin(2.34*z)+.118*cos(1.09*z);
 const waterLevel=.436;
 const shadePoint=(x,z)=>abs(x-cx(z))-span(z);
 const B=cx(0)*.82,arc=u=>.68+.35*sin(PI*u);
 const border=z=>5.29+.09*sin(5*z)+.056*cos(8.3*z)-.82*abs(z/3.4)**8;
 const waterHeight=(x,z)=>waterLevel+(page(x,z)+.007-waterLevel)*smooth((-z-3.15)/.45);
 const inside=(x,z)=>abs(z)<3.19&&abs(x)<border(z)-.1;
 function field(x,z){
  const d=shadePoint(x,z),p=page(x,z);
  const rim=3.34-abs(z);
  const falloff=z<0?1.06+.18*cos(x*2.33)+.06*sin(x*7.27):1.94+.18*sin(x*3.61);
  const edge=smooth(min((border(z)-abs(x))*1.94,rim*falloff));
  const folds=.078*sin(2.1*x+3*z)+.058*cos(3.3*x-1.5*z)+.023*cos(x*5+z*6);
  const ridge=1-.23*smooth(-z-1.34);
  const rise=.239*max(0,.35-z)*ridge+.174*max(0,-1.32-z)*(.5+.5*cos(2.65*x+z));
  const bank=.401+.061*smooth(d*7.5)+smooth(d*1.76)*(.117+rise+folds);
  const pier=smooth((.75-abs(abs(x-B)-1.77))*2.6)*smooth((1-abs(z-.04))*2.9);
  const land=p+.009+edge*(bank+(.627-bank)*pier-p);
  return max(land,p+.009+(waterHeight(x,z)-p-.025)*smooth(rim*17)*smooth((.25-d)*8.2));
 }
 const groves=[];
 seed=53618;
 for(let k=0;k<228;k++){
  const x=roll()*10.38-5.19,z=roll()*5.32-2.93;
  if(!inside(x,z)||shadePoint(x,z)<.43||Math.hypot(x-3.52,z+.87)<1.69)continue;
  if(z>-.85&&abs(x)<4.51||abs(z)<.94&&abs(x-B)<2.27||Math.hypot(x+4.03,z-.23)<1)continue;
  const h=(.84+roll()**1.55*1.36)*(.45+.55*smooth(-z*.65))*(x<.3?.74:1);
  if(groves.some(([a,b,H])=>(x-a)**2+(z-b)**2<(.185*(H+h)+.087)**2))continue;
  groves.push([x,z,h,roll()<.09]);
 }
 const stripes=112;
 for(const side of [-1,1]){
  const belt=Array.from({length:stripes+1},(_,j)=>{
   const z=j/stripes*6.68-3.34,x=cx(z)+side*(span(z)-.075);
   return Array.from({length:29},(_,k)=>{
    const u=(k/28)**1.13,X=x*(1-u)+u*side*border(z);
    return [X,field(X,z),z];
   });
  });
  for(let j=0;j<stripes;j++){
   for(let k=0;k<28;k++){
    const pt=belt[j][k],nx=belt[j][k+1],p2=belt[j+1][k],n2=belt[j+1][k+1];
    const [x,,z]=pt,d=shadePoint(x,z);
    const pool=Math.exp(-.57*((x-3.03)**2+2*(z-.12)**2));
    const clearing=Math.exp(-.74*((x+3.21)**2+1.46*(z-.82)**2));
    const fleck=.47+.164*cos(z*2.2-x*1.3)+.173*sin(z*4.6+x*2.5)+.17*sin(z-x*.7)+.063*roll();
    let ao=.64*smooth((.91-abs(z-.04))*2.2)*smooth((2.24-abs(x-B))*3);
    for(const [a,b,h] of groves){
     const r=(x-a)**2+(z-b)**2;
     ao=max(ao,.64*clamp(1-r/(.41*h)**2));
    }
    const shadow=1-max(ao,.78*clamp(1-((x+4.09)**2+(z-.39)**2)*2.4));
    const shade=new T.Color(0x184456).lerp(new T.Color(0x81a65c),fleck*fleck)
      .lerp(new T.Color(0xd9a755),pool*.51+clearing*.37)
      .lerp(new T.Color(0x2d746f),.54*smooth(1-d*2.8)).multiplyScalar(shadow);
    quad(shade,pt,p2,n2,nx);
   }
  }
 }
 for(let i=0;i<51;i++){
  const z=-2.78-.21*sin(i*1.73)-.167*cos(i*.92),x=(i/50-.5)*9.16;
  if(shadePoint(x,z)<.2||!inside(x,z))continue;
  const y=field(x,z),s=.168+.091*cos(i*.52)+.062*sin(i*1.41);
  piece(2,i%2?0x314e4b:0x476155,x,y-.033,z,s*1.29,s*.86,s*1.09,i*.792);
  if(i%3)piece(1,0x709056,x,y+s*.42,z-.012,s*1.193,s*.515,s*1.11,i);
 }
 bake();
 const cabin=makeLanternHouse(T);
 cabin.root.traverse(o=>{if(o.isMesh&&!o.isSprite&&o.material.isMeshLambertMaterial)o.castShadow=true;});
 cabin.root.position.set(3.52,field(3.52,-.87),-.87);cabin.root.rotation.y=-.37;
 cabin.root.scale.setScalar(.86);world.add(cabin.root);
 const terraceTop=cabin.root.position.y;
 const gardenSeed=seed;
 seed=314372;
 const moss=[0x294739,0x3e623b,0x627d41,0x708d54,0x8a9f55];
 for(let j=0;j<32;j++){
  const a=TAU*j/32,x=3.52+1.29*cos(a),z=-.87+1.135*sin(a);
  if(a>1.63&&a<2.16)continue;
  const r=.139+.076*roll(),top=terraceTop+.015*roll();
  const tint=pick([0x645c4d,0x796751,0x594d43,0x927458]);
  piece(2,tint,x,top-.196,z,r,.228,.194,-a,.12*sin(a*5));
  piece(2,pick(moss),x,top-.023,z,r*.92,.048,.143,-a,.1);
  for(let j=0;j<6;j++){
   const t=2.4*j;
   piece(1,pick(moss),x+.12*cos(t),top-.03+.035*roll(),z+.13*sin(t),.04,.04,.056,t);
  }
 }
 piece(3,0x627543,3.52,terraceTop-.044,-.87,1.392,.092,1.24);
 bake().castShadow=true;
 function blossom(x,y,z,r,tilt,angle,n,c){
  const up=cos(tilt),forward=sin(tilt);
  const pt=(u,d,h)=>{
   const w=sin(u)*d;
   return [x+r*cos(u)*d,y+r*(h*up-w*forward),z+r*(h*forward+w*up)];
  };
  const core=pt(angle,0,.59);
  for(let k=0;k<n;k++){
   const u=angle+k*TAU/n,f=PI/n,foot=[x,y,z];
   const left=pt(u-f*.91,1.129,.283),right=pt(u+f*.91,1.129,.283),tip=pt(u,1.864,.573);
   const ridge=pt(u,1.347,.148);
   tri(c,foot,left,ridge);tri(c,foot,right,ridge);
   tri(c,left,ridge,tip);tri(c,right,ridge,tip);
   tri(0xff9938,pt(u-f,.57,.124),core,pt(u+f,.57,.124));
  }
 }
 function plant(x,z,r,angle){
  const a=cos(angle),b=sin(angle);
  for(let i=0;i<11;i++){
   const u=2.4*i+angle,t=(.61+.54*roll())*r,f=.19+.74*roll();
   const dx=t*cos(u),dz=t*sin(u),w=.175+.13*roll();
   const low=[x,-.012,z],high=[x+dx*f,t*(1.08-.57*f),z+dz*f];
   const mid=[x+dx*f*.53,.76*t,z+dz*f*.53];
   const c=pick(moss);
   for(const k of [-w,w]){
    const p=[mid[0]-dz*k,.62*t,mid[2]+dx*k];
    tri(k<0?0x254e3c:c,low,mid,p);tri(k<0?c:pick(moss),p,mid,high);
   }
  }
  for(let j=0;j<3;j++){
   const h=(.93+.52*roll())*r,d=.37*j*r,F=x+a*d,Z=z+b*d,rad=r*(.12+roll()*.055);
   pole([x,.012,z],[F,h,Z],.004,0x68753c);
   const cream=pick([0xffcb61,0xffe4aa,0xff9950,0xffe3a1,0xed8857]);
   blossom(F,h,Z,rad,1.02+.22*sin(angle+j),angle-.35*j,6,cream);
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<12;j++){
   const a=j*2.4,x=side*(.503+.61*roll()),z=.826+.46*roll();
   if(x*x+z*z>2.07)continue;
   const r=.047+.104*roll();
   piece(2,pick(moss),x,.014,z,r*1.26,r*.47,r*.85,a);
  }
  for(let j=0;j<6;j++){
   plant(side*(.58+.105*j),.91+.11*cos(2.4*j),.114+.155*roll()+.04*(side>0?cos(j*1.45):sin(j*.97)),.7+j*2.4);
   plant(side*(1.09+.22*roll()),.6-.19*j,.135+.213*roll(),j*2.42);
  }
  for(let i=0;i<28;i++){
   const a=i*2.4;
   const x=(.4+roll()*.42)*side,z=1.06+roll()*.3;
   if(x*x+z*z>2.04)continue;
   petal(x,.012,z,.026+.041*roll(),a,.083,pick([0xe0813a,0xa9743a,0xf3be5e,0x94a24d]));
  }
 }
 for(const [x,z,h] of [[-.56,1.13,.131],[-.664,1.159,.086],[.645,1.103,.115],[.57,1.16,.073]]){
  piece(6,0xffd797,x,h*.4,z,.23*h,h*.53,.23*h);
  piece(6,0xfab673,x,h*.72,z,.54*h,h*.097,.54*h);
  piece(6,0xd34928,x,h*.781,z,.568*h,.361*h,.568*h);
  for(let j=0;j<5;j++)piece(8,0xffe9bd,x+cos(j*1.29)*h*.36,h*1.047,z+sin(j*1.29)*h*.36,.07*h,.055*h,.074*h);
 }
 bake(cabin.root).castShadow=true;
 seed=gardenSeed;
 const goldPins=[];
 function taper(nodes,tints,n){
  let axis=new T.Vector3(1,0,0),last;
  for(let i=0;i<nodes.length;i++){
   const [x,y,z,r]=nodes[i];
   const tangent=new T.Vector3().fromArray(nodes[min(i+1,nodes.length-1)]).sub(new T.Vector3().fromArray(nodes[max(0,i-1)])).normalize();
   if(abs(axis.dot(tangent))>.95)axis.set(0,1,0);
   const cross=new T.Vector3().crossVectors(tangent,axis).normalize();
   axis.crossVectors(cross,tangent).normalize();
   const ring=Array.from({length:n},(_,k)=>{
    const a=TAU*k/n,w=r*(1+.095*cos(k*2.1+i*.49));
    return [x+w*(cos(a)*axis.x+sin(a)*cross.x),y+w*(cos(a)*axis.y+sin(a)*cross.y),z+w*(cos(a)*axis.z+sin(a)*cross.z)];
   });
   if(i)for(let k=0;k<n;k++){
    const j=(k+1)%n;
    quad(tints[k%tints.length],last[k],ring[k],ring[j],last[j]);
   }
   last=ring;
  }
 }
 function fir(x,z,h,autumn){
  const base=field(x,z)-.079;
  const palette=autumn?[0x723633,0xb96130,0xfca542,0xffdc83]:pick([
   [0x132f42,0x1e595e,0x498b78,0xb4bc80],[0x122a40,0x1f4a67,0x498589,0x8fb2a4],[0x172f38,0x275c56,0x65986a,0xd2c67e]]);
  // Keep the scene seed independent of the number of sprays on each tree.
  let local=Math.floor((x+6)*457019+(z+3)*913117);
  const rand=()=>((local=Math.imul(local,1664525)+1013904223>>>0)/4294967296);
  const lean=(rand()-.5)*.135,bow=(rand()-.5)*.115,stretch=.93+.17*rand();
  const spine=t=>[x+lean*h*t*t,base+t*h,z+bow*h*t*t];
  const tint=t=>{
   const v=clamp(t)*2.999,i=Math.floor(v);
   return new T.Color(palette[i]).lerp(new T.Color(palette[i+1]),v-i);
  };
  taper([[...spine(0),h*.046],[...spine(.49),h*.023],[...spine(.94),h*.006]],[0x6d4337,0x513331,0x98613f],5);
  const tiers=h>1.21?7:h>.69?5:4,turn=TAU*rand(),spread=.204+.061*rand();
  for(let i=0;i<tiers;i++){
   const u=i/tiers,t=.37+.62*u,start=spine(t),spokes=6+Number(i<3&&h>.79);
   const size=spread*h*stretch*(1-.86*u);
   for(let j=0;j<spokes;j++){
    const a=turn+2.397*i+TAU*(j+.25*rand())/spokes,c=cos(a),s=sin(a);
    const length=size*(.83+.28*rand()),fall=h*(.11+.11*(1-u))*(.81+.39*rand());
    const point=(d,w,y)=>[start[0]+length*(c*d-s*w),start[1]-fall*y,start[2]+length*(s*d+c*w)];
    const tone=.083+.51*u+.16*rand()-.08*c+.06*s;
    const rib=point(.53,0,.61),tip=point(1,0,.66+.25*rand());
    for(const k of [-1,1]){
     const hip=point(.41,k*.334,.77),wing=point(.76,k*.46,1.05);
     tri(tint(tone),start,rib,hip);
     tri(tint(tone-.062),hip,rib,wing);
     tri(tint(tone+.065),rib,tip,wing);
     if(i<tiers-1&&h>(small?1.51:.73)){
      const bud=point(.73,k*.17,.64);
      tri(tint(tone+.114),rib,bud,wing);
      tri(tint(tone+.062),bud,wing,point(.98,k*.315,.83));
      tri(tint(tone+.202),start,point(.247,k*.11,.35),bud);
     }
    }
   }
  }
  for(let i=0;i<6;i++){
   const a=turn+i*TAU/6,top=spine(1.012),tip=spine(.791);
   tip[0]+=h*.061*cos(a);tip[2]+=h*.061*sin(a);
   for(const side of [-1,1]){
    const mid=spine(.833);mid[0]+=h*.046*cos(a+side*.6);mid[2]+=h*.046*sin(a+side*.6);
    tri(tint(.66+.23*rand()),top,mid,tip);
   }
  }
 }
 for(const [x,z,h,autumn] of groves)fir(x,z,h*(abs(x)<1.62?.76:1),autumn&&abs(x)>1.8);
 const path=(x,z)=>Math.min(Math.hypot(x-3.55,z+.87),Math.hypot(x-3.18,z-.09));
 const walk=u=>[2.744+u*(B+1.745-2.744),.619+.117*sin(PI*u)-.579*u];
 const paving=Math.ceil(Math.hypot(B-.999,.61)*5);
 const steps=Array.from({length:paving+1},(_,i)=>walk(i/paving));
 const pathLow=field(...steps[0]);
 for(let i=0;i<5;i++){
  const u=i/5,x=3.115-.371*u,z=.18+.439*u;
  const top=terraceTop+.038+(pathLow-terraceTop)*u;
  const r=.007*sin(i*43);
  const depth=max(.12,top-field(x,z)+.051);
  const face=[0xc19465,0xbd8256,0xaf7c58,0xc78956,0xc09867][i];
  piece(0,0x785641,x,top-.5*depth-.028,z,.704-.244*u,depth,.238,-.4-.28*u);
  for(let j=-1;j<=1;j++){
   const dx=(.227-.074*u)*j,c=-.4-.28*u+r;
   piece(0,face,x+dx*cos(c),top-.041,z-dx*sin(c),.22-.074*u,.069,.208,c,r);
   piece(0,0xe7b781,x+dx*cos(c)+.071*sin(c),top-.007,z-dx*sin(c)+.071*cos(c),.211-.074*u,.009,.029,c);
  }
 }
 const terrace=(x,z)=>inside(x,z)&&shadePoint(x,z)>.16&&path(x,z)>.53&&(abs(z)>.54||abs(x-B)>1.95)
  &&(abs(z)>.9||!steps.some(([a,b])=>(x-a)**2+(z-b)**2<.063));
 for(let i=0;i<54;i++){
  const x=roll()*9.76-4.88,z=roll()*5.36-2.52;
  if(!terrace(x,z)||path(x,z)<1.17)continue;
  const r=.07+roll()*.2;
  for(let j=0;j<3;j++){
   const X=x+r*1.3*cos(2.4*j),Z=z+r*sin(2.4*j),s=r*(1-.22*j);
   if(terrace(X,Z)&&Math.hypot(X+3.17,Z-.72)>.69)piece(2,pick([0x4e7063,0x295451,0x728557,0x3c775b]),X,field(X,Z),Z,s*1.37,s*.83,s*1.1,6*roll());
  }
 }
 function blade(x,y,z,h,w,a,c){
  const u=cos(a),v=sin(a),base=[x,y-.018,z];
  const mid=[x+h*.29*u,y+.67*h,z+h*.29*v],tip=[x+h*.76*u,y+.83*h,z+h*.76*v];
  for(const k of [-w,w]){
   const rim=[mid[0]-k*v,mid[1]-w*.91,mid[2]+k*u];
   tri(k<0?0x396456:c,base,mid,rim);tri(c,rim,mid,tip);
  }
 }
 const sprigs=[0x5d895a,0x78a05e,0x448673,0x9aa857];
 const meadow=(x,z)=>terrace(x,z)&&path(x,z)>1.17&&(x>-2.27||z>1.19||z<-.17);
 for(let j=0;j<487;j++){
  const x=roll()*10.25-5.13,z=roll()*6.28-3.14;
  if(!meadow(x,z))continue;
  const h=(.047+.151*roll())*(.96+.32*sin(2.3*x+1.6*z)),c=pick(sprigs);
  for(let i=0;i<4;i++)blade(x,field(x,z),z,h*(.51+.74*roll()),h*.193,i*2.4+j,c);
 }
 const flowers=[];
 for(let i=0;i<34;i++){
  const x=roll()*9.74-4.87,z=.68+2.29*roll(),cream=pick([0xffebb9,0xf5b749,0xff8053,0xffdfa0]);
  for(let j=0;j<8;j++){
   const a=j*2.4+i,r=.47*sqrt(roll()),X=x+r*cos(a),Z=z+.72*r*sin(a);
   if(!meadow(X,Z)||flowers.some(([x,z])=>(X-x)**2+(Z-z)**2<.013))continue;
   flowers.push([X,Z]);
   const y=field(X,Z),h=.105+roll()*.196,s=.026+roll()*.039,dx=.036*sin(a),n=i%3?5:7;
   const foot=[X,y-.018,Z],tip=[X+dx,y+h,Z];
   for(const k of [-1,1]){
    quad(k<0?0x568353:0x89a755,foot,[X+.012,y-.018,Z+.013*k],[X+dx+.009,y+h,Z+.007*k],tip);
    blade(X+.43*dx,y+h*.39,Z,h*.4,s*.34,a+k*PI*.5,0x9eaf55);
   }
   blossom(...tip,s,.45+.49*sin(a*1.47),a,n,cream);
  }
 }
 for(let i=0;i<76;i++){
  const z=6.05*roll()-3.02,side=i%2?1:-1;
  if(abs(z)<.54)continue;
  const x=cx(z)+side*(span(z)+.122),y=field(x,z),h=.093+.22*roll();
  for(let k=-2;k<=2;k++)blade(x,y,z+k*.025,h*(.71+roll()*.49),h*.127,k*.67+i,pick(sprigs));
  if(i%3===0){
   const u=.084+.087*roll();
   piece(2,0x6c8070,x-.057*side,y-.051,z,u,u*.78,u*1.41,i);
   piece(1,0xa8ab75,x+.039*side,y-.016,z+u*1.41,u*.71,u*.65,u*.91,i);
  }
 }
 const elm=[0xb76033,0x9b482e,0xc07a44,0xa75031,0xb65b33];
 for(let i=0;i<22;i++){
  const u=(i+.5)/22,x=B+3.54*(u-.5),y=arc(u),slope=Math.atan(.35*PI*cos(u*PI)/3.54);
  piece(0,elm[(i*13)%5],x,y,.04,.156/cos(slope),.088,.952+.018*sin(i*39),0,slope);
  piece(0,0xe39659,x+.063-.044*sin(slope),y+.044+.063*sin(slope),.04,.013,.004,.938,0,slope);
  for(const k of [-1,1])piece(8,0x482631,x-.045*sin(slope),y+.043,.04+.316*k,.016,.007,.016,0,slope);
 }
 const bridgeLights=[];
 for(const k of [-1,1]){
  const z=k*.402+.04;
  const rail=(u,h,d=0)=>[B+3.54*(u-.5),arc(u)+h,z+d*k];
  for(let i=0;i<32;i++){
   const a=i/32,b=(i+1)/32;
   const band=(u,h,d)=>rail(u,h-.138*(1-sin(PI*u))**2,d);
   quad(0x562632,band(a,-.213,.035),band(b,-.213,.035),rail(b,-.028,.035),rail(a,-.028,.035));
   quad(0x361e27,band(a,-.213,.035),band(b,-.213,.035),band(b,-.213,-.084),band(a,-.213,-.084));
   quad(0x45252d,band(a,-.213,-.084),band(b,-.213,-.084),rail(b,-.028,-.084),rail(a,-.028,-.084));
   quad(0xd08a47,band(a,-.184,.039),band(b,-.184,.039),band(b,-.16,.039),band(a,-.16,.039));
   quad(0x96392a,rail(a,-.071,.039),rail(b,-.071,.039),rail(b,-.104,.039),rail(a,-.104,.039));
  }
  for(const h of [.351,.151])curve(h>.2?0xc6582b:0x982d1c,u=>rail(u,h),h>.2?.043:.029,26);
  curve(0xffbc6c,u=>rail(u,.389),.014,26);
  for(let i=0;i<6;i++){
   const u=(i+.5)/6;
   for(const end of [-1,1]){
    const edge=rail(u+end*.048,.25);
    pole(rail(u,.155),edge,.016,0x9b3824);
    pole(edge,rail(u,.341),.016,0xaa4127);
   }
   piece(8,0xffc057,...rail(u,.25,.006),.035,.035,.025);
  }
  for(let i=0;i<=6;i++){
   const u=i/6,[x,y]=rail(u,0);
   piece(0,0xa43820,x,y+.135,z,.092,.548,.092);
   piece(0,0x762419,x,y+.07,z,.133,.15,.127);
   piece(0,0xf1ad59,x,y+.112,z,.138,.022,.133);
   piece(3,0x773625,x,y+.398,z,.091,.041,.091);
   piece(3,gild,x,y+.428,z,.07,.029,.07);
   piece(8,0xe89d4d,...rail(u,-.115,.054),.039,.034,.019);
   if(i===0||i===6){
    piece(0,0x714035,x,y-.155,z,.179,.366,.173);
    piece(0,0x82614f,x,y-.277,z,.231,.25,.244);
    piece(0,0xb08a63,x,y-.115,z,.26,.09,.255);
   }
   if(i!==3){goldPins.push([x,y+.464,z,.032]);continue;}
   for(const side of [-1,1]){
    piece(0,0x753623,x,y+.581+side*.132,z,.236,.038,.214);
    for(const d of [-1,1])piece(0,0x8e3921,x+side*.083,y+.582,z+d*.073,.018,.27,.016);
    piece(0,gild,x,y+.581+side*.086,z,.182,.011,.17);
   }
   for(let j=0;j<4;j++){
    const e=i=>[x+.148*1.414*cos(PI*(.25+.5*i)),y+.73,z+.148*1.414*sin(PI*(.25+.5*i))];
    const peak=[x,y+.86,z],mid=[x+.136*cos(PI*.5*(j+1)),y+.695,z+.136*sin(PI*.5*(j+1))];
    tri(0x693132,e(j),mid,peak);tri(0x8c3c29,mid,e(j+1),peak);
    pole(peak,e(j),.009,0xe29a54);
    pole(mid,e(j),.008,0xfab765);pole(mid,e(j+1),.008,0xfab765);
   }
   piece(7,0xedaf54,x,y+.865,z,.033,.048,.033);
   bridgeLights.push([x,y+.58,z]);
  }
 }
 for(const [i,[x,z]] of steps.entries()){
  piece(2,i%3?0xe0b37e:0xe6bc86,x,field(x,z)+.025,z,.177,.038,.161,i,.05*sin(i));
 }
 // The branch carries the same rabbit that guards the bed at night.
 const stepping=Math.ceil(abs(-2.83-B+1.81)*5)+2;
 for(let i=0;i<=stepping;i++){
  const u=i/stepping,x=B-1.81+u*(-2.83-B+1.81),z=.11+u*.61;
  piece(2,0xa98866,x,field(x,z)+.022,z,.149,.055,.127,i*.93);
 }
 const tx=-4.09,tz=.39,ty=field(tx,tz);
 const umber=[0x663734,0x98583e,0x774036,0x572f31,0x854b36,0x643337,0x653634,0x9f6046,0x764033];
 const limb=(nodes,n=7)=>taper(nodes.map(([x,y,z,r])=>[tx+x,ty+y,tz+z,r]),umber,n);
 const knee=[-.076,.67,.069,.163],crotch=[-.284,1.37,.12,.123],fork=[.354,1.622,.34,.096];
 limb([[0,-.17,0,.289],[.016,.179,.049,.196],knee,[-.188,1.05,.151,.149],crotch,[-.257,1.922,.079,.084],[-.113,2.446,-.13,.017]],9);
 limb([knee,[.18,1.054,.081,.125],[.277,1.324,.191,.102],fork,[.592,1.706,.363,.08],[.91,1.714,.366,.077],[1.248,1.753,.383,.066],[1.51,1.86,.26,.048],[1.822,2.03,.08,.009]],8);
 limb([crotch,[-.632,1.52,.19,.082],[-.86,1.86,.069,.054],[-1.244,2.047,.03,.01]]);
 limb([fork,[.47,1.93,.004,.065],[.84,2.09,-.16,.044],[.992,2.32,-.28,.008]]);
 limb([[.18,1.045,.093,.054],[-.075,1.35,-.122,.035],[-.02,1.879,-.307,.011]]);
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.25,X=cos(a),Z=sin(a),r=.29+.27*roll();
  const root=(d,lift,w)=>[d*X,field(tx+d*X,tz+d*Z)-ty+lift,d*Z,w];
  limb([[0,.36,.06,.071],root(.17,.115,.091),root(r*.77,.039,.061),root(r,-.029,.019)],5);
 }
 for(let j=0;j<2;j++){
  const w=j?.026:.053;
  curve(j?0xb26943:0x492b32,u=>[tx-.049+w*cos(TAU*u)-.026*sin(TAU*u),ty+.493+w*1.72*sin(TAU*u),tz+.243],.007,10);
 }
 function petal(x,y,z,r,angle,slant,c){
  const a=cos(angle)*r,b=sin(angle)*r;
  const p=[x-a,y-slant*r,z-b],q=[x+a,y+slant*r,z+b],mid=[x,y+.22*r,z];
  for(const k of [-.59,.59]){
   const edge=[x+b*k,y,z-a*k];
   tri(c,p,mid,edge);tri(c,mid,q,edge);
  }
 }
 const heads=[[-.802,1.69,.332,.503],[-.97,2.078,-.04,.585],[-.31,2.116,-.09,.789],
  [.375,2.405,-.248,.72],[1.15,2.175,-.161,.648],[1.705,1.97,.214,.38],
  [.078,1.955,.539,.525],[-.572,2.523,-.094,.563],[-.16,2.786,-.187,.404]];
 const rust=[0x853026,0xb34327,0xd25226,0xe36d21,0xf69528,0xf3b540,0xffcc61,0xffde86];
 for(const [x,y,z,r] of heads){
  const elbow=[x*.93,y-.313,z+.097,.043];
  limb([x<0?crotch:x>1.38?[1.51,1.86,.26,.04]:fork,elbow,[x,y,z,.013]],5);
  for(let j=0;j<8;j++){
   const a=j*2.4,X=x+.59*r*sin(a),Z=z+.483*r*cos(a),Y=y+r*(roll()-.51)*.497;
   const c=rust[Math.floor(1.58+(Y-y)/r*3+roll()*1.96)];
   limb([elbow,[X-.069,Y-.115,Z+.087,.025],[X,Y,Z,.008]],4);
   piece(2,c,tx+X,ty+Y,tz+Z,r*.517,r*.34,r*.414,a,.31);
   for(let k=0;k<Math.ceil(49*r*r);k++){
    const u=k*2.4+j,h=2*roll()-1,d=r*(.45+.18*roll())*sqrt(1-h*h);
    const A=X+d*cos(u),C=Z+d*sin(u)*.87,H=Y+.35*r*h+.024*sin(u*8);
    const hue=clamp(Math.floor(2.3+h*1.85+2.77*(H-y)/r-.92*cos(u)+roll()*1.78),0,rust.length-1);
    const rad=.053+roll()*.082,turn=u+roll()-.5,fold=roll()-.48;
    if(!small||k%3)petal(tx+A,ty+H,tz+C,rad,turn,fold,rust[hue]);
   }
  }
 }
 const fallen=group(world);
 for(let j=0;j<110;j++){
  const a=j*2.4,r=.31+roll()**1.35*2.48,x=tx+cos(a)*r,z=tz+.6+sin(a)*r*.76;
  if(x< -5.08||shadePoint(x,z)<.18)continue;
  petal(x,field(x,z)+.039,z,.035+roll()*.078,j,.02,rust[2+j%5]);
 }
 bake().castShadow=true;
 const swing=group(world);swing.position.set(tx+.92,ty+1.728,tz+.373);
 for(const k of [-1,1]){
  const x=k*.328,y=k*.023;
  for(const d of [-.014,.014])curve(0xe8aa59,u=>[x+d,y+.095*sin(TAU*u),.09*cos(TAU*u)],.017,11);
  pole([x,y-.068,0],[x,-1.176,0],.019,0x9e5c38);
  for(let j=0;j<12;j++)pole([x-.011,-.085-j*.089,.013],[x+.01,-.160-j*.089,.013],.008,0xf9cc89);
  for(let j=0;j<3;j++){
   piece(3,0xad6943,x,-1.167+j*.021,0,.031,.021,.032);
   piece(3,0xcb8144,x,y-.086-j*.021,0,.026,.019,.026);
  }
  piece(7,0x71372a,x,-1.265,0,.041,.038,.04);
  piece(0,0x703d2f,x*.89,-1.256,0,.082,.038,.317);
 }
 for(let j=-1;j<=1;j++){
  piece(0,0xb6673e,0,-1.211,j*.135,.835,.067,.128);
  piece(0,0xe99e59,0,-1.18,j*.135,.825,.018,.12);
  for(const k of [-1,1])piece(8,0x562e29,k*.292,-1.168,j*.145,.012,.005,.012);
 }
 const fur=0xffeac9,toast=0xeac39d,cream=0xfff1cc;
 piece(6,toast,0,-1.023,-.021,.171,.182,.144);
 piece(6,cream,0,-1.026,.063,.136,.148,.088);
 piece(7,fur,0,-1.078,-.168,.091,.089,.093);
 for(const k of [-1,1]){
  piece(6,fur,k*.125,-1.108,.16,.092,.092,.142,k*.129,k*-.17,.247);
  piece(7,0xe49a80,k*.133,-1.112,.282,.046,.04,.019,k*.15);
  for(let j=-1;j<=1;j++)piece(8,0xf3b098,k*.135+j*.023,-1.065-j*j*.008,.28,.009,.012,.008);
  piece(6,toast,k*.153,-.977,.058,.059,.086,.093,0,k*-.38,-.69);
  piece(6,fur,k*.112,-1.011,.169,.065,.061,.089,0,k*-.39);
 }
 piece(6,0xb52e28,0,-.914,.011,.199,.083,.164);
 piece(6,0xe65035,0,-.903,.029,.201,.057,.169);
 piece(7,0xd43a29,-.155,-.94,.119,.076,.072,.062);
 for(let j=0;j<11;j++){
  const scarf=(i,k)=>[-.162-.149*i/11+k*.054,-.938-i*.021+k*.021,.131+.034*sin(i*.41)];
  quad(j===6||j===8?0xffb949:0xd34a31,scarf(j,-1),scarf(j+1,-1),scarf(j+1,1),scarf(j,1));
 }
 for(let j=-2;j<=2;j++)pole([-.311+j*.024,-1.169+j*.009,.097],[-.33+j*.027,-1.197+j*.012,.103],.007,0xffab51);
 bake(swing).castShadow=true;
 const bunny=group(swing);bunny.position.set(0,-.764,.028);
 piece(5,fur,0,0,0,.239,.198,.202);
 for(const k of [-1,1]){
  const a=k===1?-.22:.37,x=k*.11;
  piece(6,fur,x,.213,-.051,.078,.185,.071,0,a);
  piece(6,0xec9b86,x-.01*sin(a),.221,-.004,.046,.137,.032,0,a);
  piece(7,0xf6b391,x-.04*sin(a),.252,.019,.026,.089,.011,0,a);
  piece(6,0x3c2430,k*.098,.014,.185,.026,.032,.019,k*.37);
  piece(7,0xfff9e8,k*.098-.005,.026,.202,.009,.009,.006);
  piece(7,0xe5856e,k*.139,-.032,.161,.033,.017,.008,k*.59);
  piece(6,cream,k*.032,-.045,.19,.059,.044,.019);
  curve(0x804637,u=>[k*.039*u,-.05-.013*sin(PI*u),.21],.0038,5);
 }
 piece(7,0x6c3535,0,-.031,.212,.023,.015,.011);
 bake(bunny).castShadow=true;
 const leaves=[];
 for(let i=0;i<8;i++){
  const o=group(fallen);
  petal(0,0,0,.078+i*.004,0,.2,rust[2+i%5]);bake(o);leaves.push(o);
 }
 const lantern=document.createElement('canvas');lantern.width=lantern.height=96;
 const paper=lantern.getContext('2d'),glint=paper.createRadialGradient(48,48,0,48,48,48);
 glint.addColorStop(0,'#fff0b9');glint.addColorStop(.19,'#ff9d46b1');
 glint.addColorStop(.51,'#ff803343');glint.addColorStop(1,'#e2682300');
 paper.fillStyle=glint;paper.fillRect(0,0,96,96);
 const cotton=new T.CanvasTexture(lantern);cotton.colorSpace='srgb';
 const bloom=new T.SpriteMaterial({map:cotton,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(const [x,y,z] of bridgeLights){
  piece(0,0xffdf88,x,y,z,.161,.24,.147);
  const glow=new T.Sprite(bloom);glow.position.set(x,y,z);glow.scale.set(.969,.993,1);world.add(glow);
 }
 for(const [x,y,z,r] of goldPins)piece(6,0xffd184,x,y,z,r,1.24*r,r);bake(world,bright);
 const stream=new T.BufferGeometry(),points=[],uv=[],indices=[];
 const columns=small?14:22;
 for(let j=0;j<=stripes+19;j++){
  const tail=max(0,(j-stripes)/19),z=min(3.6,7.2*j/stripes-3.6);
  const X=cx(z),w=span(z)*(1-.24*tail),d=tail**1.91;
  for(let k=0;k<=columns;k++){
   const u=2*k/columns-1,x=X+w*u+.043*sin(14*u+tail*3)*tail;
   const y=waterHeight(x,z)-2.19*d+.011*sin(19*u+.72*sin(5*z));
   points.push(x,y,z+tail*(.77+.147*cos(u*9)+.063*sin(21*u)));
   uv.push(u,z+tail*2.6);
   if(j&&k){
    const i=j*(columns+1)+k;
    indices.push(i-columns-2,i-1,i-columns-1,i-columns-1,i-1,i);
   }
  }
 }
 const lightsOnWater=[-2.07,1.11,2.91].map((z,i)=>new T.Vector3(cx(z)+(i===1?-.25:.235),waterLevel,z));
 const wake=new T.Vector3();
 for(const side of [-1,1]){
  for(let j=0;j<=stripes;j++){
   const i=j*(columns+1)+(side<0?0:columns),x=points[3*i],z=points[3*i+2],k=points.length/3;
   points.push(x,page(x,z)-.018,z);uv.push(side*1.18,z);
   if(j)indices.push(i-columns-1,i,k,k,k-1,i-columns-1);
  }
 }
 stream.setIndex(indices);stream.setAttribute('position',new T.Float32BufferAttribute(points,3));stream.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const water=new T.ShaderMaterial({
  uniforms:{t:{value:0},pulse:{value:0},wake:{value:wake},lamps:{value:lightsOnWater}},
  transparent:true,side:T.DoubleSide,depthWrite:true,
  vertexShader:`varying vec2 p,ground;uniform float t;
   void main(){
    p=uv;
    vec3 q=position;
    float curtain=smoothstep(3.48,5.2,p.y);
    q.y+=.01*sin(6.*p.y-2.3*t+2.*p.x)*(1.-curtain);
    q.z+=.042*curtain*sin(12.*p.x+2.*p.y-t);
    ground=q.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
  fragmentShader:`varying vec2 p,ground;uniform float t,pulse;
   uniform vec3 wake,lamps[3];
   float ring(float d,float t){
    float ripple=cos(46.*d-3.1*t);
    return smoothstep(.76,.997,ripple)*(1.-smoothstep(.16,.56,d));
   }
   void main(){
    float x=p.x,y=p.y;
    float fall=smoothstep(3.5,4.2,y);
    float v=y-.39*t;
    float bend=sin(3.*y+.72*t)+.48*cos(12.*x+3.*v);
    float eddy=x+.07*sin(6.*y+1.3*t)+.027*cos(10.*v+13.*x);
    float strip=.5+.5*sin(19.*v+bend+sin(x*5.+v*3.));
    float scatter=.5+.5*sin(28.*v+2.6*sin(x*6.1+y*4.2)+.86*sin(t*2.+x*9.));
    float reflected=smoothstep(.15,.86,sin(4.*x+2.*y-.67*t)+.31*sin(8.*x+.9*t));
    float bank=1.-smoothstep(.53,1.08,abs(eddy));
    vec3 c=mix(vec3(.092,.263,.31),vec3(.14,.565,.60),bank*(.66+.2*strip+.14*scatter));
    c+=vec3(.038,.103,.086)*sin(13.*eddy+3.*sin(2.*y+.86*t))*.47;
    float bridge=smoothstep(.25,1.05,abs(y-.08));
    c*=.58+.42*bridge;
    c+=vec3(.34,.37,.29)*pow(strip,6.)*reflected*bridge;
    float band=eddy-.47-.17*sin(y*2.);
    float amber=exp(-band*band*6.-.65*(y-1.04)*(y-1.04));
    c+=vec3(.84,.39,.088)*amber*(.22+.86*pow(scatter,4.));
    c=mix(c,vec3(.61,.84,.78),.55*smoothstep(.89,1.,abs(eddy)));
    vec2 local=ground-wake.xy;
    float r=cos(wake.z),s=sin(wake.z);
    float hull=length(mat2(r*.51,s,-s*.51,r)*local);
    c*=.56+.44*smoothstep(.135,.26,hull);
    c+=vec3(.44,.51,.36)*ring(hull,t)*smoothstep(.135,.2,hull)*(.17+.83*scatter);
    for(int i=0;i<3;i++){
     float d=distance(ground,lamps[i].xz);
     c*=.61+.39*smoothstep(.12,.23,d);
     c+=vec3(1.,.52,.16)*(.22+scatter*.45)*(1.-smoothstep(.15,.43,d));
     c+=vec3(.73,.54,.29)*ring(d,t+float(i))*(.3+.7*strip);
    }
    float ribbon=sin(17.*x+.46*sin(4.*y-t)+.13*sin(97.*x));
    float drop=.5+.5*sin(13.*y-15.*t+7.*x+ribbon);
    float streak=.5+.5*sin(49.*x+1.4*ribbon+.22*sin(21.*y-t*23.));
    vec3 foam=mix(vec3(.093,.36,.502),vec3(.33,.784,.806),.51+.37*ribbon+.11*drop);
    foam+=pow(streak,8.)*vec3(.38,.39,.34)*(.38+.61*drop);
    foam+=vec3(.6,.69,.77)*smoothstep(.9,.98,abs(x));
    c=mix(c,foam,fall);
    c+=.2*smoothstep(3.27,3.6,y)*(1.-smoothstep(3.6,3.82,y));
    c+=vec3(.42,.36,.16)*pulse*smoothstep(.57,1.,strip);
    c=mix(c,vec3(.09,.34,.43),smoothstep(1.,1.17,abs(x)));
    float alpha=1.-smoothstep(4.98,6.02,y+.35*ribbon+.17*sin(63.*x+.94*t));
    alpha*=1.-smoothstep(4.79,5.87,y)*smoothstep(.32,.98,1.-streak)*.91;
    gl_FragColor=vec4(c,alpha);
   }`
 });
 world.add(new T.Mesh(stream,water));
 const boat=group(world);
 for(const k of [-1,1]){
  const p=[.495*k,.233,0],base=[.26*k,-.032,0],fold=[0,.402,0];
  for(const side of [-1,1]){
   const q=[0,.156,.215*side],foot=[0,-.024,.159*side],aft=[.371*k,.206,.042*side];
   tri(0xffe6bd,p,base,q);tri(0xf6be74,q,base,foot);
   tri(k>0?0xffe4a9:0xbd6638,q,aft,fold);
   tri(0xdb8046,q,aft,p);
   pole(p,q,.011,0xfff2cf);
   pole(aft,fold,.006,0xffdfa0);
   const low=[.41*k,.108,.026*side];
   quad(0xce8046,low,[.424*k,.126,.026*side],[0,.075,.2*side],[0,.064,.198*side]);
   tri(0xffedc8,foot,base,[0,-.024,0]);
  }
 }
 piece(6,0xbc392b,0,.142,.214,.068,.068,.018);
 for(let j=0;j<10;j++){
  const mark=i=>[.041*(i%2?.47:1)*sin(i*PI/5),.142+.041*(i%2?.47:1)*cos(i*PI/5),.233];
  tri(0xffcc6f,[0,.142,.238],mark(j),mark(j+1));
 }
 bake(boat);
 const bulbs=[];
 for(const [j,pos] of lightsOnWater.entries()){
  const g=group(world);g.position.copy(pos);
  const color=[0xff7832,0xffaa33,0xff5c71][j];
  for(let i=0;i<9;i++){
   const point=(h,d,u)=>[d*cos(TAU*i/9+u),h,d*sin(TAU*i/9+u)];
   const foot=point(-.024,.021,0),top=point(.137,.228,0),rib=point(.03,.166,0);
   for(const k of [-1,1]){
    const rim=point(.072,.148,.39*k);
    tri(color,foot,rib,rim);tri(color,rim,rib,top);
    tri(0xffbb72,rim,top,point(.098,.209,.163*k));
   }
  }
  piece(3,0xc55724,0,.35,0,.083,.034,.083);
  for(let i=0;i<6;i++)curve(0xd3672a,v=>[.12*sin(PI*v)*cos(i*PI/3),.217+.134*cos(PI*v),.12*sin(PI*v)*sin(i*PI/3)],.009,5);
  bake(g);piece(6,lights.includes(j)?0xfff39c:0xffc45a,0,.217,0,.113,.14,.113);bake(g,bright);bulbs.push(g);
 }
 const porch=makePorch(T,stage,cabin,cam,reduced,ring);
 const whale=makeSkyWhale(T);
 const flight=group(pivot);flight.add(whale.root);
 seed=4604;
 const stars=Array.from({length:245},(_,i)=>({x:roll(),y:roll(),r:.31+1.44*roll()**6,phase:roll()*TAU}));
 const dust=Array.from({length:94},()=>[roll(),roll(),roll()]);
 const bg=sky.getContext('2d'),fg=ink.getContext('2d'),projected=new T.Vector3();
 
 function glow(g,x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function star(g,x,y,r,c){
  g.save();g.translate(x,y);g.scale(.79*r,r);g.beginPath();g.moveTo(0,-1);
  for(let j=0;j<4;j++){g.quadraticCurveTo(.105,-.105,1,0);g.rotate(PI/2);}
  g.fillStyle=c;g.fill();g.restore();
 }
 let w,h,dpr,compact,mx,my,mr,unit,bookX,bookY,margin,clearance;
 function atmosphere(){
  const g=bg;
  const grad=g.createLinearGradient(0,0,w*.24,h);
  for(const [k,c] of [[0,'#070e29'],[.42,'#122c51'],[.74,'#27526b'],[1,'#795079']])grad.addColorStop(k,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  glow(g,.74*w,.37*h,.56*w,'#398e9a9e');
  glow(g,.38*w,.77*h,w*.46,'#9d608676');
  let state=764;const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  // Three octaves of paper grain follow the curve of the Milky Way.
  const a=document.createElement('canvas'),s=1.48;
  a.width=w/s;a.height=h/s;
  const b=a.getContext('2d'),rgba=b.createImageData(a.width,a.height);
  const salt=Float32Array.from({length:65536},rand);
  const lerp=(a,b,f)=>a+(b-a)*f;
  function noise(x,y){
   const i=Math.floor(x),k=Math.floor(y),u=smooth(x-i),v=smooth(y-k),m=i+256*k;
   return lerp(lerp(salt[m&65535],salt[(m+1)&65535],u),lerp(salt[(m+256)&65535],salt[(m+257)&65535],u),v);
  }
  for(let y=0,j=0;y<a.height;y++)for(let x=0;x<a.width;x++,j+=4){
   const U=x/a.width,V=y/a.height;
   const cloud=noise(x*.012,y*.014)*.56+.26*noise(x*.035,y*.035)+.18*noise(x*.144,y*.144);
   const v=V+.68*U-.83+.14*sin(U*6.6)+.45*(cloud-.5);
   const power=Math.exp(-v*v*26.)*cloud*cloud;
   rgba.data[j]=88+94*cloud;rgba.data[j+1]=151;rgba.data[j+2]=236;
   rgba.data[j+3]=7*rand()+power*123+7*cloud;
  }
  b.putImageData(rgba,0,0);g.globalCompositeOperation='screen';g.drawImage(a,0,0,w,h);
  for(let j=0;j<w*h*.00194;j++){
   const u=rand(),x=u*w,y=h*(.83-.68*u-.14*sin(u*6.6)+(rand()+rand()+rand()-1.5)*.31);
   g.fillStyle='rgba(211,224,255,'+(.11+rand()*.55)+')';g.fillRect(x,y,.32+rand()*.98,.7+rand());
  }
  g.globalCompositeOperation='source-over';
  // A dry brush leaves a broken rim along the inner curve.
  glow(g,mx,my,mr*3.72,'#ffd5913e');glow(g,mx,my,mr*1.95,'#f8c16d66');
  g.save();g.translate(mx,my);g.rotate(-.28);g.scale(mr,mr);
  const moon=g.createLinearGradient(.24,-1,0,.93);
  moon.addColorStop(0,'#fff3ce');moon.addColorStop(.58,'#ffdc8d');moon.addColorStop(1,'#ffb36b');
  g.fillStyle=moon;g.shadowBlur=11*dpr;g.shadowColor='#ffc96299';
  g.beginPath();
  g.moveTo(.26,-1);
  g.bezierCurveTo(-.56,-1.082,-1.13,-.52,-.987,.236);
  g.bezierCurveTo(-.845,1.085,.257,1.27,.851,.55);
  g.bezierCurveTo(.24,.656,-.665,-.22,.26,-1);g.fill();
  g.shadowBlur=0;g.clip();
  for(let i=0;i<650;i++){
   const x=2*rand()-1,y=2*rand()-1;
   const r=rand()**3*.13+.007;
   g.fillStyle=i%2?'#fff6d728':'#de692518';
   g.beginPath();g.ellipse(x,y,r*1.46,r*.38,-.47,0,TAU);g.fill();
  }
  g.restore();
  g.save();g.translate(mx,my);g.scale(mr,mr);
  g.strokeStyle='#ffedb8';g.lineWidth=.02;g.lineCap='round';g.beginPath();
  g.moveTo(-.68,-.78);g.quadraticCurveTo(-.94,-.58,-1.021,-.24);
  g.moveTo(-.113,-1.019);g.lineTo(.11,-1.099);
  g.moveTo(-.22,.96);g.quadraticCurveTo(.27,1.006,.78,.42);g.stroke();g.restore();
  // Scumbled bands of pigment recede into the night.
  for(let j=0;j<4;j++){
   const base=h*(.662+.083*j);
   const top=['#de9288','#ae7e93','#68628b','#344c71'][j];
   const under=['#956683','#634e77','#424572','#152846'][j];
   const bank=x=>base+h*(.048*sin(x*10+j*2.2)+.022*sin(23*x+j)-.208*pow(abs(x*2-1),4));
   const width=min(w,1.56*h);
   for(let i=0;i<=30;i++){
    const u=i/30,x=w*u,y=bank(u),r=(.046+.07*rand())*width;
    const wash=g.createLinearGradient(x,y-.51*r,x,y+.78*r);
    wash.addColorStop(0,top);wash.addColorStop(.49,under);wash.addColorStop(1,under);
    g.fillStyle=wash;
    const tilt=-.12+.057*sin(i*.2+j);
    g.beginPath();g.ellipse(x,y,r,.32*r,tilt,0,TAU);g.fill();
    g.fillRect(x-.35*r,y+.04*r,.72*r,h);
    for(let k=0;k<14;k++){
     const a=rand()*1.8-.87,b=-.37*sqrt(1-a*a)+a*tilt;
     g.beginPath();g.ellipse(x+a*r,y+(b+.095*rand())*r,r*(.15+.26*rand()),r*(.022+.115*rand()),tilt,0,TAU);g.fill();
    }
    for(let k=0;k<20;k++){
     g.fillStyle=k%2?'#ffd5b511':'#2b285d19';
     const a=rand()*1.9-.95,b=-.33*sqrt(1-a*a)+a*tilt+.62*rand();
     g.beginPath();g.ellipse(x+a*r,y+b*r,r*(.04+.26*rand()),r*(.006+.028*rand()),tilt,0,TAU);g.fill();
    }
   }
  }
  const cover=g.createLinearGradient(0,h*.4,0,h*.94);
  cover.addColorStop(0,'#0b193502');cover.addColorStop(.81,'#1622469c');cover.addColorStop(1,'#0d1c35');g.fillStyle=cover;g.fillRect(0,0,w,h);
  const depth=g.createLinearGradient(0,h*.74,0,h);
  depth.addColorStop(0,'#10173500');depth.addColorStop(1,'#081328cf');g.fillStyle=depth;g.fillRect(0,h*.74,w,h*.26);
  if(!compact)glow(g,w*.134,h*.48,w*.44,'#07152df8');
  if(!compact){
   const trail=[[0,.32],[1,-.26],[1.49,.13],[2.28,.05],[2.94,.9],[3.43,.46]].map(([x,y])=>[w*.061+x*unit*.96,h*.161+y*unit*.88]);
   g.strokeStyle='#ffdeb041';g.lineWidth=1;g.setLineDash([2,5]);g.beginPath();
   for(const [x,y] of trail)g.lineTo(x,y);
   g.stroke();g.setLineDash([]);
   for(const [i,[x,y]] of trail.entries())star(g,x,y,i%3?2.7:5.2,'#ffe2aa');
  }
  glow(g,bookX,bookY+unit*3.73,unit*5,'#00122794');
  g.globalAlpha=.073;
  for(let i=0;i<w*h*.107;i++){g.fillStyle=rand()>.5?'#fff':'#000';g.fillRect(rand()*w,rand()*h,1,1);}
  g.globalAlpha=1;
 }
 function resize(){
  const width=stage.clientWidth,height=stage.clientHeight;
  const density=min(devicePixelRatio,2,Math.sqrt(2500000/(width*height)));
  if(width===w&&height===h&&density===dpr)return;
  w=width;h=height;dpr=density;compact=w/h<1.09;
  renderer.setDrawingBufferSize(w,h,dpr);
  for(const c of [ink,sky]){c.width=w*dpr;c.height=h*dpr;c.getContext('2d').scale(dpr,dpr);}
  const span=compact?max(15.85,(stage.classList.contains("has-ribbon")?25.5:24)*w/h):max(22.85,14.68*w/h);
  bookX=w*(compact?.5:.656);bookY=h*(compact?(stage.classList.contains('has-ribbon')?.43:.452):.465);unit=w/span;
  mr=.99*unit;mx=bookX+3.97*unit;my=bookY-3.94*unit;
  cam.position.set(0,11.7,20);cam.lookAt(0,1.7,0);
  cam.fov=360/PI*Math.atan(span*h/w/(2*sqrt(500)));cam.aspect=w/h;
  cam.setViewOffset(w,h,w/2-bookX,h/2-bookY,w,h);cam.updateProjectionMatrix();
  clearance=(stage.querySelector('.sky-note').getBoundingClientRect().top-bookY)/unit-.06;
  margin=(compact?.483:.286)*w/unit;
  atmosphere();
 }
 let returnTurn=.18,age=0,t=0,target=.23,yaw=.23,tilt=0,lean=0,drag=null,hotX=0,hotY=0,leap=10,release=0,finish,travel=0;
 const edges=[[-3.55,-1.38,4.45],[.63,-1.36,4.26],[-.63,-1.36,4.26]];
 for(const x of [-6.08,6.08])for(const z of [-3.78,3.78])edges.push([x,-.73,z]);
 const corner=new T.Vector3();
 // Project the covers and ribbon against the caption before perspective division.
 function frameBook(){
  const heave=.074*sin(t*.78);
  let ratio=1;
  for(const [x,y,z] of edges){
   corner.set(x,y,z).applyQuaternion(world.quaternion);
   const Y=corner.y-1.7+heave;
   const depth=(Y+2*corner.z)/50;
   const down=(corner.z-2*Y)/sqrt(5);
   ratio=max(ratio,down/clearance+depth,abs(corner.x)/margin+depth);
  }
  const scale=1/ratio+(1-1/ratio)*smooth(release);
  world.scale.setScalar(scale);
  world.position.y=1.7*(1-scale)+scale*heave;
 }
 const tails=[];
 function screen(root,x=0,y=0,z=0){
  projected.set(x,y,z).applyMatrix4(root.matrixWorld).project(cam);
  return [(1+projected.x)*w*.5,(1-projected.y)*h*.5];
 }
 const gift=group(pivot),releasePoint=new T.Vector3(),hands=new T.Vector3();
 const trail=[];
 const spoke=j=>{const a=j*PI/5,r=j%2?.088:.2;return [r*sin(a),r*cos(a),0];};
 for(let i=0;i<10;i++){
  for(const k of [-1,1])tri(i%2?0xffc149:0xfff3a5,spoke(i),spoke(i+1),[0,0,.057*k]);
 }
 bake(gift,bright);gift.visible=false;
 let pendulum=0,velocity=0,delivered=false;
 function push(force){
  velocity=clamp(velocity+force,-1.53,1.53);
 }
 function play(){
  if(leap<2.45)return;
  leap=0;delivered=false;gift.visible=true;ring('whale');
 }
 function passStar(dt){
  if(!reduced){
   const count=max(1,Math.ceil(dt*90)),step=dt/count;
   for(let i=0;i<count;i++){
    velocity-=(7.69*sin(pendulum)+.75*velocity)*step;pendulum+=velocity*step;
   }
   swing.rotation.x=pendulum+.064*sin(t*2.66+.4)+.029*sin(t*1.29);
  }
  bunny.rotation.z=.094+.083*sin(1.52*t)-swing.rotation.x*.14;
  bunny.rotation.x=-.081-.061*sin(t*2.26)+.141*sin(PI*clamp((leap-2.17)/.98));
  if(gift.visible){
   const fly=reduced?Number(leap>=.93):clamp((leap-.84)/1.39),u=smooth(fly);
   const sweep=reduced?0:smooth((leap-.09)/.75);
   if(leap<=.84||leap-dt<.84){
    releasePoint.set(.38-3.01*sweep,.53+.15*sin(sweep*PI)+.43*sweep,.89-.52*sweep)
     .multiplyScalar(flight.scale.x).applyQuaternion(flight.quaternion).add(flight.position);
   }
   if(!delivered&&fly===1){
    delivered=true;push(1.47);ring('rabbit');
   }
   const carry=sin(fly*PI);
   hands.set(-.006,-1.016,.242).applyQuaternion(swing.quaternion).add(swing.position)
    .applyQuaternion(world.quaternion).multiplyScalar(world.scale.x).add(world.position);
   gift.position.lerpVectors(releasePoint,hands,u);
   gift.position.x+=carry*(.99+.46*cos(fly*PI));gift.position.y+=carry*(1.4-.57*fly);
   gift.position.z+=carry*2.14;
   gift.rotation.set(-.28+u*swing.rotation.x,u*world.rotation.y,sweep*.71+u*TAU-.67*u);
   gift.scale.setScalar((reduced?1:smooth(leap*4))*(.93+.39*carry-u*(.93-.53*world.scale.x)));
   if(!reduced&&!delivered)trail.push({point:gift.position.clone(),born:age});
  }
 }
 function hit(x,y){
  const touches=(o,a,b,c,r)=>{const [X,Y]=screen(o,a,b,c);return Math.hypot(x-X,y-Y)<max(23,r*unit);};
  if(porch.active)return porch.overCat(x,y)?'cat':'';
  if(touches(boat,0,.16,0,.73))return 'boat';
  if(touches(swing,0,-.92,.04,.74))return 'rabbit';
  if(touches(cabin.root,0,1.04,.36,1.04)||touches(cabin.root,0,2.012,.17,.74))return 'cabin';
  if(touches(flight,1.14,.09,0,1.36)||touches(flight,-.09,0,.14,.97)||
     touches(flight,-1.29,.06,0,.65)||touches(flight,-2.55,.63,0,.89))return 'whale';
 }
 function move(e){
  const x=e.clientX,y=e.clientY;
  if(porch.active){
   if(drag)porch.move(x-drag.x,y-drag.y);
   else {porch.follow(x,y);view.style.cursor=porch.overCat(x,y)?'pointer':'grab';}
   return;
  }
  if(drag){
   const dx=x-drag.x,dy=y-drag.y;
   if(Math.hypot(dx,dy)>5)drag.moved=true;
   target=drag.angle+dx/(unit*3.3);tilt=clamp(drag.tilt+dy/(unit*9),-.17,.42);
  }
  if(!drag)view.style.cursor=hit(x,y)?'pointer':'grab';
  hotX=x/w-.5;hotY=y/h-.5;
  if(!reduced){tails.push({x,y,born:age});if(tails.length>62)tails.shift();}
 }
 view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  if(porch.active)porch.begin(e.clientX,e.clientY);
  view.style.cursor='grabbing';
  drag={angle:target,tilt,x:e.clientX,y:e.clientY,moved:false};view.setPointerCapture(e.pointerId);
 };
 view.onpointermove=move;
 view.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  const at=hit(e.clientX,e.clientY);
  view.style.cursor=at?'pointer':'grab';
  if(!drag.moved&&!porch.active){
   if(at==='cabin')porch.approach();
   if(at==='boat')sail();
   if(at==='whale')play();
   if(at==='rabbit'){push(1.29);ring('rabbit');}
   if(!at&&!reduced)tails.push({x:e.clientX,y:e.clientY,born:age});
  }
  drag=null;
 };
 view.onpointercancel=view.onlostpointercapture=()=>{drag=null;view.style.cursor='';};
 view.onpointerleave=()=>{hotX=hotY=0;};
 function drawSky(){
  const g=fg;
  g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
  for(const a of stars){
   if(compact?(a.y<.305&&a.x>.14&&a.x<.86)||a.y>.66:
      a.x<.38&&a.y>.24&&a.y<.82||a.y>.92||a.x>.8&&a.y<.147)continue;
   if(abs(a.x*w-bookX)<unit*3.2&&abs(a.y*h*.91-bookY)<unit*3.7)continue;
   const x=a.x*w+hotX*12*a.r,y=a.y*h*.91+hotY*13*a.r;
   const u=.61+.39*sin(t*1.41+a.phase);
   g.globalAlpha=u;
   if(a.r>1.4)star(g,x,y,3.5*a.r,'#ffdc91');
   else{g.fillStyle='#cedfef';g.fillRect(x,y,a.r,a.r);}
  }
  g.globalAlpha=1;
  for(const b of bulbs){
   const [x,y]=screen(b,0,.22);
   if(cos(yaw)>.43){glow(g,x,y,unit*.47,'#ffab3c95');star(g,x,y,unit*.083,'#fff8a6');}
  }
  if(cos(yaw)>.68){
   const [bx,by]=screen(boat,0,.41);
   glow(g,bx,by,unit*.47,'#ffe37799');
   star(g,bx,by,unit*(.077+.026*sin(3*t)),'#fff6b2');
   for(let j=0;j<26;j++){
    const u=(j*.382+t*.52)%1,[x,y]=screen(world,cx(3.6)+.71*sin(2.6*j)*(.83+.3*u),.43-2.18*u**1.85,3.62+u*.86);
    g.globalAlpha=(1-u)*.85;
    star(g,x,y,.036*unit,'#cef9ff');
   }
  }
  const burst=reduced?0:sin(PI*min(1,leap/1.46));
  for(const [a,b,d] of dust){
   const u=(a+.082*t)%1;
   let x,y;
   if(a<.52){
    [x,y]=screen(flight,-1.64-4.45*u+sin(b*47+t)*.28, .35*sin(-u*8+t*1.76)+1.24*(b-.5)*(.39+u)+(d-.46)*burst*3.7,(d-.5)*1.08);
    g.globalAlpha=(1-u)*.93;
   }else{
    [x,y]=screen(world,10*(b-.5)+sin(t*.87+a*76)*.34,.55+u*2.24,5.9*(d-.45));
    g.globalAlpha=sin(PI*u)*(.7+.3*cos(t*2+94*a));
   }
   if(d>.84)star(g,x,y,unit*(.046+.033*b),'#ffe199');
   else {g.fillStyle='#ffce75';g.beginPath();g.arc(x,y,unit*(.006+.021*d),0,TAU);g.fill();}
   if(b>.77)glow(g,x,y,.16*unit,'#ffbb4452');
  }
  while(trail.length&&age-trail[0].born>.48)trail.shift();
  let previous;
  for(const {point,born} of trail){
   const u=(age-born)/.48;
   const [x,y]=screen(pivot,point.x,point.y,point.z);
   g.globalAlpha=(1-u)*.71;
   if(previous){
    g.beginPath();g.strokeStyle='#ffdb86';g.lineCap='round';g.lineWidth=unit*.061*(1-u)+.33;
    g.moveTo(...previous);g.lineTo(x,y);g.stroke();
   }
   previous=[x,y];
   const b=born*89;
   star(g,x+unit*u*.27*cos(b),y+unit*u*(.12+.25*sin(b)),unit*.037*(1-u),'#fff6d9');
  }
  g.globalAlpha=1;
  if(gift.visible&&(!delivered||cos(yaw)>.4)){
   const [x,y]=screen(gift);
   glow(g,x,y,unit*(delivered?.58:.92),delivered?'#ff923374':'#ffae4196');
   const bounce=clamp((leap-2.23)/.64);
   if(delivered&&bounce<1&&!reduced)for(let i=0;i<9;i++){
    const angle=TAU*i/9+.44,R=unit*(.17+.81*bounce);
    star(g,x+R*cos(angle),y+R*sin(angle),unit*.069*sin(bounce*PI),'#ffdfa0');
   }
  }
  g.globalAlpha=1;
  while(tails.length&&age-tails[0].born>.84)tails.shift();
  for(let i=1;i<tails.length;i++){
   const a=tails[i-1],b=tails[i],u=1-(age-b.born)/.84;
   g.strokeStyle='#ffd577';g.lineWidth=2*u;g.globalAlpha=u*.8;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   if(i%3===0)star(g,b.x+18*(1-u)*sin(i),b.y-30*(1-u),3*u+1.2,'#ffeeaa');
  }
  g.globalAlpha=1;
  if(tails.length){
   const b=tails.at(-1);g.globalAlpha=1-(age-b.born)/.84;
   glow(g,b.x,b.y,28,'#ffc24c85');star(g,b.x,b.y,9,'#fff2ba');
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
 }
 function tick(dt){
  age+=dt;if(!reduced)t+=dt;
  leap+=dt;
  const rise=reduced?0:sin(PI*min(1,leap/2.65));
  const wasVisiting=porch.active,blend=porch.step(dt,t);
  if(finish){
   release=min(1,release+dt/.88);const k=smooth(release);
   stage.style.setProperty('--reveal',k);
   pivot.position.x=(w*.5-bookX)/unit*k;pivot.position.z=k*(travel?16.1:10.7);
   pivot.position.y=k*(travel?9.03:4.2);
   if(travel){tilt=.53;target=0;}
   if(release>=1){finish();return;}
  }
  const k=reduced?1:1-Math.exp(-dt*5.8);
  yaw+=k*(target-yaw);lean+=k*(tilt-lean);
  world.rotation.order='YXZ';world.rotation.y=yaw+(reduced?0:hotX*.12)+.042*sin(.41*t);
  world.rotation.x=lean+.022*cos(t*.78);
  if(wasVisiting){
   world.rotation.y+=(returnTurn-world.rotation.y)*blend;
   world.rotation.x*=1-blend;
  }else returnTurn=.18+TAU*Math.round((world.rotation.y-.18)/TAU);
  frameBook();
  if(wasVisiting)porch.compose(blend,w,h,bookX,bookY,unit);
  const dip=sin(PI*clamp(leap/.79)),lift=sin(PI*clamp((leap-.49)/1.27));
  const nod=reduced?0:.31*dip-.21*lift;
  const joy=sin(PI*clamp(leap/1.57));
  flight.position.set(-1.016+.417*sin(.46*t)-.27*rise,
    4.24+.13*sin(t*1.07)-.56*nod,-.29+.66*cos(t*.71)+1.16*rise);
  flight.rotation.set(.16*sin(t*.72)-.09-nod,-.27+.183*sin(t*.72)-.14*sin(yaw)-nod*.51,.09+.104*cos(t*1.07)-nod,'YXZ');
  flight.scale.setScalar(1.04+.046*rise);
  flight.position.y+=blend*blend*6;
  whale.tick(t+(reduced?0:.31*joy),joy);passStar(dt);
  leaves.forEach((o,i)=>{
   const v=(i*.38197+t*(.157+.009*i))%1;
   o.position.set(tx+.72+sin(i*34)+v*.84+.27*cos(11*v+i),ty+2.19-1.91*v,tz+.52+.42*sin(i)+.99*v+.34*cos(8*v));
   o.rotation.set(v*9.18+i,v*5+i,cos(v*14+i));
   o.scale.setScalar(smooth(v*10)*smooth((1-v)*6));
  });
  bulbs.forEach((o,i)=>{o.position.y=waterLevel+.029*sin(2.1*t+i);o.rotation.y=t*.65+i;});
  const z=1.98+sin(t*.57)*.206;
  boat.position.set(cx(z),waterLevel+.009+.013*sin(t*3.11),z);
  boat.rotation.set(.088*cos(t*2),.28+sin(t*.53)*.46,.079*sin(t*2.78));
  wake.set(boat.position.x,z,boat.rotation.y);
  bloom.opacity=.73+.061*sin(4.8*t)+.041*sin(8*t);
  water.uniforms.t.value=t;water.uniforms.pulse.value=rise*.47;
  renderer.render(scene,cam);
  if(blend<.62)drawSky();
  ink.style.opacity=String(1-smooth(blend/.59));
 }
 resize();tick(0);
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);
 return {tick,play,porch,turn:v=>{target+=v;},reset:()=>{target=.23;tilt=0;},
  enter(fn,river=false){travel=river;if(reduced)fn();else{
    if(river){yaw-=TAU*Math.round(yaw/TAU);target=0;}
    finish=fn;
   }},
  close(){
   resizeObserver.disconnect();
   view.onpointerdown=view.onpointermove=view.onpointerup=null;
   view.onpointerleave=view.onpointercancel=view.onlostpointercapture=null;
   sky.width=ink.width=0;
   const g=new Set(primitives),m=new Set(),maps=new Set();
   scene.traverse(o=>{if(o.geometry&&!o.isSprite)g.add(o.geometry);if(o.material)m.add(o.material);});
   m.forEach(mat=>{if(mat.map)maps.add(mat.map);mat.dispose();});
   maps.forEach(map=>map.dispose());g.forEach(geo=>geo.dispose());
   key.shadow.dispose();renderer.dispose();renderer.forceContextLoss();
  }};
}
