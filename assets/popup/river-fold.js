// All moving parts share a single opening angle, including the whale's touch target.
function mountRiverFold(stage,narrative,getArt) {
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=800;canvas.className='river-fold-art';
 canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 const g=canvas.getContext('2d');
 const board=document.createElement('canvas');board.width=1200;board.height=800;
 const ink=board.getContext('2d');
 let previousLine,previousWeather,built=false,lastPose='',hit=null;
 function polygon(ctx,pts){
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
 }
 function piece(points,color){
  polygon(g,points);g.fillStyle=color;g.fill();g.strokeStyle='#634f41';g.lineWidth=4;g.stroke();
  g.strokeStyle='#f9e9c3';g.lineWidth=2;g.stroke();
 }
 function crease(a,b,color,dash=[]){
  g.save();g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=2.4;g.setLineDash(dash);g.stroke();g.restore();
 }
 function paintPaper(art){
  ink.clearRect(0,0,1200,800);ink.drawImage(art.bank,0,0,1200,800);
  if(narrative.weather==='fog'){
   const fog=ink.createLinearGradient(0,40,0,580);fog.addColorStop(0,'#ede5df33');fog.addColorStop(.55,'#e4e0ddad');fog.addColorStop(1,'#e2dddd00');
   ink.fillStyle=fog;ink.fillRect(0,0,1200,580);
  }
  LeafAtlas.river(ink,narrative.riverLine,0,0,null);
  previousLine=narrative.riverLine;previousWeather=narrative.weather;built=true;
 }
 function printed(path){
  g.lineJoin='round';g.strokeStyle='#75654e';g.lineWidth=10;g.stroke(path);
  g.strokeStyle='#faebc7';g.lineWidth=6;g.stroke(path);
  g.save();g.clip(path);g.drawImage(board,0,0);
  const light=g.createLinearGradient(0,454,0,565);
  light.addColorStop(0,'#14264a00');light.addColorStop(.43,'#19193477');light.addColorStop(.98,'#663e2000');
  g.fillStyle=light;g.fillRect(0,454,1200,112);g.restore();
 }
 function landscape(open){
  const spread=Math.sin(open*Math.PI/2);
  g.save();g.translate(600,538);g.scale(spread,.12+.88*spread);g.translate(-600,-538);
  const bank=new Path2D();bank.moveTo(52,514);bank.lineTo(67,343);
  bank.bezierCurveTo(120,312,143,252,207,269);bank.bezierCurveTo(291,291,319,182,399,210);
  bank.bezierCurveTo(485,243,510,167,588,195);bank.bezierCurveTo(684,222,701,119,772,150);
  bank.bezierCurveTo(838,182,871,90,944,117);bank.bezierCurveTo(1028,138,1093,206,1142,226);bank.lineTo(1152,531);bank.closePath();printed(bank);g.restore();
  for(const side of [-1,1]){
   g.save();g.translate(600,0);g.transform(spread,side*(1-spread)*.48,0,1,0,0);g.translate(-600,0);
   const edge=new Path2D();
   if(side===-1){edge.moveTo(600,476);edge.lineTo(66,495);edge.lineTo(21,686);edge.quadraticCurveTo(210,717,600,763);}
   else{edge.moveTo(600,476);edge.lineTo(1136,490);edge.lineTo(1181,683);edge.quadraticCurveTo(986,719,600,763);}
   edge.closePath();printed(edge);
   g.save();g.clip(edge);
   const tone=g.createLinearGradient(600,0,600+side*540,0);
   tone.addColorStop(0,side===1?'#333e4b52':'#f5dfa83a');tone.addColorStop(.20,'#c1b58b0a');tone.addColorStop(1,'#ffe5ab20');g.fillStyle=tone;g.fillRect(0,445,1200,330);g.restore();
   g.restore();
  }
 }
 function pose(open,state) {
  canvas.hidden=open<=.001;if(canvas.hidden){lastPose='';hit=null;return;}
  const art=getArt();if(!art.bank?.naturalWidth||!art.whale?.naturalWidth||!art.child?.naturalWidth)return;
  if(!built||previousLine!==narrative.riverLine||previousWeather!==narrative.weather){paintPaper(art);lastPose='';}
  const travel=state?.route==='whale'?state.travel:0,hold=state?.hold||0;
  const boat=state?.route==='boat',rider=state?.route==='whale';
  const rise=rider?state.rise:1;
  const key=[open,travel,hold,boat,rider,rise].join('/');
  if(key===lastPose)return;lastPose=key;
  g.clearRect(0,0,1200,800);g.lineJoin='round';
  g.save();g.globalAlpha=Math.min(1,open*4);landscape(open);g.restore();
  if(!boat&&!rider&&art.boat?.naturalWidth){
   const span=Math.sin(open*Math.PI/2);
   g.save();g.globalAlpha=open;g.translate(600+290*span,521);
   g.scale(span,.2+.8*span);
   const w=170,h=w*art.boat.naturalHeight/art.boat.naturalWidth;
   g.drawImage(art.boat,0,-h,w,h);
   const cw=38,ch=cw*art.child.naturalHeight/art.child.naturalWidth;
   g.drawImage(art.child,26,-h*.46-ch,cw,ch);g.restore();
  }
  if(boat){hit=null;return;}
  const angle=open*1.20,k=Math.tan(angle/2),h=Math.tan(.92)*k;
  const z=2*h/(1+k*k+h*h),ridge=[-k*z,1-h*z,z];
  const along=340*travel;
  const bend=narrative.riverLine?(LeafAtlas.bend(narrative.riverLine,travel)-.5)*92*Math.sin(Math.PI*travel):0;
  const origin=[552+along,727+bend];
  const project=(x,y,height)=>[origin[0]+x,origin[1]-.36*y-.88*height];
  const left=project(-166,111,0),right=project(166*Math.cos(angle),111,166*Math.sin(angle));
  const root=project(0,0,0),tip=project(165*ridge[0],165*ridge[1],165*z);
  g.save();g.globalAlpha=open;
  g.save();g.translate(origin[0]+8,origin[1]-36);g.scale(1,.205);
  const shade=g.createRadialGradient(0,0,3,0,0,224);
  shade.addColorStop(0,'#181a32a0');shade.addColorStop(.54,'#1a214960');shade.addColorStop(1,'#21183600');
  g.fillStyle=shade;g.fillRect(-224,-224,448,448);
  for(let i=0;i<4;i++){
   g.beginPath();g.ellipse(0,0,143+i*16,112+i*19,0,.2+.36*i,Math.PI-.43*i);
   g.strokeStyle=i%2?'#ffe6bbbf':'#b2ebeade';g.lineWidth=3.5;g.stroke();
  }
  g.restore();
  for(const edge of [left,right]){
   const tint=g.createLinearGradient(...root,...tip);
   tint.addColorStop(0,edge===left?'#1d4152':'#438391');
   tint.addColorStop(.6,edge===left?'#397087':'#8ecfc6');tint.addColorStop(1,'#28536a');
   piece([root,edge,tip],tint);
  }
  for(const edge of [left,right]){
   const point=(u,v)=>[root[0]*(1-u-v)+tip[0]*u+edge[0]*v,root[1]*(1-u-v)+tip[1]*u+edge[1]*v];
   g.save();polygon(g,[root,edge,tip]);g.clip();
   for(let j=0;j<5;j++){
    g.beginPath();
    for(let i=0;i<49;i++){
     const v=i/48,u=.16*j+.032*Math.sin(v*19+j*1.6);
     g.lineTo(...point(u,v));
    }
    g.strokeStyle=j%2?'#e4f8e891':'#fff5da';g.lineWidth=2.3;g.stroke();
   }
   g.restore();
  }
  for(const [edge,tint] of [[left,'#806e4f55'],[right,'#ad916648']]){
   for(let i=1;i<=25;i++){
    const u=(i*.618)%1,v=Math.sqrt((i*17%29)/29);
    const x=root[0]+v*((1-u)*edge[0]+u*tip[0]-root[0]);
    const y=root[1]+v*((1-u)*edge[1]+u*tip[1]-root[1]);
    crease([x,y],[x+2.6,y-.6],tint);
   }
  }
  crease(root,tip,'#ffefcc');crease(root,left,'#675b49',[7,6]);crease(root,right,'#9c8665',[7,6]);
  const width=540, height=width*art.whale.naturalHeight/art.whale.naturalWidth;
  const scaleY=(.13+.87*Math.sin(angle)/Math.sin(1.20))*(.79+.21*rise);
  const x=tip[0]-width*.58,y=tip[1]+8;
  g.save();g.translate(x,y);g.transform(1,0,.12*(1-open),scaleY,0,0);
  // Offset impressions give the original painted silhouette its die-cut paper edge.
  g.shadowColor='#6c655a';g.shadowOffsetY=4;g.shadowBlur=2;g.drawImage(art.whale,0,-height,width,height);
  g.shadowColor='#f9eac8';g.shadowOffsetY=-4;g.shadowBlur=1;g.drawImage(art.whale,0,-height,width,height);
  g.shadowColor='transparent';g.drawImage(art.whale,0,-height,width,height);
  g.fillStyle='#f5ffdf';
  for(let i=0;i<10;i++){
   const u=i/9;
   g.beginPath();g.arc(width*(.35+.22*u),-height*(.53+.26*u+.018*Math.sin(i)),1.7+i%3,0,Math.PI*2);g.fill();
  }
  if(rider&&rise>0&&rise<1){
   g.save();g.translate(width*.69,-height*.87);
   const pulse=Math.sin(rise*Math.PI);
   g.globalAlpha=pulse;
   for(let i=-4;i<=4;i++){
    g.strokeStyle=i%2?'#edffeb':'#a7e8e5';g.lineWidth=3;
    g.beginPath();g.moveTo(0,0);
    g.quadraticCurveTo(i*4,-142*pulse,i*16*pulse,-94*pulse+i*i*2);g.stroke();
    g.fillStyle='#fff8dc';g.beginPath();g.arc(i*22*pulse,-113*pulse+i*i*2,4,0,Math.PI*2);g.fill();
   }
   g.restore();
  }
  if(rider){
   const rw=76,rh=rw*art.child.naturalHeight/art.child.naturalWidth;
   g.drawImage(art.child,width*.51,-height*.58-rh,rw,rh);
   g.save();g.translate(width*.685,-height*.82-(1-hold)*28);g.scale(.72,.72);
   art.drawLittleLamp(g,0,0,1-hold,travel*3+rise,.85);g.restore();
  }
  g.restore();g.restore();
  hit={x:x+width*.62,y:y-height*scaleY*.49,rx:width*.46,ry:height*scaleY*.55};
  return hit;
 }
 return {canvas,pose,get hit(){return hit;}};
}
