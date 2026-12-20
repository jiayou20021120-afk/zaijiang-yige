const BedCrossing=({state,begin,cast,toys,note,leave,reduce})=>{
 const T=RiverThree,{sin,cos,PI,min,max,abs}=Math, mix=(a,b,u)=>a+(b-a)*u;
 const clamp=(x,a=0,b=1)=>max(a,min(x,b)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const el=document.createElement('dialog');
 el.className='bed-trip';el.setAttribute('aria-label','小满的三步');
 el.innerHTML=`<canvas class="runway" tabindex="0" aria-label="拖动左右移动，点画面跳跃"></canvas>
 <header><button data-exit>‹ 回布阵</button><div class="bt-meter"><span>衣柜</span><div><i></i></div><span>床边</span></div><div class="bt-cameras"><button data-browse>玩具图鉴</button><button data-follow hidden>等蛾来</button><button data-skip>直接守床 ›</button></div></header>
 <div class="bt-story"><b>从衣柜到床，只有三步。</b><span>小满走过，一、二、三。</span></div>
 <footer><div class="bt-score">☆ ☆ ☆</div><button data-jump hidden>跳起来 ↑</button><button data-run>跟着小兔跑　›</button></footer>
 <div class="bt-shelf" hidden><div><button data-close>‹ 回卧室</button><span data-count></span><button data-size>缩放</button></div>
 <div><button data-before aria-label="前一个">‹</button><select data-model aria-label="选择玩具或影子"></select><button data-after aria-label="后一个">›</button></div></div>
 <div class="flight-health" hidden>影子蛾 <span><i></i></span></div><div class="bt-skills" hidden></div>`;
 const q=s=>el.querySelector(s),view=q('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.055,350);
 const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false});
 document.body.append(el);el.showModal();view.focus();
 const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();parent.add(a);a.position.set(x,y,z);return a;};
 const world=group(scene),bed=group(world),run=group(world),field=group(world);
 scene.background=new T.Color(0x111837);scene.fog=new T.FogExp2(0x354573,.018);
 renderer.shadowMap.enabled=true;
 const skyLight=new T.HemisphereLight(0xffedff,0xf29493,.66);
 scene.add(skyLight);
 const moonKey=new T.DirectionalLight(0xacd6ff,3.15);
 moonKey.castShadow=true;
 const shadeMap=moonKey.shadow;
 shadeMap.mapSize.set(1536,1536);
 Object.assign(shadeMap.camera,{left:-17,right:17,top:17,bottom:-17,near:2,far:61});
 shadeMap.camera.updateProjectionMatrix();
 shadeMap.bias=-.00035;shadeMap.normalBias=.026;shadeMap.radius=2.15;
 scene.add(moonKey,moonKey.target);
 const bounce=new T.DirectionalLight(0xffb678,.64);
 bounce.position.set(6,8,7);scene.add(bounce);
 const lightData={
  bedside:{value:new T.Vector3(-6.85,4.5,-26)},lantern:{value:new T.Vector3(0,.6,-20)},
  starlight:{value:new T.Vector3(0,-80,0)},pulse:{value:1},magicPower:{value:0}
 };
 function illuminate(length,t){
  const f=length===22?-11:clamp(rabbit.position.z-4,-length+5,-8);
  moonKey.target.position.z=f;moonKey.position.set(-10,19,f-14);
  lightData.bedside.value.z=-length-4;
  lamp.getWorldPosition(lightData.lantern.value);
  lightData.pulse.value=1+.031*sin(3.7*t)+.014*sin(8.1*t);
 }
 const nightCode=`
  varying vec3 roomP;
  uniform vec3 bedside,lantern,starlight;
  uniform float pulse,magicPower;
  float fall(vec3 l,float r){return 1./(1.+dot(l,l)*r);}
  float pane(float a,float w,float blur){return 1.-smoothstep(w-blur,w+blur,abs(a));}
  float windowGlow(vec3 p){
   vec2 q=p.xz-p.y*vec2(-.5263,-.7368);
   q=mat2(.90,-.436,.436,.90)*(q+vec2(.2,11.85));
   float a=pane(q.x,5.91,.98)*pane(q.y,6.8,1.33);
   a*=1.-.86*pane(q.x,.22,.29);
   a*=1.-.83*pane(abs(q.y)-2.16,.225,.33);
   return a;
  }
  float diffuseAt(vec3 l,vec3 n){return .19+.81*max(0.,dot(normalize(l),n));}
 `;
 function night(shader){
  Object.assign(shader.uniforms,lightData);
  shader.vertexShader='varying vec3 roomP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   roomP=(modelMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>
  `);
  shader.fragmentShader=nightCode+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 V=normalize(cameraPosition-roomP);
   vec3 warm=bedside-roomP,hand=lantern-roomP,starDir=starlight-roomP;
   vec3 portalDir=vec3(0.,4.35,2.2)-roomP;
   float moonPatch=windowGlow(roomP);
   float roomLight=mix(.44,1.14,moonPatch)+.26*smoothstep(0.,3.,roomP.y)+.31*smoothstep(15.,24.,-roomP.z);
   vec3 illumination=vec3(1.,.48,.16)*(pulse*fall(warm,.132)*diffuseAt(warm,N)*2.78
     +fall(hand,2.7)*diffuseAt(hand,N)*1.65+magicPower*fall(starDir,.87)*diffuseAt(starDir,N));
   illumination+=vec3(.48,.17,1.)*fall(portalDir,.31)*diffuseAt(portalDir,N)*1.4;
   float reflected=fall(warm,.045)*(.29+.48*max(0.,N.z));
   illumination+=vec3(1.,.36,.092)*reflected;
   illumination+=vec3(.13,.34,.71)*fall(warm+vec3(8.,3.,-3.),.12)*max(N.y,0.);
   float floorBounce=.74+.26*smoothstep(.05,.59,roomP.y);
   outgoingLight*=vec3(.70,.74,.91)*roomLight;
   outgoingLight+=illumination*(diffuseColor.rgb+.018);
   outgoingLight*=mix(floorBounce,1.,max(0.,N.y));
   outgoingLight+=vec3(.028,.051,.096)*moonPatch*max(0.,N.y)*smoothstep(.046,.35,length(reflectedLight.directDiffuse));
   vec3 H=normalize(normalize(warm)+V);
   outgoingLight+=vec3(1.,.53,.19)*pow(max(0.,dot(N,H)),22.)*fall(warm,.15)*.52;
   float metal=smoothstep(.31,.79,diffuseColor.r)*smoothstep(.326,.446,diffuseColor.g)*(1.-smoothstep(.124,.29,diffuseColor.b));
   float strip=dot(reflect(-V,N),normalize(vec3(-.72,.51,-.35)));
   float spec=pow(max(0.,dot(N,normalize(V+vec3(.59,.57,.57)))),58.);
   outgoingLight+=metal*(vec3(1.,.6,.19)*spec*.84+vec3(.47,.46,.39)*(.28*pane(strip-.21,.08,.144)+.42*pane(strip-.37,.034,.07)));
   #include <opaque_fragment>
  `);
 }
 const white=0xffecce,gold=0xffbd50,red=0xea4e4d,wood=0x9e5341,ink=0x252044,sky=0x60c9e0,blue=0x345794;
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,9),stick=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,12),gem=new T.IcosahedronGeometry(1,0);
 const diffuse=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 diffuse.onBeforeCompile=night;
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const geos=new Set([box,orb,stick,cone,gem]),mats=new Set([lit,diffuse]);
 let seed=2375;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dye=new T.Color(),rot=new T.Quaternion(),euler=new T.Euler(),v=new T.Vector3();
 let pos=[],col=[],norm=[],indices=[],pads=[];
 function softenContacts(){
  for(const [x,y,z,rx,ry,rz,start,end] of pads){
   const lx=1/rx,ly=1/ry,lz=1/rz;
   for(let i=0;i<pos.length;i+=3){
    if(i===start){i=end-3;continue;}
    const dx=(pos[i]-x)*lx,dy=(pos[i+1]-y)*ly,dz=(pos[i+2]-z)*lz;
    const d=dx*dx+dy*dy+dz*dz;
    if(d>=2.16)continue;
    const orientation=clamp(.72-.54*(dx*norm[i]+dy*norm[i+1]+dz*norm[i+2]));
    const shade=orientation*clamp((2.16-d)*.93)**3;
    col[i]*=1-.53*shade;col[i+1]*=1-.59*shade;col[i+2]*=1-.45*shade;
   }
  }
 }
 function piece(g,c,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  rot.setFromEuler(euler.set(rx,ry,rz,'YXZ'));dye.set(c);
  const a=g.attributes.position.array,b=g.attributes.normal.array,k=pos.length/3;
  if((g===detail||g===pearl)&&min(w,h,d)>.041&&max(w,h,d)<1.7&&abs(rz)+abs(ry)+abs(rx)<.55)
   pads.push([x,y,z,w,h,d,pos.length,pos.length+a.length]);
  for(let i=0;i<a.length;i+=3){
   v.set(a[i]*w,a[i+1]*h,a[i+2]*d).applyQuaternion(rot);
   pos.push(x+v.x,y+v.y,z+v.z);
   const f=.88+.12*a[i+1];col.push(dye.r*f,dye.g*f,dye.b*f);
   v.set(b[i]/w,b[i+1]/h,b[i+2]/d).normalize().applyQuaternion(rot);norm.push(v.x,v.y,v.z);
  }
  if(g.index){for(const j of g.index.array)indices.push(k+j);}
  else for(let i=0;i<a.length/3;i++)indices.push(k+i);
 }
 const drum=new T.CylinderGeometry(1,1,1,40),spire=new T.ConeGeometry(1,1,36);
 geos.add(drum);geos.add(spire);
 const B=(...a)=>piece(box,...a),O=(c,x,y,z,w,h,d,...angles)=>piece(max(w,h,d)<.04?grain:orb,c,x,y,z,w,h,d,...angles),C=(c,x,y,z,w,h,d,...angles)=>piece(max(w,d)>.137?drum:stick,c,x,y,z,w,h,d,...angles),F=(...a)=>piece(gem,...a);
 const noCast=new Set([run]);
 function bake(parent,material=diffuse){
  if(material===felt)softenContacts();
  pads=[];
  const g=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['color',col],['normal',norm]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
  g.setIndex(indices);geos.add(g);
  const m=new T.Mesh(g,material);
  m.receiveShadow=material!==lit;
  m.castShadow=m.receiveShadow&&!noCast.has(parent);
  parent.add(m);pos=[];col=[];norm=[];indices=[];return m;
 }
 const felt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mats.add(felt);
 // Keep the nap in object space so it follows each joint.
 function fabric(shader){
  shader.vertexShader='varying vec3 stitchPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   stitchPos=position;
  `);
  shader.fragmentShader='varying vec3 stitchPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 sight=normalize(vViewPosition);
   float rim=pow(1.-clamp(dot(sight,normal),0.,1.),3.);
   float key=clamp(.5+normal.y*.45-normal.x*.36,.0,1.);
   vec3 fuzz=fract(floor(stitchPos*237.)*vec3(.1031,.1030,.0973));
   fuzz+=dot(fuzz,fuzz.yxz+33.33);
   float fleck=fract((fuzz.x+fuzz.y)*fuzz.z);
   float fade=1.-smoothstep(.005,.025,length(fwidth(stitchPos)));
   float woven=sin(stitchPos.x*330.+stitchPos.z*217.)*sin(stitchPos.y*370.-stitchPos.z*173.);
   outgoingLight+=diffuseColor.rgb*(.08+.14*key)+vec3(.008,.004,.015);
   outgoingLight+=rim*mix(vec3(.35,.095,.046),vec3(.28,.43,.79),key)*(.21+.75*key);
   float nap=pow(max(.0,1.-dot(N,V)),1.63)*smoothstep(-.45,.92,N.y-.61*N.x);
   outgoingLight*=1.+fade*(.26*(fleck-.5)+.093*woven);
   outgoingLight+=nap*vec3(.20,.22,.36)*(.61+.57*fleck*fade);
   outgoingLight+=diffuseColor.rgb*max(.0,.27*N.y+.12*N.x);
   outgoingLight*=mix(.63,1.,smoothstep(.025,.255,roomP.y));
   #include <opaque_fragment>
  `);
 }
 felt.onBeforeCompile=shader=>{night(shader);fabric(shader);};
 const tuft=new T.ConeGeometry(1,1,5,1,true);geos.add(tuft);
 const detail=new T.SphereGeometry(1,36,24);geos.add(detail);
 const pearl=new T.SphereGeometry(1,20,14),grain=new T.SphereGeometry(1,8,6);
 geos.add(pearl);geos.add(grain);
 function silk(c,x,y,z,w,h,d,...angles){
  const r=max(w,h,d);
  piece(r<.054?orb:r<.233?pearl:detail,c,x,y,z,w,h,d,...angles);
 }
 const cloth=parent=>bake(parent,felt);
 function surface(n,k,point,color){
  const start=pos.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   const u=i/n,v=j/k,p=point(u,v);
   const a=point(min(1,u+.0001),v),b=point(max(0,u-.0001),v);
   const t=clamp(u,.0001,.9999),c=point(t,v+.0001),d=point(t,v-.0001);
   const N=new T.Vector3(a[0]-b[0],a[1]-b[1],a[2]-b[2]).cross(new T.Vector3(c[0]-d[0],c[1]-d[1],c[2]-d[2])).normalize();
   pos.push(...p);norm.push(N.x,N.y,N.z);
   dye.set(color(u,v,p));col.push(dye.r,dye.g,dye.b);
   const l=start+i*(k+1)+j;
   if(i&&j)indices.push(l-k-2,l-1,l,l-k-2,l,l-k-1);
  }
 }
 function turned(x,y,z,profile,sides=36,flutes=0){
  const start=pos.length/3;
  for(let i=0;i<profile.length;i++){
   const [h,r,c]=profile[i];
   const [h0,r0]=profile[max(0,i-1)],[h1,r1]=profile[min(i+1,profile.length-1)];
   for(let j=0;j<sides;j++){
    const a=2*PI*j/sides,ca=cos(a),sa=sin(a);
    const relief=flutes*.028*sin(a*12),rad=r*(1+relief);
    const slope=.336*flutes*cos(a*12);
    v.set((h1-h0)*(ca+sa*slope),r0-r1,(h1-h0)*(sa-ca*slope)).normalize();
    pos.push(x+rad*ca,y+h,z+rad*sa);norm.push(v.x,v.y,v.z);
    dye.set(c).multiplyScalar(.93+relief*5);col.push(dye.r,dye.g,dye.b);
    const k=start+i*sides+j,l=j===sides-1?k-sides+1:k+1;
    if(i)indices.push(k-sides,k,l-sides,k,l,l-sides);
   }
  }
 }
 function seam(fn,count,r=.01,color=white){
  for(let i=0;i<count;i++)filament(color,fn((i+.12)/count),fn((i+.75)/count),r);
 }
 function bead(x,y,z,r){
  silk(0x311f36,x,y,z,r,r*1.15,r*.73);
  O(0x835252,x,y-.05*r,z+.56*r,r*.81,r*.85,r*.27);
  silk(0x15102a,x,y+.11*r,z+.62*r,r*.79,r*.84,r*.32);
  O(0xfff5da,x-.27*r,y+.48*r,z+.91*r,r*.279,r*.28,r*.13);
  O(0xffd6a8,x+.33*r,y-.33*r,z+.9*r,r*.13,r*.13,r*.09);
 }
 const charm=new T.BufferGeometry(),tip=[],face=[];
 for(let ring=-3;ring<=3;ring++)for(let j=0;j<30;j++){
  const a=j*PI/15,h=abs(ring),w=[1,.845,.508,.472,.508,.845][j%6];
  const r=[w,.89*w,.21+.251*w,.001][h];
  tip.push(-sin(a)*r,cos(a)*r,Math.sign(ring)*[0,.149,.271,.315][h]);
  if(ring>-3){
   const k=(ring+3)*30+j,l=k+(j===29?-29:1);
   face.push(k-30,l-30,k,l-30,l,k);
  }
 }
 charm.setAttribute('position',new T.Float32BufferAttribute(tip,3));charm.setIndex(face);charm.computeVertexNormals();geos.add(charm);
 function star(x,y,z,r,c=0xffe191,tilt=0){
  piece(charm,c,x,y,z,r,r,r,tilt);
 }
 const tex=document.createElement('canvas');tex.width=tex.height=96;const g=tex.getContext('2d'),ramp=g.createRadialGradient(48,48,0,48,48,48);
 for(const [p,a] of [[0,1],[.19,.71],[.43,.29],[.76,.055],[1,0]])ramp.addColorStop(p,'rgba(255,255,255,'+a+')');
 g.fillStyle=ramp;g.fillRect(0,0,96,96);const glowTex=new T.CanvasTexture(tex),plane=new T.PlaneGeometry();geos.add(plane);
 function glow(parent,x,y,z,size,c=gold,a=.6,flat=0){
  const shade=c===0x100c29,params={map:glowTex,color:c,opacity:a,transparent:true,depthWrite:false};
  if(!shade)params.blending=T.AdditiveBlending;
  const mat=flat?new T.MeshBasicMaterial(params):new T.SpriteMaterial(params);mats.add(mat);
  const obj=flat?new T.Mesh(plane,mat):new T.Sprite(mat);
  if(flat)obj.rotation.x=-PI/2;
  obj.scale.set(size,flat||size,1);obj.position.set(x,y,z);parent.add(obj);return obj;
 }
 const shadow=(p,x,z,w,d)=>glow(p,x,.046,z,w,0x100c29,.9,d);
 const maps=[];
 function tile(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  draw(cv.getContext('2d'));
  const map=new T.CanvasTexture(cv);map.anisotropy=8;map.colorSpace='srgb';maps.push(map);return map;
 }
 function sparkle(ctx,x,y,r,n=4){
  ctx.beginPath();
  for(let j=0;j<2*n;j++){
   const a=PI*j/n,d=j%2?r*(n===4?.29:.46):r;
   ctx.lineTo(x+d*sin(a),y-d*cos(a));
  }
  ctx.closePath();ctx.fill();
 }
 function runner(ctx){
  ctx.fillStyle='#9c3a52';ctx.fillRect(0,0,1024,512);
  for(const s of [-1,1]){
   ctx.save();ctx.translate(512,0);ctx.scale(s,1);
   for(const [x,w,c] of [[272,25,'#89334b'],[291,3,'#f2b069'],[302,5,'#eca067'],[328,171,'#222644'],[331,4,'#eca05e'],[344,3,'#dc8470'],[470,3,'#dc8470'],[482,6,'#eaa556'],[498,14,'#eca05e']]){
    ctx.fillStyle=c;ctx.fillRect(x,0,w,512);
   }
   for(let j=0;j<4;j++){
    const y=j*128+64;
    ctx.save();ctx.translate(409,y);ctx.rotate(PI/4);
    ctx.strokeStyle='#db975d';ctx.lineWidth=3;ctx.strokeRect(-44,-44,88,88);
    ctx.strokeStyle='#9c5055';ctx.lineWidth=4;ctx.strokeRect(-36,-36,72,72);ctx.restore();
    ctx.fillStyle=j%2?'#f4bd66':'#75c9cb';sparkle(ctx,409,y,32,j%2?5:4);
    for(const k of [-1,1]){
     ctx.fillStyle='#fbcd89';sparkle(ctx,409+k*42,y+61,10);sparkle(ctx,409+k*42,y-41,6);
    }
    ctx.fillStyle='#c26b5e';sparkle(ctx,247,y+13,19);
   }
   ctx.fillStyle='#efae72';
   for(let i=0;i<32;i++)ctx.fillRect(312,16*i,3,9);
   ctx.restore();
  }
  ctx.beginPath();
  for(let i=0;i<32;i++){
   const a=i*PI/16,d=i%2?128:192;
   ctx.lineTo(512+d*cos(a),256+d*sin(a));
  }
  ctx.closePath();ctx.strokeStyle='#b14d58';ctx.lineWidth=4;ctx.stroke();
  ctx.beginPath();ctx.arc(512,256,103,0,2*PI);ctx.stroke();
  ctx.fillStyle='#af4854';sparkle(ctx,512,256,111,8);
  ctx.fillStyle='#993454';sparkle(ctx,512,256,87,8);
  ctx.fillStyle='#d67260';sparkle(ctx,512,256,27);
  for(let i=0;i<16;i++)sparkle(ctx,512+142*cos(i*PI/8),256+142*sin(i*PI/8),6);
  for(let y=2;y<512;y+=4){
   ctx.fillStyle='#ffebaa13';ctx.fillRect(0,y,1024,1);
   ctx.fillStyle='#320f2d2e';ctx.fillRect(0,y+2,1024,1);
  }
 }
 const runnerMap=tile(1024,512,runner);
 runnerMap.wrapT=1000;
 function finish(shader,body){
  night(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',body+'\n#include <opaque_fragment>');
 }
 const wool=new T.MeshLambertMaterial({color:0xffffff});
 wool.onBeforeCompile=shader=>{
  shader.uniforms.runner={value:runnerMap};
  shader.fragmentShader='uniform sampler2D runner;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   diffuseColor.rgb*=texture2D(runner,vec2(.5+roomP.x/9.,roomP.z/4.5)).rgb;
  `);
  finish(shader,`
   float weave=sin(roomP.x*356.+1.7*sin(roomP.z*82.))*cos(roomP.z*249.);
   outgoingLight*=1.+.12*weave*(1.-smoothstep(.004,.02,length(fwidth(roomP))));
   outgoingLight+=moonPatch*vec3(.005,.018,.062);
  `);
 };
 const oak=new T.MeshLambertMaterial({vertexColors:true});
 oak.onBeforeCompile=shader=>finish(shader,`
  vec2 board=roomP.xz/vec2(9.75,1.45);
  board.x+=.369*floor(board.y);
  vec2 cell=floor(board),p=fract(board);
  float seed=fract(dot(cell,vec2(.379,.217)));
  float x=p.x+seed*5.;
  float t=p.y+.038*sin(x*5.5)+.013*sin(x*17.+p.y*9.)+.009*sin(x*8.-p.y*21.);
  vec2 knot=vec2((p.x-.13-.73*seed)*5.8,t-.28-.42*seed);
  float radius=length(knot);
  t+=.14*exp(-8.*radius)*sin(7.*radius);
  float woodLines=t*98.+5.*sin(10.*t+x*.97)+1.4*sin(3.*x);
  float grain=sin(woodLines)+.51*sin(woodLines*2.+x*13.)+.4*sin(33.*t);
  float pore=sin(433.*t+3.*sin(55.*t+3.*x));
  float fine=1.-smoothstep(.015,.064,length(fwidth(roomP)));
  float rings=exp(-radius*7.)*(.38+.3*sin(radius*99.));
  vec2 edge=min(p,1.-p)*vec2(9.75,1.45);
  float split=min(edge.x,edge.y);
  float seam=smoothstep(.0,.027,split);
  outgoingLight*=mix(vec3(.74,.59,.53),vec3(1.48,1.47,1.28),seed);
  outgoingLight*=(.42+.58*seam)*(1.-rings+.113*grain*(.35+.65*fine)+.085*pore*fine);
  float gloss=pow(max(0.,dot(V,reflect(normalize(roomP-bedside),N))),24.);
  float haze=pow(max(0.,dot(V,reflect(normalize(vec3(10.,-19.,14.)),N))),15.);
  outgoingLight+=seam*(1.+.09*grain)*(vec3(1.,.39,.13)*gloss*.46+vec3(.12,.24,.48)*haze*.43);
  outgoingLight+=vec3(.085,.037,.016)*pane(p.y-.023,.005,.008);
  float ao=1.-.54*exp(-abs(abs(roomP.x)-4.49)*6.)*step(bedside.z+3.,roomP.z)*step(roomP.z,1.);
  float bookEdge=max(abs(roomP.x+8.)-2.41,abs(mod(roomP.z+1.75,6.5)-3.25)-1.95);
  ao*=1.-.85*exp(-max(0.,bookEdge)*2.7)*pane(roomP.z+11.5,9.53,.39);
  outgoingLight*=ao;
 `);
 mats.add(oak);mats.add(wool);
 const segments=new T.BoxGeometry(1,1,1,5,5,5);
 geos.add(segments);
 let printsUV=[];
 const near=22,far=154;
 const floor=group(world);noCast.add(floor);
 B(0xa55e48,0,-.11,-77,48,.2,192);
 bake(floor,oak);
 B(0x273457,-14,9,-75,.4,32,190);
 B(0x734751,-13.67,.7,-75,.38,1.5,190);
 B(0xe09e6a,-13.66,1.48,-75,.42,.09,190);
 bake(floor);
 B(0x734751,13.67,.7,-75,.38,1.5,190);
 B(0xe09e6a,13.66,1.48,-75,.42,.09,190);
 bake(run);
 const rug=group(world);noCast.add(rug);
 B(white,0,.002,-.5,9,.036,1.018);
 bake(rug,wool);
 const trim=group(run);
 B(0x192650,14,10,-77,.34,24,178);
 for(let j=0;j<33;j++){
  const z=-4.95*j;
  B(0x354b72,13.74,7,z,.14,14,.156);
  star(13.56,8+sin(j)*2.11,z,.74,0x6c6a88);
 }
 bake(run);
 const wall=group(bed);noCast.add(wall);
 B(0x284372,0,10,-10,32,25,.55);B(0x703d4a,0,.64,-9.61,32,1.34,.31);
 B(0x152451,0,10,-9.57,12,11,.3);
 for(const x of [-6.2,6.2])B(0x94606d,x,10,-9.21,.32,11.75,.5);
 for(const y of [4.3,9.1,15.7])B(0x996465,0,y,-9.18,12.8,.33,.54);
 for(const x of [-3.7,1.1])B(0x845771,x,10,-9.18,.16,11.4,.28);
 const skyline=tile(1024,1024,ctx=>{
  const nightSky=ctx.createLinearGradient(0,0,0,1024);
  nightSky.addColorStop(0,'#10112f');nightSky.addColorStop(.73,'#384c91');nightSky.addColorStop(1,'#d58eb2');
  ctx.fillStyle=nightSky;ctx.fillRect(0,0,1024,1024);
  for(let i=0;i<260;i++){
   ctx.fillStyle=i%3?'#e4f2ff':'#ffe0af';sparkle(ctx,rand()*1024,rand()*846,1+rand()**4*6);
  }
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.moveTo(0,1024);
   for(let j=0;j<=1024;j+=4)ctx.lineTo(j,674+64*i+54*sin(j*.009+2*i)+32*cos(j*.017-i));
   ctx.lineTo(1024,1024);ctx.fillStyle=['#4d5595','#333e76','#222958'][i];ctx.fill();
  }
  for(let i=0;i<23;i++){
   const x=i*49,y=738+rand()*166,w=31+rand()*54;
   ctx.fillStyle=i%2?'#1e234e':'#161c43';
   ctx.fillRect(x,y,w,1024-y);ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+w*.5,y-w*.48);
   ctx.lineTo(x+w+5,y);ctx.fill();
   ctx.fillRect(x+w*.69,y-w*.46,7,37);
   for(let k=0;k<9;k++)if(rand()>.48){
    ctx.fillStyle=rand()>.5?'#ffdb8f':'#d98369';
    ctx.fillRect(x+8+k%3*13,y+11+Math.floor(k/3)*24,6,11);
   }
  }
 });
 const glass=new T.MeshBasicMaterial({map:skyline});
 mats.add(glass);
 const pane=new T.Mesh(plane,glass);pane.position.set(0,10,-9.39);pane.scale.set(12,11,1);wall.add(pane);
 B(0xc8845d,0,4.34,-9.018,13.4,.217,.733);
 for(const s of [-1,1]){
  surface(45,96,(u,v)=>{
   const w=.8+.55*u+.44*cos(u*2*PI+.68);
   return [s*(6.62+(v-.5)*2.72*w+.51*sin(PI*u)),3.73+12.25*u+.076*sin(v*PI*13),-8.48+.21*cos(v*PI*14)+.101*cos(4*PI*u)];
  },(u,v)=>u<.039||u>.974?0x79c4c5:0x326993);
  silk(0xd49650,s*7.11,7.93,-8.482,1.354,.126,.409);
  filament(0xe2ad65,[s*6.16,7.94,-8.11],[s*6.06,7.17,-8.11],.034);
  star(s*6.06,7.06,-8.11,.203);
 }
 const string=t=>[11.7*(t-.5),9.34-2.63*sin(PI*t),-8.86+.49*sin(PI*t)];
 chain(0x905764,string,.025,74);
 for(let i=0;i<15;i++){
  const [x,y,z]=string((i+.5)/15),h=i%3?.153:.496;
  filament(0xd17845,[x,y,z],[x,y-h,z],.016);
  C(0xde854a,x,y-h,z,.081,.105,.081);
 }
 for(const s of [-1,1]){
  const hem=t=>[s*(6.62+(t-.5)*2.72*1.15),3.82+.076*sin(t*PI*13),-8.346+.21*cos(t*PI*14)];
  chain(0xffbf69,hem,.025,115);
  for(let i=0;i<7;i++){
   const [x,y,z]=hem(i/7);
   O(0xe2a96a,x,y-.083,z,.061,.09,.062);
  }
 }
 bake(wall);
 for(let i=0;i<15;i++){
  const [x,y,z]=string((i+.5)/15),c=i%4===1?0x95f0ff:0xffdc89;
  if(i%3)silk(c,x,y-.273,z,.079,.112,.082);
  else star(x,y-.698,z,.213,c,.211*(i-6));
  glow(wall,x,y-(i%3?.253:.677),z+.13,i%3?1.36:2.42,c,.61);
 }

 O(0xfff3c3,-1.38,12.25,-9.31,2.04,2.04,.11);
 for(let i=0;i<39;i++)F(0xb7e8ff,rand()*11-5.5,rand()*10+5,-9.26,.04,.08,.036);
 bake(wall,lit);glow(wall,-1.38,12.25,-9,10,0x9ce6ff,.47);
 for(const s of [-1,1]){
  for(const z of [-.31,-6.87]){
   C(0x87403c,4.86*s,.32,z,.267,.64,.267);
   C(0xd58945,4.86*s,.116,z,.346,.14,.346);
   shadow(bed,4.86*s,z,2.2,1.52);
  }
 }
 B(wood,0,1.13,-3.62,10,1.13,6.65);B(0xe39b61,0,1.69,-3.62,10.25,.18,6.88);
 B(0x804237,0,.694,-.205,9.43,.15,.31);
 B(0xf3b273,0,.781,-.194,9.43,.052,.313);
 for(let i=-5;i<=5;i++){
  const x=i*.778;
  if(i%2)star(x,1.02,-.021,.113,0xffcc87,i*.179);
  else O(0xe79858,x,1.02,-.019,.096,.092,.032);
 }
 soft(white,0,2.13,-3.67,9.87,.87,6.59,.254);
 for(const s of [-1,1]){
  seam(u=>[s*4.946,2.2,-.68-5.83*u],41,.021,0xd2a582);
  for(let j=0;j<3;j++)rim(0xe9a764,s*4.86,3.89+j*.27,-6.98,.331,.046);
 }
 soft(0xe39d64,0,4.147,-7,9.93,.153,.56,.073);

 for(let i=-4;i<=4;i++){
  soft(0x834253,i*1.004,3.323,-6.648,.984,1.356,.145,.068);
  for(const x of [-.422,.422])B(0xc67755,i*1.004+x,3.423,-6.566,.021,1.02,.023);
  star(i*1.004,3.606,-6.537,.127,0xffcd72,.13*i);
  O(0xd18a63,i*1.004,3.161,-6.524,.052,.052,.028);
 }
 B(wood,0,3.7,-7,10,.8,.5);B(wood,0,2.58,-7,10,2,.41);
 for(const s of [-1,1]){
  for(const [z,h] of [[-6.98,4.48],[-.3,2.73]]){
   const x=4.86*s;
   turned(x,0,z,[[.07,.305,wood],[.14,.38,gold],[.21,.38,gold],[.245,.34,wood],[.39,.29,wood],
    [.48,.327,0xe7a463],[.517,.36,0xedb566],[.561,.309,wood],[h-.31,.309,wood],[h-.22,.359,wood],
    [h-.163,.372,gold],[h-.118,.369,gold],[h-.061,.257,wood],[h,.283,wood]],48);
   turned(x,h,z,[[-.03,.257,wood],[.01,.334,gold],[.057,.333,gold],[.129,.239,0xbb7051],[.214,.381,0xe59650],
    [.38,.427,gold],[.544,.348,0xffc76e],[.667,.121,gold],[.702,.063,0xd2804b],[.711,0,0xe69248]],60,.83);
   rim(0xffdf89,x,h+.385,z,.424,.022);
   O(0xffdf89,x,h+.731,z,.068,.077,.069);
  }
 }
 bake(bed);
 const cushion=(u,v)=>{
  const a=u*PI*2,x=cos(a),z=sin(a),t=PI*(v-.5),k=cos(t);
  const squeeze=.38*Math.exp(-2.3*(x*x+z*z)*k*k);
  const edge=1-abs(sin(t));
  const ripple=.067*sin(a*21+.6*cos(t*7))*edge**2+.029*sin(a*43+.49*sin(9*t))*edge**1.4;
  return [1.33+2.91*x*k*(1+.32*z*z),2.786+sin(t)*(.693-squeeze)+ripple,
          -4.34+1.883*z*k*(1+.32*x*x)];
 };
 surface(148,32,cushion,(u,v,[x,y,z])=>{
  const dent=(x-1.36)**2+(z+3.45)**2;
  const c=v<.47?0xb47773:v<.512?0xd88275:v<.537?0xffbc79:v<.547?0xcb7d75:0xffe4cb;
  return dye.set(c).multiplyScalar(.56+.44*ease((dent-.88)*.5));
 });
 chain(0xf9aa77,u=>cushion(u,.5),.022,129);
 seam(u=>cushion(u,.554),103,.011,0xd29d87);
 cloth(bed);
 const sleeper=group(bed,1.34,3.586,-3.257);
 sleeper.rotation.set(-.095,-.115,-.106);
 const cheeks=(x,y,z)=>{
  const hollow=Math.exp(-((abs(x)-.401)**2*21+(y-.047)**2*35));
  const cheek=Math.exp(-((abs(x)-.588)**2*11+(y+.208)**2*26));
  const bridge=Math.exp(-(x*x*74+(y+.143)**2*42));
  return z+(.046*cheek-.032*hollow+.054*bridge)*ease(z*2);
 };
 const cheekZ=(x,y)=>cheeks(x,y,1.042*Math.sqrt(max(0,1-(x/1.121)**2-(y/1.045)**2)));
 const skin=new T.Color(0xffcd9b),rouge=new T.Color(0xfa705e);
 surface(96,64,(u,v)=>{
  const a=2*PI*u,t=PI*(v-.5);
  const x=1.121*sin(a)*cos(t),y=1.045*sin(t);
  return [x,y,cheeks(x,y,1.042*cos(a)*cos(t))];
 },(u,v,[x,y,z])=>{
  const flush=Math.exp(-((abs(x)-.634)**2*10+(y+.221)**2*28))*ease(z*2);
  const shadow=ease((y-.16+.48*Math.pow(abs(x),3))*3.8);
  const eyelid=Math.exp(-((abs(x)-.39)**2*25+(y-.037)**2*72));
  return skin.clone().lerp(rouge,flush*.77+.23*eyelid).multiplyScalar(1-.45*shadow-.34*ease((-y-.42)*2));
 });
 for(const s of [-1,1]){
  const lid=t=>{
   const x=s*(.179+.451*t),y=.019+.038*t-.092*sin(PI*t);
   return [x,y,cheekZ(x,y)+.011];
  };
  chain(0x4a1b30,lid,t=>.003+.025*sin(PI*t)**.48,24);
  for(const t of [.826,.932,.999]){
   const [x,y,z]=lid(t);
   chain(0x4a1b30,u=>{
    const a=x+s*.063*u,b=y+.064*u*u;
    return [a,b,cheekZ(a,b)+.009];
   },u=>.013-.012*u,5);
  }
  chain(0x743543,t=>{
   const x=s*(.261+.325*t),y=.207+.061*sin(PI*t);
   return [x,y,cheekZ(x,y)+.016];
  },u=>.003+.015*sin(u*PI)**.54,18);
  for(let j=0;j<3;j++){
   const x=s*(.583+j*.069),y=-.19-.039*sin(j*2.2);
   O(0xffd99c,x,y,cheekZ(x,y)+.009,.015,.013,.014);
  }
  silk(0xffaa87,s*1.089,-.158,.068,.199,.242,.149);
  silk(0xe88170,s*1.141,-.156,.168,.098,.161,.067);
 }
 silk(0xffb683,0,-.168,1.065,.073,.055,.056);
 chain(0xa14b48,t=>{
  const x=(t-.5)*.211,y=-.309-.038*sin(t*PI);
  return [x,y,cheekZ(x,y)+.009];
 },t=>.003+.012*sin(PI*t)**.45,14);
 const velvet=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mats.add(velvet);
 velvet.onBeforeCompile=shader=>{
  night(shader);
  shader.fragmentShader=shader.fragmentShader.replace('outgoingLight+=metal*','outgoingLight+=0.*').replace('#include <opaque_fragment>',`
   float softKey=clamp(.43+.29*N.y-.34*N.x+.18*N.z,0.,1.);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.83,.72)*(.18+.39*softKey);
   outgoingLight+=vec3(.36,.18,.15)*pow(1.-max(dot(N,V),0.),3.)*softKey;
   #include <opaque_fragment>
  `);
 };
 bake(sleeper,velvet);
 silk(0x382033,0,.061,-.447,1.359,1.316,1.17);
 silk(0x412339,0,.488,-.209,1.263,.927,1.012);
 for(const s of [-1,1]){
  silk(0x43253a,s*1.064,.283,-.144,.339,.813,.571,s*.322);
  silk(0x352238,s*1.129,-.184,-.358,.296,.553,.512,-s*.41);
 }
 const locks=[
  [-.47,-1.054,-.4,.213],[-.24,-.94,-.096,.253],[-.12,-.694,.361,.321],
  [.107,-.521,.449,.274],[.26,-.263,.438,.281],[.36,.138,.482,.345],
  [.5,.641,.375,.301],[.62,.96,.037,.259],[.72,1.043,-.317,.169]
 ];
 locks.forEach(([root,tip,low,width],j)=>{
  const lock=(t,a)=>{
   const w=width*(.002+Math.pow(max(0,sin(t*PI)),.68));
   const arc=sin(t*PI),x=mix(root,tip,ease(t))+.083*arc;
   const y=mix(1.292,low,ease(t))+.072*sin(t*PI*2);
   const z=1.133*Math.sqrt(max(.02,1-(x/1.31)**2-((y-.05)/1.34)**2));
   return [x+w*cos(a),y-.088*arc*cos(a),z-.246*(1-t)**3+.081*arc+.67*w*sin(a)-.62*x*w*cos(a)];
  };
  const brown=new T.Color([0x3d1e31,0x51253b,0x603441,0x462233][j%4]),light=new T.Color(0xc2775f);
  surface(36,28,(u,v)=>lock(u,v*2*PI),(u,v)=>{
   const a=v*2*PI;
   const glint=Math.exp(-((u-.412-.053*sin(a*2+j)-.046*cos(j*2))**2)*74);
   const elev=max(0,sin(a));
   return dye.copy(brown).lerp(light,.26*elev*glint).multiplyScalar(.59+.44*elev+.078*cos(21*a+u*5));
  });
  for(const side of [-1,1]){
   const edge=u=>lock(u,1.57+side*(.876+.149*sin(4*u+j)));
   chain(side<0?0x512639:0x351d2f,u=>edge(.11+.872*u),u=>.002+.026*sin(u*PI)**.71,29);
   for(let k=0;k<3;k++){
    const start=.208+.034*sin(j+side*4+k*3)+.073*k;
    chain(k===2?0xcd8668:0x91505a,u=>lock(start+(.314-.098*k)*u,1.57+side*(.27+.137*k+.12*cos(4*u+j))),u=>.001+.006*sin(PI*u),15);
   }
  }
 });
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   chain(j===2?0x683245:0x4c2339,t=>{
    const x=s*(.793+.198*t+.062*sin(t*PI*1.64+j)+.058*j);
    return [x,.763-(1.1-.086*j)*t,.843-.201*t-.089*j];
   },t=>.002+.044*sin(PI*t)**.63,23);
  }
 }
 for(let j=0;j<2;j++)chain(j===1?0x8e4954:0x53283c,u=>[
  -.43+.58*u+.106*j,1.242+(.137+.01*j)*sin(PI*u)+.008*j,.119+.132*u+.063*j
 ],u=>.001+.017*sin(PI*u),19);
 chain(0xc2724a,u=>[.741+.33*u,.465-.262*u,1.071-.197*u],.031,12);
 star(.942,.263,1.044,.169,0xffbd46,.325);
 O(0xfff9bb,.942,.263,1.086,.052,.055,.026);
 star(.786,.409,1.095,.067,0xffea88,-.24);
 cloth(sleeper);
 const duvet=group(bed);
 const cover=(u,v)=>{
  const x=10.115*(u-.5),t=min(1,v/.69),drop=max(0,(v-.69)/.31);
  const shoulder=Math.exp(-((x+.58+.77*t)**2)/4.31);
  const folds=.046*sin(x*4.1+1.4*sin(4*t))+.022*sin(7*x-4*t)+.01*cos(13*x+3*t);
  const w=.033*sin(2.7*x)+.051*sin(1.49*x+2.3*t);
  const seamU=sin(10*PI*u)**2,seamV=sin(5*PI*v)**2;
  const loft=.12*Math.sqrt(.01+seamU*seamV)+.029*(seamU+seamV);
  const dip=.083*Math.exp(-((x-.144)**2*7.3+v*v*163));
  const tension=.064*cos(13*x+9*t)*Math.exp(-((x-.083+.37*t)**2*1.38+v*6));
  const top=2.64+shoulder*(.71-.41*t)+folds+w+.105*sin(PI*t);
  const rim=.123*Math.exp(-(((v-.035)/.038)**2));
  const y=top+rim-.969*drop**1.37+loft*(1-drop)**2-dip+tension;
  const z=-2.397+2.346*t+.062*cos(x*2.6)*(1-t)+.229*sin(2.17*drop)+loft*drop+folds*drop+.37*dip;
  return [x,y,z];
 };
 const panels=[0x225584,0x2d8290,0x454f8c,0x376d9b,0x5464a2,0x2c748b];
 surface(200,100,cover,(u,v)=>{
  if(v<.065||v>.943)return 0xffcc87;
  if(v<.091||v>.912)return 0xa6535d;
  if(v>.697)return 0x265472;
  const row=Math.floor(v*5),col=Math.floor(u*10);
  const pad=abs(sin(PI*10*u)*sin(PI*5*v));
  const palm=(u-.518)**2*1113+(v-.041)**2*178;
  return dye.set(panels[(col+row*2+(col%3===2?2:0))%6]).multiplyScalar((.58+.58*pad**.42)*(1-.56*Math.exp(-palm)));
 });
 for(const v of [.033,.682,.918,.975])seam(u=>cover(u,v),128,.014,0xffecae);
 chain(0xd78f65,t=>cover(t,0),.058,172);
 chain(0xffc881,t=>cover(t,.057),.029,174);
 chain(0xdf7764,t=>cover(t,.083),.028,174);
 chain(0xf3ba7a,t=>cover(t,.097),.012,174);
 chain(0xeeae60,t=>cover(t,1),.038,150);
 for(let j=0;j<10;j++){
  const u=(j+.5)/10;
  if(j>0)seam(t=>cover(j/10,.109+.546*t),19,.009,0x93c0c7);
  const [x,y,z]=cover(u,.812);
  if(j%2){
   star(x,y,z+.041,.164,0xffce72,.29*j);
   O(0xfff9bc,x,y,z+.087,.046,.046,.023);
  }else{
   surface(21,5,(t,f)=>{
    const a=t*PI,r=sin(a);
    return [x-.122*r+f*(.043*r+.036*r*r),y+.132*cos(a),z+.068];
   },()=>0xffde8a);
   F(0xffef9e,x+.067,y+.063,z+.061,.034,.052,.037);
  }
  for(const side of [-1,1]){
   const [px,py,pz]=cover(u+.031*side,.798);
   F(0x86d5cd,px,py,pz+.047,.047,.093,.033);
  }
  for(let i=0;i<3;i++){
   const v=.166+i*.204;
   const motif=(dx,dz)=>{
    const [a,b,c]=cover(u+dx,v+dz);
    return [a,b+.022,c];
   };
   if((i+j)%3){
    surface(32,3,(t,f)=>{
     const a=t*2*PI,r=(.004+.009*(.5+.5*cos(4*a))**3)*(.012+.988*f);
     return motif(r*cos(a),3.27*r*sin(a));
    },()=>0xffdf95);
   }else{
    surface(22,6,(t,f)=>{
     const a=PI*t,r=sin(a);
     return motif(-.012*r+f*(.004*r+.003*r*r),.037*cos(a));
    },()=>0xffde89);
   }
  }
 }
 for(const v of [.203,.403,.603])seam(u=>cover(u,v),114,.009,0x95c4c4);
 for(const side of [0,1]){
  const tuck=(u,v)=>{
   const [x,y,z]=cover(side,.69*u);
   return [x+(side?1:-1)*(.103+.052*sin(u*21))*sin(PI*v),mix(y,1.82+.053*cos(17*u),v),z];
  };
  surface(43,20,tuck,(u,v)=>v>.836?0xf1ab69:0x3a7998);
  seam(u=>tuck(u,.79),23,.015,0xffd39b);
 }
 const cuff=(u,v)=>{
  const a=PI*2*v,r=.219+.039*cos(PI*u)+.009*sin(a*11);
  return [-.291+.389*u+r*cos(a),3.293+.214*u+r*sin(a),-2.857+.43*u-.28*r*sin(a)-.24*r*cos(a)];
 };
 surface(13,48,cuff,u=>u<.46?0x35718d:u<.59?0xf5aa6c:0x90d0c6);
 chain(0xffdc96,v=>cuff(.86,v),.012,44);
 cloth(duvet);
 silk(0xffbd8c,.141,3.512,-2.308,.254,.174,.222,-.084,.016,-.08);
 for(let i=0;i<4;i++){
  const x=-.017+i*.108,y=cover(x/10.115+.5,.036)[1];
  const h=[.009,.043,.057,.027][i];
  const tip=(u,v)=>{
   const a=2*PI*v,r=.064*(1-.11*u)*Math.sqrt(1-Math.pow(max(0,u-.75)*4,2)+.0001);
   const bend=u*2.02-.376;
   const k=.193+r*cos(a);
   return [x+r*sin(a)+.016*u,y-.042+k*cos(bend)+h,-2.287+k*sin(bend)+.148*u];
  };
  surface(22,14,tip,(u,v)=>dye.set(0xffc496).multiplyScalar(.77+.23*cos(v*2*PI)));
 }
 bake(duvet,velvet);
 soft(wood,-6.85,1.39,-4.43,2.95,2.73,3.12,.101);
 for(let j=0;j<3;j++){soft(0xc07c5a,-6.85,j*.81+.59,-2.82,2.65,.72,.12,.046);hoop(0xf4b366,-6.85,j*.81+.51,-2.531,.152,.024);O(gold,-6.85,j*.81+.6,-2.63,.12,.12,.14);}
 soft(0x853b3e,-6.85,2.733,-4.43,3.07,.14,3.15,.055);
 soft(0xbc6750,-6.85,2.82,-4.43,3.22,.129,3.26,.058);
 soft(0xe18657,-6.85,2.858,-4.43,3.17,.059,3.217,.025);
 silk(0x794447,-6.85,2.948,-4,.784,.151,.664);
 silk(0xf2ba6a,-6.85,3.024,-4,.634,.102,.552);
 silk(0xbe7042,-6.85,3.483,-4,.322,.513,.322);
 C(gold,-6.85,3.675,-4,.104,1.397,.104);
 for(let i=0;i<4;i++)C(0xffcf81,-6.85,3.267+i*.219,-4,.316-.016*i,.045,.316-.016*i);
 chain(0xdeb670,u=>[-6.142+.088*sin(PI*u),4.31-u*.886,-3.548],.014,9);
 star(-6.145,3.306,-3.548,.13);
 bake(bed);
 const shadePoint=(u,v)=>{
  const a=v*2*PI,r=1.22-.476*u+.034*cos(a*40);
  return [-6.85+r*sin(a),4.076+1.749*u,-4+r*cos(a)];
 };
 surface(20,160,shadePoint,(u,v)=>{
  const fold=.5+.5*cos(v*80*PI);
  return new T.Color(0xff9944).lerp(new T.Color(0xffef9e),.172+.24*fold+.52*sin(PI*u));
 });
 for(const u of [0,1]){
  const r=1.234-.472*u;
  chain(0xffc062,v=>[-6.85+r*sin(v*2*PI),4.076+1.749*u,-4+r*cos(v*2*PI)],.05,64);
 }
 for(let j=-7;j<=7;j++){
  const a=j*.212;
  star(-6.85+1.068*sin(a),4.797+.181*cos(a*10),-4+1.068*cos(a),j%2?.057:.094,0xfff9c1,.25);
 }
 silk(0xfff6bb,-6.85,4.13,-4,.399,.424,.399);
 bake(bed,lit);
 glow(bed,-6.85,4.2,-3.3,9,0xff9e45,.82);glow(bed,0,.06,.66,14,0xffba52,.38,8);
 const closet=group(world,0,0,3.4);closet.rotation.y=PI;
 const doors=[];
 B(0x161332,0,6.46,-3.65,10.6,12.92,.33);
 B(0x512c49,0,12.48,-1.79,10.6,.81,3.62);
 for(const s of [-1,1]){
  B(0x613f51,5.14*s,6.35,-1.75,.34,12.7,3.56);
  for(let j=0;j<4;j++)B(0xb58463,4.94*s,5.98,-.22-j*.93,.08,11.94,.065);
 }
 B(0xb76e49,0,12.59,0,11.43,.61,1.84);B(0xeaaf72,0,13.08,0,11.88,.21,2.07);bake(closet);
 for(const s of [-1,1]){
  const hinge=group(closet,s*5.19,6.1,.24);
  doors.push({hinge,s});
  soft(wood,-s*2.28,0,.12,4.52,11.96,.58,.129);
  soft(0x6b394e,-s*2.28,.2,.45,3.91,10.76,.18,.086);
  for(const k of [-1,1]){
   const x=-s*2.28+k*1.947;
   soft(0xa66048,x,0,.602,.177,10.19,.189,.085);
   soft(0xe69350,x+k*.106,0,.544,.043,10.226,.06,.021);
   for(const y of [-5.05,5.05]){
    turned(x,y,.59,[[-.182,.106,wood],[-.14,.149,gold],[-.071,.151,gold],[0,.115,wood],[.104,.153,wood],[.143,.154,gold],[.161,.083,wood]],18);
   }
  }
  for(const y of [-4.68,4.75])B(0xbb7750,-s*2.28,y,.68,3.52,.15,.19);
  for(let j=0;j<3;j++)B(j===1?0xd49358:0x633646,-s*(4.16+.11*j),0,.458,.039,11.77,.051);
  bake(hinge);
 }
 for(let j=0;j<86;j++){
  const x=4.71*sin(41.34*j),y=.45+10.93*((j*.618)%1),z=-3.21+.53*cos(1.4*j);
  if(j%6===0)star(x,y,z,.059+.056*abs(sin(j)),0xffda8c,j);
  else F(j%3?0xb9acff:0xffdfa6,x,y,z,.021,.034,.021);
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(2.63+.84*j),y=6.4-1.55*j+.42*s;
   B(0x9a6882,x,(12+y)*.5,-1.82,.019,12-y,.019);
   star(x,y,-1.82,.237-.033*j,0xffc675,.16*j*s);
   O(0xf0ad71,x,y+.38,-1.82,.069,.069,.069);
  }
 }
 bake(closet,lit);
 const threshold=glow(closet,0,.065,1.54,7.33,0xa264ff,0,6.1);
 glow(closet,0,2.6,-2.33,9,0x7047e1,.59);

 const palette=[0xde5742,0xf4ad47,0x46968f,0x487bc3,0xa16ab4];
 const paints=['#bd4238','#e28b2e','#258e91','#305798','#835190','#436a7b'];
 const titles=['再讲一个','晚班邮差','河边邮局','月亮的来信','梦里的鲸鱼','枕边故事'];
 const foil='#ffdd91';
 const atlas=tile(2048,2048,ctx=>{
  const path=(d,fill,c,w=6)=>{
   const p=new Path2D(d);
   if(fill){ctx.fillStyle=fill;ctx.fill(p);}
   if(c){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(p);}
  };
  function border(x,y,w,h,r,t,c){
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke();
  }
  function oval(x,y,w,h,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,PI*2);ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048);
  for(let i=0;i<6;i++){
   ctx.save();ctx.translate((i%3)*512,Math.floor(i/3)*512);
   ctx.fillStyle=paints[i];ctx.fillRect(0,0,512,512);
   border(55,55,402,402,50,18,'#702f365e');border(53,51,406,406,50,12,foil);
   ctx.setLineDash([12,9]);border(76,74,364,364,35,4,'#fff0ae');ctx.setLineDash([]);
   for(const x of [110,402])for(const y of [110,402]){
    ctx.fillStyle=foil;sparkle(ctx,x,y,19);
   }
   ctx.save();ctx.shadowColor='#47163190';ctx.shadowBlur=6;ctx.shadowOffsetY=7;
   switch(i){
    case 0:
     ctx.fillStyle=foil;sparkle(ctx,256,265,163,5);
     ctx.fillStyle='#ffedb4';sparkle(ctx,256,265,126,5);
     break;
    case 1:
     path('M298 116 A145 145 0 1 0 398 310 Q286 350 244 243 Q215 160 298 116','#fff3b7');
     ctx.fillStyle='#fffacb';sparkle(ctx,330,207,56,5);break;
    case 2:
     path('M96 277 L397 277 L344 342 H164Z',foil);
     path('M243 111 L243 259 H126Z M261 150 L261 259 H353Z','#fff2c9');
     path('M121 370 Q162 351 202 370T283 370T364 370',null,'#a1e6e5',10);break;
    case 3:
     oval(256,252,112,112,'#f2a25e');
     path('M142 193 Q27 305 245 271 T372 156',null,'#fff0b2',17);
     oval(279,181,19,12,'#ffdb84');oval(241,207,10,8,'#ffdb84');break;
    case 4:
     oval(211,205,39,99,foil);oval(301,205,39,99,foil);
     oval(213,199,17,68,'#ed9372');oval(299,199,17,68,'#ed9372');
     oval(256,286,130,99,'#fff1cf');break;
    case 5:
     border(117,155,278,199,21,12,foil);
     path('M121 158 L256 274 L391 158 M121 348 L217 246 M391 348 L295 246',null,foil,12);
     ctx.fillStyle='#ffc15d';sparkle(ctx,256,260,56,5);break;
   }
   ctx.restore();
   if(i===0||i===4){
    for(const s of [-1,1]){oval(256+43*s,273,8,13,'#503348');oval(256+65*s,298,15,8,'#f89775');}
    path('M243 297 Q256 315 269 297',null,'#70394c',6);
   }
   if(i===1)path('M157 254 Q177 282 199 254',null,'#70394c',8);
   ctx.restore();
   ctx.save();ctx.translate((i%2)*1024,1024+Math.floor(i/2)*128);
   ctx.fillStyle=paints[(i+2)%6];ctx.fillRect(0,0,1024,128);
   for(const x of [97,122,902,927]){
    ctx.fillStyle=foil;ctx.fillRect(x-4,9,8,110);
   }
   border(29,15,966,98,26,3,foil);border(316,21,392,86,22,3,foil);
   ctx.fillStyle=foil;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 56px "Songti SC",serif';
   ctx.fillText(titles[i],512,67);
   for(const s of [-1,1])for(let k=0;k<3;k++)sparkle(ctx,512+s*(250+k*43),64,k===1?26:10,k===1?5:4);
   ctx.restore();
  }
  ctx.save();ctx.translate(0,1408);
  ctx.fillStyle='#ffe2ac';ctx.fillRect(0,0,1024,128);
  for(let j=0;j<30;j++){
   ctx.fillStyle=j%4?'#8f4d373f':'#86442e79';ctx.fillRect(0,j*4+sin(j*2)*2,1024,1.2);
  }
  for(let i=0;i<6;i++){
   ctx.save();ctx.translate((i%3)*512,128+Math.floor(i/3)*256);
   ctx.fillStyle=paints[(i+2)%6];ctx.fillRect(0,0,512,256);
   border(18,12,476,232,15,3,foil);border(26,19,460,218,13,1,foil);
   ctx.fillStyle=foil;
   for(let j=0;j<16;j++)sparkle(ctx,256+145*cos(j*PI/8),128+78*sin(j*PI/8),j%2?4:10);
   sparkle(ctx,256,128,56,8);
   ctx.restore();
  }
  ctx.restore();
 });
 const lacquer=new T.MeshLambertMaterial({vertexColors:true,map:atlas});
 mats.add(lacquer);
 lacquer.onBeforeCompile=shader=>finish(shader,`
  float fiber=roomP.y*139.+3.*sin(roomP.x*2.4+roomP.z*6.)+4.*sin(roomP.z*.81+roomP.x*1.1);
  float wood=sin(fiber)+.48*sin(2.78*fiber+roomP.z*22.);
  outgoingLight*=1.+.07*wood*(1.-smoothstep(.02,.073,length(fwidth(roomP))));
  vec3 glossDir=normalize(V+normalize(vec3(5.,11.,6.)));
  outgoingLight+=pow(max(0.,dot(N,glossDir)),34.)*vec3(.38,.24,.12);
  outgoingLight+=pow(1.-max(0.,dot(V,N)),3.)*vec3(.052,.064,.094);
  float pool=fall(vec3(roomP.x+7.,roomP.y-6.,mod(roomP.z+1.75,6.5)-3.25),.058);
  outgoingLight+=diffuseColor.rgb*vec3(.71,.39,.14)*pool*(.35+.65*max(0.,dot(N,normalize(vec3(2.,3.,2.)))));
 `);
 function rounded(x,y,z,w,h,d,r,angle,c,art){
  const start=pos.length/3,half=[w*.5,h*.5,d*.5],co=cos(angle),si=sin(angle);
  const src=segments.attributes.position.array;
  dye.set(c);
  // Equal-radius bevels need face offsets in world units, even on a thin book cover.
  for(let i=0;i<src.length;i+=3){
   const origin=[],n=[],p=[];
   for(let j=0;j<3;j++){
    const q=src[i+j]*2,sign=Math.sign(q);
    origin[j]=sign*(half[j]-r);
    n[j]=sign*max(0,(abs(q)-.2)*1.25);
   }
   const l=Math.hypot(...n);
   for(let j=0;j<3;j++){n[j]/=l;p[j]=origin[j]+n[j]*r;}
   pos.push(x+co*p[0]+si*p[2],y+p[1],z+co*p[2]-si*p[0]);
   norm.push(co*n[0]+si*n[2],n[1],co*n[2]-si*n[0]);
   const f=.87+.13*n[1]+.11*p[1]/half[1];
   col.push(dye.r*f,dye.g*f,dye.b*f);
   if(!art)continue;
   const face=Math.floor(i*6/src.length),k=art[face];
   const u=.5+[ -p[2]/d,p[2]/d,p[0]/w,p[0]/w,p[0]/w,-p[0]/w ][face];
   const v=.5+(face===2?p[2]/d:face===3?-p[2]/d:-p[1]/h);
   const [a,b,du,dv]=k<6?[k%3*512,Math.floor(k/3)*512,512,512]:
    k<12?[k%2*1024,1024+Math.floor((k-6)/2)*128,1024,128]:
    k===12?[0,1408,1024,128]:k<19?[(k-13)%3*512,1536+Math.floor((k-13)/3)*256,512,256]:[1700,512,16,16];
   printsUV.push((a+6+u*(du-12))/2048,1-(b+6+v*(dv-12))/2048);
  }
  for(const j of segments.index.array)indices.push(start+j);
 }
 function bindBooks(parent){
  const mesh=bake(parent,lacquer);
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(printsUV,2));printsUV=[];
 }
 function block(x,y,z,r,i){
  const motif=i%6;
  rounded(x,y+r*.5,z,r,r,r,.088*r,.129*sin(i*7.1),0xffffff,[motif,(i+1)%6,(i+4)%6,motif,(i+2)%6,(i+3)%6]);
 }
 function book(x,y,z,w,h,d,i,angle){
  const c=i%6,cover=13+c,spine=6+c;
  const at=(dx,dy,dz)=>[x+dx*cos(angle)+dz*sin(angle),y+dy,z+dz*cos(angle)-dx*sin(angle)];
  rounded(...at(0,h*.5,0),w-.148,h*.81,d-.184,.042,angle,0xffffff,[12,12,12,12,12,12]);
  for(const k of [.061,.939])rounded(...at(0,h*k,0),w,h*.122,d,.034,angle,0xffffff,[cover,cover,cover,cover,cover,cover]);
  rounded(...at(0,h*.5,d*.473),w,.992*h,.318,.127,angle,0xffffff,[cover,cover,cover,cover,spine,cover]);
  for(const s of [-1,1]){
   for(const dist of [.367,.412])rounded(...at(w*s*dist,h*.5,d*.487),.044,h*1.01,.241,.018,angle,0xe6ab5e,[]);
  }
  if(i%2){
   const dx=w*.5;
   rounded(...at(dx-.053,h*.327,-d*.218),.341,.039,.238,.017,angle,0xbc3434,[]);
   rounded(...at(dx+.098,h*.029,-d*.218),.039,h*.66,.238,.015,angle,0xbf353e,[]);
   rounded(...at(dx+.122,h*-.185,-d*.218),.021,.029,.24,.008,angle,0xffcf5f,[]);
  }
 }
 for(let i=0;i<3;i++){
  const z=-5-i*6.5;
  for(let j=0;j<3+i;j++){
   const a=(i+j)%3===1?PI/2:0;
   book(-8+.145*sin(j*2.12),j*.61,z+.097*sin(j*3.7),a?4.18:5,.61,a?4.85:4,i*3+j,a+.091*sin(j*2.4+i));
  }
  for(let j=0;j<3;j++)block(-7.57+j*.298,1.83+i*.61+j*1.39,z,1.39,2*i+j);
 }
 bindBooks(world);
 for(let i=0;i<24;i++){
  const z=-6.5*i+.5;
  if(i%4===0){
   B(0x131d45,-13.59,8,z,.3,10,9.9);
   B(0x315d9e,-13.36,8,z,.12,9.4,9.5);
   for(let j=-1;j<=1;j++){B(0x7cb6da,-13.26,8,z+j*4.49,.14,9.27,.16);B(0x76aace,-13.23,8+4.5*j,z,.14,.15,9.32);}
   glow(run,-12.6,8,z,16,0x499bff,.58);
   glow(run,-4,.052,z,16,0x5289ff,.58,6.7);
  }
  for(const s of [-1,1]){
   if(i<4&&s<0||i>=7&&i<=11&&s<0||i>=12&&i<=17)continue;
   const x=s*(6.3+rand()*2.85),r=1.12+rand()*1.92;
   if(pos.length)bake(run);
   if((i+s)%4===0){
    for(let j=0;j<6;j++)book(x+.31*sin(j*4),j*.81,z,4.6,.81,5,i+j,.063*sin(j*1.3));
    block(x,4.86,z,1.6,i);bindBooks(run);continue;
   }
   for(let j=0;j<1+i%3;j++)block(x+j*.21,r*j,z,r,i+j);
   bindBooks(run);
   const bx=s*5.53,bz=z-2;
   silk(palette[(i+1)%5],bx,.72,bz,.72,.72,.72);
   for(const k of [-1,1])chain(white,u=>[bx+.721*cos(2*PI*u)*cos(.73),.72+.721*sin(2*PI*u),bz+k*.721*cos(2*PI*u)*sin(.73)],.013,34);
   star(bx,.979,bz+.681,.153,0xffe998);
   C(gold,s*5.53,.72,z-2,.737,.105,.737,.2);
  }
 }
 for(const i of [5,11,21]){
  const z=-i*6.3;
  bake(run);
  for(const s of [-1,1])for(let j=0;j<4;j++)block(s*4.72,j*1.63,z,1.63,i+j);
  bindBooks(run);
  B(palette[i%5],0,6.9,z,11.83,.84,1.92);B(gold,0,7.37,z,11.99,.09,2);
  for(let j=-2;j<=2;j++)piece(cone,j%2?red:blue,j*2.26,8.92,z,1.13,3,1.13);
  for(let j=-2;j<=2;j++){
   O(0xffd18b,j*2.26,10.384,z,.165,.164,.165);
   rim(gold,j*2.26,7.607,z,1.007,.064);rim(white,j*2.26,8.057,z,.684,.037);
   if(j)soft(0xffbd55,j*2.26,6.916,z+.996,1.45,.257,.056,.023);
  }
  star(0,6.84,z+1.01,.97,gold);
 }
 bake(run);
 for(let i=0;i<8;i++){
  const z=-11-i*18.8;
  for(let j=-10;j<=10;j++){
   const x=j*1.12,y=5.77+(i%2)*2.63+j*j*.061;
   B(0x755956,x,y,z,1.73,.048,.045,Math.atan(j*.11));
   if(j%2===0){C(wood,x,y-.28,z,.025,.59,.025);star(x,y-.74,z,.32+(j===0?.26:0),j%4?0xa8f7ff:0xffdb79);
    glow(run,x,y-.71,z,2.75,j%4?sky:gold,.65);}
  }
 }
 bake(run,lit);
 const smoke=[],planets=[];
 for(const side of [-1,1])B(0x97673a,-6.3+.88*side,.102,-57,.149,.144,24);
 for(let j=0;j<27;j++)soft(wood,-6.3,.03,-46-j*.85,2.59,.13,.319,.048);

 for(let j=0;j<4;j++){
  const z=-52-j*5,c=[0xdb4942,0x3d9e90,0xeaaa41,0x5e6cd1][j];
  B(0x36294d,-6.3,.39,z,2.33,.34,4.69);
  B(c,-6.3,1.19,z,2.18,1.57,4.45);
  B(0xffbd66,-6.3,1.82,z,2.24,.12,4.49);
  for(const dz of [-1.53,1.53]){
   C(0x261e3c,-5.1,.54,z+dz,.49,.33,.49,PI/2);
   C(gold,-4.89,.54,z+dz,.25,.11,.25,PI/2);
  }
  for(let k=-1;k<=1;k++){
   B(0x39355d,-5.26,2.36,z+1.32*k,.17,1,1.29);
   B(0xf5c16d,-5.15,2.36,z+1.32*k,.13,.76,.95);
  }
  soft(0x324966,-6.32,3,z,2.61,.32,4.74,.149);
  for(const dz of [-1.53,1.53]){
   hoop(0xffc15b,-4.884,.54,z+dz,.415,.035,PI/2);
   for(let i=0;i<5;i++)B(0xffbb69,-4.865,.54,z+dz,.032,.788,.057,0,0,i*PI/5);
  }
  for(let k=-1;k<=1;k++){
   const a=z+k*1.32;
   B(0x764756,-5.114,2.35,a,.031,.797,.045);B(0x764756,-5.114,2.44,a,.031,.034,.987);
   O(0xffd481,-5.125,1.495,a,.074,.079,.078);
  }
  C(0xc4503d,-6.3,3.241,z,.433,.199,.433);rim(0xfbb461,-6.3,3.339,z,.418,.041);
 }
 C(0x315578,-6.3,1.4,-48.8,1.23,2.94,1.23,0,0,PI/2);
 C(0xf89634,-6.3,1.41,-47.27,1.06,.18,1.06,0,0,PI/2);
 for(let j=0;j<4;j++)hoop(0xffbb5e,-6.3,1.4,-47.57-j*.643,1.225,.032);
 hoop(0x5a353e,-6.3,1.49,-47.139,.617,.076);
 O(white,-6.3,1.49,-47.13,.47,.47,.15);
 C(red,-6.3,2.9,-48.8,.47,1.46,.47);C(gold,-6.3,3.58,-48.8,.65,.26,.65);
 bake(run);
 glow(run,-6.3,1.46,-47,5,0xffa431,.98);
 for(let i=0;i<5;i++){O(0xffeddc,0,0,0,1,1,1);smoke.push(bake(run));}
 for(let i=0;i<10;i++){
  const x=(i%2?-1:1)*(4.6+rand()*3),z=-78-i*3.6,y=3.71+rand()*3.39;
  const obj=group(run,x,y,z),r=.88+rand()*1.53;
  C(0x6b738f,x,12,z,.025,2*(12-y),.025);
  bake(run);
  const band=[0xf1a944,0x7468ce,0x41b3c3,0xf07a7a][i%4];
  surface(40,48,(u,v)=>{
   const b=(u-.5)*3.1414,a=2*PI*v;
   return [r*cos(b)*cos(a),r*sin(b),r*cos(b)*sin(a)];
  },(u,v)=>new T.Color(band).lerp(new T.Color(0xffebb3),.152+.121*sin(36*u+.814*sin(PI*v*6))+(.073*cos(73*u))));
  if(i%3!==1){
   surface(9,81,(u,v)=>{
    const w=r*(1.162+.551*u);
    return [w*cos(PI*2*v),0,w*sin(PI*2*v)];
   },u=>u>.84?0xffc556:u>.66?0x9c639d:0xf2c69d);
   rim(0xffe6a9,0,0,0,1.76*r,.031);
  }
  for(let j=0;j<7;j++)O(white,r*.846*sin(j*2.4),.52*r,r*.846*cos(j*2.4),.065,.072,.078);
  bake(obj);glow(obj,0,0,0,5*r,i%2?0x4d8dff:0xff8866,.35);
  planets.push({obj,base:.63*sin(i*1.5)});
 }
 for(let j=0;j<114;j++){
  const x=(j%2?-1:1)*(4.65+rand()*6.7),y=rand()*8+.5;
  star(x,y,-80-rand()*31,.11+.24*rand(),j%2?0xfcce62:0x8adfff);
 }
 bake(run,lit);
 for(let i=0;i<7;i++){
  const x=i*3-9;
  B(0x445078,-13.46,7.6,x-11,.23,14,.15);
  F(0xf8ba6c,-13.26,6.7,x-11,.11,.44,.29);
 }
 bake(world);
 for(let i=0;i<3;i++){
  shadow(world,-7.86,-5-i*6.5,10,8);
  glow(world,-5.8,.06,-5-i*6.5,7,0x708de4,.19,6);
 }
 shadow(bed,0,-1.8,17,12);shadow(bed,0,-.45,13,6.2);
 shadow(bed,-6.85,-4.22,6.33,6);
 for(let j=0;j<9;j++){
  const z=-8-16*j;
  glow(run,4.48,.06,z,4.6,0xff713c,.34,8.3);
  glow(run,-4.26,.06,z-5,7.6,0x699eff,.34,8);
 }
 const stars=group(world);
 for(let i=0;i<710;i++){
  const r=.013+.038*rand();
  const x=rand()*24-12,y=rand()*12+.31,z=-rand()*163;
  if(abs(x)>3.5||y>6||z> -15||z< -26)F(i%3?0xffd494:0xb4fcff,x,y,z,r,r*1.6,r);
 }
 bake(stars,lit);
 const compact=group(world);noCast.add(compact);
 const cord=u=>[-10.7,6.97+.75*cos(4*PI*u+.951),2.63-25.9*u];
 chain(0x7c4854,cord,.026,87);
 bake(compact);
 for(let j=0;j<19;j++){
  const [x,y,z]=cord(j/18);
  const h=j%3?.169:.346,c=j%4?0xffc26b:0x8fccff;
  filament(0x9e6349,[x,y,z],[x,y-h,z],.018);
  O(c,x,y-h-.126,z,.099,.154,.099);
  glow(compact,x,y-h-.116,z,1.77,c,.84);
  glow(compact,x-2.86,y-h-.116,z,4.7,c,.17);
 }
 bake(compact,lit);
 const prints=group(compact);
 for(let i=0;i<3;i++){
  const x=i===1?.68:-.68,z=-5-i*6;
  for(const s of [-1,1])chain(0xffbe71,u=>[x+s*(.387+.126*cos(u*PI*2)),.056,z+.58+1.13*(u-.5)],.033,14);
  silk(0xffd683,x,.056,z,.63,.027,1.16);
  silk(0xffd683,x,.056,z+1.66,.52,.029,.52);
  seam(u=>[x+.567*cos(PI*2*u),.086,z+1.036*sin(PI*2*u)],31,.013,0xc58046);
  chain(0xcc884c,u=>[x+.398*cos(PI*2*u),.089,z+1.66+.398*sin(PI*2*u)],.017,32);
  for(let j=0;j<4;j++)B(0xe59f50,x,.088,z-.43+j*.276,.813,.009,.075,.001,sin(i*2)*.14);
  for(let j=-2;j<=2;j++)O(0xffd683,x+j*.281,.055,z-1.34+j*j*.057,.127,.03,j===2?.21:.173);
  glow(prints,x,.064,z,4,0xffcf55,.55,6);
 }
 bake(prints,lit);
 const rabbit=group(world),head=group(rabbit,0,.95,0),limbs=[],ears=[];
 silk(0xdf7941,0,.57,0,.308,.361,.26);
 silk(0xfff1d9,0,.321,.268,.128,.128,.136);
 silk(red,0,.82,0,.36,.107,.32);silk(0xc33132,0,.769,0,.344,.075,.316);
 seam(u=>[.356*sin(u*2*PI),.812,.318*cos(u*2*PI)],41,.006,0xffcf83);
 for(const s of [-1,1]){
  const strap=u=>[s*(.113+.078*sin(PI*u)),.538+.227*sin(PI*u),.253*cos(u*PI)];
  chain(0x924238,strap,.035,18);
  seam(u=>{const [x,y,z]=strap(u);return [x+s*.034,y,z];},10,.005,0xffdc8d);
  O(gold,0,.524+.122*s,-.261,.019,.019,.012);
 }
 soft(wood,0,.587,.252,.395,.323,.16,.04);soft(0xdb8751,0,.685,.322,.422,.193,.091,.033);
 for(const s of [-1,1]){
  filament(0x754435,[s*.139,.773,.361],[0,.642,.388],.009);
  O(0xffdf8d,s*.15,.48,.343,.014,.014,.012);
 }
 seam(u=>[.376*(u-.5),.441,.33],12,.006);
 B(0x843835,0,.614,.379,.109,.251,.035);star(0,.61,.414,.068,gold);
 for(const s of [-1,1]){
  seam(u=>[s*(.07+.129*u),.627,.371],5,.006);
  B(0x8f4130,s*.149,.512,.338,.048,.12,.029);
  B(gold,s*.149,.529,.362,.055,.043,.028);
 }
 for(const s of [-1,1]){
  silk(0xf6a85e,.099*s,.528,-.242,.087,.093,.031,0,-s*.31);
  seam(u=>[s*(.094+.076*cos(u*PI)),.523-.071*sin(u*PI),-.275+.026*cos(u*PI)],8,.005,0xffecad);
 }
 B(0xfff5d3,0,.735,.317,.279,.158,.019,.14);
 B(0xfff5d3,.093,.704,.311,.217,.181,.02,-.24);
 cloth(rabbit);
 silk(white,0,.18,0,.447,.435,.395);
 for(const s of [-1,1]){
  silk(ink,.161*s,.173,-.368,.049,.061,.043);
  O(0xfff9dd,.161*s+.015,.198,-.406,.014,.015,.008);
  silk(0xff9771,.256*s,.096,-.315,.069,.041,.023,0,-s*.65);
  chain(0x894039,u=>[.072*s*u,.097-.038*sin(PI*u),-.388+.016*u],.006,9);
  const ear=group(head,.189*s,.465,0);ears.push(ear);
 }
 silk(0x87454d,0,.115,-.394,.042,.03,.026);
 for(const s of [-1,1])for(let j=0;j<3;j++)filament(0xaf7b76,[.211*s,.082+.021*j,-.345],[.429*s,.045+.049*j,-.302],.003);
 seam(u=>[0,.18+.436*cos(PI*u),.397*sin(PI*u)],30,.004,0xcb9e84);cloth(head);
 for(const s of [-1,1]){
  const thread=u=>{
   const a=.46+u*2.169,x=.216*s+.051*cos(a);
   return [x,.18+.431*cos(a),.398*sin(a)*Math.sqrt(1-(x/.447)**2)];
  };
  seam(thread,21,.004,0xd6a080);
 }
 star(.229,.219,.345,.067,0xffba45,-.123);
 star(.151,.287,.364,.036,0xf79556,.227);
 cloth(head);
 const rosette=group(head,-.311,.422,-.139);
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  silk(0xe74738,.062*cos(a),.062*sin(a),0,.061,.034,.049,a);
 }
 silk(0xffc86d,0,0,-.033,.048,.049,.047);cloth(rosette);
 for(const e of ears){
  silk(white,0,.248,0,.123,.386,.112);silk(0xf1998a,0,.257,-.06,.086,.291,.069);
  seam(u=>[.123*cos(PI*2*u),.248+.386*sin(PI*2*u),0],32,.005,0xc78c67);
  const inside=(a,r)=>[r*.112*cos(a),.248+r*.339*sin(a),.114*Math.sqrt(1-(r*.911*cos(a))**2-(r*.878*sin(a))**2)];
  seam(u=>inside(PI*2*u,.874),26,.003,0xd19b74);
  cloth(e);
 }
 for(const s of [-1,1]){
  const leg=group(rabbit,s*.143,.394,0),arm=group(rabbit,s*.292,.756,0);
  silk(white,0,-.158,0,.11,.19,.101);silk(0xb64438,0,-.31,-.044,.139,.118,.196);
  silk(gold,0,-.369,-.054,.134,.057,.192);
  for(let i=0;i<2;i++)filament(white,[-.051,-.221,-.123-i*.037],[.051,-.221,-.123-i*.037],.01);
  cloth(leg);
  silk(0xffb76a,.058*s,-.119,0,.123,.197,.108,s*.29);silk(white,.114*s,-.275,0,.104,.11,.108);cloth(arm);
  limbs.push({s,leg,arm});
 }
 const scarf=group(rabbit,-.155,.81,.234);
 const knit=(u,v)=>[(v-.5)*.195,.192*u+.039*sin(8*u)+.016*cos(PI*v),u*(1.022+.06*cos(v*2*PI))];
 surface(39,8,knit,(u,v)=>u>.718&&u<.81||u>.88&&u<.925?0xffdba3:u>.933?0xb93242:0xdf393c);
 for(let j=0;j<9;j++){
  const [x,y,z]=knit(1,j/8);
  chain(j%3?0xbc3545:0xf5b371,u=>[x+.012*sin(u*4+j),y-.051*u*u,z+.109*u],u=>.009-.004*u,5);
 }
 for(const s of [.086,.914])seam(u=>knit(u,s),18,.004,0xffaa92);
 cloth(scarf);
 const lamp=group(rabbit,.492,.267,.064);
 for(let j=0;j<6;j++){
  const a=j*PI/3;C(0x9b5930,.14*cos(a),0,.14*sin(a),.009,.293,.009);
 }
 chain(gold,u=>[.128*cos(PI*u),.135+.14*sin(PI*u),0],.012,22);
 rim(0xefbe62,0,.117,0,.152,.012);rim(0xefbe62,0,-.128,0,.154,.012);
 star(0,0,.152,.055,gold);
 C(wood,0,-.16,0,.146,.062,.146);C(wood,0,.135,0,.154,.046,.154);bake(lamp);
 O(0xffed8d,0,0,0,.142,.157,.142);bake(lamp,lit);glow(lamp,0,0,0,1.73,0xffae35,.95);
 const footShade=shadow(world,0,0,1.92,1.36),beam=glow(world,.31,.056,0,4.6,0xffb443,.62,4.3);
 const gems=[-1.65,1.67,-1.51].map((x,i)=>{
  const d=[27,81,130][i],p=group(run,x,1.09,-d);
  hoop(0xffb13c,0,0,0,.637,.025);hoop(0xfff9c4,0,0,0,.697,.009);
  for(let j=0;j<10;j++){
   const a=j*PI/5;
   F(j%2?0xfff0ad:0xffae33,.633*sin(a),.633*cos(a),0,.035,.051,.029,-a);
  }
  star(0,0,0,.545,0xffeb79);
  for(const s of [-1,1]){
   O(0xff9d62,s*.184,-.044,.128,.056,.026,.017);
   O(0xfffcce,s*.092,.026,.174,.009,.01,.007);
  }
  for(const s of [-1,1])O(0x7b4238,s*.097,.01,.147,.024,.04,.023);
  smile(0,-.062,.159,.077);bake(p,lit);glow(p,0,0,0,3.27,gold,.94);glow(run,x,.051,-d,2.4,gold,.68,3.44);
  return {d,x,p,hit:false};
 });
 const hurdles=[47,102];
 for(const d of hurdles){
  C(0xf4ad47,0,.217,-d,.237,6,.237,PI/2);C(0xff745f,3.35,.217,-d,.237,.65,.237,PI/2);
  C(0xe4dcd9,2.96,.217,-d,.25,.38,.25,PI/2);
  piece(cone,white,-3.45,.217,-d,.244,.98,.244,PI/2);piece(cone,ink,-3.84,.217,-d,.095,.32,.095,PI/2);
  for(const i of [-1,0,1])C(0x90645c,2.96+.119*i,.217,-d,.259,.022,.259,PI/2);
  for(const s of [-1,1])B(0xffdf89,0,.217+s*.147,-d+.179,5.84,.028,.027);
  for(let j=-2;j<=2;j++)star(j*.29,.23,-d+.245,.094,0xa74e42,j*.123);
  shadow(run,0,-d,10,1);
 }
 bake(run);
 for(let j=0;j<147;j++){
  const x=1.65*cos(PI*(j-80)/53);
  F(0xffd46b,x,.065,-j,.042,.037,.122);
 }
 bake(run,lit);
 const depth=x=>-(x-44)/154*near;
 function filament(c,a,b,r){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);
  C(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,-Math.acos(dy/length),-Math.atan2(dz,dx));
 }
 function chain(c,fn,r,n){
  const arc=[],sides=typeof r==='number'&&r<.022?6:10,start=pos.length/3;
  for(let i=0;i<=n;i++)arc.push(new T.Vector3(...fn(i/n)));
  const tangent=new T.Vector3(),axis=new T.Vector3(),cross=new T.Vector3();
  const loop=arc[n].distanceToSquared(arc[0])<1e-10;
  dye.set(c);
  // Transport the cross section so a curved thread never twists at a pole.
  for(let i=0;i<=n;i++){
   tangent.subVectors(arc[i===n?loop?1:n:i+1],arc[i?i-1:loop?n-1:0]).normalize();
   if(i===0)axis.set(abs(tangent.x)<.8?1:0,abs(tangent.x)<.8?0:1,0);
   axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
   cross.crossVectors(tangent,axis);
   const width=typeof r==='number'?r:r(i/n);
   for(let j=0;j<sides;j++){
    const a=2*PI*j/sides;
    v.copy(axis).multiplyScalar(cos(a)).addScaledVector(cross,sin(a));
    norm.push(v.x,v.y,v.z);col.push(dye.r,dye.g,dye.b);
    v.multiplyScalar(width).add(arc[i]);pos.push(v.x,v.y,v.z);
    const l=start+i*sides+j,q=j===sides-1?l-sides+1:l+1;
    if(i)indices.push(l-sides,q-sides,l,q-sides,q,l);
   }
  }
 }

 function wingMaterial(rear){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=768;
  const ctx=canvas.getContext('2d');ctx.scale(768,768);
  const blend=ctx.createLinearGradient(0,0,1,.1);
  for(const [stop,c] of [[0,'#211537'],[.23,'#392169'],[.5,rear?'#5158ac':'#9e52a8'],[.72,rear?'#7489d5':'#f58eaa'],[.9,'#492661'],[1,'#161832']])blend.addColorStop(stop,c);
  ctx.fillStyle=blend;ctx.fillRect(0,0,1,1);
  function stroke(data,c,w){
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(data));
  }
  function oval(x,y,w,h,c,angle=0){
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*PI);ctx.fill();
  }
  for(let j=0;j<9;j++){
   const y=(j+.5)/9;
   ctx.save();ctx.translate(.66,y);ctx.rotate((y-.5)*.65);
   oval(0,0,.184,.041,'#ffdcab36');oval(.08,0,.093,.024,'#37195186');oval(.109,0,.053,.009,'#ffe5aa');
   ctx.restore();
  }
  for(let j=0;j<=9;j++){
   const y=j/9,path='M0 '+(.3+.4*y)+' Q.42 '+(.55*y+.225)+' .91 '+y;
   stroke(path,'#351443b0',.018);stroke(path,'#ffddafad',.004);
   if(j<9)for(let k=0;k<12;k++){
    const t=k/12,x=.195+.583*t,v=.5+(y-.44)*(.3+.69*t);
    oval(x,v,.013+.009*t,.0034,k%2?'#edbbd87c':'#ffdc9e74',.57*(y-.43));
   }
  }
  for(const [r,w,c] of [[.92,.155,'#251638'],[.846,.012,'#ffe3a4'],[.874,.016,'#ad6595'],[.988,.033,'#ffe59b']]){
   let path='M'+r+' 0';
   for(let i=0;i<9;i++)path+='Q'+(r+.047)+' '+((i+.5)/9)+' '+r+' '+((i+1)/9);
   stroke(path,c,w);
  }
  for(let j=0;j<9;j++){
   const y=(j+.5)/9;
   oval(.934,y,.022,.031,'#e59bb0');oval(.937,y,.013,.018,'#ffefc0');
   oval(.918,y+.055,.007,.011,'#ffeed5');
  }
  for(const y of [0,1]){
   stroke('M0 '+y+'H1','#271336',.067);stroke('M0 '+y+'H1','#f7c578',.019);
  }
  ctx.save();ctx.translate(.56,.447);ctx.scale(rear?.87:1,rear?.95:1);
  for(const [r,c] of [[.191,'#502151'],[.181,'#ffc583'],[.17,'#542253'],[.148,'#e67688'],[.13,'#ffeda7'],[.116,'#1a193b']])oval(0,0,r*.81,r,c);
  ctx.fillStyle='#ffdb85';ctx.beginPath();ctx.arc(0,0,.078,.85,5.43);ctx.bezierCurveTo(-.038,-.049,-.038,.049,.052,.059);ctx.fill();
  stroke('M.038 -.035 V.033 M.014 0 H.062','#fff8da',.009);ctx.restore();
  for(let j=0;j<3200;j++)oval(rand(),rand(),.0006+rand()*.003,.0018, j%3?'#fff5dd54':'#260e446b');
  for(let j=0;j<45;j++){
   const x=.17+rand()*.21,y=rand(),r=.002+rand()**4*.012;
   oval(x,y,r,r*1.3,'#ffdf9d');
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace='srgb';map.anisotropy=4;
  for(let i=0;i<15;i++){
   const v=.076+i*.058;
   ctx.fillStyle='#fff1a9';sparkle(ctx,.802+.007*cos(i),v,i%2?.009:.015);
  }
  map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x9c8dbe});
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 look=normalize(vViewPosition);
    float edge=1.-max(0.,dot(look,normal));
    float fiber=dot(vMapUv,vec2(638.,58.))+8.*sin(vMapUv.y*56.);
    float lamella=sin(fiber)*(1.-smoothstep(.7,4.,fwidth(fiber)));
    float gleam=pow(max(.0,dot(normal,normalize(look+vec3(-.38,.7,.29)))),18.);
    vec3 iris=.5+.5*cos(vec3(.0,2.2,4.4)+edge*12.+vMapUv.x*5.);
    outgoingLight*=.86+.18*vMapUv.x+.084*lamella;
    outgoingLight+=iris*(.031+.239*gleam+.109*edge*edge)*smoothstep(.04,.57,vMapUv.x);
    outgoingLight+=vec3(1.,.6,.26)*(.39*gleam+.34*edge)*smoothstep(.84,1.,vMapUv.x);
    #include <opaque_fragment>
   `);
  };
  mats.add(mat);return mat;
 }
 const wings=[false,true].map(rear=>{
  const material=wingMaterial(rear);
  const nu=30,nv=90,uv=[],xyz=[],ix=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   const u=i/nu,v=j/nv,a=PI*v;
   const fan=rear?.37+.746*sin(a)**.68:.741+.805*sin(a)**.716+.319*cos(a);
   const scallop=cos(18*a),tail=rear?Math.exp(-(((v-.832)/.061)**2))*u**2:0;
   const x=u*fan-.031*scallop*u**5+.08*tail;
   const z=(v-.5)*.23+u*(rear?.391+1.016*(v-.5)+.378*v**6:-.37+1.50*(v-.5)-.116*sin(a*2))+.739*tail;
   const vein=cos(18*PI*(.5+(v-.5)*(.38+.62*u)));
   const y=.143*x+.192*sin(u*PI)+.21*sin(a)*u-.138*v*u+.011*scallop*u**3+.011*vein*u-.192*tail+.103*tail**2;
   xyz.push(x,y,z);uv.push(u,1-v);
   if(i&&j){const l=i*(nv+1)+j;ix.push(l-nv-2,l,l-1,l-nv-2,l-nv-1,l);}
  }
  const geo=new T.BufferGeometry();geos.add(geo);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  // Each wing lags the stroke at its trailing edge.
  const bent=geo.clone(),flex=bent.attributes.position;
  for(let i=0;i<flex.count;i++){
   const u=uv[i*2],v=1-uv[i*2+1];
   flex.setY(i,flex.getY(i)-u*u*(.17+.29*v));
   flex.setZ(i,flex.getZ(i)+.084*u*u*v);
   if(rear)flex.setY(i,flex.getY(i)-.282*ease((v-.662)*5.6)*u**3);
  }
  bent.computeVertexNormals();
  geo.morphAttributes.position=[flex];geo.morphAttributes.normal=[bent.attributes.normal];
  return {geo,material};
 });
 let mothShell;
 function mothBody(m,parts){
  if(!mothShell){
   const shell=group(m);
   silk(0x332044,0,0,0,.315,.32,.54);
   surface(72,32,(u,v)=>{
    const r=(.274-.18*u)*Math.sqrt(1-u*u+.0001)*(1-.058*cos(u*PI*12));
    return [r*cos(2*PI*v),-.02-.26*u+.06*sin(PI*u)+r*sin(2*PI*v),.2+u*.88];
   },(u,v)=>cos(u*PI*12)>.75?0x341741:cos(u*PI*12)>.52?0xb16993:0x57306b);
   silk(0x32203d,0,.047,-.483,.411,.384,.362);
   const neck=(u,a)=>[.417*cos(a),.417*sin(a),-.196+.075*cos(a*5)+.057*u];
   for(let k=0;k<2;k++)chain(k?0xe1a04f:0x6f3159,u=>neck(k,u*PI*2),k?.016:.032,42);
   for(let j=0;j<5;j++){
    const r=.237-j*.023,z=.331+j*.117;
    const y=-.02-.26*(z-.2)/.88+.06*sin(PI*(z-.2)/.88);
    chain(0xffb764,u=>[r*sin(1.96*(u-.5)),y+r*cos(1.96*(u-.5)),z-.044*sin(u*PI)],.008,12);
    O(0xffcd79,0,y+r+.013,z-.044,.028,.018,.035);
   }
   for(let i=0;i<780;i++){
    const a=rand()*2*PI,k=rand(),w=.35+.053*rand(),z=-.32+k*.217;
    const x=w*cos(a),y=w*sin(a),r=.011+.026*rand();
    const h=.072+.089*rand();
    const tone=[0x935da5,0xf6c6ea,0xad73bb,0xd68dba,0xb786ca][i%5];
    piece(tuft,tone,x,y+.026,z,r,h,r,0,PI/2-a,1.02);
   }
   for(let j=0;j<580;j++){
    const a=rand()*2*PI,b=rand()*.54+1.04;
    const x=cos(a)*sin(b),y=sin(a)*sin(b);
    piece(tuft,j%2?0x513069:0x402657,.41*x,.047+.378*y,-.483-.35*cos(b),.007,.041,.006,0,PI/2-a,.26);
   }
   for(const s of [-1,1]){
    chain(0xedc081,u=>[s*(.024+.277*u),.243+.06*u,-.813+.143*u*u],.005,18);
      const ant=u=>[s*(.132+.417*u+.058*sin(PI*u)),.337+.435*u+.197*sin(PI*u),-.593-.31*u];
    chain(0xe59988,ant,u=>.019-.011*u,22);
    silk(0xffbb6c,...ant(1),.031,.068,.036,s*.42);
    for(let i=1;i<=16;i++){
     const u=i/17,[x,y,z]=ant(u),r=.114*sin(u*PI);
     chain(0xee9eae,v=>[x+s*r*v,y-r*(.63*v-.43*v*v),z+.029*v],v=>.011-.01*v,5);
     chain(0xffc682,v=>[x-.54*r*s*v,y+r*(v+.153*sin(PI*v)),z-.022*v],v=>.008-.007*v,5);
    }
    silk(0x160c25,s*.17,.052,-.777,.129,.16,.062,0,-s*.36);
    chain(0xae654f,u=>{
     const a=PI*(u*1.24-.107);
     return [s*(.173+.121*cos(a)),.052+.149*sin(a),-.806+.042*cos(a)];
    },u=>.004+.011*sin(PI*u),21);
    for(let j=0;j<5;j++){
     const a=PI*(.48+.19*j);
     silk(j%2?0xb96896:0x774688,s*(.364+.062*cos(a)),.247-.127*j,-.258,.078,.156,.065,-s*(.77-.23*j));
    }
    for(let i=0;i<3;i++){
     const a=[s*.175,-.149,-.24+.218*i],b=[s*(.368+.018*i),-.293,a[2]+.071],c=[s*.339,-.494,a[2]+.205];
     filament(0x382044,a,b,.034);filament(0x704678,b,c,.019);O(0xd398af,...c,.023,.024,.033);
    }
   }
   cloth(shell);
   for(const s of [-1,1]){
    silk(0xff9134,s*.17,.052,-.795,.101,.132,.06,0,-s*.35);
    silk(0xffe184,s*.166,.055,-.818,.086,.115,.051,0,-s*.35);
    silk(0x36132c,s*.166,.059,-.856,.038,.069,.027);
    O(0xfffeed,s*.145,.106,-.879,.021,.025,.012);
    O(0xfff6d8,s*.211,.016,-.853,.011,.012,.01);
    for(let i=0;i<3;i++)O(0xef9981,s*(.242+.027*i),-.073+.016*i,-.771+.031*i,.011,.011,.012);
    glow(shell,s*.18,.057,-.84,.59,0xff9933,.34);
   }
   for(const s of [-1,1]){
    for(let i=1;i<=4;i++)O(0xffc479,s*i*.044,.24+.013*i,-.807+i*.019,.009,.009,.01);
    star(.263*s,.142,-.763,.025,0xffcd89);
   }
   star(0,.24,-.809,.077,0xffcf77);
   O(0xfff7cd,0,.243,-.831,.021,.021,.011);
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=.254+.048*j;
    O(0xe992b0,s*x,.092+.027*j,-.786+.039*j,.012,.022,.013,s*.27);
   }
   bake(shell,lit);
   mothShell=shell;
  }else m.add(mothShell.clone());
  for(const s of [-1,1])for(const rear of [false,true]){
   const pivot=group(m,s*.2,rear?.076:.14,rear?.202:-.193);
   const {geo,material}=wings[+rear];
   const wing=new T.Mesh(geo,material);wing.castShadow=true;wing.scale.x=s;pivot.add(wing);
   parts.push({s,rear,pivot,wing});
  }
 }
 const wallTrim=group(compact),backdrop=group(compact);noCast.add(backdrop);
 B(0x243660,0,10,7.6,38,26,.32);
 for(const s of [-1,1]){
  bake(backdrop);
  const panel=group(doors.find(d=>d.s===s).hinge,-s*2.28,0,.70);
  for(const k of [-1,1]){
   B(0xcc8755,k*1.8,0,0,.091,9.5,.11);
   B(0x552e4b,k*1.62,0,0,.059,8.94,.072);
   B(0xd09b6d,0,4.44*k,.012,3.29,.07,.086);
   F(gold,k*1.8,0,.041,.154,.27,.122);
   for(let i=0;i<15;i++)O(0xefad62,k*1.8,-4.3+i*.614,.073,.048,.048,.046);
  }
  for(let j=0;j<7;j++)B(0x8c4e50,(j-3)*.39,0,-.082,.031,8.6,.09);
  for(const y of [-2.75,2.75]){
   star(0,y,.051,.449,0xe79c63,.16);
   for(let j=0;j<16;j++)F(0xe9aa6e,.725*cos(j*PI/8),y+.725*sin(j*PI/8),.057,.045,.045,.051);
  }
  const walnut=0x66374b,brass=0xe6a365;
  for(const k of [-1,1]){
   const corner=(u,v)=>[k*(1.55-.77*u),v*(4.38-.74*u),.033];
   for(const v of [-1,1]){
    const p=u=>corner(u,v);
    chain(brass,p,.024,6);
    for(const side of [-1,1])chain(0xb97b52,u=>{
     const a=u*PI*2.25,r=.27*(1-u);
     return [k*(1.302+r*cos(a))-.179*side,v*(4.064+r*sin(a))+.179*k*v*side,.052];
    },.019,26);
   }
   for(let j=0;j<9;j++){
    const z=.082+.016*sin(j*2.4);
    chain(j%2?0x854955:0x6d414c,u=>[k*(.064+j*.172+.031*sin(8*u+j)+.011*sin(27*u+j*2)),u*8.66-4.33,-z],.013,28);
   }
  }
  for(const y of [-2.75,2.75]){
   for(let j=0;j<2;j++){
    const r=.641+j*.191;
    chain(brass,u=>[cos(2*PI*u)*r,y+sin(2*PI*u)*r,.035],.016,48);
   }
   for(let j=0;j<8;j++){
    const a=PI*j/4;
    filament(brass,[.821*cos(a),y+.821*sin(a),.042],[1.109*cos(a),y+1.109*sin(a),.042],.019);
    F(0xffce79,1.12*cos(a),y+1.12*sin(a),.046,.048,.1,.041,a-PI/2);
   }
  }
  for(const h of [-3.95,0,3.95]){
   C(0xb76f49,s*2.28,h,-.24,.123,.893,.123);
   for(const j of [-1,0,1])C(0xf1b364,s*2.28,h+j*.415,-.24,.14,.068,.14);
   soft(0xad7342,s*2.074,h,-.225,.392,.38,.119,.048);
  }
  for(let j=0;j<5;j++){
   const x=.51*cos(j*2.4),y=.72*sin(j*2.4);star(x,y,.021,.083+.017*j,0xffc774,j*.123);
  }
  const key=-s*1.53;
  silk(walnut,key,-.6,.153,.407,.657,.139);
  chain(brass,u=>[key+.365*cos(PI*2*u),-.6+.586*sin(PI*2*u),.238],.028,48);
  silk(0xe59c55,key,-.6,.382,.287,.293,.236);
  silk(0xffc86a,key,-.6,.487,.222,.226,.186);
  hoop(0xcd6d47,key,-.6,.521,.252,.033);
  hoop(0xffcd73,key,-.6,.545,.224,.022);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   O(0xffdb78,key+.186*cos(a),-.6+.186*sin(a),.607,.018,.018,.016);
  }
  star(key,-.6,.679,.115,0xffedb6);
  silk(0x2d1b30,key,-.99,.277,.06,.072,.047);
  B(0x2d1b30,key,-1.063,.278,.057,.121,.048);

  bake(panel);
  B(0x47577c,8.66*s,4.58,7.3,5.7,9.3,.33);
  for(let i=0;i<6;i++)B(0xb85e50,8.63*s,i*1.58+.13,7,5.76,.15,1.25);
  for(let i=0;i<53;i++){
   const h=.72+.51*abs(sin(i*3.89));
   const x=s*(6.16+i%11*.47),y=.22+h/2+Math.floor(i/11)*1.58;
   B(palette[i%5],x,y,6.85,.41,h,.89);
   for(const t of [-1,1])B(0xd29756,x,y+t*h*.354,6.396,.39,.034,.028);
   if(i%2===0)B(0xf6d593,x,y,6.396,.2,.112,.031);
  }
 }
 bake(backdrop);
 for(let i=0;i<92;i++){
  const x=-13.59,y=2.5+Math.floor(i/15)*1.68,z=-i%15*1.9+3;
  F(i%2?0x4b638a:0x384b79,x,y,z,.071,.2,.127);
 }
 for(let i=0;i<5;i++){
  const z=-3.7-i*3.63;
  B(0x41547a,-13.54,6.22,z,.11,10.3,.096);
  for(let k=0;k<7;k++)O(0xffbe74,-13.39,2.5+k*1.46,z,.053,.082,.081);
  for(let k=0;k<3;k++){
   const y=3.92+2.92*k;
   chain(0x575e85,u=>[-13.47,y+.431*cos(u*PI*2),z+.431*sin(u*PI*2)],.016,22);
   F(0xe2ae78,-13.42,y,z,.051,.299,.123);
   F(0xe2ae78,-13.42,y,z,.051,.123,.299);
  }
 }
 bake(wallTrim);
 const portal=glow(closet,0,4.71,.04,7.48,0x9950ff,.48);
 function doorway(t,opening){
  for(const {hinge,s} of doors)hinge.rotation.y=s*(.055+1.237*opening);
  threshold.material.opacity=opening*(.43+.073*sin(t*4.1));
 }
 doorway(0,0);
 const shineOnBed=glow(bed,-1,3.04,-.27,5.92,0xffc160,.16);
 for(let i=0;i<47;i++){
  const x=-4.94+i*.21;
  B(0xffcc86,x,1.32,.012,.119,.039,.037);

 }
 for(const s of [-1,1]){
  for(const y of [.29,1.04,2.05,2.65])C(0xcf8852,s*4.86,y,-.3,.353,.092,.353);
  O(0xffe6ac,4.86*s,3.154,.034,.102,.081,.068);
 }
 bake(bed);
 const actors=new Map(),skills=[];

 function dragon(m,parts,id){
  const green=id==='trex'?0x56bc96:0x96c960;
  if(id==='hatch')m.scale.setScalar(.61);
  const chest=group(m,0,.76,0);
  silk(green,0,.14,0,.652,.721,.661);
  silk(0xffe5a5,0,.11,.32,.51,.61,.43);
  for(let i=0;i<4;i++){
   const b=i*.265-.768;
   chain(0xd28d5a,u=>[.51*cos(b)*sin((u-.5)*1.76),.11+.61*sin(b),.32+.43*cos(b)*cos((u-.5)*1.76)],.008,14);
  }
  surface(36,24,(u,v)=>{
   const w=(1-u)*.386+.007;
   return [w*cos(v*PI*2),-.152+.459*u*u+w*sin(v*PI*2),-.292-u*1.34];
  },()=>green);
  for(let i=0;i<7;i++){
   const u=i/7;silk(0xe8803e,0,.192-.37*u+.45*u*u,-.44-1.22*u,.091,.17-.087*u,.132,0,0,-.35);
  }
  for(const s of [-1,1]){
   silk(green,.53*s,-.21,.056,.31,.416,.354);
   silk(green,.482*s,-.503,.292,.31,.21,.456);
   for(let i=0;i<3;i++)silk(0xffdc97,.48*s+(i-1)*.137,-.56,.676-.046*abs(i-1),.066,.067,.1);
   silk(green,.586*s,.172,.488,.159,.133,.305,0,-s*.41,-.31);
   for(let j=-1;j<=1;j++)O(0xfada93,s*(.456+.054*j),.225,.742+.021*j,.034,.055,.063);
   seam(u=>[s*(.53+.31*sin(PI*u)), -.21+.416*cos(PI*u),.056],16,.008,0xb7efbd);
  }
  for(const s of [-1,1]){
   const bib=(u,v)=>{
    const a=s*(.12+u*1.03);
    return [.718*sin(a),.398-.424*(1-u)*v,.044+.74*cos(a)-.04*v*v];
   };
   surface(21,8,bib,()=>0xc43840);
   seam(u=>bib(u,.891),13,.009,0xffdc7e);
   for(let j=0;j<4;j++)O(0xf78b61,...bib(.1+j*.13,.5),.018,.021,.016);
  }
  silk(0x9f2b40,0,.513,.045,.691,.163,.672);
  silk(0xe4423b,0,.566,.039,.701,.145,.692);
  seam(u=>[.694*sin(PI*(u-.5)),.509,.044+.692*cos(PI*(u-.5))],37,.01,0xffc177);
  silk(0xd03631,0,.279,.783,.153,.258,.071);
  silk(0xffbf55,0,.266,.869,.127,.132,.024);
  silk(0x903141,0,.266,.895,.103,.107,.015);
  star(0,.268,.919,.093);cloth(chest);
  if(id==='hatch'){
   surface(21,44,(u,v)=>{
    const a=v*2*PI,w=.77*Math.sqrt(.041+u*.959);
    return [w*sin(a),-.739+u*(.501+.088*cos(11*a)),w*cos(a)];
   },(u,v)=>u>.926?0xffbb79:sin(v*37+u*4)>.83&&u<.79?0x6bc8b6:white);
   cloth(chest);
  }
  const skull=group(chest,0,.86,.01),jaw=group(skull,0,-.34,.32);
  silk(green,0,.033,.081,.773,.692,.719);
  for(let i=0;i<6;i++){
   const a=.082-i*.395;
   silk(0xff9148,0,.027+.693*cos(a),.09+.72*sin(a),.117,.207-.012*i,.149,0,0,a);
  }
  for(const s of [-1,1]){
   const cheek=(a,b,d=0)=>[s*(.773+d)*sin(a)*cos(b),.033+(.692+d)*sin(b),.081+(.719+d)*cos(a)*cos(b)];
   seam(u=>cheek(.221+1.1*u,.988+.096*sin(u*PI),.006),11,.007,0xa0e6b9);
   bead(...cheek(.713,.332,.014),.137);
   chain(0x196956,u=>cheek(.559+.301*u,.634+.049*sin(PI*u),.012),.018,13);
   silk(0xff9381,...cheek(1.04,.012,.004),.135,.078,.027,.05,s*1.04);
   for(let j=0;j<3;j++)O(0xffe5a8,...cheek(.93+j*.093,.027,.031),.013,.013,.013);
   for(let i=0;i<5;i++)O(0xb5df81,...cheek(1.41+.13*i,.187+.157*sin(2*i),-.014),.059,.055,.063);
   seam(u=>cheek(1.78,.484+u*.951,.006),12,.009,0xd1e894);
  }
  const nose=(a,b,d=0)=>[.696*sin(a)*cos(b),-.123+(.324+d)*sin(b),.692+(.602+d)*cos(a)*cos(b)];
  surface(36,56,(u,v)=>nose(v*2*PI,(u-.5)*3.14),u=>u<.225?0x23766e:0x64cba0);
  seam(u=>nose((u-.5)*PI,-.65,.006),41,.01,0xffedb5);
  for(const s of [-1,1]){
   silk(0x206656,...nose(.39*s,.377,.003),.061,.047,.022,0,s*.37,-.56);
   for(let i=0;i<4;i++)O(0xa1e1a7,...nose(s*(.47+i*.111),.737+.072*sin(i*2),.004),.02,.02,.02);
   for(let j=0;j<3;j++){
    const a=.36+.384*j;
    surface(14,18,(u,v)=>{
     const r=.072*Math.sqrt(1-u*u+.0001);
     return [s*.56*sin(a)+r*cos(2*PI*v),-.276-.208*u,.701+.486*cos(a)+r*sin(2*PI*v)-.032*u*u];
    },()=>0xffeaba);
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)O(0xfbe496,s*(.267+.062*j),.467-.038*j,.607,.018,.022,.019);
   silk(0x9cd793,s*.69,.386,-.079,.126,.191,.09,-s*.57);
  }
  if(id==='hatch'){
   silk(white,0,.643,.138,.47,.204,.464);rim(0x6ec9a0,0,.611,.138,.456,.034);
  }
  silk(0x812844,0,-.361,.694,.616,.088,.511);cloth(skull);
  silk(0xffda8a,0,-.156,.369,.611,.164,.586);
  silk(0x97344c,0,-.067,.42,.513,.05,.495);
  silk(0xf87073,0,-.056,.594,.37,.057,.295);cloth(jaw);
  parts.push({chest,skull,jaw});
 }
 function postman(m,parts){
  const coat=(a,u,d=0)=>[(.404-.096*u+d)*sin(a),.185+.969*u,(.32-.084*u+d)*cos(a)];
  surface(19,44,(u,v)=>coat(2*PI*v,u),u=>u<.054?0x94516b:0x322245);
  silk(0x2d1c43,0,1.493,0,.494,.52,.45);
  silk(0x15132d,0,1.425,.137,.449,.411,.36);
  for(const s of [-1,1]){
   const cuff=s>0?.79:.535;
   silk(0x41294e,s*.426,s>0?.917:.765,.028,.144,s>0?.265:.408,.166,s*.31,0,-.22);
   if(s<0)silk(0x1a152f,-.508,.404,.077,.113,.126,.144);
   silk(0xc3834c,s*.499,cuff,.086,.136,.046,.167);
   seam(u=>[s*.499+.139*cos(PI*2*u),cuff+.041,.086+.166*sin(PI*2*u)],23,.005,0xffce78);
   silk(0x795078,s*.38,1.064,.032,.183,.065,.183,s*.24);
   O(0xffbe69,s*.408,1.087,.174,.037,.022,.028);
   silk(0x874057,s*.198,1.045,.233,.211,.09,.083,s*.71);
   seam(u=>coat(s*(.7+2.4*u),.095,.004),18,.005,0xe4a573);
   chain(0xb48356,u=>coat(s*(.841-.679*u),1-.561*u,.012),.016,18);
  }
  for(let i=0;i<3;i++)O(gold,0,.446+.158*i,.321-.011*i,.039,.04,.028);
  for(const s of [-1,1]){
   surface(8,8,(u,v)=>coat(s*(.52+v*.693),.186+.173*u+.032*sin(PI*v),.018+.017*sin(PI*v)),u=>u>.72?0x855173:0x56325c);
   seam(u=>coat(s*(.52+.693*u),.31+.032*sin(PI*u),.042),8,.004,0xffbf6a);
   O(gold,s*.306,.467,.226,.022,.025,.019);
   chain(0xc07b4f,u=>coat(s*(.394+.211*u),.94-.376*u,.028),.032,13);
  }
  chain(0x985043,u=>coat(-.81+1.473*u,.378+.551*u,.022),.05,22);
  chain(0xe09e69,u=>coat(-.81+1.473*u,.348+.551*u,.067),.006,22);
  soft(0xffdb8a,-.043,.804,.364,.126,.101,.033,.014,.16);
  soft(0xa24742,-.044,.807,.379,.082,.06,.014,.006,.16);
  silk(0xd34f51,0,1.042,.33,.113,.088,.093);
  silk(0x3c254c,0,1.879,.017,.692,.068,.594);
  const crown=(u,a)=>[(.388+.052*u)*cos(a),1.9+.408*u,(.359+.036*u)*sin(a)];
  surface(26,56,(u,v)=>crown(u,2*PI*v),u=>u<.09?0xffac55:u<.36?0xb04658:0x382343);
  silk(0x492c55,0,2.308,0,.445,.057,.403);
  soft(0x8c4658,0,2.064,.391,.277,.165,.027,.013);
  soft(0xffdc93,0,2.066,.411,.224,.137,.019,.009);
  for(const s of [-1,1]){
   filament(0x8e4752,[0,2.047,.425],[s*.115,2.129,.425],.007);
   for(let i=0;i<2;i++)silk(gold,s*(.159+.042*i),2.073+.039*i,.36-.016*i,.073,.016,.017,.256*s);
  }
  O(red,0,2.049,.43,.031,.032,.019);
  for(const y of [1.944,2.041,2.302])chain(0xd79d64,u=>crown((y-1.9)/.408,u*PI*2),.009,54);
  chain(0x966384,u=>[.69*cos(2*PI*u),1.881,.017+.594*sin(2*PI*u)],.01,64);
  const plume=u=>[.319+.346*u-.107*sin(PI*u),1.998+.481*u,.232+.061*sin(u*PI)];
  for(const side of [-1,1]){
   surface(40,5,(u,v)=>{
    const [x,y,z]=plume(u),w=v*side*.098*sin(PI*u)**.74;
    return [x+w,y-.39*w+.051*v*sin(u*PI),z-.036*v];
   },(u,v)=>u<.14?0xbd5150:v>.81?0xffda8c:side>0?0xf7a553:0xd95754);
   for(let j=1;j<14;j++){
    const u=j/15,[x,y,z]=plume(u),w=side*.098*sin(PI*u)**.74;
    filament(0xffcf88,[x,y,z+.004],[x+w,y-.39*w+.051*sin(PI*u),z-.031],.003);
   }
  }
  chain(gold,plume,.009,24);
  for(const side of [-1,1]){
   chain(0xf3ae65,u=>[side*(.348+.107*sin(u*PI)),1.49+.072*sin(u*PI),.419-.44*u],.009,22);
   O(gold,side*.445,1.529,.159,.021,.028,.028);
  }
  for(const s of [-1,1]){
   seam(u=>coat(s*(1.18+.54*u),.2+.035*sin(PI*u),.012),7,.006,0xffbc73);
   chain(0x79486d,u=>coat(s*1.77,.085+.808*u,.006),.014,14);
  }
  cloth(m);
  const bag=group(m,.539,.69,.146);parts.bag=bag;
  const leather=group(bag,-.539,-.69,-.146);
  silk(0x211a34,.539,.69,.146,.121,.109,.118);
  B(0xffe5ac,.712,.615,.133,.428,.191,.029,-.081);
  soft(0x763f46,.721,.422,.175,.608,.46,.247,.053);

  for(const x of [.525,.91])B(0x572843,x,.418,.347,.051,.443,.034);
  seam(u=>[.442+.554*u,.366,.341],12,.005,0xffdb8d);
  chain(0xa46644,u=>[.502+.312*u,.617+.128*sin(PI*u),.113],.028,18);

  for(const s of [-1,1]){
   chain(0xe9a05d,u=>[.721+.297*s,.213+.383*u,.175+.102*sin(PI*u)],.009,14);
   O(gold,.721+.253*s,.249,.304,.024,.024,.019);
  }
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    O(0xffc776,.721+.053*cos(a)+.227*side,.294+.053*sin(a),.307,.006,.006,.004);
   }
   seam(u=>[.721+side*.297,.231+.361*u,.229],11,.004,0xffc492);
  }
  soft(0x482841,.721,.235,.307,.572,.064,.025,.011);
  seam(u=>[.456+.523*u,.243,.321],15,.004,0xffca77);
  cloth(leather);
  for(const s of [-1,1]){
   seam(u=>coat(s*.52,.12+.338*u,.012),9,.005,0xe7a36e);
  }
  for(let i=0;i<19;i++){
   const u=i/18;
   O(gold,.336+.115*sin(u*PI),1.411-.812*u,.428-.231*u,.011,.013,.012);
  }
  for(const s of [-1,1]){
   const lens=u=>[s*.194+.161*cos(u*PI*2),1.504+.18*sin(u*PI*2),.482-s*.064*cos(u*PI*2)];
   chain(0xe49857,lens,.014,32);
  }
  filament(gold,[-.036,1.52,.544],[.036,1.52,.544],.011);
 }
 function whale(m,parts){
  const skin=(a,b,d=0)=>{
   const z=cos(b)*cos(a),tail=max(0,-z);
   return [(.872+d)*cos(b)*sin(a)*(1-.53*tail**2),1+(.813+d)*sin(b)*(1-.69*tail**3)+.34*tail**5,(1.18+d+.35*tail**3)*z];
  };
  surface(66,88,(u,v)=>skin(v*2*PI,(u-.5)*3.14),(u,v)=>{
   const b=(u-.5)*PI,band=b+.18-.06*cos(v*4*PI);
   if(band<-.075)return 0xffebc7;
   if(band<0)return 0x92e1dc;
   return new T.Color(0x52d4df).lerp(new T.Color(0x2164a9),u);
  });
  for(let j=-6;j<=6;j++)chain(0xe5b585,u=>skin(j*.213,-.31-1.09*u,.005),.007,15);
  chain(0x214469,u=>skin((u-.5)*.827,-.125+.082*(2*u-1)**2,.012),.016,24);
  for(const s of [-1,1]){
   bead(...skin(.635*s,.15,.013),.105);
   silk(0xf39788,...skin(.79*s,-.034,.001),.111,.062,.021,0,s*.975);
   for(let j=0;j<3;j++)O(0xffe3ac,...skin((.73+.059*j)*s,-.023,.023),.009,.011,.01);
   seam(u=>skin(s*(.38+u*2.2),-.191+.06*cos((.38+u*2.2)*2),.012),31,.007,0x307b9c);
   for(let j=0;j<12;j++){
    const a=.94+.09*j,b=.436+.123*sin(j*.65),r=.022+.017*cos(j*1.91);
    O(0xc2fcf1,...skin(s*a,b,.001),r*.54,r,r,0,s*(a-1.57),.13);
    if(j%3===1)O(0x84ebf0,...skin(s*a,b+.141,.004),.021,.02,.021);
   }
   chain(0x174675,u=>skin(s*(.49+.2*u),.36+.033*sin(u*PI),.008),.012,9);
  }
  seam(u=>skin(0,.436+u*.961,.005),13,.007,0x94eeed);
  cloth(m);
  const hat=group(m,-.227,1.622,.486);hat.rotation.set(.41,-.18,.31);
  silk(0x204879,0,.035,.052,.369,.047,.354);
  silk(0xffedc7,0,.173,0,.354,.191,.322);
  C(0x25567e,0,.108,0,.353,.109,.333);
  for(const y of [.069,.149])chain(gold,u=>[.354*cos(PI*2*u),y,.335*sin(PI*2*u)],.008,32);
  for(const side of [-1,1])chain(0xc58a5d,u=>[side*.341*cos(u*PI*.5),.148+.211*sin(u*PI*.5),0],.005,15);
  O(gold,0,.363,0,.041,.024,.041);
  silk(0xd6a34c,0,.158,.329,.092,.091,.021);
  silk(0x124576,0,.158,.349,.077,.076,.017);star(0,.158,.371,.064);
  cloth(hat);
  for(let i=0;i<2;i++){
   const r=.106+i*.045;
   chain(i?0x75dce3:0x194d7a,u=>[r*sin(2*PI*u),1.81-.018*i,r*cos(2*PI*u)],.021,32);
  }
  for(const s of [-1,1]){
   chain(0xffdf92,u=>skin(s*(.955+.977*u),.643+.088*sin(PI*u*3),.012),.007,24);
   for(const u of [0,.211,.498,.839,1])O(0xffdf92,...skin(s*(.955+.977*u),.643+.088*sin(PI*u*3),.013),.026,.026,.026);
  }
  O(0x17375f,0,1.809,0,.095,.006,.095);cloth(m);
  const tail=group(m,0,1.278,-1.32);parts.push({tail});
  for(const s of [-1,1]){
   const fin=group(m,s*.743,.839,.138);parts.push({fin,s});
   for(const dorsal of [true,false]){
    const edge=(u,a)=>{
     const w=Math.sqrt(.0001+sin(PI*u))*(dorsal?.287:.327);
     return [s*u*(dorsal?.812:.769),u*(dorsal?.433:-.35)+.38*w*cos(a)+.086*sin(u*PI),w*sin(a)-u*(dorsal?.426:.56)+.072*sin(2*PI*u)];
    };
    surface(32,26,(u,v)=>edge(u,2*PI*v),(u,v)=>cos(v*PI*2)<-.28?0x99e8e4:u>.94?0x87dddd:0x328fc4);
    seam(u=>edge(.12+.76*u,1.1),12,.009,0xc3ffff);cloth(dorsal?tail:fin);
   }
  }
 }
 function egg(m){
  const shell=(a,b,d=0)=>{
   const w=(.742+d)*cos(b)*(1-.177*sin(b));
   return [w*sin(a),.966+(.944+d)*sin(b),w*cos(a)];
  };
  surface(60,72,(u,v)=>shell(v*PI*2,(u-.5)*3.14),u=>new T.Color(0xffb678).lerp(new T.Color(0xfff3cf),ease(u*1.24)));
  for(let i=0;i<19;i++){
   const a=i*2.4,b=-.594+i*.101,r=.106+.129*(.5+.5*sin(i*7.77));
   const patch=(t,v)=>shell(a+cos(v)*t*r/cos(b),b+sin(v)*t*r*.89,.005);
   surface(5,24,(u,v)=>patch(u,2*PI*v),u=>u>.91?0x298d83:i%3?0x61c5a1:0x59a6ab);
   seam(u=>patch(.77,u*PI*2),10,.005,0xffefc9);
  }
  const crack=u=>shell((u-.5)*1.24,.35+.091*cos(7*PI*u),.013);
  chain(0x8b584b,crack,.012,21);
  for(let j=0;j<4;j++){
   const x=.29*j-.49;
   O(0xffcd78,...shell(x,.823,.011),.039,.042,.033);
  }
  for(let i=0;i<80;i++){
   const r=.005+.012*rand();O(0xd58958,...shell(rand()*PI*2,rand()*2.1-.75,.004),r,r,r);
  }
  for(let j=0;j<3;j++)chain([0x9b583c,0xc78a49,0xeeb970][j],u=>{
   const a=u*PI*2,r=.642+.038*cos(14*a+j*2.1);
   return [r*sin(a),.13+j*.067+.055*sin(14*a+j*2.1),r*cos(a)];
  },.062,144);
  for(let i=0;i<18;i++){
   const a=i*PI/9,r=.59+.076*sin(i*2.91);
   const leaf=(u,v)=>{
    const w=.128*sin(u*PI)*sin(v),l=r+.431*u;
    return [sin(a)*l+w*cos(a),.085+.27*u*u+.051*sin(u*PI)*cos(v),cos(a)*l-w*sin(a)];
   };
   surface(14,12,(u,v)=>leaf(u,2*PI*v),()=>i%2?0x7aba85:0xa4c655);
   chain(0xffe68c,u=>leaf(u*.91,0),.006,8);
  }
  cloth(m);
 }
 function moon(m){
  const arc=(u,v)=>{
   const a=1.028+4.284*u,w=sin(PI*u)**.87+.0001;
   const r=1.1-.348*w+.407*w*cos(v);
   return [r*cos(a),1.45+r*sin(a),.346*w*sin(v)];
  };
  surface(72,40,(u,v)=>arc(u,v*PI*2),(u,v)=>new T.Color(0xff9831).lerp(new T.Color(0xffec83),.5+.47*sin(2*PI*v)));
  chain(0xffe78f,u=>arc(u,0),.014,68);
  seam(u=>arc(.055+.89*u,.56),55,.011,0xffefa9);

  for(const s of [-1,1]){
   chain(0x733c44,u=>arc(.446+.031*sin(u*PI),1.69+s*.42+u*.41-.205),.017,12);
   silk(0xff9561,...arc(.518,1.63+s*.635),.059,.059,.067);
  }
  chain(0x933944,u=>arc(.531+.011*sin(u*PI),1.63+.229*(u-.5)),.009,9);
  for(let i=0;i<29;i++){
   const a=.12+.78*rand(),r=.011+rand()*.016;O(0xffefad,...arc(a,.85+rand()*.25),r,r,r);
  }
  C(0x813759,0,.145,0,.65,.21,.65);C(0xf4a24c,0,.237,0,.66,.068,.66);cloth(m);
  for(let i=0;i<22;i++){
   const a=i*PI/11;O(0xffef93,.65*cos(a),.145,.65*sin(a),.036,.036,.036);
  }
  for(let j=0;j<3;j++){
   const x=.139+.149*j,y=2.248-.146*j;
   chain(0xffd788,u=>[x+.046*sin(u*PI),y+.124*u,.027],.007,6);
   star(x,y,.044,.064,white);
  }
  star(.272,1.206,.166,.422,0xfff5af,.18);
  for(let j=0;j<3;j++)star(.65+.166*sin(j*2),1.65+j*.31,.089,.071+.022*j,0xffdf86,.31);
  bake(m,lit);glow(m,0,1.4,0,5.5,0xffc548,.45);glow(m,.27,1.2,.3,1.55,0xffc347,.89);
 }
 function soft(c,x,y,z,w,h,d,r,angle=0){
  rounded(x,y,z,w,h,d,r,angle,c);
 }
 function hoop(c,x,y,z,r,t,ry=0){
  chain(c,u=>[x+r*cos(2*PI*u)*cos(ry),y+r*sin(2*PI*u),z-r*cos(2*PI*u)*sin(ry)],t,32);
 }
 function rim(c,x,y,z,r,t){
  chain(c,u=>[x+r*cos(2*PI*u),y,z+r*sin(2*PI*u)],t,36);
 }
 function smile(x,y,z,r,c=0x612f49){
  chain(c,u=>[x+r*(2*u-1),y-.44*r*sin(PI*u),z-.086*r*cos(2*PI*u)],r*.114,14);
 }
 function pipedHeart(x,y,z,r,c){
  for(const s of [-1,1])O(c,x+s*.37*r,y,z,r*.51,r*.85,r*.245,-s*.65);
 }
 function makeToy(id,m,parts){
  if(id==='cat'){
   const ginger=0xf2903b;
   silk(ginger,0,.712,0,.589,.649,.502);silk(white,0,.681,.305,.422,.502,.276);
   silk(ginger,0,1.497,.031,.789,.676,.635);
   for(const s of [-1,1]){
    surface(21,32,(u,v)=>{
     const a=v*2*PI,r=.312*(1-u**1.34)+.002;
     return [s*(.45+.211*u)+r*cos(a),1.781+.617*u,.034+r*.697*sin(a)-.099*u];
    },(u,v)=>sin(v*PI*2)>.66&&u>.24&&u<.83?0xf48170:ginger);
    silk(white,s*.184,1.345,.594,.262,.192,.129);
    bead(.338*s,1.591,.592,.118);
    O(0xffab89,s*.529,1.394,.493,.099,.066,.031,0,s*.781);
    for(let i=0;i<3;i++){
     const a=[s*.371,1.33+.046*i,.636];
     filament(0xffedd2,a,[s*.881,1.232+i*.135,.623],.009);
    }
    smile(s*.079,1.326,.728,.079);
    for(let i=0;i<2;i++)silk(0xc05427,s*.676,1.413+i*.199,.313,.19,.044,.043,s*.1,s*1.058);
    silk(ginger,s*.381,.21,.196,.259,.221,.372);
    silk(white,s*.382,.187,.391,.254,.173,.241);
    for(const k of [-1,1])O(0xe7ab86,s*.38+.063*k,.184,.623,.011,.057,.01);
   }
   for(let j=-1;j<=1;j++)silk(0xb94e24,.134*j,1.986,.424,.038,.134,.05,j*.13,0,-.79);
   silk(0x793749,0,1.423,.716,.077,.051,.041);
   silk(0xbb3844,0,.992,.011,.585,.135,.539);silk(gold,0,.904,.585,.138,.14,.089);
   O(ink,0,.886,.676,.022,.026,.01);cloth(m);
   const paw=group(m,.507,.92,.203);
   silk(ginger,0,-.126,.121,.158,.27,.166,0,0,-.45);silk(white,0,-.301,.304,.183,.18,.159);
   O(0xff9779,0,-.303,.453,.079,.061,.016);
   for(let i=-1;i<=1;i++)O(0xf8937b,.075*i,-.233-.048*abs(i),.445-.025*abs(i),.022,.025,.014);
   cloth(paw);silk(ginger,-.535,.758,.262,.176,.281,.157,.16);silk(white,-.543,.562,.33,.17,.152,.155);cloth(m);
   const tail=group(m,-.322,.367,-.254);
   surface(56,18,(u,v)=>{
    const a=u*PI*.89,b=v*2*PI,r=.129-.036*u;
    return [-.662*sin(a)+r*sin(a)*cos(b),.48-.48*cos(a)-r*cos(a)*cos(b),-.118+r*sin(b)];
   },u=>u>.87?white:Math.floor(u*9)%2?0xd35324:ginger);
   O(white,-.224,.931,-.118,.094,.1,.094);cloth(tail);
   parts.motion=(t,h)=>{paw.rotation.x=-.14-.235*sin(t*3)-1.54*h;tail.rotation.y=.41*sin(3.5*t);};
  }else if(id==='capybara'){
   const cocoa=0xbe814e;
   silk(cocoa,0,.72,-.066,.693,.716,.803);
   silk(cocoa,0,1.368,.129,.753,.692,.701);
   silk(0x804432,0,1.233,.68,.511,.38,.354);
   for(const s of [-1,1]){
    silk(cocoa,s*.496,1.859,-.063,.184,.206,.145,-s*.342);
    O(0x583034,s*.508,1.875,.031,.111,.121,.063);
    chain(0x311c2b,u=>[s*(.355+.215*u),1.545-.035*sin(u*PI),.73-.163*u],.022,12);
    silk(0x3f2230,s*.129,1.371,.994,.044,.055,.021,s*.56);
    silk(0xee926a,s*.592,1.392,.539,.109,.061,.031,0,s*.88);
    silk(0x683535,s*.408,.225,.381,.213,.181,.28);
    silk(cocoa,s*.517,.703,.291,.16,.306,.185,s*.47);
    for(let j=-1;j<2;j++)O(0x381e30,s*.41+j*.094,.159,.603,.044,.046,.071);
   }
   chain(0x402131,u=>[(u-.5)*.469,1.136+.045*abs(sin(PI*(u-.5))),1.016-.139*abs(u-.5)],.012,18);
   silk(0x81b8a2,0,.903,.026,.705,.129,.691);star(.277,.866,.679,.099);cloth(m);
   const citrus=group(m,0,2.018,.017);
   for(let i=0;i<10;i++)silk(0xff8a1d,.08*cos(i*.628),.148,.08*sin(i*.628),.179,.178,.174);
   C(wood,0,.341,0,.023,.096,.022);silk(0x559251,.104,.386,0,.164,.047,.071,.38);cloth(citrus);
   parts.motion=t=>{citrus.rotation.z=.12*sin(t*2.1);m.rotation.x=.053*sin(t*2);};
  }else if(id==='nailong'){
   C(0x368fa3,0,.192,0,.768,.127,.768);rim(0xe14247,0,.258,0,.749,.066);
   for(let j=0;j<6;j++)C(blue,.65*cos(j*PI/3),.08,.65*sin(j*PI/3),.068,.16,.068);
   cloth(m);
   const spring=group(m,0,.256,0);
   silk(0xf6ae38,0,.738,0,.733,.749,.634);
   silk(0xffedbb,0,.642,.362,.604,.56,.465);
   chain(0xe58c43,u=>[.343*u*sin(4*PI*u),.642+.343*u*cos(4*PI*u),.836-.104*u*u],.019,61);
   silk(0xffc047,0,1.49,.003,.662,.59,.637);
   silk(0xffe195,0,1.349,.519,.458,.225,.265);
   for(const s of [-1,1]){
    bead(s*.313,1.597,.554,.087);
    O(0xa45837,.126*s,1.411,.767,.032,.042,.022);
    silk(0x3eaa9b,s*.371,1.951,0,.122,.278,.104,-s*.522);
    O(0xff9774,.444*s,1.402,.452,.101,.045,.048);
    silk(0xf8ac30,s*.709,.839,0,.219,.14,.302,-s*.66);
    silk(0xffba3c,s*.472,.213,.256,.218,.18,.316);
   }
   smile(0,1.29,.778,.17);cloth(spring);
   parts.motion=(t,h)=>{const b=abs(sin(t*3.8));spring.position.y=.25+.211*b+.32*h;spring.scale.set(1.08-.08*b,.91+.09*b,1+.22*h);};
  }else if(id==='rocket'){
   const kraft=0xd89b5f;
   surface(18,32,(u,v)=>[.52*cos(v*2*PI),.248+1.386*u,.52*sin(v*2*PI)],(u,v)=>u<.087||u>.921?0x984433:v>.45&&v<.536?0xf7d295:kraft);
   for(let i=0;i<8;i++){
    const a=PI*i/4;
    filament(0xad653d,[.52*sin(a),.34,.52*cos(a)],[.52*sin(a),1.514,.52*cos(a)],.007);
   }
   for(const s of [-1,1]){
    silk(0xd43244,s*.531,.41,0,.196,.489,.137,s*.413);
    O(gold,s*.66,.246,.113,.062,.065,.031);
   }
   piece(spire,0xcb3f47,0,1.972,0,.571,.792,.571);
   for(let i=0;i<12;i++){
    const a=PI*i/6;
    O(gold,.529*cos(a),.395,.529*sin(a),.023,.022,.024);
    O(0xffdb8c,.529*cos(a),1.49,.529*sin(a),.021,.022,.021);
   }
   rim(0xdd904e,0,.41,0,.517,.017);rim(0xf2be69,0,1.459,0,.517,.017);
   for(const h of [1.6,1.78])rim(white,0,h,0,.57-(h-1.6)*.723,.021);
   O(gold,0,2.342,0,.073,.077,.071);
   C(ink,0,.201,0,.379,.184,.379);rim(0xeca448,0,.159,0,.388,.039);
   silk(0x255780,0,1.109,.489,.306,.309,.084);
   hoop(0xffd881,0,1.109,.536,.286,.043);
   for(let i=0;i<8;i++)O(0x854438,.286*sin(i*PI/4),1.109+.286*cos(i*PI/4),.58,.018,.019,.01);
   silk(0x8edff0,-.068,1.178,.565,.142,.043,.015,.64);
   star(0,.583,.537,.147,0xffe4a3);cloth(m);
   const flame=group(m,0,.192,0);
   for(const j of [-1,0,1])piece(cone,j?0xff9233:0xffda77,.142*j,-.168,0,.118,j?.388:.58,.122,PI);
   bake(flame,lit);parts.motion=(t,h)=>{flame.scale.y=.37+.17*sin(18*t)+1.81*h;m.position.y+=.128+.06*sin(t*4)+.39*h;};
  }else if(id==='pillow'){
   const pad=(u,v)=>{
    const x=2*u-1,y=2*v-1;
    return [.938*x*(.938+.095*y*y),1.004+.849*y*(.902+.143*x*x),.084+.371*(1-x*x)*(1-y*y)];
   };
   for(const s of [-1,1])surface(37,36,(u,v)=>{const p=pad(u,v);p[2]*=s;return p;},(u,v)=>min(u,v,1-u,1-v)<.103?0x899ce1:0xbccbeb);
   for(const k of [0,1]){
    for(const edge of [u=>pad(k,u),u=>pad(u,k)]){
     chain(0xffc49c,u=>{const p=edge(u);p[2]=0;return p;},.099,28);
     seam(edge,20,.011,white);
    }
   }
   for(const s of [-1,1]){
    chain(0x465187,u=>pad(.5+s*(.111+.146*u),.511-.03*sin(PI*u)),.018,12);
    O(0xe289a5,...pad(.5+s*.23,.416),.092,.052,.021,0,s*.37);
   }
   smile(0,.897,.459,.08);star(0,1.41,.372,.177,gold);
   seam(u=>pad(.5+.348*cos(u*2*PI),.5+.351*sin(u*2*PI)),48,.01,0xfffbdb);
   cloth(m);parts.motion=(t,h)=>{m.rotation.x=.06+.49*h;m.scale.z=1+.24*h;};
  }else if(id==='cloud'){
   for(let i=-2;i<=2;i++){
    const k=abs(i);
    silk([0xffdaea,0xf69cbe,0xffb7c2][k],i*.371,1.29-.11*k,.018,.546-.078*k,.658-.159*k,.536-.067*k);
   }
   silk(0xffc8d6,0,1.075,.015,.948,.376,.488);
   for(const s of [-1,1]){
    bead(.271*s,1.207,.493,.061);O(0xed6084,.398*s,1.114,.464,.076,.042,.027);
   }
   smile(0,1.107,.528,.088);star(.488,1.604,.343,.134,white);
   for(let j=0;j<21;j++)O([gold,white,sky][j%3],.368*sin(j*3.81),1.659+.149*cos(j*1.78),.29+.129*sin(j),.017,.052,.021,j);
   cloth(m);
   for(let j=0;j<5;j++){
    const drop=group(m,(j-2)*.343,.55,.159*sin(j));parts.push(drop);
    silk(j%2?0xffce74:0xe76ba6,0,0,0,.074,.123,.074);O(white,-.016,.036,.061,.014,.022,.014);cloth(drop);
   }
   parts.motion=t=>{m.position.y+=.084*sin(t*2.28);parts.forEach((d,j)=>d.position.y=.68-.63*((t*.61+j*.41)%1));};
  }
  else if(id==='jar'){
   const vessel=(a,u)=>{
    const r=.524+.112*sin(PI*u)-.122*ease((u-.78)*6);
    return [r*cos(a),.164+1.526*u,r*sin(a)];
   };
   surface(18,44,(u,v)=>vessel(v*PI*2,u),()=>0x62e6e4);
   const glassMat=new T.MeshLambertMaterial({color:0x7ed9e9,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
   glassMat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float f=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
     float sheen=pow(max(.0,dot(normal,normalize(vec3(-.51,.31,.81)))),38.);
     outgoingLight+=vec3(.3,.67,.95)*pow(f,1.6)+sheen*vec3(.65,.76,.77);
     diffuseColor.a=.093+.56*pow(f,2.)+.37*sheen;
     #include <opaque_fragment>
    `);
   };
   mats.add(glassMat);bake(m,glassMat).castShadow=false;
   for(const h of [1.732,1.873])rim(0xffbf62,0,h,0,.456,.013);
   for(let i=0;i<24;i++){
    const a=i*PI/12;
    filament(0xa75c3c,[.45*cos(a),1.757,.45*sin(a)],[.45*cos(a),1.866,.45*sin(a)],.009);
   }
   for(const y of [.118,.203,1.632,1.717])rim(0x80dddb,0,y,0,y<1?.531:.416,.036);
   C(0x377f92,0,.081,0,.555,.093,.555);
   C(0xd48643,0,1.814,0,.452,.22,.452);
   rim(0x9d4b3e,0,1.789,0,.462,.035);
   for(const s of [-1,1])chain(0xffefd5,u=>vessel(1.57+s*.977,.264+u*.456),.014,23);
   chain(0xfdbf60,u=>[.52*cos(PI*u),1.71+.701*sin(PI*u),-.061],.022,32);
   pipedHeart(0,1.708,.473,.152,red);cloth(m);
   for(let i=0;i<6;i++){
    const bug=group(m);parts.push(bug);
    O(0x442539,0,.064,0,.043,.044,.046);
    for(const s of [-1,1]){
     O(0xd9fff3,s*.063,.026,0,.034,.083,.012,-s*.79);
     O(white,s*.019,.077,.043,.009,.009,.007);
    }
    for(const j of [-1,0,1])O(j?0xffc442:0x47223c,0,-.017+.041*j,0,.054-.009*abs(j),.039,.053-.009*abs(j));
    bake(bug,lit);glow(bug,0,0,0,.69,0xffce48,.51);
    bug.position.set(.346*sin(i*2.4),.398+i*.203,.384*cos(i*2.4));
   }
   parts.motion=(t,h,o)=>parts.forEach((bug,j)=>{
    const a=t*(.69+j*.09)+j*2.4;bug.position.set(.352*sin(a),.382+j*.199+.117*sin(4*a),.348*cos(a));bug.rotation.z=.36*sin(a*3);bug.visible=!o.dark;
   });
  }else if(id==='torch'){
   const tube=group(m,0,.956,0);
   for(const s of [-1,1]){
    soft(blue,s*.391,.35,0,.142,.623,.66,.046);
    hoop(0xf5b74e,s*.487,.724,0,.129,.031,PI/2);
   }
   C(0x204571,0,.183,0,.659,.245,.659);rim(gold,0,.259,0,.666,.019);cloth(m);
   C(0xc83c34,0,0,-.196,.357,1.336,.357,0,0,PI/2);
   for(let j=0;j<8;j++)hoop(0x973541,0,0,-.781+j*.089,.359,.024);
   C(ink,0,0,-.883,.393,.184,.393,0,0,PI/2);
   soft(ink,0,.36,-.271,.178,.131,.395,.056);soft(gold,0,.439,-.194,.142,.044,.194,.019);
   surface(15,44,(u,v)=>[(.358+.29*u)*cos(v*PI*2),(.358+.29*u)*sin(v*PI*2),.203+.526*u],u=>u<.16?gold:0xba3b41);
   hoop(ink,0,0,.697,.594,.096);hoop(gold,0,0,.791,.578,.045);
   silk(0xffdc72,0,0,.752,.535,.533,.084);cloth(tube);
   const glowBulb=glow(tube,0,0,.914,2.12,0xffcb5f,.82);
   silk(0xfff9d5,0,0,.792,.384,.384,.082);bake(tube,lit);
   parts.motion=(t,h,o)=>{tube.rotation.x=-.187-.109*sin(t*1.3);glowBulb.material.opacity=o.beamOn&&!o.dark?.94:.09;};
   parts.tip=tube;
  }else if(id==='wand'){
   soft(0x197982,0,.117,0,.94,.214,.851,.092);
   rim(0xffde89,0,.232,0,.354,.024);
   silk(0x29caae,0,.718,0,.216,.672,.155);
   silk(white,0,.691,.101,.153,.476,.077);
   for(let j=0;j<7;j++)O(sky,0,.419+.089*j,.183,.088,.017,.017);
   soft(0xbaf4e0,0,1.415,0,.167,.849,.128,.06);
   soft(0x28b8aa,0,1.965,0,.395,.761,.206,.093);
   for(let i=-2;i<=2;i++)for(let j=0;j<9;j++){
    const h=.219+.041*cos(j*.89)+.017*cos(i);
    C(j%4<2?white:sky,i*.071,1.69+j*.071,.094+h*.5,.032,h,.032,0,0,PI/2);
   }
   for(const s of [-1,1])silk(0x6ace80,.179*s,1.407,.03,.226,.094,.066,s*.62);
   star(0,1.248,.208,.194,gold);cloth(m);
   for(let j=0;j<6;j++){
    const p=group(m,(j%2?1:-1)*(.348+.234*sin(j)),1.23+.19*j,0);parts.push(p);
    star(0,0,0,.076,0xbffff0);bake(p,lit);
   }
   parts.motion=(t,h)=>{m.rotation.z=.15+.082*sin(3*t)-.52*h;parts.forEach((p,j)=>{p.rotation.z=t+j;p.position.y=1.12+.19*j+.126*sin(t*4+j);});};
  }else if(id==='kite'){
   const bow=(x,y,z,c,r)=>{
    for(const s of [-1,1])silk(c,x+s*.69*r,y,z,.801*r,.444*r,.222*r,-s*.37);
    O(gold,x,y,z,.351*r,.351*r,.33*r);
   };
   const sail=(u,v)=>{
    const w=.006+.889*min(u/.405,(1-u)/.595);
    return [(2*v-1)*w,2.537-u*1.842,.256*w*sin(v*PI)];
   };
   surface(40,36,sail,(u,v)=>[0xf25150,0xfabf41,0x3097b4,0x46c4ac][+(u>.404)*2+ +(v>.5)]);
   for(const s of [0,1])chain(gold,u=>sail(u,s),.019,40);
   chain(white,u=>sail(u,.5),.018,32);chain(white,u=>sail(.406,u),.018,28);
   star(0,1.799,.274,.196,white);
   for(const s of [-1,1])bow(.81*s,1.711,.073,red,.095);
   cloth(m);
   const tail=group(m,0,.706,0);
   chain(0xffd581,u=>[.169*sin(u*PI*2),-.742*u,.026],.017,28);
   for(let j=0;j<3;j++)bow(.169*sin((.2+j*.35)*PI*2),-.742*(.2+j*.35),.052,[red,gold,0x85c642][j],.107);
   cloth(tail);parts.motion=t=>{m.rotation.z=.171*sin(t*2);m.position.y+=.351+.169*sin(t*2.1);tail.rotation.z=.42*cos(t*3.16);};
  }else if(id==='boat'){
   for(const s of [-1,1]){
    const x=s*.353;
    silk(0xe7806c,x,.296,0,.368,.167,1.016);silk(0xffd8a1,x,.372,0,.352,.143,.994);
    silk(0xf07470,x,.479,.516,.362,.309,.485);
    seam(u=>[x+.354*cos(u*PI),.482+.315*sin(u*PI),.393],16,.009,white);
    star(x,.572,.994,.113);
   }
   C(wood,0,1.322,0,.041,1.81,.041);O(gold,0,2.262,0,.08,.08,.08);
   for(const s of [-1,1]){
    const sail=(u,v)=>[s*(.044+.708*(1-u)*v),.924+u*(s>0?1.22:.902),.188*sin(v*PI)*(1-u)];
    surface(20,25,sail,(u,v)=>u<.097||u>.75?0x429cb1:0xffecc8);
    seam(v=>sail(.139,v),13,.009,red);
   }
   star(.281,1.337,.157,.12,0xe15040);cloth(m);
   for(const s of [-1,1]){
    const paddle=group(m,s*.582,.659,-.241);parts.push(paddle);
    filament(wood,[0,0,0],[s*.541,-.416,0],.035);
    silk(0x4895a8,s*.576,-.441,0,.273,.114,.074,-s*.61);cloth(paddle);
   }
   parts.motion=t=>{m.rotation.z=.126*sin(3*t);for(const p of parts)p.rotation.x=.75*sin(t*4.7);};
  }else if(id==='train'){
   engine(m,parts);
  }else if(id==='blocks'){
   for(const s of [-1,1]){
    for(let j=0;j<2;j++)block(s*.731,j*.668,0,.668,j+(s>0?2:0));bindBooks(m);
    piece(spire,red,s*.731,1.671,0,.481,.687,.481);
    for(let j=0;j<3;j++)rim(j?0xc14b45:gold,s*.731,1.341+.152*j,0,.47-.106*j,.021);
    O(gold,s*.731,2.026,0,.074,.072,.074);cloth(m);
   }
   soft(0xe5a458,0,.81,0,1.035,.288,.563,.048);
   for(const s of [-1,0,1])soft(0xfac563,s*.31,1.026,0,.19,.219,.517,.036);
   for(let i=-3;i<=3;i++)soft(0x9e4935,i*.104,.347,0,.091,.694,.216,.026);
   hoop(0xffdf79,0,.369,.157,.112,.019);
   cloth(m);
  }else if(id==='musicbox'){
   soft(0x83365d,0,.47,0,1.543,.78,1.17,.116);
   for(const y of [.13,.78])soft(gold,0,y,0,1.604,.098,1.227,.038);
   for(const s of [-1,1]){
    O(wood,s*.57,.091,.425,.089,.089,.094);
    O(wood,s*.57,.091,-.425,.089,.089,.094);
    star(s*.495,.456,.603,.122);
    hoop(gold,.931,.488+.11*s,0,.099,.02,PI/2);
   }
   C(gold,.833,.488,0,.041,.268,.041,PI/2);
   hoop(gold,0,.461,.602,.17,.019);pipedHeart(0,.465,.613,.124,red);cloth(m);
   const lid=group(m,0,.837,-.573);lid.rotation.x=-.341;
   soft(0x9e4369,0,.549,0,1.54,1.154,.179,.081);soft(gold,0,.551,.089,1.374,1.011,.066,.03);
   soft(0x645392,0,.551,.118,1.28,.923,.041,.019);
   for(let j=0;j<14;j++)star(.546*cos(j*2.4),.559+.382*sin(j*2.4),.141,.039,gold,j);
   cloth(lid);
   const carousel=group(m,0,.874,0);C(0xfdb561,0,.051,0,.437,.102,.437);
   silk(white,0,.325,0,.157,.221,.131);
   silk(white,0,.649,0,.249,.234,.208);
   for(const s of [-1,1]){
    silk(white,s*.101,.902,0,.074,.188,.059,-s*.27);
    O(ink,s*.086,.649,.201,.026,.034,.02);O(0xff9f8c,s*.152,.594,.164,.04,.027,.022);
    silk(white,s*.204,.381,0,.155,.051,.071,.48*s);
   }
   O(red,0,.593,.217,.029,.017,.023);silk(0xff829c,0,.232,0,.319,.084,.309);cloth(carousel);
   parts.motion=t=>{carousel.rotation.y=t*1.85;carousel.position.y=.886+.044*sin(t*4);};
  }
 }
 function engine(m,parts){
  soft(0xb93a38,0,.435,0,1.242,.273,1.986,.062);
  soft(0x187887,0,1.02,-.51,1.135,1.136,.833,.081);
  soft(0x243257,0,1.622,-.507,1.329,.147,1.034,.067);
  for(const s of [-1,1]){
   soft(gold,s*.55,1.213,-.521,.084,.528,.581,.04);soft(ink,s*.594,1.212,-.521,.027,.421,.479,.011);
   soft(gold,s*.29,1.356,-.092,.426,.362,.067,.027);soft(ink,s*.29,1.356,-.057,.353,.287,.034,.016);
  }
  C(0x3798a3,0,.901,.407,.456,1.061,.456,0,0,PI/2);
  for(const z of [.078,.53,.907])hoop(gold,0,.901,z,.451,.034);
  C(ink,0,.908,.954,.413,.079,.413,0,0,PI/2);
  turned(0,1.283,.568,[[0,.214,ink],[.058,.223,gold],[.081,.215,gold],[.105,.154,ink],[.239,.153,ink],
   [.324,.19,0x252544],[.358,.245,0xd44840],[.418,.252,red],[.449,.243,0xe98946],[.454,.211,gold],[.452,.185,ink],[.368,.157,ink],[.36,0,ink]],36);
  hoop(0xe29b4e,0,.903,.998,.326,.032);
  hoop(0x582940,0,.903,1.014,.256,.04);
  hoop(gold,0,.903,1.028,.217,.026);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   O(gold,.381*cos(a),.903+.381*sin(a),1.008,.024,.024,.024);
  }
  soft(0xcf4933,0,.414,1.063,1.146,.107,.139,.038);
  for(const s of [-1,1]){
   C(ink,s*.395,.401,1.17,.087,.161,.087,0,0,PI/2);
   O(gold,s*.395,.401,1.249,.056,.054,.027);
   soft(0x97513e,s*.617,.643,-.181,.066,.058,1.643,.027);
   C(gold,s*.504,.847,.371,.028,.931,.028,0,0,PI/2);
   for(const z of [.077,.541,.816])C(0xba6a4f,s*.475,.848,z,.049,.142,.049,PI/2);
   soft(0x3e6590,s*.612,1.218,-.511,.023,.356,.419,.011);
   soft(0x8cd4cf,s*.63,1.245,-.586,.009,.279,.051,.004,-.14);
   soft(gold,s*.628,1.211,-.512,.022,.036,.482,.008);
   soft(gold,s*.631,1.211,-.512,.022,.418,.028,.008);
   star(.58*s,.829,-.529,.103,gold);
  }
  O(gold,0,1.413,.033,.121,.141,.115);
  for(let j=-3;j<=3;j++)B(0xff7646,j*.142,.328,1.037,.082,.268,.099,0,0,-.23);
  cloth(m);O(0xffeb99,0,.903,1.023,.185,.188,.076);bake(m,lit);glow(m,0,.903,1.11,1.27,0xffb73d,.54);
  for(const s of [-1,1])for(let j=-1;j<=1;j++){
   const axle=group(m,s*.596,.28,j*.639);parts.push(axle);
   C(ink,0,0,0,.281,.162,.281,PI/2);C(red,s*.082,0,0,.234,.053,.234,PI/2);
   for(let i=0;i<4;i++)B(gold,s*.115,0,0,.028,.425,.029,0,0,i*PI/4);
   hoop(0xc76d49,s*.114,0,0,.22,.014,PI/2);
   O(blue,s*.124,0,0,.056,.082,.082);
   O(gold,s*.176,0,0,.021,.042,.042);cloth(axle);
  }
  const rods=group(m);
  for(const s of [-1,1]){
   soft(0xb85c42,s*.744,0,0,.033,.061,1.349,.016);
   for(let j=-1;j<=1;j++)O(gold,s*.761,0,.639*j,.028,.048,.048);
  }
  cloth(rods);
  parts.motion=(t,h)=>{
   const a=t*3.56;
   for(const wheel of parts)wheel.rotation.x=a;
   rods.position.set(0,.28+.129*cos(a),.129*sin(a));m.position.z=.156*sin(3*t)+h*.41;
  };
 }
 function shadowToy(m,id,parts){
  const c={small:0x251b48,long:0x242147,mini:0x532865,split:0x593276,eater:0x452254}[id];
  if(id==='paper'){
   const sheet=(u,v)=>[(u-.5)*1.25,.511+.777*v,.113*sin(PI*u)+.102*sin(3*PI*u)*v];
   surface(24,12,sheet,(u,v)=>min(u,v,1-u,1-v)<.085?0xc55765:0xffecc9);
   for(const s of [-1,1]){
    chain(0x915475,u=>sheet(.5+s*u*.473,.437+.518*u),.016,12);
    O(ink,.277*s,.812,.142,.034,.061,.029);
    const tip=group(m,s*.544,.933,.11);parts.push(tip);if(pos.length)cloth(m);
    for(let j=0;j<3;j++)silk(j===1?0x9f7aba:0x775194,s*(.246-.056*j),.086-.117*j,0,.298-j*.044,.071,.053,s*(.522-.188*j));
    cloth(tip);
   }
   silk(red,0,.861,.156,.117,.115,.036);star(0,.86,.201,.069,gold);cloth(m);
   parts.motion=t=>{parts.forEach((tip,j)=>tip.rotation.z=(j?1:-1)*sin(t*16)*.67);m.rotation.x=.23*sin(t*3);};
   return;
  }
  if(id==='boss'){
   postman(m,parts);cloth(m);
   const lid=group(parts.bag,.182,-.059,.187);
   soft(0xb5624c,0,-.14,0,.599,.293,.058,.026);
   for(const s of [-1,1]){
    filament(0xffc680,[.267*s,-.033,.033],[0,-.247,.033],.008);
    O(gold,s*.19,-.172,.039,.023,.023,.013);
   }
   soft(gold,0,-.267,.039,.118,.09,.031,.012);cloth(lid);
   let open=0;
   parts.motion=(t,h,o,dt)=>{open=mix(open,+o.opened,1-Math.exp(-dt*8));lid.rotation.x=-open*2.44;};
  }else{
   const tall=id==='long',mini=id==='mini',eats=id==='eater',twins=id==='split';
   const headY=tall?1.347:.788;
   silk(c,0,.438,-.093,.564,.465,.549);
   if(tall){
    surface(36,44,(u,v)=>{
     const r=.471+.182*(1-u)**2;
     return [r*cos(v*2*PI),.224+1.224*u,r*sin(v*2*PI)];
    },u=>u<.085?0x955974:0x27204c);
    for(let j=0;j<3;j++)rim(0xa96c8d,0,.43+j*.174,0,.599-.047*j,.039);
    for(const s of [-1,1])silk(0x694b89,s*.518,1.022,0,.299,.172,.312,-s*.433);
   }
   silk(c,0,headY,0,.601,.593,.548);
   for(const s of [-1,1]){
    surface(16,18,(u,v)=>{
     const w=.199*(1-u**1.34)+.002;
     return [s*(.338+.214*u*u)+w*sin(2*PI*v),headY+.274+(mini?.284:.584)*u,w*cos(2*PI*v)];
    },(u,v)=>cos(PI*2*v)>.76&&u>.32&&u<.82?0xa36088:c);
    for(let i=0;i<3;i++)chain(0xc995cc,u=>[s*(.339+.366*u),headY-.13+.054*i+(.051*i-.044)*u+.028*sin(PI*u),.453-.057*u],u=>.01-.008*u,8);
    const ear=u=>[s*(.338+.214*u*u),headY+.274+(mini?.284:.584)*u,.199*(1-u**1.34)];
    for(let j=0;j<3;j++){
     const [x,y,z]=ear(.521+.09*j);
     chain(j===0?0xa36992:0x773f79,u=>[x+s*.181*u,y+.061*sin(PI*u)+.087*u,z-.161*u],u=>.054*(1-u)+.002,8);
    }
    if(!tall&&!twins)star(s*.386,headY+.447,.194,.034,0xffce75,s*.341);
    O(0xc1729b,s*.334,headY-.106,.451,.068,.044,.03,0,s*.73);
    const high=mini?.284:.584;
    for(const k of [-1,1])seam(u=>{
     const v=.23+.59*u,w=.199*(1-v**1.34);
     return [s*(.338+.214*v*v)+k*.59*w,headY+.274+high*v,.82*w];
    },9,.007,0xef9b99);
    chain(0x875188,u=>[s*(.129+.21*u),headY+.264+.048*sin(u*PI),.526-.141*u],.016,11);
    for(let j=0;j<3;j++)O(0xf7af90,s*(.343+.039*j),headY-.076+.023*(j%2),.486-.034*j,.012,.013,.013);
    if(!tall){
     const arm=group(m,.533*s,headY-.153,-.002);
     parts.push(arm);cloth(m);
     silk(0x38204b,.061*s,-.126,0,.137,.248,.154,s*.26);
     silk(0x9f6089,.091*s,-.224,.027,.115,.042,.136,s*.25);
     cloth(arm);
    }
   }
   if(!twins&&!mini&&!tall){
    chain(eats?0xfa95da:0x784684,u=>[.588*(u-.5),headY+.328-.103*sin(PI*u),.465+.051*sin(PI*u)],.009,15);
    star(0,headY+.257,.531,.079,eats?0xfd97df:0xffd08c,.207);
   }
   if(eats){
    hoop(0xbd57bb,0,.574,.514,.197,.032);silk(0x140b2a,0,.574,.535,.186,.186,.059);
    for(let i=0;i<3;i++)hoop(0x76358b,0,.574,.593,.051+i*.031,.007);
    for(const s of [-1,1])piece(cone,white,s*.102,.698,.578,.033,.087,.033,PI);
   }else{
    silk(twins?0x3f988e:0x9b3d5a,0,headY-.369,.013,.619,.107,.561);
    silk(gold,0,headY-.411,.586,.084,.086,.056);
    hoop(0xb87354,0,headY-.411,.599,.084,.013);
    for(const s of [-1,1]){
     O(ink,s*.041,headY-.417,.636,.014,.014,.012);
     star(s*.173,headY-.373,.557,.038,0xffcc8b,s*.38);
    }
    filament(ink,[-.041,headY-.417,.643],[.041,headY-.417,.643],.009);
    smile(0,headY-.066,.554,.078,0xffad99);
   }
   if(twins){
    for(const s of [-1,1]){
     silk(0x643779,s*.509,1.232,.044,.284,.264,.279);
     for(const k of [-1,1])O(gold,s*.509+k*.094,1.244,.298,.046,.072,.031);
    }
    seam(u=>[.034*sin(13*u),.793+.519*u,.552*Math.sqrt(1-.8*u*u)],12,.008,0xffb993);
   }
   if(mini){
    for(const s of [-1,1])silk(0xea7874,.132*s,1.335,.271,.156,.091,.073,s*.36);
    O(gold,0,1.331,.306,.081,.081,.048);
   }
   if(tall){
    silk(0x49376e,0,1.786,0,.625,.29,.596);rim(0xe39965,0,1.731,0,.614,.022);star(0,1.881,.548,.124);
   }
   if(!eats){
    for(const h of [-1,1])seam(u=>[.616*sin(2*PI*u),headY-.369+.042*h,.557*cos(2*PI*u)+.013],44,.006,0xffbc77);
    for(const side of [-1,1]){
     const loose=group(m,side*.14,headY-.385,-.485);
     if(pos.length)cloth(m);
     const end=(u,v)=>[side*(.16*u+.17*(v-.5)),.068*sin(PI*u)-.153*u+.064*v,-u*(side===1?.69:.49)];
     surface(11,5,end,u=>u>.81&&u<.92?0xffba60:twins?0x309890:0xba425a);
     cloth(loose);parts.ribbons??=[];parts.ribbons.push(loose);
    }
   }else{
    for(let j=0;j<16;j++){
     const a=PI*j/8;
     O(0xe993bc,.225*cos(a),.574+.225*sin(a),.528,.011,.011,.015);
    }
   }
   if(pos.length)cloth(m);
   const tail=group(m,-.306,.391,-.181);
   chain(twins?0x85539c:c,u=>[-.64*sin(u*2.25),u*u*.761,-.13-.122*u],.083,21);
   silk(twins?0x47aea8:eats?0xff85bc:0x95568c,-.488,.761,-.252,.102,.113,.105);cloth(tail);
   parts.motion=t=>{
    tail.rotation.y=.37*sin(t*4.87);
    parts.ribbons?.forEach((r,j)=>r.rotation.x=.27+.18*sin(7*t+j));
   };
  }
  const boss=id==='boss',eater=id==='eater';
  const eyes=group(m,0,boss?1.502:id==='long'?1.439:eater?1.025:.883,0);
  parts.eyes=eyes;
  for(const s of [-1,1]){
   const x=s*(boss?.191:.252),z=boss?.465:eater?.44:.488;
   silk(eater?0xfa6af2:0xffc970,x,0,z,.098,.131,.064,-s*.15,s*.47);
   O(0xffef9f,x+s*.015,.012,z+.028,.078,.098,.048,0,s*.47);
   O(0x351738,x+s*.024,.012,z+.069,.034,.062,.024,0,s*.47);
   O(white,x+s*.012,.044,z+.091,.017,.017,.013);
  }
  bake(eyes,lit);
 }
 function pose(a,o,t,add,dt){
  if(o.id==='trex'||o.id==='hatch'){
   const {chest,skull,jaw}=a.parts[0],bite=clamp(o.anim*4.1);
   chest.rotation.x=-.067+sin(t*3)*.054+.31*bite;
   chest.position.z=.39*bite;skull.rotation.x=-bite*.386; jaw.rotation.x=.125+abs(sin(t*3.5))*.042+bite*.64;
   if(o.anim>.13)for(let j=0;j<19;j++){
    const u=(j*.151+t*2.43)%1;
    add(j%3?0xff4257:0xff9f80,a.p.position.x+.9+1.49*u+.28*cos(j),a.p.position.y+1.67+1.01*sin(u*PI)-1.17*u,a.p.position.z+1.06+u*(2+sin(j)),.133*(1-u));
   }
  }
  if(o.id==='whale'){
   a.m.rotation.x=mix(a.m.rotation.x,(o.spraying?-.189:0)+.091*sin(t*4),1-Math.exp(-dt*14));
   a.m.position.y+=.073*sin(t*5);
   for(const {tail,fin,s} of a.parts){
    if(tail)tail.rotation.x=.46*cos(t*4);
    else fin.rotation.z=s*.49*sin(t*5);
   }
  }
  if(a.toyMotion)a.toyMotion(t,o.type?0:clamp(o.anim*4),o,dt);
  if(a.parts.eyes)a.parts.eyes.scale.y=1-.91*ease((sin(t*2.26+(o.seed||0))-.989)/.011);
  if(o.id==='egg')a.m.rotation.z=.062*sin(3*t)+.18*clamp(o.anim*4);
  if(o.id==='moon')a.m.rotation.z=.114*sin(2.2*t);
 }

 function actor(o){
  const p=group(field),m=group(p),id=o.id||o.type,foe=!!o.type;
  const parts=[],limbs=[],shade=shadow(field,0,0,2.7,1.86);
  let height=2.25;
  if(id==='moth'){
   mothBody(m,parts);trail.set(o,[]);height=1.62;
  }else if(foe){
   const size=o.boss?2.7:id==='mini'?.59:id==='long'?1.23:1;
   m.scale.setScalar(size);
   height=o.boss?6.78:size*(id==='long'?2.28:1.71);
   shadowToy(m,id,parts);
   if(!o.air)for(const s of [-1,1]){
    const a=group(m,s*.303,.339,0);
    if(o.boss){
     silk(0x271c38,0,-.056,0,.124,.172,.135);
     soft(0x432537,0,-.216,.064,.311,.191,.451,.08);
     silk(0x552938,0,-.216,.182,.156,.092,.149);
     soft(0x25192c,0,-.307,.077,.322,.051,.492,.024);
     soft(0xb36749,0,-.281,.077,.325,.024,.493,.011);
     for(let j=0;j<3;j++)filament(0xffbf78,[-.079,-.084-j*.018,.103+j*.033],[.079,-.084-j*.018,.103+j*.033],.009);
    }else{
     silk(0x27163f,0,-.155,.09,.197,.18,.264);
     silk(0x52315c,0,-.27,.091,.194,.058,.252);
     for(let j=-1;j<=1;j++)O(0xae6a8c,j*.087,-.177,.31,.036,.047,.041);
    }
    cloth(a);limbs.push(a);
   }
   if(o.boss)m.scale.x*=-1;
   m.rotation.set(0,PI,0,'YXZ');
  }else{
   if(id==='trex'||id==='hatch'){dragon(m,parts,id);height=id==='hatch'?1.7:2.65;}
   else if(id==='whale')whale(m,parts);
   else if(id==='egg')egg(m);
   else if(id==='moon')moon(m);
   else makeToy(id,m,parts);
   if(pos.length)cloth(m);
   m.rotation.set(0,.54,0,'YXZ');
   if(o.high){
    book(0,-.321,0,2.586,.319,2.189,2,.012);bindBooks(p);
    for(const s of [-1,1]){
     const y=(166-o.y)*.067;
     C(wood,s*.927,-.5*y,0,.144,y,.145);C(gold,s*.927,-y+.077,0,.226,.133,.227);
     filament(wood,[s*.93,-1.13,0],[s*.33,-.291,0],.063);
    }
    bake(p);
   }
  }

  const bar=group(p,0,height+.16,0);
  B(0x1d1434,0,0,0,1.52,.16,.034);bake(bar,lit);B(foe?0xff6b89:0x64ffc5,.725,0,0,1.45,.092,.043);const hp=bake(bar,lit);hp.position.x=-.725;
  const aura=glow(p,0,.96,0,3,foe?0xb85de4:gold,.15);
  if(id==='moth')aura.position.y=.03;
  const data={p,m,limbs,parts,shade,bar,hp,aura,toyMotion:parts.motion,stride:0,pace:0,lean:0};actors.set(o,data);return data;
 }
 const ballGeo=new T.SphereGeometry(1,6,5);geos.add(ballGeo);
 const dots=new Map();
 function ball(i,c,x,y,z,r){
  if(!dots.has(i)){const mat=new T.MeshBasicMaterial();mats.add(mat);const m=new T.Mesh(ballGeo,mat);dots.set(i,m);field.add(m);}
  const obj=dots.get(i);obj.visible=true;obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.setScalar(r);obj.material.color.set(c);return obj;
 }
 const follow=q('[data-follow]');
 let enabled=!reduce,focusMoth=null,followedWave=-1,flight=0,exitAt=-10,headingBack=false;
 const impact=[],trail=new Map(),heroPos=new T.Vector3(),heroAim=new T.Vector3();
 let lastAngle=0,roll=0,lastFov=49,autoView=0;
 function syncFollow(){
  follow.setAttribute('aria-pressed',String(enabled));
  follow.textContent=enabled?'跟拍中':'跟拍蛾';
  if(enabled&&!focusMoth)follow.textContent='自动跟拍';
  skip.textContent=zoom||focusMoth?'看全景':'靠近看';
 }
 function release(){
  enabled=false;focusMoth=null;headingBack=true;exitAt=-10;syncFollow();
 }
 follow.onclick=()=>{
  if(enabled)release();
  else{enabled=true;followedWave=-1;headingBack=false;zoom=false;syncFollow();}
  view.focus();
 };
 const moving=new WeakMap(),steps=new WeakMap(),power=[];
 function mothFlight(o,d=-moving.get(o)){
  const u=ease((d+2.16)/3.8);
  const arc=ease((d-2)/3)*(1-ease((d-13)/4));
  const dip=1.49*Math.exp(-(((d-8.22)/1.89)**2));
  const step=steps.get(o);
  const x=(.72+1.21*sin(d*.668+o.seed*.13)*arc)*u+step.bypass+(d+moving.get(o))*step.turn;
  const y=mix(4.73,(166-o.baseY)*.077+1.18+.21*sin(o.seed+1.32*d),u)-dip-.83*ease((d-15)/4);
  return new T.Vector3(x,y,-d);
 }
 const wave=group(field);
 const tide=(u,v)=>{
  const a=2.47*v,h=(1.87+.211*sin(26*u)+.11*sin(37*u))*(.51+.49*sin(PI*u));
  return [(u-.5)*7.65,h*(1-cos(a))*.55,1.32*v-.66*sin(PI*v*1.61)-.64-.84*(u-.5)**2];
 };
 surface(94,26,tide,(u,v)=>v>.89?0xc3fbff:v>.79?0x78ece9:v>.54?0x44cadb:v>.37?0x3797be:0x3462ae);
 for(let j=0;j<78;j++){
  const u=j/77,r=.125+.05*sin(j*3.98);
  O(j%4?0xedffff:0x9be9ef,...tide(u,.968-.036*cos(3*j)),r,.136,r);
  if(j%2===0)O(0xd4fbff,...tide(u,.59+.12*sin(j)),.044,.035,.071);
 }
 bake(wave,lit);
 wave.visible=false;
 const halo=group(field);
 for(let i=0;i<84;i++){
  const a=PI*i/42;
  B(0xffde86,cos(a),0,sin(a),.011,.009,.064,0,-a);
  if(i%7===0)F(0xfff8bf,.84*cos(a),0,.84*sin(a),.038,.091,.042);
 }
 bake(halo,lit);halo.visible=false;
 const magic=glow(field,0,1,0,3,gold,.38);
 magic.visible=false;
 function skill(o){
  if(!o.alive||o.spUsed)return;
  const p=actors.get(o)?.p.position;
  power.push({id:o.id,start:time,p:p?p.clone():new T.Vector3(-1,0,depth(o.x))});
  cast(o);
 }
 function abilities(t,add){
  wave.visible=halo.visible=magic.visible=false;
  for(let i=power.length-1;i>=0;i--){
   const {id,p,start}=power[i],u=t-start;
   if(u>2.96){power.splice(i,1);continue;}
   if(id==='whale'||id==='boat'){
    const v=u/1.25;
    if(v>=1)continue;
    const h=.022+sin(PI*v)**.8;
    const z=-near+near*v;
    wave.visible=true;wave.position.set(0,.09,z);wave.scale.y=h*1.27;
    for(let j=0;j<54;j++){
     const f=(u*1.38+j*.161)%1;
     add(j%3?0x77d7fc:0xffffff,3.53*sin(j*2.3),.34+h*(1.6+2.41*f*(1-f)*4),z+f*2.6,.04+.065*(1-f));
    }
   }else if(id==='moon'){
    const r=ease(u/.71);
    halo.visible=true;halo.position.set(0,.12,-11);halo.scale.set(4.28*r,3,10.74*r);
    magic.visible=true;magic.position.copy(p);magic.position.y+=1.63;
    magic.scale.setScalar(12*r);magic.material.opacity=.87*(1-ease((u-1)/1.94));
    for(let j=0;j<60;j++){
     const angle=j*2.4+u*.81,z=(j*1.17)%22,height=(u*2.8+j*.89)%5;
     add(j%4?0xffdf70:0xfff5df,cos(angle)*2.3,height,-z,.05*(1-height/6));
    }
   }else if(u<.69){
    for(let j=0;j<32;j++){
     const a=j*PI/16,r=u*4.8;
     add(j%3?0xffd77d:0xff9573,p.x+r*cos(a),p.y+.35+u*3,p.z+r*sin(a),.13*(1-u/.69));
    }
   }
  }
 }
 function streak(a,b,c,r,add){
  const m=add(c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r);
  m.scale.z=a.distanceTo(b)*.77;m.lookAt(b);return m;
 }
 function slide(n,dt){
  const ground=[];
  const parents=[...actors].filter(([o])=>o.split&&!n.en.includes(o));
  for(const e of n.en){
   const child=e.type==='paper'||e.type==='mini';
   if(!steps.has(e)){
    const origin=e.type==='paper'?n.en.find(p=>p.boss):null;
    const start=origin?actors.get(origin)?.parts.bag.getWorldPosition(new T.Vector3()):null;
    const split=e.type==='mini'&&parents.find(([p])=>abs(p.x-e.x)<5);
    steps.set(e,{born:n.t,lane:split?split[1].p.position.x:0,origin:split?split[1].p.position.clone():start,bypass:0});
   }
   const step=steps.get(e),age=n.t-step.born;
   const entry=child?0:1-ease(age/(e.boss?1.64:e.air?.98:1.16));
   const target=depth(e.x)+entry*2.16;
   const last=moving.get(e)??target;
   const z=target>last?mix(last,target,1-Math.exp(-dt*9)):target;
   moving.set(e,z);
   step.travel=last-z;
   step.age=age;
   if(e.air){
    const boss=n.en.find(p=>p.boss);
    const pass=boss?ease((6.5-abs(z-depth(boss.x)))/4.13)*ease((2.16-z)/2.5):0;
    const next=mix(step.bypass,pass*3.61,1-Math.exp(-dt*5));
    step.turn=step.travel>.001?clamp((next-step.bypass)/step.travel,-1.37,1.37):0;
    step.bypass=next;
    continue;
   }
   let lane=e.boss?-.28:.73+.42*sin(e.seed);
   for(const other of ground){
    const dz=abs(moving.get(other)-z),width=e.boss||other.boss?2.25:e.type==='mini'||other.type==='mini'?.94:1.39;
    if(dz<width+.87){
     const x=steps.get(other).lane;
     const gap=Math.sqrt(max(0,width*width-dz*dz));
     if(abs(x-lane)<gap&&!e.boss)lane=x+(x>1.49?-gap:gap);
    }
   }
   step.lane=mix(step.lane,clamp(lane,-1.35,2.83)*(1-entry),1-Math.exp(-dt*12));
   ground.push(e);
  }
 }
 function direct(n,dt,t,aim,portrait){
  slide(n,dt);
  const opening=reduce?1:ease((n.t-.72)/1.29)*(1-ease((n.t-69)/2.4));
  doorway(t,opening);
  const wave=n.W[n.wave];
  const arrival=wave.list.find(v=>v[1]==='boss');
  const first=wave.list.find(v=>v[1]==='moth'&&(!arrival||v[0]>arrival[0]+3))[0];
  const target=n.en.find(o=>o.type==='moth'&&!o.dead&&(followedWave===-1||n.t>=first&&o.x<59));
  const lead=first-n.t;
  const wait=enabled&&!focusMoth&&followedWave!==n.wave&&lead<1.28&&lead>0;
  if(enabled&&!focusMoth&&target&&followedWave!==n.wave&&!wait&&t-exitAt>3.2){
   focusMoth=target;followedWave=n.wave;headingBack=false;syncFollow();note(311,.18);
  }
  if(focusMoth&&!n.en.includes(focusMoth)){
   focusMoth=null;exitAt=t;syncFollow();
   note(698,.22);note(1046,.37);
  }
  const shot=!!focusMoth||wait;
  const hold=t-exitAt<.56;
  if(shot){
   const o=focusMoth,d=o?max(0,-moving.get(o)):0;
   const point=o?mothFlight(o):new T.Vector3(0,4.73,2.16);
   const shoulder=n.en.some(e=>e.boss)?.36:1;
   const orbit=-1.29+1.19*ease((d-.62)/4.75)+shoulder*(1.35*ease((d-5.3)/5.45)-.62*ease((d-15)/4.28));
   const radius=(portrait?8.15:5.22)+1.25*ease(d/5)-.92*sin(PI*clamp(d/20));
   const elevate=.35+1.05*ease(d/2)+1.61*sin(PI*clamp((d-2)/12))-.91*ease((d-13)/6);
   const envelope=ease(d/1.8)*(1-ease((d-14)/5));
   const pan=1-Math.exp(-dt*(headingBack?3.9:8));
   const z=point.z+radius*sin(orbit);
   const cx=max(2.86,point.x*.78+radius*cos(orbit));
   const cy=point.y*.61+1.62+elevate;
   const nextPos=new T.Vector3(cx,cy,z);
   const nextAim=new T.Vector3(point.x*.92,point.y+.29-.35*envelope,point.z-.53*envelope);
   if(flight===0){heroPos.copy(nextPos);heroAim.copy(nextAim);}
   else{heroPos.lerp(nextPos,pan);heroAim.lerp(nextAim,1-Math.exp(-dt*12));}
   lastAngle=.045*sin(d*.59)*envelope;
   lastFov=(portrait?66:49)+7*envelope;
  }
  flight=clamp(flight+dt*(shot?1.02:hold?0:headingBack?-2.2:-.91));
  autoView=mix(autoView,+(enabled&&!reduce),1-Math.exp(-dt*8));
  const reveal=autoView*ease((n.t-.18)/1.51)*(1-ease((n.t-3.82)/2.35));
  if(reveal){
   const d=max(0,n.t-2);
   const z=2.16*(1-ease(d/1.16))-1.86*d;
   cam.position.lerp(new T.Vector3((portrait?5.1:3.69)+d*1.54,1.61+d*.75,-4.16-d*1.41),reveal);
   aim.lerp(new T.Vector3(.34,1.22+.55*(1-ease(d)),z-.51),reveal);
   cam.fov=mix(cam.fov,portrait?58:39,reveal);
  }
  if(arrival){
   const boss=n.en.find(o=>o.boss),d=n.t-arrival[0];
   const show=autoView*ease((d+1.63)/1.52)*(1-ease((d-3.47)/2.15));
   const z=boss?moving.get(boss):2.16;
   cam.position.lerp(new T.Vector3((portrait?7.2:5.6)+max(0,d)*2.16,3.56+.28*d,-10.31-1.11*d),show);
   aim.lerp(new T.Vector3(.74,3.35,z-.83),show);
   cam.fov=mix(cam.fov,portrait?64:45,show);
  }
  const u=ease(flight);
  if(u>0){
   cam.position.lerp(heroPos,u);aim.lerp(heroAim,u);
   cam.fov=mix(cam.fov,lastFov,u);
  }
  roll=u*lastAngle;
  q('.flight-health').hidden=!focusMoth||flight<=.45;
  portal.material.opacity=.26+.077*sin(t*3.71)+.21*u;
  shineOnBed.material.opacity=.19+.41*ease((-heroAim.z-15)/4)*u;
 }
 function flap(a,o,t,dt){
  const d=-moving.get(o),stopped=o.stun>0,beat=stopped?sin(t*2):sin(t*16.4+o.seed);
  const body=mothFlight(o),ahead=mothFlight(o,d+.24),behind=mothFlight(o,d-.24);
  const bend=ahead.x+behind.x-2*body.x;
  const tangent=ahead.sub(behind);
  a.p.position.copy(body);a.shade.position.set(body.x,.059,body.z);
  a.shade.scale.set(3.51,1.76,1);a.shade.material.opacity=.52-.063*body.y;
  a.m.position.y=.056*beat;
  const pitch=Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z));
  const yaw=Math.atan2(-tangent.x,-tangent.z);
  rot.setFromEuler(euler.set(stopped?-.26:pitch*.76+.039*beat,yaw,stopped?.53:clamp(-bend*11,-.52,.52),'YXZ'));
  a.m.quaternion.rotateTowards(rot,dt*5.7);
  for(const {pivot,s,rear,wing} of a.parts){
   const f=sin((stopped?2:16.4)*t+o.seed-(rear?.74:0));
   wing.morphTargetInfluences[0]=stopped?.08:.68*cos(t*16.4+o.seed-(rear?.74:0));
   pivot.rotation.z=s*(stopped?.2+.12*f:.13+.68*f);
   pivot.rotation.y=s*(.073+.144*f);
   pivot.rotation.x=.09+.19*beat;
  }
  a.aura.material.opacity=stopped?.92:o.flash>0?.86:.24+.09*beat;
  a.aura.material.color.set(stopped?0xffc762:0xb45aff);
  a.bar.position.y=1.71;
  if(focusMoth===o&&flight>.45){
   a.bar.visible=false;
   q('.flight-health i').style.width=(100*clamp(o.hp/o.maxhp))+'%';
  }
  const trace=trail.get(o);
  if(!trace.length||t-trace[0].t>.033)trace.unshift({t,p:body});
  if(trace.length>17)trace.pop();
 }
 function streaks(o,t,add){
  const trace=trail.get(o);
  for(let j=0;j<trace.length;j++){
   const {p}=trace[j],size=(1-j/17);
   for(const side of [-1,1]){
    const a=j*.57+side*2.1+t*3;
    add(j%4?0xcc7afc:0xffdf97,p.x+side*(.21+.17*sin(a)+j*.045),p.y+.09-.039*j+.11*cos(a),p.z+.46+.045*j,.041*size);
   }
  }
 }
 function scatter(a,o,t){
  const p=a.p.position.clone();if(o.type!=='moth')p.y+=.74;
  impact.push({p,t,air:o.type==='moth',gold:o.x>=178});
  trail.delete(o);
 }
 function shards(t,add){
  for(let j=impact.length-1;j>=0;j--){
   const b=impact[j],k=(t-b.t)/(b.air?.83:.48);
   if(k>=1){impact.splice(j,1);continue;}
   for(let i=0;i<(b.air?45:13);i++){
    const a=i*2.4,r=(b.air?2.1:1.03)*(.45+.55*(i%5)/4)*(1-(1-k)**3);
    const x=b.p.x+r*cos(a),y=b.p.y+sin(a)*r+.78*k-k*k*.72,z=b.p.z+r*sin(i*4.9);
    const c=i%4===0?0xffefaa:b.gold?0xffb745:i%2?0xbc82ff:0xff94cc;
    const m=add(c,x,y,z,(1-k)*(.052+.045*(i%3)));
    m.scale.y*=1.78;m.rotation.z=-a+2*k;
   }
  }
 }
 const streams=[];
 let used=0;
 function waterJet(){
  if(used===streams.length){
   const geometry=new T.BufferGeometry(),indices=[],colors=[];
   for(let j=0;j<=32;j++)for(let i=0;i<9;i++){
    const k=j*9+i,next=j*9+(i+1)%9;
    dye.set([0x3abef7,0x82e6ff,0xf0fcff,0xa7efff,0x4edbff,0x48b5ed,0x358ad3,0x72dafa,0xf1fcff][i]);
    colors.push(dye.r,dye.g,dye.b);
    if(j<32)indices.push(k,next,k+9,next,next+9,k+9);
   }
   geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(colors.length),3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geometry.setIndex(indices);geos.add(geometry);
   const mesh=new T.Mesh(geometry,lit);mesh.frustumCulled=false;
   field.add(mesh);streams.push(mesh);
  }
  const mesh=streams[used++];mesh.visible=true;return mesh;
 }
 function jet(a,o,n,t,add){
  const from=a.m.localToWorld(new T.Vector3(0,1.81,0));
  const targets=n.en.filter(e=>!e.dead&&e.x<=o.x+4&&o.x-e.x<=toys[o.id].range*(o.high?1.18:1));
  for(const target of targets.slice(0,4)){
   const at=actors.get(target).p.position.clone();
   if(target.type==='moth'){at.z+=.32;at.y-=.39;}
   else at.y+=target.boss?2.43:target.type==='long'?1.32:.48;
   const delta=at.clone().sub(from);
   const stream=waterJet(),data=stream.geometry.attributes.position;
   const side=new T.Vector3(-delta.z,0,delta.x).normalize();
   const tangent=new T.Vector3(),up=new T.Vector3();
   const rise=target.air?.46:1.05;
   for(let j=0;j<=32;j++){
    const f=j/32,phase=j*.76-t*17;
    const x=from.x+f*delta.x+.015*sin(phase),y=from.y+f*delta.y+sin(f*PI)*rise,z=from.z+delta.z*f;
    tangent.copy(delta);tangent.y+=PI*cos(PI*f)*rise;
    up.crossVectors(tangent,side).normalize();
    const r=.051-.026*f+.009*sin(phase);
    for(let i=0;i<9;i++){
     const b=r*cos(i*2*PI/9),c=r*sin(i*2*PI/9);
     data.setXYZ(j*9+i,x+side.x*b+up.x*c,y+up.y*c,z+side.z*b+up.z*c);
    }
    if(j%4===0)add(0xd5fdff,x+.096*sin(16*t+j),y+.119*cos(12*t+j),z,.025);
   }
   data.needsUpdate=true;
   for(let j=0;j<11;j++){
    const u=(j/11+2.22*t)%1,r=.79*u;
    add(0xbbfaff,at.x+r*sin(j*7),at.y+u*(1.87-2.44*u),at.z+r*cos(j*7),.073*(1-u));
   }
  }
 }
 function moonbeam(o,p,t,add){
  const center=p.position;
  if(o)for(let i=0;i<22;i++){
   const f=i*PI/11+t*1.87;
   add(i%2?0xffe39a:0xffb447,center.x+.95*cos(f),center.y+1.44+.22*sin(f),center.z+.91*sin(f),.031);
  }
  const start=o?center:new T.Vector3(-6.85,2.82,-26);
  const d=o?o.x:198;
  for(const e of state.night.en){
   if(e.type!=='moth'||(o?abs(d-e.x)>44*(o.high?1.18:1):e.x<=178))continue;
   const target=mothFlight(e);
   for(let j=0;j<36;j++){
    const u=(j/36+t*1.84)%1,a=t*6+u*PI*6;
    const r=.12*sin(PI*u);
    add(j%3?0xffe8aa:0xffb347,mix(start.x,target.x,u)+r*cos(a),mix(start.y+1.46,target.y,u)+.455*sin(PI*u)+r*sin(a),mix(start.z,target.z,u),.023+.023*u);
   }
  }
 }

 // Keep the tracked moth readable when a taller shadow crosses the line of sight.
 function clearSight(a,o){
  if(!o.boss&&!o.air&&!o.high)return;
  let alpha=1;
  if(focusMoth&&o!==focusMoth&&flight>.25){
   const ray=heroAim.clone().sub(cam.position);
   const delta=a.p.position.clone().sub(cam.position);
   const t=(ray.x*delta.x+ray.z*delta.z)/(ray.x*ray.x+ray.z*ray.z+.001);
   const distance=Math.hypot(delta.x-ray.x*t,delta.z-ray.z*t);
   const h=ray.y*t-delta.y;
   const height=o.boss?6.8:o.high?2.7:1.2;
   if(t>0&&t<1.25&&h> -1.7&&h<height+.4)alpha=.12+.88*ease((distance-1.45)/1.25);
  }
  if(o.type==='moth'&&o!==focusMoth){
   const range=cam.position.distanceTo(a.p.position);
   alpha=min(alpha,ease((range-2.37)/1.85));
  }
  if(alpha<1&&!a.veil){
   a.veil=[];
   const copies=new Map();
   a.m.traverse(node=>{
    if(!node.isMesh)return;
    const mat=node.material;
    if(!copies.has(mat)){
     const dim=mat.clone();dim.onBeforeCompile=mat.onBeforeCompile;dim.transparent=true;dim.depthWrite=false;mats.add(dim);copies.set(mat,dim);
    }
    a.veil.push({node,mat,dim:copies.get(mat)});
   });
  }
  if(a.veil)for(const {node,mat,dim} of a.veil){
   dim.opacity=alpha;node.material=alpha<1?dim:mat;
  }
  a.m.visible=alpha>.15;
  if(alpha<.6){a.bar.visible=false;a.aura.material.opacity*=alpha;}
 }
 const effects=new Map();
 function movingProp(kind,index){
  if(!effects.has(kind))effects.set(kind,[]);
  const pool=effects.get(kind);
  if(index<pool.length)return pool[index];
  const m=group(field);
  if(kind==='train'){
   engine(m,[]);m.scale.setScalar(.71);
  }else if(kind==='boat'){
   const splash=wave.children[0].clone();m.add(splash);m.scale.set(.678,.544,.67);
  }else if(kind==='rocket'){
   C(0xffda91,0,0,0,.142,.462,.142);
   piece(cone,red,0,.372,0,.174,.29,.174);
   for(let j=0;j<3;j++){
    const a=j*2*PI/3;
    O(red,.146*cos(a),-.159,.146*sin(a),.106,.127,.041,0,-a);
   }
   for(const side of [-1,1]){
    O(0xe88537,.127*side,-.098,.035,.064,.163,.057,-side*.32);
    O(0x356fb3,0,.012,.132*side,.077,.077,.028);
    O(0xfff9dd,-.018,.036,.158*side,.023,.022,.011);
   }
   rim(blue,0,.125,0,.144,.027);
   rim(0xbf6732,0,-.207,0,.15,.023);
   rim(0xf4b364,0,-.256,0,.105,.024);bake(m);
   O(0xff943a,0,-.372,0,.088,.245,.088);O(0xfffdd8,0,-.29,0,.099,.139,.099);
   bake(m,lit);
  }else{
   if(kind==='kite'){
    const corners=[[0,0,.318],[.331,0,.056],[0,0,-.418],[-.331,0,.056]];
    corners.forEach((p,i)=>{
     const next=corners[(i+1)%4];
     surface(3,3,(u,v)=>p.map((val,j)=>mix(mix(val,next[j],u),j===1?.066:0,v)),
      ()=>[0xfe895b,0x509aab,0xffc369,0x48679d][i]);
     filament(0xffe0a7,p,next,.008);
     filament(0xffe0a7,p,[0,.066,0],.007);
    });
    const string=t=>[.078*sin(6*t),.053*sin(4*t),-.417-.576*t];
    chain(0xffc266,string,.008,12);
    for(let j=1;j<4;j++){
     const [x,y,z]=string(j*.29);
     for(const side of [-1,1])O(j%2?red:sky,x+side*.04,y,z,.056,.014,.034,0,.41*side);
    }
   }else{
    O(0x332854,0,0,.08,.083,.095,.113);
    O(red,0,.014,.018,.093,.093,.064);
    O(0xffed63,0,0,-.091,.113,.118,.144);
    O(0xffffdf,0,.018,-.18,.071,.074,.071);
    for(const side of [-1,1]){
     O(0xcaf4ff,side*.15,.08,-.025,.084,.025,.161,.12*side,-.59*side);
     filament(0xffe6ad,[side*.058,.093,.076],[side*.238,.095,-.136],.007);
     O(0xffffea,side*.041,.024,.169,.019,.024,.016);
     filament(ink,[side*.03,.064,.119],[side*.087,.125,.199],.007);
     O(gold,side*.087,.125,.199,.012,.012,.012);
    }
   }
   bake(m,lit);glow(m,0,0,0,1.36,gold,.66);
  }
  pool.push(m);return m;
 }
 function volleys(n,t,add){
  for(const pool of effects.values())for(const m of pool)m.visible=false;
  const counts={train:0,boat:0,rocket:0,jar:0,kite:0};
  for(const p of n.pr){
   const kind=p.src.id,m=movingProp(kind,counts[kind]++);
   m.visible=true;
   const u=kind==='rocket'?p.t/p.dur:clamp((3.5-p.life)*2.4);
   m.position.set(mix(p.src.maxhp?-.27:-1.88,.65,u),max(.23,(166-p.y)*.097),depth(p.x));
   if(kind==='rocket'){
    const dy=(p.y0-p.y1+26*PI*cos(u*PI))*.097;
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(2.53,dy,depth(p.x1)-depth(p.x0)).normalize());
   }else{
    m.rotation.set(Math.atan2(.097*p.vy,-.143*p.vx),0,.45*sin(t*19+p.x*.1));
    add(0xffe585,m.position.x-.11,m.position.y+.066*sin(t*41),m.position.z-.237,.038);
   }
  }
  for(const w of n.waves){
   const kind=w.src.id,m=movingProp(kind,counts[kind]++);
   m.visible=true;m.position.set(kind==='boat'?0:.59,.074,depth(w.x));
   if(kind==='train'){
    for(let j=0;j<4;j++)add(white,.59,1.43+.115*j,m.position.z+.33-j*.361,.117+.039*j);
   }else m.scale.y=.54+.11*sin(t*6);
  }
 }
 function march(a,o,n,t,dt){
  const step=steps.get(o),size=a.m.scale.y,z=moving.get(o);
  const stopped=o.stun>0||o.glue>0;
  const block=n.placed.find(p=>p.alive&&toys[p.id].style==='block'&&p.x-o.x<=7.01&&p.x>o.x-2);
  const stride=o.boss?.83:1.26;
  const distance=max(0,step.travel)/size;
  a.stride+=distance*PI*2/stride;
  const pace=stopped||block?0:clamp(distance/(dt+.0001)*1.97);
  a.pace=mix(a.pace,pace,1-Math.exp(-dt*17));
  const gait=sin(a.stride),swing=a.pace*gait;
  const push=clamp(-step.travel/(dt+.001)*.085);
  const attack=block&&!stopped?max(0,sin(step.age*8.4))**3:0;
  const yaw=block?Math.atan2(step.lane+.27,max(.41,z-depth(block.x))):-.104-.082*sin(o.seed)-.051*o.boss;
  a.lean=mix(a.lean,.071*a.pace+.19*attack-.19*push,1-Math.exp(-dt*14));
  a.m.rotation.y=mix(a.m.rotation.y,PI+yaw,1-Math.exp(-dt*9));
  a.m.rotation.x=a.lean;
  a.m.rotation.z=o.stun>0?.055*sin(18*t):.053*swing;
  a.p.position.set(step.lane,.05,z);
  a.m.position.y=size*(.018+.06*a.pace*gait*gait+.044*push);
  if(o.type==='mini'){
   const f=clamp(step.age/.43);
   if(step.origin)a.p.position.lerp(step.origin,1-ease(f));
   a.m.position.y+=.67*sin(PI*f);
  }
  if(o.chew>0)a.m.rotation.x+=.12*sin(o.chew*23);
  a.limbs.forEach((foot,j)=>{
   const phi=a.stride+j*PI;
   const lift=max(0,-sin(phi))*a.pace*(o.boss?.49:1);
   const swingPhase=phi%(2*PI)/PI;
   foot.position.z=(swingPhase<1?.5-swingPhase:ease(swingPhase-1)-.5)*stride*.5*a.pace;
   foot.position.y=.339+lift*.218-a.m.position.y/size*(o.type==='mini'?0:1)+a.lean*(foot.position.z+.09)-(j?1:-1)*.303*a.m.rotation.z*Math.sign(a.m.scale.x);
   foot.rotation.x=.33*lift*cos(phi)-a.lean;
  });
  a.parts.forEach((arm,j)=>arm.rotation.x=(j?1:-1)*.73*a.pace*cos(a.stride)-.79*attack);
  if(o.boss)a.parts.bag.rotation.x=.28*cos(a.stride)*a.pace-.21*attack;
  a.shade.position.set(a.p.position.x,.054,a.p.position.z);
  a.shade.scale.set(2.1*size,1.87*size,1);a.shade.material.opacity=.9;
 }
 function letter(a,o,t){
  const {age,origin}=steps.get(o),u=ease((age-.145)/.71);
  const drift=o.seed-moving.get(o)*.9;
  const x=1.31+.71*sin(drift);
  a.p.position.set(x,(166-o.y)*.095-.57,moving.get(o));
  if(origin&&u<1){
   a.p.position.lerp(origin,1-u);
   a.p.position.x+=.96*sin(PI*u);
  }
  a.m.scale.setScalar(.02+.98*ease(age/.49));
  a.m.rotation.y=PI-Math.atan(.639*cos(drift));
  a.m.rotation.z=.32*sin(o.seed+t*3.2);
  a.shade.position.set(a.p.position.x,.054,a.p.position.z);a.shade.material.opacity=.21;
 }
 function emerge(a,o,add){
  const {age}=steps.get(o);
  const duration=o.boss?.48:o.type==='mini'?.17:.26;
  if(age>duration+.35){a.p.scale.setScalar(1);return;}
  const u=ease(age/duration);
  a.p.scale.setScalar(.025+.975*u);
  a.shade.material.opacity*=u;
  if(o.type==='mini')return;
  a.aura.material.opacity+=.6*(1-u);
  const size=o.boss?2.21:o.air?1.52:.84;
  for(let j=0;j<17;j++){
   const v=clamp(age/(duration+.35)+.16*sin(j)),phi=j*2.4+v*2.5;
   const r=size*(.32+.86*v);
   if(v>0&&v<1)add(j%3?0xb194fe:0xffcf79,r*cos(phi),a.p.position.y+size*(v*(1.27+.42*cos(j))+(o.air?-.63:0)),2.16+r*sin(phi)-v*.77,.047*sin(PI*v));
  }
 }
 function battle(t,dt){
  const n=state.night;
  const live=new Set([...n.placed.filter(o=>o.alive),...n.en]);
  for(const [o,a] of actors)if(!live.has(o)){if(o.type)scatter(a,o,t);field.remove(a.p,a.shade);actors.delete(o);}
  let k=0;
  const add=(...args)=>ball(k++,...args);
  used=0;
  for(const m of streams)m.visible=false;
  shards(t,add);abilities(t,add);
  moonbeam(null,bed,t,add);
  lightData.magicPower.value=0;
  for(const o of live){
   const a=actors.get(o)||actor(o);
   a.aura.material.opacity=o.type?(o.flash>0?.89:.16):(o.anim>0||o.boost>0?.78:o.dark>0?0:.08);
   a.bar.quaternion.copy(cam.quaternion);a.bar.visible=!!o.maxhp&&o.hp<o.maxhp;a.hp.scale.x=clamp(o.hp/o.maxhp||0);
   if(o.type==='moth'){flap(a,o,t,dt);streaks(o,t,add);}
   else if(o.type==='paper')letter(a,o,t);
   else if(o.type)march(a,o,n,t,dt);
   else{
    const x=o.maxhp?-.27:-1.88,z=depth(o.x);
    a.p.position.set(x,.05+(o.high?(166-o.y)*.067:0),z);a.shade.position.set(x,.054,z);
    const target=n.en.find(e=>e.x<=o.x+3&&!e.dead&&
     (toys[o.id].targets==='both'||(toys[o.id].targets==='air')===e.air));
    const yaw=target?Math.atan2(steps.get(target).lane-x,max(.43,moving.get(target)-z)):.52;
    a.m.rotation.y=mix(a.m.rotation.y,clamp(yaw,.18,1.22),1-Math.exp(-dt*6));
    a.m.position.y=.015+.015*sin(4*t+o.x)+.18*clamp(o.anim*4);
    a.m.rotation.z=-.13*clamp(o.anim*4);
   }
   pose(a,o,t,add,dt);
   if(o.type&&o.type!=='paper'&&!reduce)emerge(a,o,add);
  }
  for(const o of live){
   const a=actors.get(o);
   if(o.id==='whale'&&o.spraying)jet(a,o,n,t,add);
   if(o.id==='moon'&&o.dark<=0){
    lightData.starlight.value.copy(a.p.position);lightData.starlight.value.y+=1.35;
    lightData.magicPower.value=o.anim>0?3.5:1.51;
    moonbeam(o,a.p,t,add);
   }
   a.bar.scale.setScalar(clamp(cam.position.distanceTo(a.p.position)/13,.53,1));
   clearSight(a,o);
   if(o.id==='torch'&&o.beamOn&&!o.dark){
    const from=a.parts.tip.localToWorld(new T.Vector3(0,0,.874));
    const to=new T.Vector3(.87,1.03+.89*sin(t*1.3),min(0,a.p.position.z+toys.torch.range*near/154));
    streak(from,to,0xffed9a,.079,add);
    for(let j=0;j<17;j++){
     const u=(j/17+t*.75)%1,r=.116+u*.355;
     add(gold,mix(from.x,to.x,u)+r*cos(j*4),mix(from.y,to.y,u)+r*sin(j*4),mix(from.z,to.z,u),.033);
    }
   }
  }
  volleys(n,t,add);
  for(const f of state.fx){
   if(f.type==='p'&&f.col!=='#bfe8ff'&&f.col!=='#7fd0ff')ball(k++,f.col,.6,(166-f.y)*.113,depth(f.x),.069);
   if(f.type==='ring'||f.type==='bite'||f.type==='jam')for(let j=0;j<15;j++){
    const a=j*2*PI/15,r=.68+f.t*6;ball(k++,f.type==='jam'?red:gold,cos(a)*r,.69+f.t*2,depth(f.x)+r*sin(a),.111);
   }
  }
  for(const [i,obj] of dots)if(i>=k)obj.visible=false;
  for(const [o,b] of skills)b.disabled=!o.alive||o.spUsed;
  q('.bt-score').textContent='♥'.repeat(max(0,n.hearts))+'♡'.repeat(3-max(0,n.hearts));
  q('.bt-meter i').style.width=100*n.t/n.dawn+'%';q('.bt-meter span').textContent='第 '+(n.wave+1)+' 波';
 }
 let phase='ready',time=0,age=0,step=0,dist=2.9,goal=0,offset=0,jump=0,key=0,drag,zoom=false,angle=0,score=0,bump=0,frameId;
 const jumpBtn=q('[data-jump]'),start=q('[data-run]'),skip=q('[data-skip]'),back=q('[data-exit]'),title=q('.bt-story');
 const say=(a,b)=>{title.hidden=false;title.firstElementChild.textContent=a;title.lastElementChild.textContent=b;};
 function layout(){
  const w=el.clientWidth,h=el.clientHeight;
  renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(2200000/(w*h))));renderer.setSize(w,h,false);cam.aspect=w/h;
 }
 layout();const obs=new ResizeObserver(layout);obs.observe(el);
 function end(){
  cancelAnimationFrame(frameId);obs.disconnect();el.close();el.remove();
  geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());wings.forEach(w=>w.material.map.dispose());glowTex.dispose();maps.forEach(map=>map.dispose());shadeMap.dispose();renderer.dispose();renderer.forceContextLoss();leave();
 }
 back.onclick=end;el.oncancel=e=>{e.preventDefault();phase==='shelf'?openShelf(false):end();};
 const browse=q('[data-browse]'),shelf=q('.bt-shelf'),picker=q('[data-model]');
 const castNames={small:'小影',long:'长影',moth:'影子蛾',split:'分裂影',eater:'吞光影',boss:'晚班邮差',paper:'信纸',mini:'分裂后的小影'};
 const collection=['cat','musicbox','train','boat','jar','capybara','whale','trex','egg','hatch','moon','cloud','kite','wand','pillow','torch','rocket','blocks','nailong',...Object.keys(castNames)];
 const showroom=group(scene),catalogue=new Map();
 showroom.visible=false;
 const plinth=group(showroom,0,0,-14);
 turned(0,0,0,[[-.247,0,ink],[-.246,1.512,ink],[-.207,1.542,0x4b3052],[-.18,1.562,0xae5b47],
  [-.157,1.56,gold],[-.141,1.527,0x763c45],[-.114,1.517,0x5a2e4b],[-.073,1.502,0x8e5061],[-.042,1.5,0xc97a55],
  [-.029,1.532,gold],[-.003,1.548,gold],[.016,1.522,0xe6b160],[.023,1.47,0x543854],[.031,1.438,0x34345b],[.039,1.38,0x312e58],[.039,.001,0x56416a]],90);
 for(const r of [1.228,1.34,1.448])rim(0xc68959,0,.042,0,r,.008);
 for(let i=0;i<48;i++){
  const a=i*PI/24;
  F(i%4?0xeeac5a:0xffedb0,1.282*cos(a),.041,1.282*sin(a),.018,.012,i%4?.018:.041);
  if(i%2===0)F(0xfac482,1.526*cos(a),-.09,1.526*sin(a),.037,.037,.037);
 }
 bake(plinth);
 const gallerySky=tile(1536,1024,ctx=>{
  const wash=ctx.createRadialGradient(768,517,14,768,517,489);
  for(const [r,c] of [[0,'#805488'],[.43,'#423f78'],[.69,'#282857'],[1,'#10132f']])wash.addColorStop(r,c);
  ctx.fillStyle=wash;ctx.fillRect(0,0,1536,1024);
  ctx.translate(768,512);
  for(let i=0;i<478;i++){
   const a=i*2.399,r=136+621*Math.pow(.5+.5*sin(i*427.137),.77);
   ctx.fillStyle=['#ffba72','#ffe2b3','#87d5ed','#e59ab6'][i%4];
   ctx.globalAlpha=.17+.27*(1+cos(i*1.7));
   sparkle(ctx,r*cos(a),r*sin(a),i%17?.5+1.36*(1+sin(2*i)):7);
  }
  for(const r of [309,317,397,460]){
   ctx.globalAlpha=.24;ctx.strokeStyle='#e2a482';ctx.lineWidth=r===309?2:1;
   ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.stroke();
  }
  for(let j=0;j<60;j++){
   const a=PI*j/30;
   ctx.globalAlpha=j%5?.32:.88;ctx.fillStyle='#ffd999';
   sparkle(ctx,313*cos(a),313*sin(a),j%5?3:10);
  }
 });
 const skyPanel=new T.MeshBasicMaterial({map:gallerySky,fog:false});mats.add(skyPanel);
 const cosmos=new T.Mesh(plane,skyPanel);showroom.add(cosmos);
 let subject,turn=0,tilt=.237,scale=1;
 for(const id of collection)picker.add(new Option(castNames[id]||toys[id].name,id));
 function exhibit(i){
  picker.selectedIndex=(i+collection.length)%collection.length;
  const id=picker.value,enemy=!!castNames[id];
  if(subject)subject.root.visible=false;
  if(!catalogue.has(id)){
   const o=enemy?{type:id,x:0,air:id==='moth'||id==='paper',boss:id==='boss',opened:false}:{id};
   const a=actor(o),root=group(showroom);
   actors.delete(o);trail.delete(o);root.add(a.p,a.shade);if(id==="boss"){a.m.scale.setScalar(1.09);a.shade.scale.set(3.1,2.32,1);}a.bar.visible=false;
   a.p.position.set(0,id==='moth'?1.221:.051,-14);a.shade.position.set(0,.053,-14);
   a.m.rotation.y=0;
   const height={boss:2.74,moth:2.35,small:1.68,mini:1.07,eater:1.62,split:1.71,long:2.85,train:1.89,hatch:1.61,paper:1.69,torch:1.8,boat:2.37,pillow:2.01,whale:2.11,kite:2.93,rocket:2.76}[id]||2.38;
   catalogue.set(id,{o,a,root,height});
  }
  subject=catalogue.get(id);subject.root.visible=true;turn=id==='moth'?PI+.34:-.46;
  tilt=id==='moth'?.378:.224;scale=1;
  q('[data-count]').textContent=(picker.selectedIndex+1)+' / '+collection.length+' · 拖动旋转';
 }
 function openShelf(show){
  view.setAttribute('aria-label',show?'拖动旋转，方向键切换模型':'拖动左右移动，点画面跳跃');
  world.visible=!show;phase=show?'shelf':'ready';shelf.hidden=!show;showroom.visible=show;
  q('header').hidden=q('footer').hidden=title.hidden=show;view.focus();
  if(show)exhibit(picker.selectedIndex);
 }
 browse.onclick=()=>openShelf(true);
 picker.onchange=()=>exhibit(picker.selectedIndex);
 q('[data-before]').onclick=()=>exhibit(picker.selectedIndex-1);
 q('[data-after]').onclick=()=>exhibit(picker.selectedIndex+1);
 q('[data-close]').onclick=()=>openShelf(false);
 q('[data-size]').onclick=()=>{scale=scale>1?1:1.4;};
 function inspect(t,dt){
  const {a,o,height}=subject,id=picker.value;
  backdrop.visible=false;
  rabbit.visible=footShade.visible=beam.visible=prints.visible=false;
  a.m.position.y=0;a.p.rotation.y=turn;a.aura.material.opacity=.073;
  o.anim=!reduce&&sin(t*2.48)>.64?.246*(sin(t*2.48)-.64)/.36:0;
  o.opened=!reduce&&sin(t*1.59)>.25;o.beamOn=true;
  if(id==='moth'){
   a.m.position.y=.072*sin(t*3);
   for(const {pivot,s,rear,wing} of a.parts){
    const a=sin(5*t-(rear?.6:0));
    pivot.rotation.z=s*(.296+.499*a);wing.morphTargetInfluences[0]=.528*a;
   }
  }else{
   pose(a,o,t,()=>{},dt);
   if(id==='boss')a.m.rotation.y=.075*sin(t*1.8);
  }
  const span=max(height*1.83,(id==="moth"?5.42:id==='mini'?1.89:id==="boss"?3.04:3.58)/cam.aspect);
  const distance=span/(2*Math.tan(.293)*scale),mid=height*.458;
  cam.position.set(0,mid+distance*sin(tilt),-14+distance*cos(tilt));
  cam.fov=33.6;cam.lookAt(0,mid,-14);cam.updateProjectionMatrix();
  const radius=clamp(height*.46,.57,1.04);
  plinth.scale.set(radius,min(1,radius),radius);
  cosmos.quaternion.copy(cam.quaternion);
  const skyDistance=max(14,distance+5);
  cosmos.position.set(0,0,-skyDistance).applyQuaternion(cam.quaternion).add(cam.position);
  const skySize=skyDistance*.604*max(1.8,cam.aspect/1.5);
  cosmos.scale.set(skySize*1.5,skySize,1);
  lightData.lantern.value.set(1.8,2.46,-11.86);lightData.magicPower.value=0;
 }
 function leap(){if(phase==='race'&&jump<=0){jump=.81;note(494,.14);}}
 jumpBtn.onclick=leap;
 start.onclick=()=>{
  browse.hidden=true;phase='race';age=0;start.hidden=true;jumpBtn.hidden=false;
  say('可小兔跑了好久。','左右拖动接星星，点一下跳过铅笔');note(329,.32);view.focus();
 };
 function defend(){
  browse.hidden=true;phase='battle';age=0;zoom=false;begin();title.hidden=true;jumpBtn.hidden=start.hidden=true;
  back.textContent='‹ 回到绘本';skip.textContent='靠近看';q('.bt-meter span:last-child').textContent='天亮';
  q('.bt-skills').hidden=false;jump=0;follow.hidden=false;syncFollow();
  for(const o of state.night.placed){
   const b=document.createElement('button');b.textContent=toys[o.id].sp;
   b.onclick=()=>{skill(o);view.focus();};skills.push([o,b]);q('.bt-skills').append(b);
  }
 }
 skip.onclick=()=>{
  if(phase!=='battle'){defend();return;}
  const wide=zoom||focusMoth||flight>.1;release();zoom=!wide;syncFollow();
 };
 view.onpointerdown=e=>{if(e.isPrimary){view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,goal,angle,turn,tilt,id:e.pointerId};}};
 view.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=(e.clientX-drag.x)/min(740,el.clientWidth);
  if(phase==='shelf'){
   turn=drag.turn+dx*6.28;tilt=clamp(drag.tilt+(e.clientY-drag.y)*.004,.038,1.23);
  }
  if(phase==='race')goal=clamp(drag.goal+dx*9,-2.74,2.74);
  if(phase==='battle'&&abs(dx)>.018){if(enabled)release();angle=clamp(drag.angle+dx*1.38,-.69,.63);}
 };
 view.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9){
   if(phase==='race')leap();
   else if(phase==='battle'){
    const a=new T.Vector3();let pick=null,best=1;
    for(const [o] of skills)if(actors.has(o)&&!o.spUsed){
     a.copy(actors.get(o).p.position);a.y+=1;a.project(cam);
     const err=Math.hypot((a.x+1)*el.clientWidth/2-e.clientX,(1-a.y)*el.clientHeight/2-e.clientY);
     if(err<min(70,el.clientWidth*.073)*best){best=err/min(70,el.clientWidth*.073);pick=o;}
    }
    if(pick)skill(pick);
   }
  }
  drag=null;
 };
 view.onpointercancel=()=>drag=null;
 el.onkeydown=e=>{
  if(phase==='shelf'){
   if(e.target!==picker&&['ArrowLeft','ArrowRight'].includes(e.key))exhibit(picker.selectedIndex+(e.key==='ArrowLeft'?-1:1));
   return;
  }
  if(['a','A','ArrowLeft','d','D','ArrowRight'].includes(e.key)){key=['a','A','ArrowLeft'].includes(e.key)?-1:1;e.preventDefault();}
  if(e.code==='Space'&&e.target===view){e.preventDefault();if(phase==='ready')start.click();else leap();}
 };
 el.onkeyup=()=>key=0;
 let prev=performance.now(),nearView=0,tracking=-11,watchAngle=0;
 function frame(now){
  const dt=document.hidden?0:clamp((now-prev)*.001,0,.075);prev=now;
  time+=dt;age+=dt;
  if(phase==='battle'&&state.phase!=='night'){end();return;}
  const race=phase==='race',fighting=phase==='battle',portrait=cam.aspect<.86;
  const u=race?(reduce?1:ease(age/1.93)):0;
  const backTime=phase==='home'?(reduce?1:ease((age-1.15)/2.65)):0;
  const down=phase==='home'?1-backTime:u;
  const L=mix(near,far,phase==='home'?1-ease((age-1.51)/2.1):race?(reduce?1:ease((age-2.29)/1.72)):0);
  const stretched=L>near+.12;
  run.scale.y=phase==='home'?1-ease((age-.22)/.97):ease((L-near)/52);
  run.visible=stretched&&run.scale.y>.024;
  run.scale.z=phase==='home'?L/far:1;compact.visible=!stretched;prints.visible=!fighting;field.visible=fighting;
  const breath=reduce?0:sin(time*1.62)*.5+.5;
  sleeper.position.y=3.586+.023*breath;
  sleeper.rotation.z=-.106+.009*breath;
  duvet.scale.y=1+.023*breath;duvet.position.y=-.039*breath;
  bed.position.z=-L;rug.scale.z=L;stars.position.y=.28*sin(time*.79);stars.position.x=.42*sin(time*.43);
  if(race){
   const speed=9.9*ease((age-(reduce?0:2.77))/.78)*(bump>0?.36:1);
   dist=min(far-2,dist+dt*speed);goal=clamp(goal+dt*key*5,-2.74,2.74);
   offset=mix(offset,goal,1-Math.exp(-dt*8));const before=Math.floor(step/PI);step+=dt*speed*1.41;
   if(Math.floor(step/PI)!==before&&jump===0)note(before%2?116:94,.083);
   jump=max(0,jump-dt);bump=max(0,bump-dt);
   const h=1.42*sin(PI*jump/.81);
   for(const d of hurdles)if(d>dist-speed*dt&&d<=dist&&h<.38){bump=.46;jump=.72;note(175,.16);}
   for(const g of gems){
    g.p.rotation.y=time*2.64;g.p.position.y=1.24+.15*sin(time*4);
    if(!g.hit&&abs(g.d-dist)<1.25&&abs(offset-g.x)<1.08){g.hit=true;score++;g.p.visible=false;note([523,659,880][score-1],.45);}
   }
   q('.bt-score').textContent='★ '.repeat(score)+'☆ '.repeat(3-score);
   q('.bt-meter i').style.width=(dist-2.9)/(far-4.9)*100+'%';
   title.hidden=age>4.82;
   if(dist>=far-2){phase='home';age=0;say('小兔，赶上啦。',score?'带着'+score+'颗星，和玩具一起守床。':'轮到玩具们守床啦。');jumpBtn.hidden=true;note(784,.63);}
  }
  if(phase==='home'&&age>(reduce?.65:3.84)){defend();frameId=requestAnimationFrame(frame);return;}
  const at=fighting?near-1.6:phase==='home'?L-2:dist;
  const stride=race?sin(step):0,hop=race?1.42*sin(PI*jump/.81):0;
  rabbit.position.set(offset,.096+.092*abs(stride)+hop,-at);
  rabbit.rotation.set(-.12*u+.1*hop,fighting?-2.89:-.24*(goal-offset),-.047*stride);
  head.rotation.z=stride*.066;
  ears.forEach((a,i)=>{a.rotation.x=.19+down*.74+.15*sin(step*2+i*.9+time);a.rotation.z=(i?-1:1)*.22;});
  for(const {s,leg,arm} of limbs){leg.rotation.x=s*(stride*.98+hop*.52);arm.rotation.x=-s*stride*.88;}
  lamp.rotation.z=.116*stride+.077*sin(2.27*time);
  lamp.position.y=.274+.043*abs(stride)+.055*hop;
  lamp.position.z=.011+.248*stride;scarf.rotation.set(-.18+sin(15*time)*.143,-.46+.15*cos(time*11),0);
  footShade.position.set(offset,.059,-at);beam.position.set(offset+(fighting?-.47:.45),.06,-at);
  watchAngle=reduce?+fighting:mix(watchAngle,+fighting,1-Math.exp(-dt*4));
  const a=angle*(portrait?.43:1)+(portrait?.86:(.19-.372*watchAngle-.091*nearView));
  nearView=mix(nearView,+zoom,1-Math.exp(-dt*3.7));
  const radius=mix(portrait?36:23,portrait?18:13,nearView);
  const focus=zoom&&fighting?depth(state.night.en.reduce((x,o)=>max(x,o.x),77)):-11;
  tracking=mix(tracking,focus,1-Math.exp(-dt*2.15));
  const targetZ=mix(-11,tracking,nearView);
  const wide=new T.Vector3(radius*cos(a),mix(14.3,5.61,nearView),targetZ+radius*sin(a));
  const offsetZ=phase==='home'?L-2:dist;
  const close=new T.Vector3(offset*.83+.19,2.06+hop*.26+(reduce?0:.036*abs(stride)),4.35-offsetZ);
  const aim=new T.Vector3(0,fighting?1.4:2.8,targetZ);
  if(!fighting)wide.z-=phase==='home'?L-near:0;
  if(phase==='home')aim.z-=L-near;
  cam.position.copy(wide.lerp(close,down));
  if(!reduce)cam.position.y+=sin(down*PI)*(phase==='home'?6.2:2.3);
  for(const planet of planets)planet.obj.rotation.z=planet.base+.25*sin(time*.88+planet.base);
  for(const [i,cloud] of smoke.entries()){
   const v=(i/5+time*.41)%1;
   cloud.position.set(-6.3+sin(v*5)*.55,3.66+v*4.32,-48.8-v*2.6);
   cloud.scale.setScalar(.13+.69*sin(v*PI));
  }
  aim.lerp(new T.Vector3(offset*.61,1.22,-offsetZ-5.1),down);
  cam.fov=mix(portrait?66:49,portrait?66:61,down);if(fighting)direct(state.night,dt,time,aim,portrait);
  if(!reduce&&phase==='home'){
   const rest=ease(age/.83)*(1-ease((age-1.93)/1.61));
   cam.position.lerp(new T.Vector3(1.934-.46*age,5.197,-L+(portrait?5.21:3.48)),rest);
   aim.lerp(new T.Vector3(1.13,4.147,-L-2.87),rest);
   cam.fov=mix(cam.fov,portrait?52:33.7,rest);
  }
  cam.updateProjectionMatrix();cam.lookAt(aim);
  if(fighting)cam.rotateZ(roll);
  scene.fog.density=mix(.012,.0135,down);
  backdrop.visible=cam.position.z<4.8;
  if(fighting)battle(time,dt);
  rabbit.visible=footShade.visible=beam.visible=true;
  illuminate(L,time);
  if(phase==='shelf')inspect(reduce?0:time,dt);
  renderer.render(scene,cam);frameId=requestAnimationFrame(frame);
 }
 frameId=requestAnimationFrame(frame);
 return {end};
};
