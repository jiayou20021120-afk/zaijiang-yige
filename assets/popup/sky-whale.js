function makeSkyWhale(T){
 const root=new T.Group(),{sin,cos,PI,sqrt}=Math;
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 const g=canvas.getContext('2d');g.scale(2,2);
 let seed=149;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function brush(ctx,x,y,length,width,angle,color,strength){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;
  ctx.globalAlpha=strength;
  ctx.beginPath();
  for(const k of [-1,1])for(let j=0;j<=6;j++){
   const u=j/6;
   ctx.lineTo((u-.5)*length*k,(.33+.19*sin(PI*u)+.18*(rand()-.5))*width*k);
  }
  ctx.fill();
  for(let j=0;j<6;j++){
   ctx.globalAlpha=strength*(.25+.53*rand());
   ctx.fillRect(-length*(.36+.28*rand()),(rand()-.5)*width*1.3,length*(.39+.73*rand()),.55+1.12*rand());
  }
  ctx.restore();
 }
 // Bake the brush layers once so the marks stay fixed on the moving body.
 const sea=g.createLinearGradient(0,0,0,363);
 for(const [u,c] of [[0,'#73abcd'],[.28,'#397ba9'],[.56,'#25599c'],[.74,'#23668f'],[1,'#5ebbbd']])sea.addColorStop(u,c);
 g.fillStyle=sea;g.fillRect(0,0,1024,512);
 const wake=g.createLinearGradient(400,0,20,0);
 wake.addColorStop(0,'#49efeb00');wake.addColorStop(1,'#409ba9');
 g.fillStyle=wake;g.fillRect(0,0,1024,512);
 function halo(x,y,r,c){
  const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r);
 }
 const palette=['#8edee6','#244679','#346995','#78bace','#15366b','#90ccd4'];
 for(let i=0;i<1700;i++){
  const x=rand()*1024,y=rand()*350;
  const angle=-.23+.24*sin((x+y*.8)/87)+.15*rand();
  const size=i<480?46:13;
  brush(g,x,y,size*(.46+1.13*rand()),size*(.21+.36*rand()),angle,palette[i%palette.length],.074+.094*rand());
 }
 g.lineCap='round';
 for(let i=0;i<54;i++){
  const x=125+rand()*514,y=256+18*sin((x-210)/108)+39*rand();
  brush(g,x,y,12+rand()*36,2+rand()*7,-.13+.23*cos((x-210)/108),'#81d6da',.22+rand()*.33);
 }
 for(let j=0;j<170;j++){
  const x=rand()*988,y=rand()*226,r=rand()**5*2.6+.5;
  g.fillStyle=j%3?'#9aecff78':'#fffbe8a3';g.beginPath();g.ellipse(x,y,r,r*.78,0,0,PI*2);g.fill();
 }
 for(let i=0;i<28;i++){
  const angle=2*PI*rand(),r=Math.sqrt(rand());
  const x=757+24*r*cos(angle),y=262+12*r*sin(angle);
  brush(g,x,y,9+10*rand(),2+7*rand(),-.32+rand()*.23,'#ffad82',.09+.115*rand());
 }
 for(const [x,y,r] of [[754,256,5],[772,261,3.5],[739,269,3]]){
  g.beginPath();g.ellipse(x,y,r,r*.85,.2,0,PI*2);g.fillStyle='#fed18c';g.fill();
 }
 const belly=new Path2D();
 belly.moveTo(0,365);belly.bezierCurveTo(245,350,438,328,613,309);
 belly.bezierCurveTo(729,297,805,310,867,264);
 belly.bezierCurveTo(893,249,950,237,1024,257);belly.lineTo(1024,512);belly.lineTo(0,512);belly.closePath();
 const cream=g.createLinearGradient(0,238,0,512);
 cream.addColorStop(0,'#fff0cb');cream.addColorStop(.25,'#ffeabc');cream.addColorStop(.75,'#ffdbb0');cream.addColorStop(1,'#bed4da');
 g.fillStyle=cream;g.fill(belly);
 g.save();g.clip(belly);
 for(let j=0;j<335;j++){
  const x=rand()*1030,y=252+264*rand();
  brush(g,x,y,9+rand()*50,4+rand()*13,-.38+rand()*.5,j%3?'#fffde4':'#bd7e60',.05+.1*rand());
 }
 for(let j=0;j<13;j++){
  const x=390+j*51+rand()*8;
  for(const [d,c,w] of [[0,'#be86603d',6],[0,'#955f42a3',1.4+rand()*1.7],[6,'#fff9df9f',2.7]]){
   g.beginPath();g.moveTo(x+d,224);g.bezierCurveTo(x+d-6,327,x-106+d,393,x-106+d,512);g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
 }
 g.restore();
 g.beginPath();g.moveTo(851,263);g.quadraticCurveTo(854,275,867,264);
 g.bezierCurveTo(893,249,950,237,1024,257);g.lineWidth=5.2;g.strokeStyle='#172847';g.stroke();
 function star(x,y,r){
  halo(x,y,r*1.7,'#ffe082a0');
  g.fillStyle='#fff0a8';g.beginPath();
  for(let j=0;j<8;j++){
   const a=j*PI/4,l=j%2?r*.25:r;
   g.lineTo(x+cos(a)*l,y+sin(a)*l*1.24);
  }g.closePath();g.fill();
 }
 const chain=[[219,209,12],[305,196,6.5],[396,171,15],[450,194,8],[530,179,11],[572,113,19],[646,125,9],[679,181,15],[530,179,11]];
 for(let i=1;i<chain.length;i++){
  const [x,y]=chain[i-1],[a,b]=chain[i];
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+a)/2+3,(y+b)/2+rand()*8,a,b);
  g.lineWidth=1.4+rand()*1.3;g.strokeStyle='#ffe4a4';g.stroke();
 }
 for(const p of chain.slice(0,-1))star(...p);
 for(const [x,y,r]of [[565,251,4],[683,233,7],[349,254,4],[373,86,6],[441,96,5],[751,123,5],[820,103,7],[248,98,4]])star(x,y,r);
 for(const [x,y,w] of [[297,271,6],[315,272,4],[467,259,8],[485,255,5],[514,252,3],[617,243,6],[637,239,4]]){
  g.fillStyle='#ebefcae3';g.beginPath();g.ellipse(x,y,w,w*.51,-.24,0,2*PI);g.fill();
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace='srgb';
 const bodyMat=new T.MeshLambertMaterial({map:tex,emissive:0x122034});
 function mesh(geometry,material,holder=root){
  const o=new T.Mesh(geometry,material);holder.add(o);return o;
 }
 // Profiles are sampled along the centreline, with a continuous cubic tangent at each knot.
 const stations=[
  [-2.49,.47,.078,.085],[-2.06,.19,.16,.19],[-1.52,-.01,.29,.295],
  [-1.02,-.07,.475,.465],[-.33,-.065,.75,.68],[.45,.008,.99,.88],
  [1.16,.062,1.026,.944],[1.73,.104,.859,.805],[2.1,.114,.632,.623],
  [2.33,.116,.377,.388],[2.423,.118,.178,.19],[2.45,.12,0,0]
 ];
 function sample(t){
  const i=Math.min(stations.length-2,Math.floor(t)),u=t-i;
  const a=stations[Math.max(i-1,0)],b=stations[i],c=stations[i+1],d=stations[Math.min(i+2,stations.length-1)];
  return b.map((v,k)=>v+(c[k]-v)*u*u*(3-2*u)+.5*u*(1-u)*((1-u)*(c[k]-a[k])-u*(d[k]-v)));
 }
 function surface(n,m,point,material,holder){
  const geometry=new T.BufferGeometry(),positions=[],uv=[],indices=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const [x,y,z,u,v]=point(i/n,j/m);positions.push(x,y,z);uv.push(u,v);
   if(i<n&&j<m){
    const k=i*(m+1)+j;
    indices.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);
   }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  return mesh(geometry,material,holder);
 }
 const n=110,m=64,body=surface(n,m,(u,v)=>{
  const [x,y,h,w]=sample(u*11),a=(v-.5)*PI*2;
  const depth=smooth((Math.abs(a)-1.79)*3)*smooth((x+.82)*1.84)*smooth((2.31-x)*3);
  const arc=1024*(x+2.49)/4.94+106*smooth((Math.abs(a)-1.51)/1.63);
  const groove=1-.021*depth*(.5+.5*cos((arc-391)*2*PI/51))**2;
  return [x,y+h*groove*cos(a),w*groove*sin(a),(x+2.49)/4.94,1-2*Math.abs(v-.5)];
 },bodyMat);
 const {position:pos,normal}=body.geometry.attributes,rest=pos.array.slice();
 for(let i=0;i<=n;i++){
  const a=i*(m+1),b=a+m;
  const v=new T.Vector3().fromBufferAttribute(normal,a).add(new T.Vector3().fromBufferAttribute(normal,b)).normalize();
  normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
 }
 for(let i=n*(m+1);i<(n+1)*(m+1);i++)normal.setXYZ(i,1,0,0);
 const normals=normal.array.slice();
 const glint=document.createElement('canvas');glint.width=glint.height=128;
 const ctx=glint.getContext('2d'),light=ctx.createRadialGradient(64,64,0,64,64,63);
 light.addColorStop(0,'#fff7d6');light.addColorStop(.24,'#ffd37394');light.addColorStop(1,'#ffa93c00');
 ctx.fillStyle=light;ctx.fillRect(0,0,128,128);
 ctx.fillStyle='#fffde9';ctx.beginPath();
 for(let j=0;j<8;j++){
  const a=j*PI*.25,r=j%2?6:57;
  ctx.lineTo(64+cos(a)*r,64+sin(a)*r);
 }
 ctx.closePath();ctx.fill();
 const sparkle=new T.CanvasTexture(glint);sparkle.colorSpace='srgb';
 const gems=[];
 for(const k of [-1,1])for(const [u,v] of chain.slice(4,-1)){
  const x=u*4.94/1024-2.49,a=v*PI/512;
  let lo=0,hi=11;
  for(let j=0;j<13;j++){
   const t=(lo+hi)*.5;
   if(sample(t)[0]<x)lo=t;else hi=t;
  }
  const [,y,h,w]=sample(lo);
  const gem=new T.Sprite(new T.SpriteMaterial({map:sparkle,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  gem.position.set(x,y+(h+.019)*cos(a),k*(w+.019)*sin(a));
  const axis=new T.Vector3(0,cos(a),k*sin(a)),dir=new T.Vector3(),line=new T.Vector3();
  gem.onBeforeRender=(renderer,scene,camera)=>{
   line.setFromMatrixPosition(camera.matrixWorld).sub(dir.setFromMatrixPosition(gem.matrixWorld)).normalize();
   gem.material.opacity=gem.userData.brightness*smooth((line.dot(dir.copy(axis).transformDirection(gem.matrixWorld))-.06)*3);
  };
  root.add(gem);gems.push(gem);
 }
 const tail=new T.Group();root.add(tail);
 const fins=[],eyes=[],blades=[];
 const finsheet=document.createElement('canvas');
 finsheet.width=512;finsheet.height=512;
 const ink=finsheet.getContext('2d');
 const blue=ink.createLinearGradient(0,0,0,512);
 for(const [u,c] of [[0,'#ffe69e'],[.054,'#77dae2'],[.16,'#3697b5'],[.55,'#2b589a'],[.87,'#286e96'],[.98,'#b1fffb'],[1,'#ffe5b4']])blue.addColorStop(u,c);
 ink.fillStyle=blue;ink.fillRect(0,0,512,512);
 for(let i=0;i<520;i++){
  const x=rand()*512,y=rand()*512;
  brush(ink,x,y,14+43*rand(),5+18*rand(),.17-.36*y/512,palette[i%palette.length],.11+.195*rand());
 }
 const edge=ink.createLinearGradient(0,0,512,0);
 edge.addColorStop(0,'#2cc7d488');edge.addColorStop(.65,'#207acf00');edge.addColorStop(1,'#80f4ef88');
 ink.fillStyle=edge;ink.fillRect(0,0,512,512);
 for(let i=0;i<18;i++){
  const x=180+304*rand(),y=323+38*rand();
  brush(ink,x,y,17+rand()*46,4+rand()*9,-.13,'#a7eddb',.31+.32*rand());
 }
 for(let j=1;j<7;j++){
  const y=j*71;
  ink.beginPath();ink.moveTo(33,y);ink.quadraticCurveTo(258,y+62*sin(j*.35),512,240+y*.11);
  ink.lineWidth=5;ink.strokeStyle='#07396977';ink.stroke();
  ink.translate(0,4);ink.lineWidth=3;ink.strokeStyle='#bdfdfca8';ink.stroke();ink.translate(0,-4);
 }
 for(let j=0;j<20;j++){
  const x=48+rand()*380,y=64+rand()*95;
  ink.beginPath();ink.ellipse(x,y,3+rand()*6,2+rand()*4,-.4,0,2*PI);
  ink.fillStyle=j%4?'#c5fff3b8':'#ffebac';ink.fill();
 }
 const fintex=new T.CanvasTexture(finsheet);fintex.colorSpace='srgb';
 const finMat=new T.MeshLambertMaterial({map:fintex,side:T.DoubleSide,emissive:0x102034});
 const ball=new T.SphereGeometry(1,22,14);
 function bead(x,y,z,a,b,c,color,lit=true){
  const o=new T.Mesh(ball,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
  o.position.set(x,y,z);o.scale.set(a,b,c);return o;
 }
 for(const k of [-1,1]){
  const fluke=surface(32,24,(u,v)=>{
   const a=2*PI*v,r=(1-u)**.67,c=cos(a),height=.082*sin(a)*r;
   const half=(.167+.43*sin(PI*u)**.72)*r;
   const x=-.104+.193*sin(PI*u)-.91*u*u+half*c;
   const y=.04*u+.55*u*u+r*(.07*c+.054*(1-c*c))+.012*cos(c*10)*r;
   return [x,y+height,k*(1.22*u+.13*sin(PI*u)),u,.5+.5*c];
  },finMat,tail);
  blades.push({base:fluke.geometry.attributes.position.array.slice(),at:fluke.geometry.attributes.position,k});
  const fin=new T.Group();root.add(fin);fins.push(fin);
  fin.position.set(.62,-.235,k*.63);
  surface(32,24,(u,v)=>{
   const r=Math.sqrt(1-u),a=PI*2*v,c=cos(a),sw=(.245+.213*sin(PI*u))*r;
   const edge=.042*smooth(3*c)*sin(32*u)*sin(PI*u)**2;
   return [-1.16*u+(sw*c+edge),-.83*u+.58*u**3+.117*r*sin(a)+.066*r*c+.04*r*(1-c*c),
      k*(1.39*u-.215*u*u+.12*r*c),u,.5+.5*c];
  },finMat,fin);
  const eye=new T.Group();root.add(eye);
  eye.position.set(1.447,.273,k*.887);eye.rotation.y=k*.285;eye.rotation.x=-k*.175;
  const iris=new T.Group();eye.add(iris);
  iris.add(bead(0,0,0,.17,.183,.076,0x183353,false));
  iris.add(bead(.003,-.014,k*.023,.153,.154,.069,0x4fb3bc));
  iris.add(bead(.012,.003,k*.034,.133,.143,.067,0x101c38));
  iris.add(bead(.049,.057,k*.102,.042,.044,.023,0xfffce6));
  iris.add(bead(-.043,-.051,k*.093,.018,.016,.013,0x8bcade));
  surface(18,6,(u,v)=>{
   const a=v*PI*2,r=.004+.015*sin(PI*u),arch=sin(PI*u);
   return [.344*(u-.5),.135*arch+.037+r*cos(a)-.025*u,k*(.016+.029*arch+r*sin(a)),u,v];
  },new T.MeshBasicMaterial({color:0x112a48,side:T.DoubleSide}),iris);
  const lid=surface(16,8,(u,v)=>{
   const a=v*PI*2,r=.008+.022*sin(PI*u);
   return [.305*(u-.5),.103*sin(PI*u)-.037+r*cos(a),k*(.071+r*sin(a)),u,v];
  },new T.MeshBasicMaterial({color:0x132039,side:T.DoubleSide}),eye);
  eyes.push({iris,lid});
 }
 function tick(t,joy=0){
  const phase=t*1.91+.26*sin(.58*t);
  const front=sin(phase);
  const sweep=x=>.51*smooth((-x-.32)/2.19)*sin(phase+x*.74);
  for(let i=0;i<=n;i++){
   const x=rest[i*(m+1)*3];if(x>-.32)break;
   const lift=sweep(x),dy=(sweep(x+.005)-sweep(x-.005))*100;
   for(let j=0;j<=m;j++){
    const at=3*(i*(m+1)+j)+1;
    pos.array[at]=rest[at]+lift;
    normal.array[at-1]=normals[at-1]-dy*normals[at];
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
  const blink=t%18.9;
  const shut=Math.max(smooth((joy-.39)/.21),
   smooth(1-Math.abs(blink-4.4)/.172),smooth(1-Math.abs(blink-11.21)/.156),
   smooth(1-Math.abs(blink-11.59)/.12),smooth(1-Math.abs(blink-16.76)/.22));
  for(const {iris,lid} of eyes){
   iris.visible=shut<.6;lid.visible=!iris.visible;
   iris.scale.y=1-1.43*Math.min(.6,shut);
   lid.scale.y=.34+.73*joy;
  }
  gems.forEach((gem,i)=>{
   const power=Math.pow(.5+.5*cos(2.37*t-i*.89),9);
   gem.userData.brightness=.065+.64*power+.22*joy;
   gem.scale.setScalar(.13+.24*power+.08*joy);
  });
  tail.position.set(-2.49,.47+sweep(-2.49),0);
  for(const {at,base,k} of blades){
   for(let row=0;row<=32;row++){
    const u=row/32,dy=u*u*(.23*sin(phase-2.2*u+.24*k)+joy*.18);
    for(let j=0;j<=24;j++){
     const index=(row*25+j)*3+1;
     at.array[index]=base[index]+dy;
    }
   }
   at.needsUpdate=true;
  }
  tail.rotation.set(.43+.23*sin(phase-1),.05*front,-.13+.23*cos(phase-1.86));
  fins.forEach((f,i)=>{f.rotation.x=(i?1:-1)*(.19+.3*sin(phase+i*.29)+.48*joy);f.rotation.z=.18*cos(phase);});
 }
 tick(0);
 return {root,tick};
}
