const LeafAtlas = (() => {
 const W=1200,H=800;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const bend=(line,u)=>{
  const index=clamp(u,0,1)*(line.length-1),i=Math.floor(index);
  return line[i]+(line[Math.min(line.length-1,i+1)]-line[i])*(index-i);
 };
 function stroke(g,points,color,size){
  if(points.length<2)return;
  const outline=StoryTools.getStroke(points,{size,thinning:.34,smoothing:.7,streamline:.18,last:true});
  g.beginPath();outline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();
 }
 function route(g,line,x,y,w,h,ink='#447772',size=5,tilt=0){
  if(!line)return;
  const points=line.map((v,i)=>[x+i*w/(line.length-1),y+v*h+tilt*i/(line.length-1)]);
  stroke(g,points,ink,size);
 }
 function lamp(g,x,y,r,ink){
  g.save();g.translate(x,y);g.fillStyle=ink;g.beginPath();
  for(let j=0;j<8;j++){const a=j*Math.PI/4,R=(j%2?.29:1)*r;j?g.lineTo(Math.cos(a)*R,Math.sin(a)*R):g.moveTo(R,0);}
  g.closePath();g.fill();g.restore();
 }
 let paperHand;
 function uninkedHand(hand){
  if(paperHand)return paperHand;
  paperHand=document.createElement('canvas');paperHand.width=1536;paperHand.height=1024;
  const g=paperHand.getContext('2d');g.scale(2,2);g.drawImage(hand,0,0,768,512);
  g.save();g.beginPath();g.moveTo(190,249);g.bezierCurveTo(240,165,329,114,449,106);
  g.bezierCurveTo(561,98,676,158,755,108);g.bezierCurveTo(688,197,616,233,542,264);
  g.quadraticCurveTo(500,292,483,285);g.quadraticCurveTo(459,260,431,286);g.lineTo(402,307);g.quadraticCurveTo(282,316,190,249);g.closePath();g.clip();
  g.filter='sepia(.98) saturate(1.32)';g.drawImage(hand,0,0,768,512);g.filter='none';
  g.fillStyle='#c1b466';g.globalCompositeOperation='color';g.fillRect(130,99,630,220);g.restore();
  return paperHand;
 }
 function mapEditor({stage,hand,sill,onSend,onSail,onClose,reduce}){
  const layer=document.createElement('section');layer.className='atlas-editor';layer.setAttribute('aria-label','画叶子地图');
  layer.innerHTML='<canvas width="1200" height="800" aria-label="在叶子上从左往右画一道河弯"></canvas><div class="atlas-prompt" role="status">从露珠画到那点星光。</div><div class="atlas-tools"><button type="button" data-bend="up">往上弯</button><button type="button" data-bend="down">往下弯</button><button type="button" data-redraw hidden>重画</button><button type="button" data-send disabled>递给小灯</button><button type="button" data-sail hidden>划进河里 · 3D ›</button></div>';
  const backToBook=document.createElement('button');backToBook.className='leave-map';backToBook.type='button';backToBook.textContent='回书页';
  backToBook.onclick=()=>{layer.remove();onClose();};layer.append(backToBook);
  stage.append(layer);
  const c=layer.querySelector('canvas'),g=c.getContext('2d'),send=layer.querySelector('[data-send]'),prompt=layer.querySelector('[role=status]');
  const sail=layer.querySelector('[data-sail]'),redo=layer.querySelector('[data-redraw]');
  function tools(ready){send.disabled=!ready;redo.hidden=sail.hidden=!ready;}
  redo.onclick=()=>{line=previous=null;points=[];tools(false);prompt.textContent='从露珠画到那点星光。';paint();};
  sail.onclick=()=>onSail(line,()=>send.click());
  const closeUp=stage.classList.contains('paper-stage')&&matchMedia('(max-width:560px)').matches;
  const left=closeUp?125:0,top=closeUp?80:0;
  if(closeUp){c.width=950;c.height=632;}
  const x0=236,y0=314,width=710,height=176,tilt=-167,back=document.createElement('canvas');
  back.width=W;back.height=H;const bg=back.getContext('2d');
  if(!stage.classList.contains('paper-stage')){
   bg.drawImage(sill,280,290,680,454,0,0,W,H);
   bg.fillStyle='#19363855';bg.fillRect(0,0,W,H);
  }
  bg.drawImage(uninkedHand(hand),-310,-123,1600,1066);
  let points=[],line=null,drag=null,previous=null,paintFrame=0;
  function waymarks(){
   const start=y0+height/2,finish=start+tilt;
   g.save();g.translate(x0,start);
   g.shadowColor='#304331a0';g.shadowBlur=6;g.shadowOffsetY=5;
   const dew=g.createRadialGradient(-9,-12,1,1,0,24);
   dew.addColorStop(0,'#fffdec');dew.addColorStop(.35,'#a1e1d6');dew.addColorStop(.77,'#388886');dew.addColorStop(1,'#f7eeb3');
   g.beginPath();g.arc(0,0,23,0,2*Math.PI);g.fillStyle=dew;g.fill();
   g.shadowColor='transparent';g.strokeStyle='#336262';g.lineWidth=2;g.stroke();
   g.fillStyle='#fff';g.beginPath();g.ellipse(-7,-10,7,4,-.57,0,Math.PI*2);g.fill();
   g.restore();g.save();g.translate(x0+width,finish);
   g.shadowColor='#ffcf28';g.shadowBlur=26;
   lamp(g,0,0,41,'#ae681d');lamp(g,0,0,35,'#fff296');lamp(g,0,0,24,'#fffef6');
   lamp(g,26,-22,12,'#fff7ce');lamp(g,-29,18,8,'#fff7ce');
   g.restore();
  }
  function paintedRiver(){
   for(const [ink,size] of [['#bc8d42',26],['#ffeabc',23],['#255762',18],['#419a9a',14]]){
    route(g,line,x0,y0,width,height,ink,size,tilt);
   }
   route(g,line,x0,y0-3,width,height,'#abebd9',3,tilt);
   for(const t of [.18,.55,.865]){
    const x=x0+t*width,y=y0+t*tilt+bend(line,t)*height;
    g.save();g.translate(x,y);
    g.fillStyle='#1f635d';g.beginPath();g.ellipse(0,1,20,10,0,0,Math.PI*2);g.fill();
    for(const k of [-1,1,0]){
     g.fillStyle=k?'#d66845':'#ffbc6a';g.strokeStyle='#853f24';g.lineWidth=1.5;
     g.beginPath();g.ellipse(k*8,-9,6,12,k*.87,0,2*Math.PI);g.fill();g.stroke();
    }
    lamp(g,0,-19,10,'#fff6b9');g.restore();
   }
  }
  function paint(){
   g.clearRect(0,0,c.width,c.height);g.save();g.translate(-left,-top);g.drawImage(back,0,0);
   if(!line&&drag===null){
    g.strokeStyle='#42695c80';g.lineWidth=3;g.setLineDash([3,13]);g.beginPath();
    g.moveTo(x0,y0+height/2);g.bezierCurveTo(430,287,716,402,x0+width,y0+height/2+tilt);g.stroke();g.setLineDash([]);
   }
   if(line)paintedRiver();
   else if(points.length){stroke(g,points,'#275e62',12);const tip=points.at(-1);
    g.beginPath();g.arc(tip[0],tip[1],8,0,Math.PI*2);g.fillStyle='#d9efe0';g.fill();g.strokeStyle='#547d70';g.lineWidth=2;g.stroke();}
   waymarks();g.restore();
  }
  function done(values){
   line=values;tools(true);prompt.textContent='画好了，去河里看看吧。';paint();
  }
  const pos=e=>{const r=c.getBoundingClientRect();const x=clamp(left+(e.clientX-r.left)*c.width/r.width,x0,x0+width),edge=y0+tilt*(x-x0)/width;return [x,clamp(top+(e.clientY-r.top)*c.height/r.height,edge,edge+height)];};
  c.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;drag=e.pointerId;c.setPointerCapture(drag);previous=line;line=null;tools(false);points=[pos(e)];prompt.textContent='手指往前走，河就跟着你。';paint();};
  function sample(e){
   const p=pos(e),last=points.at(-1);
   if(Math.hypot(p[0]-last[0],p[1]-last[1])>3)points.push(p);
  }
  c.onpointermove=e=>{
   if(e.pointerId!==drag)return;
   e.getCoalescedEvents?.().forEach(sample);sample(e);
   if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint();});
  };
  c.onpointerup=e=>{
   if(drag!==e.pointerId)return;
   cancelAnimationFrame(paintFrame);paintFrame=0;drag=null;points.push(pos(e));
   const sorted=[...points].sort((a,b)=>a[0]-b[0]);
   if(sorted.at(-1)[0]-sorted[0][0]<width*.16){restoreLine();return;}
   const left=sorted[0][0],span=sorted.at(-1)[0]-left;
   const values=Array.from({length:25},(_,i)=>{const x=left+span*i/24;let j=1;while(j<sorted.length-1&&sorted[j][0]<x)j++;
    const [a,b]=[sorted[j-1],sorted[j]],k=(x-a[0])/Math.max(1,b[0]-a[0]);
    return Math.round(clamp((a[1]+(b[1]-a[1])*k-y0-tilt*(x-x0)/width)/height,.03,.97)*100)/100;});
   for(let i=0;i<3;i++){const w=1-i/3;for(const j of [i,24-i])values[j]=Math.round((values[j]*(1-w)+.5*w)*100)/100;}
   done(values);
  };
  function restoreLine(){
   drag=null;points=[];line=previous;tools(!!line);
   prompt.textContent=line?'这条河还在。再划一笔，就能改个弯。':'划长一点，或点一个河弯。';paint();
  }
  c.onlostpointercapture=c.onpointercancel=e=>{
   if(e.pointerId!==drag)return;
   cancelAnimationFrame(paintFrame);paintFrame=0;restoreLine();
  };
  layer.querySelectorAll('[data-bend]').forEach(b=>b.onclick=()=>{const sign=b.dataset.bend==='up'?-1:1;done(Array.from({length:25},(_,i)=>Math.round(50+sign*34*Math.sin(i/24*2*Math.PI))/100));});
  send.onclick=()=>{layer.remove();onSend(line);};paint();
  if(!reduce)layer.animate([{opacity:0,transform:'scale(.89)',transformOrigin:'42% 70%'},{opacity:1,transform:'scale(1)'}],{duration:350,easing:'ease-out'});
  layer.querySelector('button').focus({preventScroll:true});
 }
 function riverPoint(line,u){return {x:174+718*u,y:552+137*(line?bend(line,u):.5)};}
 function river(g,line,t,travel,routeName){
  if(!line)return;
  const points=line.map((_,i)=>{const p=riverPoint(line,i/(line.length-1));return [p.x,p.y];});
  g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));
  g.strokeStyle='#688b9d';g.lineWidth=10;g.stroke();g.strokeStyle='#f7e3a7';g.setLineDash([12,15]);g.lineWidth=4;g.lineDashOffset=-t*12;g.stroke();g.setLineDash([]);
  const lead=routeName?Math.min(1,travel+.19):.05;
  const p=riverPoint(line,lead);lamp(g,p.x,p.y,11,'#fff3ab');g.restore();
 }
 function leafCurl(g,x,y,progress,color){
  g.save();g.translate(x,y);g.rotate(-.6);g.scale(progress,progress);
  g.fillStyle=color;g.beginPath();g.moveTo(-15,9);g.quadraticCurveTo(-22,-12,20,-15);g.quadraticCurveTo(17,8,-15,9);g.fill();
  g.strokeStyle='#46735e';g.lineWidth=1.8;g.beginPath();g.moveTo(-18,12);g.lineTo(14,-10);g.stroke();g.restore();
 }
 function scentLens(g,s,t){
  if(s.site<0||s.quiet||s.arrive>.95)return;
  const i=s.site,cat=s.friend==='cat',x=i===2?808:684,y=157;
  const active=cat?s.rub[i]:Math.min(1,s.hearing/.9);
  if(!active)return;
  g.save();g.translate(x,y);g.rotate(-.045);
  g.shadowColor='#27372388';g.shadowBlur=13;g.shadowOffsetY=7;g.fillStyle='#fff2cb';g.beginPath();g.roundRect(-166,-88,332,170,9);g.fill();g.shadowColor='transparent';
  if(cat){
   const count=i===0?3:5;
   for(let j=0;j<count;j++){const a=j/count*Math.PI*2;g.save();g.translate(Math.cos(a)*44,-12+Math.sin(a)*19);g.rotate(a);
    if(i===0){g.strokeStyle='#a88b4b';g.lineWidth=3;g.beginPath();g.moveTo(-8,6);g.quadraticCurveTo(15,-10,28,-34);g.stroke();}
    else leafCurl(g,0,0,1+active*.45,'#82a96f');g.restore();}
  }else{
   g.strokeStyle='#bda778';g.lineWidth=2;
   for(let j=0;j<3;j++){g.beginPath();g.moveTo(-111,-30+j*18);g.lineTo(111,-30+j*18);g.stroke();}
   g.strokeStyle='#5f827b';g.lineWidth=5;g.beginPath();
   for(let j=0;j<=132*active;j++){const u=j/132;let dy=i===0?Math.sin(u*17)*Math.exp(-5*(u%.5))*26:i===1?Math.sin(u*25+Math.sin(u*15))*8:16-36*Math.floor(Math.min(.999,u)*3)/2;
    const xx=-110+220*u;j?g.lineTo(xx,dy-8):g.moveTo(xx,dy-8);}g.stroke();
  }
  g.textAlign='center';g.fillStyle='#405447';g.font='24px "Songti SC",serif';
  g.fillText(cat?(i===0?'干草 · 细细的':active<1?'揉一揉，叶脉显出来了':'薄荷 · 锯齿叶缘'):['水珠 · 一滴一滴','风 · 沙沙响','芦苇 · 三声往上走'][i],0,53);
  g.restore();
 }
 return {bend,riverPoint,route,lamp,uninkedHand,mapEditor,river,scentLens};
})();
function storyEcho(g,s,n,lights,age){
 const song=s.signal==='song',seq=song?(s.notes||n.tune):(lights?.pulses||n.rhythm);
 if(!seq?.length&&!lights?.call)return;
 const entries=(seq||[]).map(e=>({...e}));
 if(!song&&lights?.held!=null)entries.push({at:(lights.held-lights.first)/1000,duration:Math.max(.09,(performance.now()-lights.held)/1000)});
 if(!entries.length)return;
 const end=Math.max(.8,...entries.map(e=>e.at+(song?.25:e.duration)));
 const echo=song?(s.phase==='answerTune'?s.clock:s.phase==='done'||s.phase==='fly'?end:-1):
    lights?.phase==='answer'?lights.time:(s.phase==='done'||s.phase==='fly'?end:-1);
 const left=155,right=1035,y=250;
 g.save();g.lineWidth=2;g.strokeStyle='#ffedb270';g.setLineDash([2,11]);
 g.beginPath();g.moveTo(left,y);g.bezierCurveTo(392,177,808,219,right,y-22);g.stroke();g.setLineDash([]);
 for(const e of entries){
  for(const reply of [false,true]){
   if(reply&&echo<e.at)continue;
   const tx=(reply?750:215)+e.at/end*215,ty=(reply?228:241)-(song?e.note*23:0);
   if(song){
    g.fillStyle=reply?'#aee7cd':'#ffe6a1';g.strokeStyle=g.fillStyle;g.lineWidth=4;g.beginPath();g.ellipse(tx,ty,11,7,-.3,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(tx+9,ty);g.lineTo(tx+9,ty-28);g.stroke();
   }else{
    const w=Math.max(10,Math.min(170,e.duration/end*200));
    g.fillStyle=reply?'#c7efd2':'#ffe68d';g.beginPath();g.roundRect(tx,ty-5,w,10,5);g.fill();
    LeafAtlas.lamp(g,tx,ty,10,'#fffae0');
   }
  }
 }
 g.restore();
}
function storyFoldbook(stage, pages, initial, onSelect, reduce, rereading=false){
 const layer=document.createElement('section');layer.className='atlas-fold';layer.setAttribute('aria-label','小满的三折旅行手记');
 layer.innerHTML='<canvas width="840" height="540" tabindex="0" aria-label="旅行手记，左右滑动翻画，也可以用方向键"></canvas><p class="atlas-note" hidden></p><nav><button type="button" data-prev aria-label="上一折">‹</button><span role="status"></span><button type="button" data-next aria-label="下一折">›</button><button type="button" data-close>把这幅讲给妈妈</button></nav>';
 stage.append(layer);const canvas=layer.querySelector('canvas'),g=canvas.getContext('2d');
 const note=layer.querySelector('.atlas-note');
 if(rereading)layer.querySelector('[data-close]').textContent='合上手记';
 const prev=layer.querySelector('[data-prev]'),next=layer.querySelector('[data-next]'),status=layer.querySelector('[role=status]');
 let index=initial,delta=0,fraction=0,direction=0,settle=null,start=null;
 const geometry=new StoryTools.FlipCalculation(0,'bottom','840','540');
 function show(){
  status.textContent=(index+1)+' / 3　'+pages[index].label;prev.disabled=index===0;next.disabled=index===pages.length-1;
  layer.toggleAttribute('data-bookmarked',pages[index].marked);
  note.textContent=pages[index].note||'';note.hidden=!note.textContent;
  canvas.dataset.index=index;folio(index);
 }
 function folio(number){
  g.drawImage(pages[number].canvas,0,0,840,540);
  const fold=g.createLinearGradient(0,0,840,0);
  for(const [u,c] of [[0,'#542f1864'],[.017,'#f1de9469'],[.035,'#55271325'],[.092,'#65441100'],[.92,'#ffefc300'],[.984,'#ffebad33'],[1,'#5033284e']])fold.addColorStop(u,c);
  g.fillStyle=fold;g.fillRect(0,0,840,540);
  g.save();g.setLineDash([9,7]);g.strokeStyle='#b77f49a6';g.lineWidth=2;g.strokeRect(13,10,814,520);g.restore();
 }
 function turn(dir,p){
  const to=index+dir;if(to<0||to>=pages.length)return;
  p=Math.max(.001,Math.min(.999,p));folio(index);
  if(!geometry.calc({x:840*(1-2*p),y:539-Math.sin(Math.PI*p)*157}))return;
  function polygon(points){g.beginPath();let drawn=0;for(const v of points){if(!v)continue;const x=dir===1?v.x:840-v.x;drawn++?g.lineTo(x,v.y):g.moveTo(x,v.y);}g.closePath();return drawn>=3;}
  g.save();if(polygon(geometry.getBottomClipArea())){g.clip();folio(to);}g.restore();
  g.save();if(polygon(geometry.getFlippingClipArea())){g.shadowBlur=13;g.shadowColor='#282b3099';const x=840*(dir===1?1-p:p),tint=g.createLinearGradient(x-125*dir,285,x+100*dir,390);
   tint.addColorStop(0,'#eee1bf');tint.addColorStop(.55,'#fdf3d9');tint.addColorStop(1,'#c4b48e');g.fillStyle=tint;g.fill();}
  g.restore();
 }
 function animate(dir,commit,from){
  if(index+dir<0||index+dir>=pages.length)return;
  direction=dir;fraction=from;
  if(reduce){index+=commit?dir:0;settle=null;show();return;}
  settle={from,to:commit?1:0,elapsed:0};
 }
 function tick(dt){
  if(!settle)return;settle.elapsed+=dt;const k=Math.min(1,settle.elapsed/.40);
  fraction=settle.from+(settle.to-settle.from)*Math.sin(k*Math.PI/2);turn(direction,fraction);
  if(k===1){if(settle.to===1)index+=direction;settle=null;show();}
 }
 prev.onclick=()=>{if(!settle)animate(-1,true,0);};next.onclick=()=>{if(!settle)animate(1,true,0);};
 canvas.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopPropagation();e.preventDefault();(e.key==='ArrowRight'?next:prev).click();}};
 layer.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();layer.remove();onSelect(null);}
  else if(['ArrowRight','ArrowLeft',' '].includes(e.key))e.stopPropagation();
 };
 let finger=null;
 canvas.onpointerdown=e=>{if(!settle&&e.isPrimary&&e.button===0){finger=e.pointerId;start=e.clientX;delta=0;canvas.setPointerCapture(e.pointerId);}};
 canvas.onpointermove=e=>{if(start===null||e.pointerId!==finger)return;delta=(start-e.clientX)/canvas.clientWidth;const dir=Math.sign(delta);if(index+dir<0||index+dir>=pages.length)return;
  direction=dir;fraction=Math.min(.96,Math.abs(delta));if(!reduce&&dir)turn(dir,fraction);};
 canvas.onpointerup=e=>{if(start===null||e.pointerId!==finger)return;finger=null;start=null;const dir=Math.sign(delta);if(dir&&index+dir>=0&&index+dir<pages.length)animate(dir,Math.abs(delta)>.12,fraction);else show();};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId!==finger)return;finger=null;start=null;show();};
 layer.querySelector('[data-close]').onclick=()=>{if(settle?.to===1)index+=direction;layer.remove();onSelect(index);};
 show();canvas.focus({preventScroll:true});layer.scrollIntoView({block:'nearest',behavior:'instant'});return {tick};
}

function drawEchoOn(canvas,scene,n,lights,age){
 if(!scene.signal)return;
 const g=canvas.getContext('2d');g.save();g.scale(canvas.width/1200,canvas.height/800);
 storyEcho(g,scene,n,lights,age);g.restore();
}
function drawAtlasKeepsake(g,friend,x,y){
 g.save();g.translate(x,y);
 if(friend==='cat'){
  g.strokeStyle='#627a4d';g.lineWidth=3;g.beginPath();g.moveTo(0,17);g.quadraticCurveTo(90,-3,180,1);g.stroke();
  for(let i=0;i<7;i++){g.save();g.translate(20+i*20,7-i);g.rotate(i%2?.48:-.45);g.fillStyle=i%2?'#7c9c68':'#9cb784';
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(4,-19,28,-15);g.quadraticCurveTo(20,2,0,0);g.fill();g.restore();}
 }else{
  g.strokeStyle='#a48046';g.fillStyle='#567b6f';g.lineWidth=3;
  for(let i=0;i<3;i++){const xx=i*61,yy=13-i*7;g.beginPath();g.ellipse(xx,yy,8,5,-.3,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(xx+6,yy);g.lineTo(xx+6,yy-22);g.stroke();}
 }
 g.restore();
}
