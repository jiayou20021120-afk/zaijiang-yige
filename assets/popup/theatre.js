const PaperTheatre = (() => {
 const W=1200,H=800;
 const lands={
  window:[[45,490],[73,300],[98,264],[112,141],[151,121],[194,148],[178,500],[1070,460],[1068,149],[1111,123],[1146,155],[1139,525],[1093,570],[77,605]],
  river:[[46,427],[65,357],[132,328],[202,338],[290,294],[354,274],[422,291],[488,263],[566,280],[637,242],[698,235],[756,252],[797,183],[817,164],[838,187],[859,144],[885,147],[902,177],[933,147],[952,164],[969,219],[1017,253],[1076,238],[1135,305],[1150,494],[78,523]],
  mid:[[47,441],[69,365],[158,319],[207,337],[280,304],[346,306],[421,260],[458,279],[518,257],[613,293],[678,270],[743,245],[810,256],[863,180],[888,162],[923,189],[937,171],[977,181],[997,227],[1064,236],[1129,301],[1151,508],[66,539]],
  mint:[[41,537],[54,403],[100,363],[140,383],[174,353],[246,390],[284,333],[325,319],[345,287],[371,308],[398,273],[421,325],[468,286],[507,313],[529,286],[555,334],[613,300],[648,327],[703,298],[748,333],[812,287],[849,268],[897,296],[951,264],[997,280],[1042,227],[1071,244],[1119,219],[1142,255],[1146,505],[100,577]],
  reeds:[[42,524],[67,416],[94,355],[126,340],[108,395],[167,348],[212,346],[186,375],[241,352],[321,367],[393,342],[439,359],[525,316],[568,276],[608,301],[654,246],[689,236],[672,282],[724,227],[772,205],[745,270],[804,201],[843,195],[819,246],[906,169],[952,155],[920,219],[1015,139],[1061,128],[1025,176],[1125,132],[1145,153],[1156,509],[87,559]],
  home:[[69,497],[80,201],[119,181],[160,209],[202,173],[235,192],[250,433],[995,427],[1003,193],[1053,172],[1097,203],[1136,184],[1141,492],[82,550]]
 };
 function familyArt(g) {
 const xy=[[6,473],[16,376],[36,300],[54,250],[89,226],[108,204],[100,186],[106,163],[119,142],[145,110],[179,82],[212,67],[248,64],[283,74],[302,93],[323,99],[342,127],[338,155],[327,182],[319,197],[319,209],[321,215],[317,219],[310,222],[311,227],[307,231],[307,235],[300,244],[295,256],[288,259],[273,257],[257,252],[265,260],[275,287],[292,311],[309,336],[323,368],[322,403],[341,401],[342,372],[346,323],[342,307],[331,301],[337,295],[330,290],[330,279],[333,274],[337,275],[335,265],[339,260],[346,263],[346,255],[351,248],[357,251],[357,267],[366,276],[376,268],[387,261],[394,262],[394,268],[385,275],[377,287],[379,302],[387,310],[398,331],[418,307],[434,298],[461,293],[468,294],[469,290],[440,284],[436,279],[434,268],[434,260],[432,251],[435,245],[431,236],[435,226],[448,223],[451,215],[447,208],[448,195],[441,199],[438,189],[448,168],[470,151],[500,140],[541,141],[574,151],[600,175],[624,210],[636,250],[628,280],[615,296],[602,311],[617,353],[618,392],[622,404],[651,423],[697,397],[740,396],[750,425],[753,473]];
 softOutline(g,xy.map(([x,y])=>[x*1200/760,y*1200/760]))
}
 function outline(g,points){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 }
 function softOutline(g,points){
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  g.beginPath();g.moveTo(...mid(points.at(-1),points[0]));
  for(let i=0;i<points.length;i++)g.quadraticCurveTo(...points[i],...mid(points[i],points[(i+1)%points.length]));
  g.closePath();
 }
 const ridge=[[45,225],[78,194],[114,182],[133,168],[164,171],[185,203],[215,182],[242,195],[291,166],[316,183],[362,198],[401,174],[452,167],[489,179],[531,163],[574,155],[603,118],[643,102],[668,110],[700,89],[747,100],[795,119],[829,158],[852,132],[866,65],[892,48],[922,35],[962,49],[983,27],[1024,18],[1064,33],[1091,46],[1133,80],[1147,108]];
 function windowCuts(g){
  g.beginPath();g.moveTo(69,526);g.lineTo(71,203);g.lineTo(110,174);g.lineTo(156,194);g.lineTo(153,440);g.lineTo(113,465);g.lineTo(112,506);
  g.lineTo(1080,478);g.lineTo(1077,423);g.lineTo(1049,398);g.lineTo(1049,185);g.lineTo(1085,161);g.lineTo(1127,176);g.lineTo(1135,499);
  g.lineTo(1121,527);g.lineTo(76,550);g.closePath();
 }
 function crop(g,img,sx,sy,sw,sh,x,y,w,h){
  const kx=img.naturalWidth/W,ky=img.naturalHeight/H;g.drawImage(img,sx*kx,sy*ky,sw*kx,sh*ky,x,y,w,h);
 }
 function paintWindowCuts(g,sill){
  crop(g,sill,0,0,220,638,64,149,96,382);
  crop(g,sill,1080,0,120,550,1045,135,95,360);
  crop(g,sill,15,625,1165,76,67,476,1078,82);
 }
 function arch(g,home){
  g.beginPath();g.moveTo(102,466);g.lineTo(104,247);g.bezierCurveTo(105,172,153,149,192,143);
  g.bezierCurveTo(284,122,318,79,402,84);g.quadraticCurveTo(583,home?4:17,752,78);
  g.bezierCurveTo(860,88,913,132,1005,139);g.quadraticCurveTo(1097,154,1100,228);g.lineTo(1100,462);g.closePath();
 }
 function plate(canvas,texture,edge,draw){
  const g=canvas.getContext('2d');g.clearRect(0,0,W,H);g.save();edge(g);
  g.strokeStyle='#664d35';g.lineWidth=7;g.lineJoin='round';g.stroke();g.strokeStyle='#f9e6ba';g.lineWidth=4;g.stroke();
  g.clip();if(draw)draw(g,texture);else g.drawImage(texture,0,0,W,H);
  g.save();edge(g);g.lineWidth=3.2;g.strokeStyle='#fff0bf89';g.stroke();g.restore();
  g.restore();
 }
 function botanical(g,x,y,size,kind,flip){
  g.save();g.translate(x,y);g.scale(flip?-size:size,size);
  const greens=kind==='mint'?['#415f51','#65856c','#92a16e']:['#72704c','#af9258','#cbb57d'];
  for(let j=0;j<6;j++){
   const dx=-46+j*18,bend=dx*.75,high=76+((j*43)%94);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(bend*.6,-high*.68,dx,-high);
   g.strokeStyle='#f7e7b9';g.lineWidth=6;g.stroke();g.strokeStyle=greens[j%3];g.lineWidth=3;g.stroke();
   for(let k=0;k<(kind==='mint'?3:1);k++){
    g.save();g.translate(dx*(.66+k*.13),-high*(.65+k*.13));g.rotate(dx*.008+(k%2?-.65:.38));
    g.beginPath();g.moveTo(0,6);
    if(kind==='mint'){g.bezierCurveTo(-23,1,-35,-14,-34,-29);g.quadraticCurveTo(-5,-26,0,6);}
    else{g.bezierCurveTo(-12,-5,-17,-27,-13,-51);g.bezierCurveTo(3,-41,8,-16,0,6);}
    g.strokeStyle='#f5e4b6';g.lineWidth=4;g.stroke();
    const leaf=g.createLinearGradient(-18,-14,-7,-24);
    leaf.addColorStop(0,greens[(j+k)%3]);leaf.addColorStop(.48,greens[(j+k+1)%3]);
    leaf.addColorStop(.54,greens[0]);leaf.addColorStop(1,greens[1]);g.fillStyle=leaf;g.fill();
    g.beginPath();g.moveTo(0,5);g.lineTo(kind==='mint'?-27:-11,kind==='mint'?-23:-41);g.lineWidth=1.4;g.strokeStyle='#f4e0a6';g.stroke();
    if(kind==='mint'){
     g.lineWidth=.91;g.strokeStyle='#fbdeb586';
     for(let n=1;n<=3;n++){
      const x=-6*n,y=4-6*n;
      g.beginPath();g.moveTo(x-8,y-2);g.lineTo(x,y);g.lineTo(x-2,y-10);g.stroke();
     }
    }
    g.restore();
   }
  }g.restore();
 }
 function paperProps(canvas,key){
  const g=canvas.getContext('2d');g.clearRect(0,0,W,H);
  for(const [x,y] of [[76,661],[1090,712]]){
   outline(g,[[x-13,y+5],[x+4,y-19],[x+22,y+6]]);g.fillStyle='#bea87f';g.fill();g.strokeStyle='#f4dfb3';g.lineWidth=2;g.stroke();
   outline(g,[[x+4,y-19],[x+24,y],[x+22,y+6]]);g.fillStyle='#897c5e';g.fill();}
  if(key==='window'||key==='home'){
   botanical(g,1084,706,.84,'mint',true);
   if(key==='window')botanical(g,79,613,.52,'mint',false);
   else{g.save();g.fillStyle='#dcb77b';g.strokeStyle='#f8e8c6';g.lineWidth=5;outline(g,[[29,686],[112,675],[142,697],[71,715]]);g.fill();g.stroke();g.restore();}
  }else{botanical(g,88,666,key==='mint'?.97:.80,key,false);botanical(g,1106,724,key==='reeds'?1.24:.91,key,true);}
 }
 function stampJacket(cover){
  const foil=document.createElement('canvas');
  foil.width=900;foil.height=1000;foil.className='paper-foil';foil.setAttribute('aria-hidden','true');
  cover.prepend(foil);
  const g=foil.getContext('2d');
  const gold=g.createLinearGradient(94,0,830,1000);
  for(const [at,c] of [[0,'#bb8444'],[.19,'#ffe7a2'],[.47,'#b78950'],[.74,'#f2d793'],[1,'#ac7e41']])gold.addColorStop(at,c);
  g.strokeStyle=g.fillStyle=gold;
  g.lineWidth=2.6;g.lineCap='round';
  function star(x,y,r){
   g.save();g.translate(x,y);g.scale(.76*r,r);g.beginPath();g.moveTo(1,0);
   for(let i=0;i<4;i++){
    g.quadraticCurveTo(.17,.17,0,1);g.rotate(Math.PI/2);
   }
   g.fill();g.restore();
  }
  function twig(x,y,angle,scale){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(64,-32,139,-16);g.stroke();
   for(let i=0;i<6;i++){
    const t=(i+1)/7;
    g.save();g.translate(128*t+11*t*t,48*t*t-64*t);g.rotate(-.47+t*.62);g.scale(1,i%2?-1:1);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(8,-19,32,-18);g.quadraticCurveTo(19,0,0,0);g.fill();
    g.restore();
   }
   star(149,-15,7);g.restore();
  }
  g.strokeRect(71,31,797,938);
  g.lineWidth=1.45;g.strokeRect(78,38,783,924);
  for(const side of [-1,1]){
   g.save();g.translate(470,0);g.scale(side,1);
   for(const y of [0,1000]){
    g.save();g.translate(0,y);g.scale(1,y? -1:1);
    g.lineWidth=3;
    g.beginPath();g.moveTo(392,130);g.bezierCurveTo(310,130,360,38,266,38);g.stroke();
    twig(371,55,2.87,.87);twig(373,59,1.72,.82);star(358,78,14);
    g.restore();
   }
   twig(161,854,.24,.76);star(293,874,9);
   twig(49,95,.05,.81);star(213,85,10);
   for(let j=0;j<6;j++)star(354-j*21,242+j*13+(j%2)*25,j%2?4:7);
   g.restore();
  }
  g.beginPath();g.arc(470,99,30,-1.36,2.79);g.quadraticCurveTo(499,146,476,70);g.fill();
  star(450,86,11);star(485,63,4);
  g.beginPath();g.moveTo(429,927);g.lineTo(453,927);g.moveTo(487,927);g.lineTo(511,927);g.stroke();
  star(470,927,12);
 }
 function stageCanvas(tag){
  const el=document.createElement('canvas');el.width=W;el.height=H;el.setAttribute('aria-hidden','true');el.className=tag;return el;
 }
 function mount({stage,page,narrative,closed,reduced,canTurn,advance,getSill,getRiverArt,previousProof,previousFloor,turnSound,onTurnStart}){
  const src=stage.querySelector('#readCanvas'),picture=stage.parentElement,spread=picture.parentElement;
  const key=()=>['window','river','mid',narrative.friend==='trex'?'reeds':'mint','reeds','home'][page];
  spread.classList.add('paper-spread');stage.classList.add('paper-stage');picture.classList.add('paper-desk');
  const frame=document.createElement('div');frame.className='paper-frame';picture.prepend(frame);frame.append(stage);
  const base=document.createElement('div');base.className='paper-base';base.setAttribute('aria-hidden','true');
  base.innerHTML='<i class="paper-coverboard"></i><i class="paper-left"></i><i class="paper-right"></i><i class="paper-cast"></i><i class="paper-gutter"></i>';frame.prepend(base);
  const layers=document.createElement('div');layers.className='paper-scenery';layers.setAttribute('aria-hidden','true');stage.prepend(layers);
  const sky=stageCanvas('paper-sky'),land=stageCanvas('paper-land'),water=stageCanvas('paper-water'),props=stageCanvas('paper-botany');
  layers.append(sky,land,water);
  if(previousFloor){
   previousFloor.className='paper-turn-floor';layers.append(previousFloor);
  }
  if(page===5)layers.append(stageCanvas('paper-family'));stage.append(props);
  const reeds=page===4?mountReedFold(stage):null;
  const river=page<=1&&narrative.mode==='day'&&narrative.riverArt==='crossing'?mountRiverFold(stage,narrative,getRiverArt):null;
  const riverLanding=!!(river&&page===1&&previousProof);
  if(river){river.canvas.hidden=true;frame.classList.add(page===0?'river-preview':'river-spread');}
  let riverOpen=0;
  if(page===1&&river)src.riverFold={paint:s=>river.pose(riverOpen,s),get hit(){return river.hit;}};
  const cutouts=layers.querySelector('.paper-family');
  const sheet=stageCanvas('paper-turn-sheet');
  sheet.width=1000;sheet.height=700;frame.append(sheet);
  const ink=sheet.getContext('2d');
  const proof=stageCanvas('paper-proof');proof.width=444;proof.height=296;
  const carried=Boolean(previousProof);
  if(carried)proof.getContext('2d').drawImage(previousProof,0,0);
  const stock=proof.cloneNode(),paper=stock.getContext('2d');
  function inkPage(){
   paper.fillStyle='#f5e8ca';paper.fillRect(0,0,444,296);
   paper.fillStyle='#a78d5c30';
   for(let i=0;i<480;i++){
    const x=(i*97+i*i*7)%444,y=(i*71+i*i*3)%296;
    paper.fillRect(x,y,i%4+1,.6);
   }
   paper.save();paper.globalAlpha=.71;paper.drawImage(proof,15,11,414,269);paper.restore();
  }
  if(carried)inkPage();

  const clamp=v=>Math.min(1,Math.max(0,v));
  function interval(v,a,b){
   const u=clamp((v-a)/(b-a));return u*u*(3-2*u);
  }
  function drawLeaf(theta,opacity){
   ink.clearRect(0,0,1000,700);
   if(opacity<.002)return;
   const arc=Math.sin(theta),edge=Math.cos(theta);
   ink.save();ink.globalAlpha=opacity;
   // The hinge stays on the printed gutter. Only the fore-edge curls.
   function rib(u){
    const a=theta+.24*Math.sin(Math.PI*u)*arc;
    const x=u*Math.cos(a),z=u*Math.sin(a);
    return {top:[500+454*x,354-340*z],foot:[500+486*x,659-72*u-395*z-14*u*u*arc]};
   }
   function shape(a,b){
    ink.beginPath();ink.moveTo(...a.top);ink.lineTo(...b.top);ink.lineTo(...b.foot);ink.lineTo(...a.foot);ink.closePath();
   }
   const root=rib(0),tip=rib(1);
   const shade=ink.createLinearGradient(0,343,0,662);
   shade.addColorStop(0,'rgba(74,54,34,'+(.08+.23*arc)+')');shade.addColorStop(1,'rgba(66,47,31,'+(.10+.30*arc)+')');
   ink.fillStyle=shade;shape(root,{top:[tip.top[0]+arc*63,359],foot:[tip.foot[0]+arc*88,596]});ink.fill();
   // Affine strips follow the bowed surface and keep the previous scene's ink attached.
   for(let i=0;i<32;i++){
    const u=i/32,a=rib(u),b=rib((i+1)/32),dx=b.top[0]-a.top[0];
    if(Math.abs(dx)<.05)continue;
    ink.save();shape(a,b);ink.clip();
    ink.fillStyle='#efe2c2';ink.fill();
    ink.transform(dx/13.875,(b.top[1]-a.top[1])/13.875,(a.foot[0]-a.top[0])/296,(a.foot[1]-a.top[1])/296,...a.top);
    ink.drawImage(stock,444*u,0,13.875,296,-.8,-1,15.5,299);
    if(edge<0){ink.fillStyle='rgba(246,234,207,'+(-edge*.34)+')';ink.fillRect(-1,-1,17,300);}
    const light=Math.sin(u*Math.PI*1.65+theta);
    ink.fillStyle=light>0?'rgba(255,251,223,'+light*arc*.34+')':'rgba(95,67,42,'+(-light)*arc*.20+')';
    ink.fillRect(-1,-1,17,300);ink.restore();
   }
   const rim=[...Array(33)].map((_,i)=>rib(i/32));
   ink.beginPath();ink.moveTo(...root.foot);
   for(const p of rim)ink.lineTo(...p.foot);
   ink.lineTo(...tip.top);for(const p of rim.reverse())ink.lineTo(...p.top);
   ink.save();ink.translate(0,1.5+2.7*arc);ink.lineWidth=4;ink.strokeStyle='#6c4e326e';ink.stroke();ink.restore();
   ink.lineWidth=3.1;ink.strokeStyle='#bc986a';ink.stroke();
   ink.lineWidth=.85;ink.strokeStyle='#fff3d5';ink.stroke();ink.restore();
  }
  const corner=document.createElement('button');corner.type='button';corner.className='paper-corner';corner.hidden=closed;frame.append(corner);
  let incoming=!closed,progress=-1,lastKey='',motion=null,drag=null,locked=false,ready=false,cover=null,nextState='';
  const flat={sky:-89,land:-88,cast:-87,props:-89};
  function pose(value){
   const v=clamp(value);if(Math.abs(progress-v)<.0004)return;progress=v;
   const jacket=Boolean(frame.dataset.cover);
   const joint=incoming ? .37 : .40;
   const standing=clamp((v-joint)/(1-joint));
   for(const [name,lag] of [['sky',0],['land',.09],['cast',.17],['props',.24]]){
    const rise=interval(standing,lag,1);
    stage.style.setProperty('--'+name+'-angle',((1-rise)*flat[name]).toFixed(2)+'deg');
   }
   reeds?.pose(standing);
   if(river){
    riverOpen=page===1?standing:!jacket&&!incoming&&canTurn()?interval(1-v,.14,.97):0;
    if(page===0){
     frame.style.setProperty('--sill-ink',1-interval(riverOpen,.01,.64));
     river.pose(riverOpen);
    }
   }
   frame.style.setProperty('--fold',standing.toFixed(4));
   stage.style.setProperty('--paper-light',(.82+.18*standing).toFixed(3));
   stage.style.setProperty('--paper-lift',(2+6*standing).toFixed(1)+'px');
   stage.style.setProperty('--hinge-width',(.84+.16*standing).toFixed(3));
   const crossing=incoming?interval(v,0,.37):interval(1-v,.60,1);
   const theta=incoming?Math.PI*(.5+.5*crossing):Math.PI*(page===5?1:.5)*crossing;
   const visibility=incoming?1-interval(v,.28,.37):interval(1-v,.55,.64);
   if(previousFloor){
    if(v>=joint){previousFloor.remove();previousFloor=null;}
    else previousFloor.style.clipPath='inset(0 '+(50-50*Math.cos(theta)).toFixed(2)+'% 0 0)';
   }
   corner.style.opacity=String(standing);
   drawLeaf(theta,jacket?0:visibility*(page===0&&river?1-riverOpen:1));
   frame.dataset.open=v>=.999?'yes':v<=.001?'no':'turning';
  }
  function settlePaper(){
   if(reduced)return;
   for(const [layer,angle,ms] of [[land,1.4,260],[props,3.4,340]]){
    layer.animate([0,angle,-angle*.35,0].map(a=>({transform:'perspective(1000px) rotateX('+a+'deg)'})),{duration:ms,easing:'ease-in-out'});
   }
  }
  function liftPaper(){
   for(const layer of [land,props])for(const animation of layer.getAnimations())animation.cancel();
  }
  function animate(to,duration,done){
   if(reduced){pose(to);motion=null;done?.();return;}
   motion={from:progress,to,t:0,duration,done};
  }
  function tick(dt){
   if(motion && (!incoming || ready)){const m=motion;m.t+=dt;const u=Math.min(1,m.t/m.duration);pose(m.from+(m.to-m.from)*u);
    if(u===1){motion=null;if(m.to===1)settlePaper();m.done?.();}}
   const label=canTurn()?(page===5?'合上书':'翻一页'):'拉书角';
   if(label!==nextState){if(reeds)corner.hidden=!canTurn();nextState=label;corner.textContent=label;corner.setAttribute('aria-label',canTurn()?label:'拖动书角，看看纸景怎样收起');}
  }
  function open(event){
   if(!cover)return;turnSound();frame.dataset.cover='opening';closed=false;cover.disabled=true;
   const keyboardOpen=event?.detail===0;
   animate(1,1.18,()=>{
    spread.querySelector('.window-copy').inert=false;stage.inert=false;corner.hidden=false;
    cover.remove();cover=null;delete frame.dataset.cover;
    if(keyboardOpen)stage.querySelector('#mapTouch')?.focus({preventScroll:true});
   });
  }
  function turn(commit){
   if(locked||closed)return;
   onTurnStart?.();incoming=false;liftPaper();turnSound();printLeaf();locked=true;stage.inert=true;spread.querySelector('.window-copy').inert=true;corner.disabled=true;
   animate(0,Math.max(.16,1.26*progress),commit);
  }
  corner.onpointerdown=e=>{if(locked||closed||!e.isPrimary||e.button!==0)return;
   tapPending=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:progress,moved:false};corner.setPointerCapture(e.pointerId);};
  corner.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const d=(drag.x-e.clientX+.33*(drag.y-e.clientY))/frame.clientWidth;
   if(!drag.moved){
    const slop=e.pointerType==='touch'?10:4;
    if(Math.abs(d)*frame.clientWidth<=slop)return;
    if(canTurn())onTurnStart?.();
    motion=null;incoming=false;liftPaper();printLeaf();corner.classList.add('in-hand');drag.moved=true;drag.start=progress;
   }
   const displacement=Math.min(0,e.clientX-drag.x);
   corner.style.translate=displacement+'px '+Math.min(0,e.clientY-drag.y)+'px';
   pose(drag.start-d*1.85);};
  let tapPending=false;
  function tapCorner(){
   if(canTurn())advance();else if(!locked){incoming=false;printLeaf();animate(.43,.32,()=>animate(1,.55));}
  }
  corner.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   tapPending=!drag.moved;drag=null;corner.classList.remove('in-hand');corner.style.removeProperty('translate');
   if(tapPending)return;
   if(canTurn()&&progress<.69)advance();else animate(1,.45);
  };
  corner.onlostpointercapture=corner.onpointercancel=e=>{if(drag?.id!==e.pointerId)return;tapPending=false;corner.classList.remove('in-hand');corner.style.removeProperty('translate');if(drag?.moved)animate(1,.4);drag=null;};
  corner.onclick=e=>{if(tapPending||e.detail===0)tapCorner();tapPending=false;};
  if(closed){
   cover=document.createElement('button');cover.type='button';cover.className='paper-jacket';cover.setAttribute('aria-label','翻开立体书，小灯找到了家');
   cover.innerHTML='<span class="paper-title">小灯找到了家</span><img width="680" height="400" src="assets/popup/jacket.webp" alt="" fetchpriority="high"><span class="paper-cover-action">翻开立体书　›</span>';
   stampJacket(cover);frame.append(cover);frame.dataset.cover='closed';stage.inert=true;spread.querySelector('.window-copy').inert=true;
   cover.onclick=open;
  }
  if(riverLanding)incoming=false;
  pose(riverLanding?1:closed||!reduced?0:1);
  if(!closed&&!riverLanding){
   locked=true;corner.disabled=true;stage.inert=true;spread.querySelector('.window-copy').inert=true;
   animate(1,1.5,()=>{
    incoming=false;locked=false;corner.disabled=false;stage.inert=false;spread.querySelector('.window-copy').inert=false;
   });
  }
  const plateKey=()=>key()+'/'+(narrative.weather||'')+'/'+(src.landKey||'');
  const surface=water.getContext('2d');
  function split(){
   if(src.riverFold){
    frame.dataset.scene='river';ready=true;
    const ctx=src.getContext('2d');ctx.clearRect(0,0,W,H);return;
   }
   const theme=key(),sig=plateKey();
   if(lastKey!==sig){lastKey=sig;frame.dataset.scene=theme;
    plate(sky,src,g=>arch(g,theme==='home'),(g,t)=>{
     if(theme==='home'||theme==='window')crop(g,getSill(),238,0,805,502,88,42,1024,440);
     else if(theme==='river'||theme==='mid')g.drawImage(t,0,0,560,225,85,34,1030,388);
     else g.drawImage(t,0,0,1200,500,85,40,1030,420);
    });
    if(theme==='window'||theme==='home'){
     plate(land,src,windowCuts,(g)=>paintWindowCuts(g,getSill()));
    }else if(theme==='river'||theme==='mid'){
     const yOff=130;
     const profile=ridge.map(([x,y])=>[x,y+yOff]);profile.push([1150,489],[65,513]);
     plate(land,src,g=>softOutline(g,profile),(g,t)=>g.drawImage(t,0,yOff));
    }else{
     plate(land,src,g=>softOutline(g,lands[theme]));
    }
    if(cutouts)plate(cutouts,src,familyArt);paperProps(props,theme);
   }
   surface.clearRect(0,0,W,H);surface.save();
   const floor=[[67,498],[558,473],[602,486],[652,471],[1131,481],[1184,702],[653,755],[602,773],[539,753],[16,711]];
   outline(surface,floor);surface.strokeStyle='#e9d7ad';surface.lineWidth=9;surface.lineJoin='round';surface.stroke();surface.clip();
   if(theme==='home')surface.drawImage(src,0,635,1200,165,0,467,W,318);
   else surface.drawImage(src,0,0);
   const shade=surface.createLinearGradient(0,475,0,766);shade.addColorStop(0,'#554c5335');shade.addColorStop(.24,'#302f300c');shade.addColorStop(1,'#e5d3a423');
   surface.fillStyle=shade;surface.fillRect(0,463,W,326);
   const seam=surface.createLinearGradient(551,0,658,0);
   for(const [u,c] of [[0,'#25193600'],[.38,'#3825482a'],[.46,'#38211b5d'],[.5,'#2a1b3460'],[.54,'#fff0b743'],[.75,'#fff0b718'],[1,'#fff0b700']])seam.addColorStop(u,c);
   surface.fillStyle=seam;surface.fillRect(551,473,108,300);
   surface.strokeStyle='#f1e4bb88';surface.lineWidth=2;surface.beginPath();surface.moveTo(604,481);surface.lineTo(602,770);surface.stroke();surface.restore();
   const ctx=src.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.restore();
   if(!ready&&!carried)printLeaf();ready=true;
  }
  function printLeaf(){
   const g=proof.getContext('2d');g.clearRect(0,0,444,296);
   g.save();g.globalAlpha=.8;for(const layer of [water,sky,land,cutouts,page===1?river?.canvas:null,src,props,reeds?.canvas]){if(layer)g.drawImage(layer,0,0,444,296);}g.restore();inkPage();
  }
  src.paperSplit=split;
  return {tick,turn,proof,floor:page===1&&river?null:water,get closed(){return closed;},get locked(){return locked;},get ready(){return ready;}};
 }
 function dressing(reader,page,n){
  const night=n.mode==='bedtime';
  reader.dataset.chapter=page;
  const canvas=document.createElement('canvas');
  canvas.className='desk-light';canvas.width=1800;canvas.height=1080;
  canvas.setAttribute('aria-hidden','true');reader.prepend(canvas);
  const g=canvas.getContext('2d');
  let seed=1703;
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  const rgba=(x,y,r,c)=>{
   const b=g.createRadialGradient(x,y,0,x,y,r);
   b.addColorStop(0,c);b.addColorStop(1,'transparent');
   g.fillStyle=b;g.fillRect(x-r,y-r,2*r,2*r);
  };
  const accent=night?'#6173ab55':['#e9b56d47','#6ddfd449','#d6929355','#ebbb5c4d','#a187eb55','#ffb76068'][page];
  rgba(380,220,950,accent);
  rgba(1460,770,700,night?'#3e65bb44':'#ffae5d28');
  g.save();g.translate(530,-230);g.rotate(.49);
  const ray=g.createLinearGradient(0,0,0,1380);
  ray.addColorStop(0,'#fff0b326');ray.addColorStop(1,'#fff2cd00');
  g.fillStyle=ray;g.filter='blur(18px)';
  for(const x of [-430,-19,372])for(const y of [0,661])g.fillRect(x,y,332,606);
  g.restore();
  function spray(x,y,a,scale,shade){
   g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);
   g.strokeStyle=shade?'#081c2377':'#eed29a70';g.lineWidth=2;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(40,-131,253,-239);g.stroke();
   for(let i=1;i<=12;i++){
    const v=i/13;
    for(const s of [-1,1]){
     g.save();g.translate(80*v+173*v*v,23*v*v-262*v);g.rotate(-.93+v*.43+s*(.52+random()*.53));
     const w=(51+random()*52)*(1-.6*v);
     g.scale(w,w*.24);
     const leaf=new Path2D('M0 0Q.29 -.89 1 0Q.37 .93 0 0');
     g.fillStyle=shade?'#09192180':i%3?'#719880':'#cbac66';g.fill(leaf);
     if(!shade){
      g.fillStyle='#133d3655';g.fill(new Path2D('M0 0Q.29 -.89 1 0L0 0'));
      g.strokeStyle='#f8e4af88';g.lineWidth=.013;g.beginPath();g.moveTo(0,0);g.lineTo(.9,0);g.stroke();
     }
     g.restore();
    }
   }
   g.restore();
  }
  g.save();g.filter='blur(10px)';spray(1870,-29,3.14,2.1,true);spray(-75,62,1.39,1.54,true);g.restore();
  g.save();g.globalAlpha=night?.47:.79;g.shadowOffsetY=9;g.shadowBlur=9;g.shadowColor='#091617aa';
  spray(-93,1115,-.28,1.17,false);spray(1868,1010,-1.53,.96,false);
  g.restore();
  for(let j=0;j<9600;j++){
   g.fillStyle=j%2?'#fff6cc14':'#0914151c';
   g.fillRect(random()*1800,random()*1080,random()*2,.89);
  }
  for(let j=0;j<100;j++){
   const x=random()*1800,y=104+random()*928,r=random()**4*3+1;
   if(r>3.5)rgba(x,y,28,'#ffe1813a');
   g.fillStyle=r>3?'#ffdc8ba8':'#ebd4a860';
   g.beginPath();
   for(let i=0;i<8;i++){const a=i*Math.PI/4,b=i%2?r*.35:r;g.lineTo(x+b*Math.cos(a),y+b*Math.sin(a)*1.6);}
   g.closePath();g.fill();
  }
  const nav=document.createElement('ol');nav.className='route-thread';nav.setAttribute('aria-label','故事进度');
  const marks=[
   'M5 18Q1 4 20 4Q21 20 5 18ZM3 21L15 9M10 14V9M12 12H16',
   'M2 12L12 15L22 12L18 19H6ZM6 13L12 5L17 13M12 5V14M5 22H19',
   'M4 13Q-1 4 7 4Q10 4 12 8Q20 -1 22 9Q22 14 12 21Z',
   'M4 18Q3 14 12 10Q21 14 20 18Q19 21 12 19Q5 21 4 18ZM4 8V10M10 4V6M16 4V6M21 9V11',
   'M9 13V5L19 3V15M9 17Q9 12 3 16Q0 21 6 20Q9 20 9 17ZM19 14Q19 10 14 13Q11 18 16 17Q19 17 19 14Z',
   'M2 12L12 3L22 12M5 10V20H19V10M10 20V14H14V20'];
  ['遇见','过河','帮忙','找路','回应','回家'].forEach((title,i)=>{
   const li=document.createElement('li');li.className=i<page?'past':i===page?'here':'later';
   if(i===page)li.setAttribute('aria-current','step');
   li.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[i]+'"/></svg><span>'+title+'</span>';
   nav.append(li);
  });
  reader.querySelector('.read-brand').after(nav);
  const copy=reader.querySelector('.window-copy');
  const bookmark=document.createElement('i');bookmark.className='folio-ribbon';bookmark.setAttribute('aria-hidden','true');
  bookmark.innerHTML=nav.children[page].querySelector('svg').outerHTML;copy.prepend(bookmark);
 }
 return {mount,dressing};
})();
