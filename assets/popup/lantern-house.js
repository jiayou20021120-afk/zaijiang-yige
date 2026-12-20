function makeLanternHouse(T){
 const root=new T.Group(),hinge=new T.Group(),pi=Math.PI,{sin,cos,abs,hypot}=Math;
 hinge.position.set(-.26,0,.697);root.add(hinge);
 let seed=7663;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff8eb';ctx.fillRect(0,0,768,256);
 const knots=[[117,192,30,8],[356,57,53,14],[521,144,25,6],[684,17,41,14]];
 for(let j=-5;j<107;j++){
  const y=j*2.6;
  ctx.strokeStyle=rand()>.56?'#62301b40':'#a24b211f';ctx.lineWidth=.4+rand()*1.86;ctx.beginPath();
  for(let x=0;x<=768;x+=5){
   let drift=2.6*sin(x*.036+y*.021)+2.1*cos(x*.022-y*.016)+rand()*.9;
   for(const [u,v,w,h] of knots)drift+=Math.sign(y-v)*h*Math.exp(-(((x-u)/w)**2+((y-v)/(h*2.2))**2));
   ctx.lineTo(x,y+drift);
  }
  ctx.stroke();
 }
 for(const [u,v,w,h] of knots)for(const i of [.3,.67,.94]){
  ctx.beginPath();ctx.ellipse(u,v,w*i*.83,h*i*.72,0,0,2*pi);ctx.stroke();
 }
 const woodMap=new T.CanvasTexture(canvas);woodMap.colorSpace='srgb';
 const boxGeo=new T.BoxGeometry(),bevel=new T.BoxGeometry(1,1,1,3,3,3),roundGeo=new T.SphereGeometry(1,8,6),tubeGeo=new T.CylinderGeometry(1,1,1,28);
 function batch(){return {v:[],n:[],c:[],i:[],uv:[]};}
 const solid=batch(),timber=batch(),glazed=batch(),door=batch(),planks=batch(),glass=batch();
 const transform=new T.Matrix4(),offset=new T.Matrix4(),point=new T.Vector3(),inv=new T.Matrix4(),angles=new T.Euler(),ink=new T.Color();
 const walnut=0x5f312d,oak=0xb26a43,brass=0xfeb85c,ruby=0xc35239,night=0x123c4b,cream=0xf7d9a6,teal=0x267277;
 function place(geo,color,x,y,z,w,h,d,rx,ry,rz,b=solid){
  const {position,normal,uv}=geo.attributes,k=b.v.length/3;
  ink.set(color);
  transform.makeRotationFromEuler(angles.set(rx,ry,rz)).scale(point.set(w,h,d)).setPosition(x,y,z).premultiply(offset);
  inv.copy(transform).invert().transpose();
  const radius=Math.min(.019,Math.min(w,h,d)*.21);
  for(let j=0;j<position.count;j++){
   point.fromBufferAttribute(position,j);
   if(geo===bevel){
    const nx=Math.abs(point.x)>.4,ny=Math.abs(point.y)>.4,nz=Math.abs(point.z)>.4;
    const f=1/Math.sqrt(nx+ny+nz);
    point.set(Math.sign(point.x)*(.5-radius/w*(nx?1-f:1)),Math.sign(point.y)*(.5-radius/h*(ny?1-f:1)),
      Math.sign(point.z)*(.5-radius/d*(nz?1-f:1)));
    point.applyMatrix4(transform).toArray(b.v,b.v.length);
    point.fromBufferAttribute(position,j);
    point.set(nx?Math.sign(point.x)*w:0,ny?Math.sign(point.y)*h:0,nz?Math.sign(point.z)*d:0);
   }else{
    point.applyMatrix4(transform).toArray(b.v,b.v.length);
    point.fromBufferAttribute(normal,j);
   }
   point.transformDirection(inv).toArray(b.n,b.n.length);
   const fall=geo===bevel?.86+.14*uv.getY(j):1;
   b.c.push(ink.r*fall,ink.g*fall,ink.b*fall);
   if(b===timber||b===planks)b.uv.push(uv.getX(j),uv.getY(j));
  }
  for(const i of geo.index.array)b.i.push(k+i);
 }
 const box=(c,x,y,z,w,h,d,rz=0,b=solid)=>place(Math.min(w,h,d)>.032&&Math.max(w,h,d)<1.34&&z>.39&&b!==glazed?bevel:boxGeo,c,x,y,z,w,h,d,0,0,rz,b);
 const pebble=(c,x,y,z,r,h=r,d=r,rz=0,b=solid)=>place(roundGeo,c,x,y,z,r,h,d,0,0,rz,b);
 const disc=(c,x,y,z,r,d,b)=>place(tubeGeo,c,x,y,z,r,d,r,pi/2,0,0,b);
 const wood=(c,x0,y0,x1,y1,z,w,d,b=timber)=>box(c,(x0+x1)/2,(y0+y1)/2,z,hypot(x1-x0,y1-y0)+.006,w,d,Math.atan2(y1-y0,x1-x0),b);
 const plank=(c,x,y,z,w,h,d,b=timber)=>w>h?box(c,x,y,z,w,h,d,0,b):box(c,x,y,z,h,w,d,pi/2,b);
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 function face(c,a,b,d,e,batch=solid){
  const k=batch.v.length/3;
  A.fromArray(a).applyMatrix4(offset);B.fromArray(b).applyMatrix4(offset);C.fromArray(d).applyMatrix4(offset);
  batch.v.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z);
  B.sub(A).cross(C.sub(A)).normalize();ink.set(c);batch.i.push(k,k+1,k+2);
  if(e){C.fromArray(e).applyMatrix4(offset).toArray(batch.v,batch.v.length);batch.i.push(k,k+2,k+3);}
  for(let i=0;i<(e?4:3);i++){B.toArray(batch.n,batch.n.length);ink.toArray(batch.c,batch.c.length);}
 }
 function band(c,x,y,z,r,width,depth,arc=pi*2,b=solid){
  const n=arc===pi?18:36;
  for(let i=0;i<n;i++){
   const a=i*arc/n,d=(i+1)*arc/n;
   const pt=(t,R,U)=>[x+cos(t)*R,y+sin(t)*R,z+U];
   const p=pt(a,r,0),q=pt(d,r,0),P=pt(a,r+width,0),Q=pt(d,r+width,0);
   face(c,p,P,Q,q,b);
   face(c,p,q,pt(d,r,-depth),pt(a,r,-depth),b);
   face(c,P,pt(a,r+width,-depth),pt(d,r+width,-depth),Q,b);
  }
 }
 // The opening is continuous all the way through the wall to the vestibule.
 for(const s of [-1,1]){
  box(cream,s*.607,.724,0,.686,1.448,1.42);
 }
 box(cream,0,.723,-.42,.529,1.446,.58);
 box(cream,0,1.299,0,.529,.3,1.42);
 for(let i=0;i<20;i++){
  const a=i*pi/20,b=(i+1)*pi/20,p=[.265*cos(a),.89+.265*sin(a),.71],q=[.265*cos(b),.89+.265*sin(b),.71];
  face(cream,p,[p[0],1.16,.71],[q[0],1.16,.71],q);
  face(oak,p,q,[q[0],q[1],.548],[p[0],p[1],.548]);
 }
 const ht=u=>2.62-1.79*u+.49*u*u;
 for(const s of [-1,1]){
  for(let i=0;i<24;i++){
   const x=s*.95*(i/12-1),u=x+s*.95/12;
   face(cream,[x,1.42,s*.71],[u,1.42,s*.71],[u,ht(abs(u)/1.2),s*.71],[x,ht(abs(x)/1.2),s*.71]);
  }
 }
 const tiles=[0xb84a36,0xd96743,0xca4d35,0xaf4534,0xdc6c46,0xc35436,0xe57349,0xb34332,0xae4036];
 for(const s of [-1,1]){
  for(let i=0;i<10;i++){
   const a=i/10,b=a+.1;
   wood(walnut,s*1.2*a,ht(a),s*1.2*b,ht(b),0,.156,1.897);
   for(const f of [-1,1]){
    wood(0x823e30,s*1.2*a,ht(a),s*1.2*b,ht(b),f*.944,.127,.059);
    wood(0xe5a04b,s*1.2*a,ht(a)-.045,s*1.2*b,ht(b)-.045,f*.975,.015,.014);
    wood(0xaa522f,s*1.2*a,ht(a)+.043,s*1.2*b,ht(b)+.043,f*.977,.022,.016);
   }
  }
  for(let row=0;row<9;row++){
   const step=.201,shift=(row%2)*.5;
   for(let j=0;j<10+shift;j++){
    const left=Math.max(-1.005,(j-5-shift)*step),right=Math.min(1.005,left+step-(shift&&j===0?step*.5:0));
    const width=right-left-.003,mid=(right+left)*.5;
    const tone=tiles[Math.floor(rand()*tiles.length)],tilt=rand()*.022-.011,tip=.017*rand();
    const at=(k,r,depth=0)=>{
     const a=k*pi/7,v=-cos(a),rise=sin(a);
     const u=row/9+.133*r-.041+r*(tip+rise*.038+tilt*v);
     return [s*1.2*u,ht(u)+.104+.062*r+.025*r*rise+depth,mid+v*width*.5];
    };
    for(let k=0;k<7;k++){
     const p=at(k,0),q=at(k+1,0),P=at(k,1),Q=at(k+1,1);
     const p1=at(k,1,-.013),q1=at(k+1,1,-.013);
     face(tone,p,q,Q,P);
     if(k===1||k===5){
      const R=at(k,.84,.0025),S=at(k+.34,.81,.0025);
      const pigment=new T.Color(tone).multiplyScalar(1.237);
      face(pigment,R,S,at(k+.16,.51,.007));
     }
     face(0xf69154,P,Q,q1,p1);
     face(0x91372a,p1,q1,at(k+1,1,-.074),at(k,1,-.074));
    }
    for(const k of [0,7])face(0xa9422c,at(k,0),at(k,1),at(k,1,-.074),at(k,0,-.06));
   }
  }
  for(const f of [-1,1]){
   plank(walnut,s*.913,.74,f*.69,.116,1.475,.116);
   wood(walnut,s*.89,.987,s*.55,1.382,f*.736,.094,.072);
  }
  for(let j=-3;j<=3;j++)box(oak,s*1.024,1.31,.257*j,.317,.099,.09,s*-.25,timber);
 }
 for(let i=-5;i<=5;i++){
  const z=i*.183;
  disc(tiles[(i+5)%9],0,2.694,z,.133,.185);
  disc(0xe57b50,0,2.694,z+.073,.139,.03);
 }
 for(const s of [-1,1]){
  disc(walnut,0,2.694,1.026*s,.127,.047);disc(brass,0,2.694,1.052*s,.076,.02);
  disc(0xfce288,0,2.694,1.073*s,.043,.029,glazed);
 }
 box(0x874439,-.574,2.418,-.317,.354,.967,.341);
 for(let j=0;j<9;j++){
  const x=-.574,z=-.317,y=2.064+j*.093;
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const w=(i===j%2?.144:.211),v=i===0?(w-.362)*.5:(.362-w)*.5;
   box(tiles[(j*3+i)%tiles.length],x+v,y,z+s*.18,w,.083,.035);
   box(tiles[(j*2+i+4)%tiles.length],x+s*.18,y,z-v,.035,.082,w);
  }
 }
 box(walnut,-.574,2.873,-.317,.424,.092,.425);
 box(0xc65f3e,-.574,2.944,-.317,.483,.081,.462);
 box(0x432835,-.574,2.986,-.317,.319,.015,.298);
 const stones=[0x976356,0xab8065,0xb58768,0x916352,0xbc8964,0x77524c];
 function pane(x,y,z,w,h){
  plank(walnut,x,y,z,w+.105,h+.12,.087);
  box(0xe29950,x,y,z+.043,w+.052,h+.064,.038);
  for(const sign of [-1,1])for(const up of [-1,1]){
   box(up>0?0xffda76:0xffedaa,x+sign*w*.25,y+up*h*.25,z+.065,w*.5,h*.5,.008,0,glazed);
  }
  for(const side of [-1,1]){
   const point=(v,u)=>{
    const edge=w*(.113+.132*(1-sin(pi*v))+.026*cos(9*v));
    return [x+side*(w*.5-edge*u),y+h*(v-.49)+.011*sin(8*u),z+.082+.014*sin(13*u+.21*sin(v*pi))];
   };
   for(let j=0;j<9;j++)for(let k=0;k<8;k++){
    const u=j/9,v=k/8;
    face(j%2?0xffb25b:0xff9252,point(v,u),point(v,u+1/9),point(v+.125,u+1/9),point(v+.125,u),glazed);
   }
   plank(teal,x+side*(w*.5+.053),y,z+.067,.067,h+.09,.039);
   plank(oak,x+side*(w*.5+.01),y,z+.093,.026,h+.035,.042);
   for(const e of [-1,1])box(walnut,x+side*(w*.5+.054),y+e*h*.42,z+.09,.066,.023,.014);
   box(0xcd622b,x+side*w*.443,y-.018,z+.095,w*.115,.025,.018,side*.077);
  }
  plank(oak,x,y,z+.109,.027,h+.059,.036);
  plank(oak,x,y+h*.103,z+.107,w+.034,.031,.04);
  plank(walnut,x,y-h*.5-.068,z+.05,w+.212,.064,.201);
  plank(0xcc7842,x,y-h*.5-.039,z+.08,w+.227,.034,.205);
  plank(walnut,x,y+h*.5+.033,z+.042,w+.18,.044,.123);
 }
 function garden(x,y,z,w){
  plank(0x913e31,x,y,z,w,.108,.163);
  plank(0xd36843,x,y+.047,z,w+.03,.038,.177);
  for(const s of [-1,1])box(walnut,x+w*.32*s,y-.016,z+.083,.022,.107,.011);
  for(let j=0;j<24;j++){
   const a=(rand()-.5)*w*1.08,b=y+.08+rand()*.08,Z=z+rand()*.11-.04;
   const tint=[0x218278,0x607c3c,0x537541,0x2d6358][j%4];
   pebble(tint,x+a,b,Z,.023,.034+.027*rand(),.026,rand()*2.35-1.2);
  }
  for(let j=0;j<6;j++){
   const X=x+w*(j*.163-.397),Y=y+.156+.044*sin(j*2.32),Z=z+.065*rand()+.045;
   wood(0x427443,X,Y,X-.02,y+.069,Z,.007,.006,solid);
   for(let i=-1;i<=1;i++){
    const a=i*.044;
    const stem=[X,y+.109,Z],point=[X+a*1.29,y+.095-.069*(.5+.5*cos(j*4+i)),z+.119],ridge=[X+a*.6,y+.087,z+.133];
    face(0x489571,stem,[X+a*.54-.023,y+.088,z+.119],point,ridge);
    face(0x266b64,stem,ridge,point,[X+a*.54+.023,y+.088,z+.119]);
   }
   for(let k=0;k<5;k++){
    const a=k*1.257+j*.92;
    pebble([0xff6860,0xffac32,0xffeac0][j%3],X+.024*sin(a),Y+.024*cos(a),Z,.017,.023,.012,-a);
   }
   pebble(0xffce42,X,Y,Z+.012,.016);
  }
 }
 for(let i=0;i<4;i++){
  offset.makeRotationY(i*pi/2);
  const z=i%2?.949:.711,w=i%2?1.42:1.92;
  const count=i%2?6:8;
  for(let j=0;j<count;j++){
   const x=w*((j+.5)/count-.5);
   if(i===0&&abs(x)<.25)continue;
   box(stones[(j+2*i)%6],x,.086,z,w/count-.005,.17+rand()*.014,.101,.026*(rand()-.5));
   box(stones[(j+2*i+2)%6],x,.212,z,w/count-.009,.074,.088,.024*(rand()-.5));
  }
  for(const s of [-1,1]){
   const X=i===0?s*.635:s*w*.25,W=i===0?.719:w*.5;
   plank(walnut,X,.304,z,W-.001,.095,.096);
   plank(oak,X,.332,z+.034,W,.023,.056);
  }
  plank(walnut,0,1.374,z,w,.112,.105);
  plank(oak,0,1.42,z+.039,w,.022,.046);
  if(i%2){
   pane(0,.845,z,.666,.573);
   if(i===1)garden(0,.452,z+.106,.715);
   for(const s of [-1,1])plank(oak,.488*s,.836,z,.08,.996,.067);
   continue;
  }
  plank(oak,0,1.963,z,.081,1.088,.071);
  for(const s of [-1,1]){
   wood(oak,.13*s,1.39,.552*s,1.914,z,.073,.067);
   for(const h of [.364,.98,1.391])disc(brass,s*.899,h,z+.055,.021,.022);
  }
  if(i===2){
   pane(0,.84,z,.72,.524);garden(0,.464,z+.126,.742);
   for(const side of [-1,1])plank(walnut,side*.623,.856,z,.075,1.025,.068);
   disc(walnut,0,1.919,.747,.277,.091);disc(0xffcb6f,0,1.919,.802,.219,.049,glazed);
   for(let j=-1;j<=1;j++)plank(oak,0,1.919+j*.11,.831,.495-abs(j)*.09,.029,.066);
   continue;
  }
  for(const s of [-1,1]){
   pane(.589*s,.858,z,.294,.496);
   garden(.589*s,.462,.847,.394);
  }
  disc(walnut,0,1.853,.759,.324,.083);
  band(0xda8652,0,1.853,.834,.247,.033,.053);
  disc(0xffbf4b,0,1.853,.827,.25,.023,glazed);
  disc(0xffedab,0,1.853,.845,.209,.019,glazed);
  for(let j=0;j<4;j++)box(oak,0,1.853,.864,.5,j%2?.013:.025,.023,j*pi/4,timber);
  band(0xae5436,0,1.853,.892,.117,.013,.019);
  disc(0xffba45,0,1.853,.899,.061,.036);
 }
 offset.identity();
 for(const [base,side,z,high] of [[-.863,1,.802,1.36],[.837,-1,.794,1.41]]){
  const twig=v=>[base+side*(.054*sin(v*10)+.22*v*v),high-.57*v+.037*sin(v*6)];
  for(let j=0;j<15;j++){
   const [x,y]=twig(j/15),[a,b]=twig((j+1)/15);
   wood(0x5a652d,x,y,a,b,z,.009,.011);
   const k=j%2?1:-1,c=[0x497e63,0x396658,0x9caa4e,0x678936][j%4];
   const X=x+.051*k,Y=y-.047;
   face(c,[x,y,z+.009],[X,Y+.037,z+.012],[X+.017*k,Y-.044,z+.015],[X-.019*k,Y-.007,z+.03]);
   if(j%4===1)pebble(0xce6338,x,y,z+.022,.016,.019,.017);
  }
 }
 // A revolving arched leaf, its hinges and porthole share a local origin.
 for(const side of [-1,1]){
  plank(walnut,side*.302,.566,.733,.071,.677,.123);
  plank(oak,side*.264,.566,.79,.018,.677,.025);
  for(let j=0;j<3;j++)box(stones[j],side*.316,.168+.088*j,.764,.126,.075,.109);
  for(const h of [.467,.813])disc(brass,side*.291,h,.804,.018,.028);
 }
 band(walnut,0,.89,.795,.26,.078,.127,pi);
 band(0xe99a55,0,.89,.805,.255,.021,.029,pi);
 for(let j=1;j<=7;j++)disc(brass,.301*cos(j*pi/8),.89+.301*sin(j*pi/8),.799,.014,.018);
 box(0xda8846,0,1.192,.809,.081,.099,.062);
 disc(brass,0,1.202,.847,.022,.022);
 box(teal,.26,.559,0,.514,.652,.055,0,door);disc(teal,.26,.884,0,.257,.055,door);
 for(let j=0;j<7;j++){
  const x=(j+.5)*.0735,h=.65+Math.sqrt(.257**2-(x-.26)**2);
  plank([0x2a827b,0x2b9286,0x297d7e][j%3],x,.236+h*.5,.029,.07,h,.013,planks);
 }
 for(const h of [.358,.708]){
  box(night,.088,h,.054,.166,.028,.022,0,door);
  disc(brass,.14,h,.068,.009,.012,door);
 }
 plank(night,.26,.287,.043,.494,.068,.023,planks);
 disc(walnut,.26,.891,.045,.156,.047,door);
 band(brass,.26,.891,.087,.12,.029,.025,2*pi,door);
 disc(0xffdb78,.26,.891,.067,.121,.014,glass);
 for(const a of [-1,1])box(walnut,.26,.891,.085,.241,.016,.02,.785*a,door);
 for(let j=0;j<6;j++)disc(0xb56132,.26+.134*cos(j*pi/3),.891+.134*sin(j*pi/3),.091,.006,.009,door);
 disc(walnut,.437,.554,.056,.054,.025,door);pebble(brass,.437,.554,.082,.042,.042,.029,0,door);
 box(0xa0643e,0,.123,.289,.514,.208,.876);
 for(let k=0;k<6;k++)box(k%2?0xe4974e:0xf1aa59,0,.224,.606-.128*k,.52,.014,.124,0,glazed);
 for(let k=0;k<4;k++)box([0xb04531,0xefae62,0xcb593b,0xc65234][k],0,.233+.0006*k,.448,.383-.018*k,.002,.346-.022*k,0,glazed);
 for(const side of [-1,1]){
  box(0xe88f43,.263*side,.635,.245,.013,1.26,.772,0,glazed);
  plank(0x955333,.259*side,.561,.695,.014,.662,.139);
  for(let j=0;j<11;j++)box(0xffb252,.255*side,.639,-.045+j*.062,.004,.843,.014,0,glazed);
 }
 box(0xffba64,0,.76,-.121,.524,1.089,.035,0,glazed);
 for(let j=-4;j<=4;j++)box(0xf6a153,j*.061,.74,-.099,.012,1.056,.012,0,glazed);
 box(walnut,0,.818,-.085,.323,.259,.041);
 box(0xf8c981,0,.818,-.062,.287,.226,.015,0,glazed);
 box(0x39506e,0,.818,-.046,.249,.191,.023,0,glazed);
 disc(0xffed97,.042,.839,-.022,.06,.023,glazed);
 disc(0x39506e,.068,.86,-.014,.051,.023,glazed);
 for(let j=0;j<3;j++){
  const h=.232-.074*j,w=.619+.151*j,z=.817+j*.14;
  plank(walnut,0,h-.055,z,w+.01,.101,.291);
  for(const s of [-1,1])plank(s===1?0xc77a46:0xd7955d,0,h-.017,z+.073*s,w+.031,.034,.146);
  plank(0xf8b969,0,h-.019,z+.146,w+.018,.009,.007);
  for(const s of [-1,1])place(tubeGeo,walnut,s*(w*.5-.048),h+.002,z+.09,.013,.007,.013,0,0,0);
 }
 plank(oak,.88,.273,1.01,.059,.53,.056);
 plank(0x9f372b,.88,.555,1.01,.309,.195,.226);
 for(const side of [-1,1])plank(0xdf7244,.88+.144*side,.543,1.129,.016,.172,.019);
 plank(0xbd5331,.88,.464,1.014,.358,.037,.268);
 for(const side of [-1,1])box(ruby,.88+side*.084,.686,1.01,.206,.037,.265,-side*.344);
 box(walnut,.88,.607,1.129,.216,.034,.016);
 box(0xffedd2,.88,.565,1.145,.186,.1,.017);
 for(const s of [-1,1])wood(ruby,.88+s*.09,.61,.88,.556,1.157,.01,.007);
 disc(0xc7412e,.88,.555,1.169,.021,.013);
 for(const s of [-1,1]){
  const x=s*1.066;
  plank(walnut,x,1.248,.815,.017,.247,.023);
  pebble(0xffde74,x,1.019,.815,.081,.124,.081,0,glazed);
  for(const a of [-1,1]){
   box(walnut,x,1.014+.105*a,.815,.123,.031,.129);
   box(oak,x+.05*a,1.018,.876,.012,.213,.016);
  }
  disc(brass,x,.878,.815,.026,.037);
  for(let j=0;j<3;j++)box(brass,x,1.002+j*.04,.886,.112,.008,.006);
  for(const side of [-1,1])wood(walnut,x+.068*side,1.132,x,1.188,.833,.019,.139);
 }
 // Warm pin lights along the gable and a carved night sky over the threshold.
 for(const side of [-1,1]){
  for(let i=1;i<=11;i++){
   const u=.085*i,x=side*u*1.2,y=ht(u);
   disc(0x62322c,x,y,1.005,.021,.014);
   disc(0xffc677,x,y,1.016,.013,.013,glazed);
  }
  wood(walnut,.332*side,1.431,.566*side,1.731,.782,.034,.05);
  for(let i=0;i<5;i++){
   const x=side*(.459+.056*i),h=.03+.106*sin(i*.78);
   box(brass,x,1.322-.5*h,.802,.005,h,.005);
   pebble(i%2?0x57c9bd:0xffcd74,x,1.315-h,.802,.015,.029,.015,0,glazed);
  }
 }
 for(let i=0;i<18;i++){
  const a=i*2.399,r=.067+.018*cos(i*3),x=r*1.29*cos(a),y=.818+r*sin(a);
  if(x<.003 || y<.779)disc(0xffe792,x,y,-.029,i%3?.0031:.006,.008,glazed);
 }
 for(let i=0;i<7;i++){
  const x=(i-3)*.029,h=.045+.049*(1+cos(5.26*i))*.5;
  box([0x2f7675,0x984939,0xd49545,0x315566][i%4],x-.053,.554+h*.5,-.068,.027,h,.061);
  box(0xffd074,x-.053,.566,-.035,.027,.006,.004);
 }
 plank(walnut,0,.542,-.043,.481,.021,.144);
 pebble(0x3b7976,.184,.584,-.052,.037,.04,.033);
 for(let i=-1;i<=1;i++){
  const top=.631+.022*cos(i*3);
  wood(0x614929,.184,.594,.184+.031*i,top,-.039,.005,.007,solid);
  pebble(i?0xb94338:0xffcf43,.184+.031*i,top,-.037,.023,.018,.018);
 }
 for(let i=0;i<3;i++){
  const w=.619+.151*i,z=.817+i*.14,h=.232-.074*i;
  for(const side of [-1,1]){
   const x=side*(w*.5-.049);
   place(tubeGeo,brass,x,h+.006,z+.09,.01,.004,.01,0,0,0);
   box(walnut,x,h+.009,z+.09,.013,.002,.002);
   for(let j=0;j<5;j++)disc(j===2?teal:brass,side*(w*.5-.071-.03*j),h-.051,z+.148,j===2?.013:.006,.009);
  }
 }
 // The sill occludes the top of each stone even when shadow maps are off.
 for(const b of [solid,timber]){
  for(let j=0;j<b.v.length;j+=3){
   const x=abs(b.v[j]),y=b.v[j+1],z=abs(b.v[j+2]);
   const shadow=(h,r)=>Math.max(0,1-abs(y-h)/r);
   let tone=1;
   if(y<.26&&z<.8)tone*=.93-.32*shadow(.26,.09)-.22*shadow(0,.09);
   if(y<1.39&&y>.344&&z<.86)tone*=1-.42*shadow(1.327,.18);
   if(y>1.4&&x<1&&z<.8)tone*=1-.5*shadow(ht(x/1.2),.26);
   if(y<.22&&z>.79)tone*=1-.33*Math.max(shadow(.2,.035),shadow(.126,.035),shadow(.052,.035));
   b.c[j]*=tone;b.c[j+1]*=tone;b.c[j+2]*=.18+.82*tone;
  }
 }
 for(const [b,group,lit,map] of [[solid,root,true],[timber,root,true,woodMap],[glazed,root,false],[door,hinge,true],[planks,hinge,true,woodMap],[glass,hinge,false]]){
  const geom=new T.BufferGeometry();
  for(const [name,a] of [['position',b.v],['normal',b.n],['color',b.c]])geom.setAttribute(name,new T.Float32BufferAttribute(a,3));
  if(map)geom.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geom.setIndex(b.i);
  const mat=lit?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  if(map)mat.map=map;
  group.add(new T.Mesh(geom,mat));
 }
 for(const g of [boxGeo,bevel,tubeGeo,roundGeo])g.dispose();
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const g=halo.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'#fff');grad.addColorStop(.2,'#ffffffb0');grad.addColorStop(.6,'#ffffff32');grad.addColorStop(1,'#ffffff00');
 g.fillStyle=grad;g.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(halo);
 function light(x,y,z,scale){
  const sp=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,color:0xff9b31,opacity:.54,depthWrite:false}));
  sp.position.set(x,y,z);sp.scale.setScalar(scale);root.add(sp);return sp;
 }
 const lanterns=[-1,1].map(s=>light(s*1.04,1.02,.863,.71));
 for(const x of [-.575,.575])light(x,.82,.876,1.053);
 light(0,1.856,.93,1.15);
 for(const s of [-1,1])light(1.124*s,.832,0,1.31);
 const smoke=Array.from({length:9},()=>{
  const sp=new T.Sprite(new T.SpriteMaterial({color:0xe7c7d5,map,depthWrite:false}));root.add(sp);return sp;
 });
 const welcome=light(0,.671,.814,.96);
 function tick(t,opened=0){
  hinge.rotation.y=opened*1.56;welcome.material.opacity=opened*.315;
  lanterns.forEach((sp,i)=>sp.material.opacity=.64+.125*sin(t*3.25+i));
  smoke.forEach((sp,i)=>{
   const v=(t*.38+i/9)%1;
   sp.position.set(-.574-v*v*.64+.097*sin(6*v+2*t)*v,2.988+.933*v,-.317+.075*v*cos(6*v+t));
   sp.scale.setScalar(.183+.521*v);sp.material.opacity=.38*(1-v)*Math.min(1,v*13);
  });
 }
 tick(0);
 return {root,tick};
}
