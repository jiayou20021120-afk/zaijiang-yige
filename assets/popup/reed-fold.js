// The two glue rays keep the same angle to the moving centre crease.
function mountReedFold(stage) {
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=800;canvas.className='reed-fold-art';canvas.setAttribute('aria-hidden','true');
 const g=canvas.getContext('2d'),tab=document.createElement('button');
 tab.type='button';tab.className='reed-tab';tab.setAttribute('role','slider');
 tab.setAttribute('aria-label','芦苇书角，往左上拖起，往右下收回');
 tab.setAttribute('aria-valuemin','0');tab.setAttribute('aria-valuemax','100');
 stage.append(canvas,tab);
 const project=([x,y,z])=>[600+x,700-.43*y-.90*z];
 const scale=(a,s)=>a.map(v=>v*s);
 const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const flat=[0,0,0],limit=1.13,length=367,beta=.89;
 const sine=Math.sin(beta),cosine=Math.cos(beta);
 const clamp=v=>Math.min(1,Math.max(0,v));
 let amount=0,spread=1,drag=null;
 function shape(points,fill,edge,width=2){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
 }
 function line(a,b,color,width,dash=[]){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([]);
 }
 function reed(root,direction,across,lean,height,green){
  const origin=project(root);
  const [dx,dy]=project(direction),[ax,ay]=project(across);
  g.save();g.transform(ax-600,ay-700,600-dx,700-dy,...origin);
  const stalk=new Path2D();stalk.moveTo(-3,0);stalk.quadraticCurveTo(lean*.16,-height*.54,lean,-height);
  stalk.quadraticCurveTo(lean*.26+5,-height*.55,3,0);stalk.closePath();
  g.strokeStyle='#ebddb0';g.lineWidth=3;g.stroke(stalk);g.fillStyle=green;g.fill(stalk);
  for(const [side,at] of [[-1,.18],[1,.37]]){
   const base=lean*at*at, y=-height*at, tip=base+side*height*.29, end=y-height*.33;
   const blade=new Path2D();blade.moveTo(base,y);blade.quadraticCurveTo(base+side*9,y-height*.22,tip,end);
   blade.quadraticCurveTo(base+side*17,y-height*.12,base,y+3);blade.closePath();
   g.fillStyle=green;g.strokeStyle='#d9d1a1';g.lineWidth=2.5;g.stroke(blade);g.fill(blade);
   line([base,y],[tip,end],'#c3c38e',1.2);
  }
  g.translate(lean,-height);g.rotate(lean/165);
  const plume=new Path2D();plume.moveTo(-2,9);
  for(const [x,y] of [[-11,2],[-9,0],[-16,-9],[-12,-8],[-17,-21],[-12,-19],[-13,-34],[-8,-29],[-6,-47],[-3,-39],[2,-55],[5,-36],[9,-43],[10,-26],[14,-30],[13,-14],[17,-17],[12,-4],[13,-5],[5,6]])plume.lineTo(x,y);
  plume.closePath();
  const grain=g.createLinearGradient(-15,0,16,0);
  grain.addColorStop(0,'#b9885e');grain.addColorStop(.52,'#e7bd82');grain.addColorStop(1,'#ab784d');
  g.strokeStyle='#f4e4bc';g.lineWidth=3;g.stroke(plume);g.fillStyle=grain;g.fill(plume);
  for(const k of [-1,1]){
   for(let n=0;n<10;n++){
    const y=3-4.4*n,reach=(13+3*Math.sin(n*3.4))*(1-n*.051);
    g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(reach*k,y-6,1.27*reach*k,y-14-4*Math.cos(n));
    g.strokeStyle=n%3?'#ffe7b6bc':'#bf85393f';g.lineWidth=1.58;g.stroke();
   }
  }
  for(let i=0;i<7;i++){
   const y=4-5.9*i,w=9-Math.abs(3-i)*1.4;
   line([0,y],[-w,y-10],'#efce8e',2.3);line([1,y-2],[w,y-12],'#946d42',1.6);
  }
  g.restore();
 }
 function paint(){
  const angle=amount*spread*limit,c=Math.cos(angle),s=Math.sin(angle);
  const k=Math.tan(angle/2),h=Math.tan(beta)*k,z=2*h/(1+k*k+h*h);
  const ridge=[-k*z,1-h*z,z],left=[-sine,cosine,0],right=[sine*c,cosine,sine*s];
  const l=scale(left,182),r=scale(right,182),tip=scale(ridge,155);
  const outer=[length*c,0,length*s],heel=[(length-53)*c,109,(length-53)*s];
  const o=project(flat),a=project(l),b=project(r),t=project(tip),pull=project(outer),back=project(heel);
  g.clearRect(0,0,1200,800);g.lineJoin='round';g.lineCap='round';
  g.save();g.globalAlpha=spread;
  const shadow=([x,y,z])=>project([x+.26*z,y-.22*z,0]);
  shape([o,shadow(outer),shadow(heel),b],'#463b3c26');
  shape([o,a,shadow(tip),shadow(r)],'#373e3840');
  const under=g.createLinearGradient(...o,...pull);
  under.addColorStop(0,'#aa966e');under.addColorStop(.22,'#d6c5a0');under.addColorStop(.88,'#e9d9b4');under.addColorStop(1,'#f6eaca');
  shape([o,pull,back,b],under,'#887952',2.5);
  line(o,pull,'#f1e2bc',3);
  for(let i=1;i<30;i++){
   const along=(i*.618)%1,deep=(i*.382+i*i*.12)%1;
   const x=between(b,pull,along),y=between(o,back,along),v=between(x,y,deep);
   line(v,[v[0]+3*c,v[1]-1],'#8c785244',1);
  }
  const corner=between(o,pull,.81),dog=between(pull,back,.64);
  shape([corner,pull,dog],'#a85f49','#85513f');line(corner,dog,'#f0cf9b',2,[5,5]);
  const plants=[[l,-46,184,'#65785a'],[l,-20,221,'#87915c'],[l,3,171,'#586c50'],[r,24,201,'#79845a'],[r,58,157,'#6d8056']];
  for(let i=0;i<plants.length;i++){
   const [edge,lean,height,color]=plants[i],root=between(edge,tip,[.19,.50,.79,.72,.34][i]);
   const along=i<3?left:right,across=i<3?scale(along,-1):along;
   reed(root,ridge,across,lean,height,color);
  }
  for(const edge of [a,b]){
   const side=g.createLinearGradient(...o,...t);
   side.addColorStop(0,edge===a?'#9a6e46':'#cb955c');
   side.addColorStop(.46,edge===a?'#c49b67':'#f2deb3');
   side.addColorStop(1,edge===a?'#f9e6ae':'#fff3d5');
   shape([o,edge,t],side,'#84683d');
  }
  for(const [edge,pulp] of [[a,'#987d4f45'],[b,'#bda37660']]){
   for(let i=1;i<=42;i++){
    const along=(i*.618)%1,depth=((i*i*11+i*17)%63)/64;
    const v=between(o,between(edge,t,along),Math.sqrt(depth));
    line(v,[v[0]+2+(i%4),v[1]-.6],pulp,1);
   }
   line(between(o,edge,.16),between(o,t,.16),'#b59b714a',1.8);
  }
  line(a,t,'#f5dfb0',3);line(t,b,'#fff1d1',3);
  line(o,t,'#a98151',3,[7,5]);line(between(o,a,.07),between(o,a,.91),'#886f52',2,[4,5]);
  line(between(o,b,.08),between(o,b,.92),'#a68b61',2,[4,5]);
  g.restore();
  tab.style.left=pull[0]/12+'%';tab.style.top=pull[1]/8+'%';
  tab.setAttribute('aria-valuenow',String(Math.round(amount*100)));
  tab.setAttribute('aria-valuetext',amount===0?'平放':amount===1?'完全立起':'展开百分之'+Math.round(amount*100));
  tab.textContent=amount>.99?'↘ 推回':'↖ 拖书角';
 }
 function set(v){amount=clamp(v);paint();}
 // Project the fingertip onto the corner's diagonal travel, then invert its arc.
 const travel=p=>length*(1-Math.cos(p*limit)+.90*Math.sin(p*limit));
 tab.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:travel(amount),moved:false};
  tab.setPointerCapture(e.pointerId);
 };
 tab.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
  if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  drag.moved=true;
  const rect=stage.getBoundingClientRect(),distance=drag.start+dx*1200/rect.width+dy*800/rect.height;
  if(distance<=0||distance>=travel(1)){set(distance<=0?0:1);return;}
  let lo=0,hi=1;for(let i=0;i<17;i++){const mid=(lo+hi)/2;if(travel(mid)<distance)lo=mid;else hi=mid;}
  set((lo+hi)/2);
 };
 tab.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const tap=!drag.moved;drag=null;if(tap)set(amount>.5?0:1);};
 tab.onlostpointercapture=tab.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
 tab.onclick=e=>{if(e.detail===0)set(amount>.5?0:1);};
 tab.onkeydown=e=>{
  const step={ArrowUp:.05,ArrowLeft:.05,ArrowDown:-.05,ArrowRight:-.05};
  if(e.key in step||e.key==='Home'||e.key==='End'){
   e.preventDefault();set(e.key==='Home'?0:e.key==='End'?1:amount+step[e.key]);
  }
 };
 paint();return {canvas,pose(v){spread=v;paint();}};
}
