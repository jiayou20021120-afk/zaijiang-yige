// Texture coordinates follow the painted slipper. The upper, the stitch line and the sole
// hinge separately, so the opening reveals the inside without stretching the sole.
const PaperSlipper=(()=>{
 const columns=[0,90,220,360,495,610,691];
 const welt=[261,294,291,273,245,201,137];
 const rim=[157,119,114,23,46,70,110];
 let lastOpen=-1,stock;
 function panel(g,image,a,b,c,A,B,C){
  const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-uy*vx;
  const U=B[0]-A[0],V=B[1]-A[1],X=C[0]-A[0],Y=C[1]-A[1];
  const m=(U*vy-X*uy)/det,n=(V*vy-Y*uy)/det,p=(X*ux-U*vx)/det,q=(Y*ux-V*vx)/det;
  g.save();g.beginPath();
  const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3;
  for(const [i,v] of [A,B,C].entries()){
   const dx=v[0]-cx,dy=v[1]-cy,k=.65/Math.hypot(dx,dy);
   if(i)g.lineTo(v[0]+dx*k,v[1]+dy*k);else g.moveTo(v[0]+dx*k,v[1]+dy*k);
  }
  g.closePath();g.clip();g.transform(m,n,p,q,A[0]-m*a[0]-p*a[1],A[1]-n*a[0]-q*a[1]);g.drawImage(image,0,0,691,330);g.restore();
 }
 function paperPoint(i,y,row,u){
  const x=columns[i],base=welt[i],angle=u*Math.PI*.5;
  const top=row<=1,lift=top?.12+.88*Math.sin(angle):.75+.25*u;
  return [x+(top?(i/6-.5)*44*Math.cos(angle):0),301+(base-270)*(.22+.78*u)+(y-base)*lift];
 }
 function hull(g,x,y,width,open,art){
  if(!stock){stock=document.createElement('canvas');stock.width=760;stock.height=410;}
  if(lastOpen!==open){
   const ink=stock.getContext('2d');ink.clearRect(0,0,760,410);ink.save();ink.translate(34,20);
   const rows=columns.map((_,i)=>[0,rim[i],welt[i],330]);
   for(let i=0;i<columns.length-1;i++)for(let j=0;j<3;j++){
    const indices=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
    const src=indices.map(([k,r])=>[columns[k],rows[k][r]]);
    const dst=indices.map(([k,r])=>paperPoint(k,rows[k][r],r,open));
    panel(ink,art,src[0],src[1],src[2],dst[0],dst[1],dst[2]);
    panel(ink,art,src[0],src[2],src[3],dst[0],dst[2],dst[3]);
   }
   const lip=paperPoint(1,165,1,open),crest=paperPoint(3,49,1,open);
   const heel=paperPoint(2,183,1,open),valley=paperPoint(2,143,1,open);
   ink.save();ink.globalCompositeOperation='source-atop';
   const facet=(points,tint)=>{
    ink.beginPath();ink.moveTo(...points[0]);for(const point of points.slice(1))ink.lineTo(...point);
    ink.closePath();ink.fillStyle=tint;ink.fill();
   };
   facet([lip,valley,heel],'#e2c499');facet([valley,crest,heel],'#a77c54');
   ink.lineWidth=3;ink.strokeStyle='#f4dfbd';ink.beginPath();ink.moveTo(...lip);ink.lineTo(...valley);ink.lineTo(...crest);ink.stroke();
   ink.beginPath();
   for(let i=0;i<columns.length;i++)ink.lineTo(...paperPoint(i,welt[i],2,open));
   ink.lineJoin='round';ink.lineWidth=13;ink.strokeStyle='#59302177';ink.stroke();
   ink.lineWidth=6;ink.strokeStyle='#deb160';ink.stroke();
   ink.lineWidth=2;ink.strokeStyle='#fff1c5';ink.stroke();
   const toe=paperPoint(5,welt[5],2,open),hinge=paperPoint(4,112,1,open);
   facet([crest,hinge,toe],'rgba(255,226,169,'+(.03+.15*(1-open))+')');
   ink.strokeStyle='rgba(120,65,41,'+(.12+.24*(1-open))+')';ink.beginPath();ink.moveTo(...crest);ink.lineTo(...hinge);ink.lineTo(...toe);ink.stroke();ink.restore();
   // The gusset is creased into the heel and stays pinned at its two glue points.
   const y0=paperPoint(1,welt[1],2,open)[1]-3, peak=y0-60*open;
   ink.lineJoin='round';for(const [a,b,c,color] of [
    [[60,y0],[96,peak],[104,y0-2],'#b58c58'],[[96,peak],[145,y0-6],[104,y0-2],'#f2d39e']]){
    ink.beginPath();ink.moveTo(...a);ink.lineTo(...b);ink.lineTo(...c);ink.closePath();ink.fillStyle=color;ink.fill();ink.strokeStyle='#f3deaf';ink.lineWidth=2;ink.stroke();
   }
   ink.lineCap='round';
   for(let i=0;i<columns.length-1;i++){
    const a=paperPoint(i,welt[i],2,open),b=paperPoint(i+1,welt[i+1],2,open);
    const n=Math.round((columns[i+1]-columns[i])/21);
    for(let j=0;j<n;j++){
     const t=(j+.5)/n;
     ink.save();ink.translate(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-9);
     ink.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-.42);
     ink.strokeStyle='#9f502c';ink.lineWidth=6;ink.beginPath();ink.moveTo(-5,1);ink.lineTo(5,1);ink.stroke();
     ink.lineWidth=3.5;ink.strokeStyle='#ffe4ad';ink.stroke();ink.restore();
    }
   }
   ink.restore();lastOpen=open;
  }
  const scale=width/691;
  g.drawImage(stock,x-34*scale,y-380*scale,760*scale,410*scale);
 }
 function layout(s){
  const at=LeafAtlas.riverPoint(s.riverLine,s.travel),launch=s.launch??1;
  const u=launch*launch*(3-2*launch);
  return {x:435+(at.x-435)*u,y:691+(at.y-691)*u,width:550-216*u};
 }
 function tab(s){
  const {x,y,width}=layout(s),k=width/691;
  return {x:x-width*.19,y:y-(96+153*s.hullOpen)*k};
 }
 function paint(g,s,art){
  const {x,y,width}=layout(s),open=s.hullOpen??1,k=width/691;
  const pull=s.pull||0;
  for(let j=0;j<3;j++){
   const u=(j+1)/3,mark=LeafAtlas.riverPoint(s.riverLine,u);
   g.save();g.translate(mark.x,mark.y);g.scale(1,.55);g.beginPath();g.arc(0,0,11,0,2*Math.PI);g.fillStyle=s.travel+.001>=u?'#edd89a':'#487381';g.fill();g.strokeStyle='#e7dcc1';g.lineWidth=2;g.stroke();g.restore();
  }
  g.save();g.translate(x,y);g.fillStyle='#262f3b48';g.beginPath();g.ellipse(0,0,width*.49,6+9*open,-.035,0,Math.PI*2);g.fill();
  const left=LeafAtlas.riverPoint(s.riverLine,Math.max(0,s.travel-.04)),right=LeafAtlas.riverPoint(s.riverLine,Math.min(1,s.travel+.04));
  g.rotate(.48*Math.atan2(right.y-left.y,right.x-left.x)*(s.launch??1)-.04*pull);
  hull(g,-width/2,0,width,open,art.boat);
  if(open>.65){
   const aboard=(open-.65)/.35;g.save();g.globalAlpha=aboard;
   const w=188*k,h=w*art.child.naturalHeight/art.child.naturalWidth;
   const seat=-width*.37,seatY=-width*(.06+.12*aboard);
   g.beginPath();g.moveTo(-width*.47,-width*.68);g.lineTo(0,-width*.68);
   g.lineTo(0,seatY-width*.09);g.quadraticCurveTo(-width*.24,seatY+2,-width*.47,seatY-width*.08);g.closePath();g.clip();
   g.drawImage(art.child,seat,seatY-h,w,h);g.restore();
   g.save();g.globalAlpha=aboard;const lx=-width*.13,ly=seatY-h*.96;
   const glow=g.createRadialGradient(lx,ly,0,lx,ly,36*k);
   glow.addColorStop(0,'#fff2a9d9');glow.addColorStop(1,'#ffcb7900');g.fillStyle=glow;g.fillRect(lx-36*k,ly-36*k,72*k,72*k);
   g.translate(lx,ly);g.scale(-.96*k,.96*k);art.drawLittleLamp(g,0,0,pull,3*s.travel,.78);g.restore();
  }
  if(s.phase!=='shape'){
   g.save();g.translate(-width*.15,-width*.33);g.rotate(.76+1.10*pull);g.scale(k,k);
   g.lineCap='round';g.strokeStyle='#704e38';g.lineWidth=9;g.beginPath();g.moveTo(-12,0);g.lineTo(210,0);g.stroke();
   g.strokeStyle='#eac893';g.lineWidth=4;g.stroke();
   g.beginPath();g.moveTo(175,0);g.lineTo(217,-18);g.lineTo(273,-8);g.lineTo(280,3);g.lineTo(225,17);g.closePath();
   g.fillStyle='#cfa364';g.fill();g.strokeStyle='#fff0c8';g.lineWidth=3;g.stroke();
   g.beginPath();g.moveTo(177,0);g.lineTo(276,2);g.lineTo(225,16);g.closePath();g.fillStyle='#9c754b';g.fill();
   for(let j=0;j<7;j++){
    g.strokeStyle=j%2?'#735138':'#edc28e';g.lineWidth=4;g.beginPath();g.moveTo(35+j*4,-5);g.lineTo(37+j*4,5);g.stroke();
   }
   g.strokeStyle='#f6d997';g.lineWidth=2.5;
   for(let i=0;i<3;i++){g.beginPath();g.moveTo(206+12*i,-2);g.lineTo(219+12*i,-10);g.stroke();}
   if(pull>.1){g.translate(276,2);g.rotate(-.76-1.10*pull);g.scale(1,.24);g.strokeStyle='rgba(245,236,204,'+(.8*pull)+')';g.lineWidth=4;
    for(let i=0;i<2;i++){g.beginPath();g.arc(0,0,14+14*i+14*pull,.12,3.04);g.stroke();}}
   g.restore();
  }
  g.restore();
  if(s.phase==='shape'){
   const h=tab(s);g.save();g.translate(h.x,h.y);g.scale(1.22,1.22);
   g.fillStyle='#e8d7b1';g.fillRect(-11,9,22,20);g.strokeStyle='#8f704c';g.lineWidth=2;g.strokeRect(-11,9,22,20);
   g.beginPath();g.moveTo(-26,11);g.lineTo(-26,-34);g.lineTo(-12,-46);g.lineTo(23,-42);g.lineTo(26,12);g.closePath();
   g.fillStyle='#487d74';g.fill();g.strokeStyle='#f6e5b4';g.lineWidth=4;g.stroke();g.beginPath();g.moveTo(-11,-17);g.lineTo(0,-28);g.lineTo(12,-17);g.moveTo(0,-28);g.lineTo(0,-5);g.stroke();g.restore();
  }
 }
 return {hull,layout,tab,paint};
})();
