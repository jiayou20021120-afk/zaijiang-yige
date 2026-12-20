const GuardPaint = (() => {
  const atlas = new Image();
  atlas.src = 'assets/guard/cast.webp';
  const ready = atlas.decode();
  const ids = 'trex egg rocket moon boat whale cat wand pillow cloud jar torch kite blocks train musicbox nailong capybara small long moth split eater boss mini paper hatch'.split(' ');
  const cells = new Map(ids.map((id,i) => [id, [192*(i%6),192*Math.floor(i/6)]]));
  const pigment = {
    rocket:'#ff9857', train:'#f59c80', whale:'#7be4fc', boat:'#7be4fc', wand:'#91ffdf',
    trex:'#fb8089', egg:'#a7dfa2', hatch:'#a7dfa2', cat:'#ffc082', pillow:'#ffcfbd',
    cloud:'#ffaac9', musicbox:'#ceb3ff', jar:'#fbe57a', moon:'#ffe4a0', torch:'#ffe696',
    kite:'#ffba8a', blocks:'#addda4', nailong:'#ffdd6b', capybara:'#ffd3a3'
  };
  const sizes = {small:14,long:21,moth:19,split:19,eater:18,boss:34,mini:10,paper:13};
  const sessions = new WeakMap();
  const silhouettes=document.createElement('canvas');
  ready.then(()=>{
    silhouettes.width=atlas.naturalWidth;silhouettes.height=atlas.naturalHeight;
    const ink=silhouettes.getContext('2d');ink.drawImage(atlas,0,0);
    ink.globalCompositeOperation='source-in';ink.fillStyle='#272534';ink.fillRect(0,0,silhouettes.width,silhouettes.height);
  });
  function castShadow(g,id,x,y,size) {
    if(!silhouettes.width||!atlas.naturalWidth)return;
    const [u,v]=cells.get(id);
    g.save();g.translate(x,y);g.transform(1,0,Math.max(-.44,Math.min(.64,(168-x)*.006)),-.28,0,0);
    g.globalAlpha*=.39;g.drawImage(silhouettes,u,v,192,192,-size/2,-size,size,size);g.restore();
  }

  let morningGlass;
  function lightRoom(g,s,t,dawn,quiet) {
    const n=s.night;
    const late=n?Math.max(0,Math.min(1,(n.t/n.dawn-.49)/.51)):0;
    const morning=s.phase==='dawn'?s.morning:0;
    g.save();
    if(late>0 && dawn.naturalWidth) {
      if(!morningGlass) {
        morningGlass=document.createElement('canvas');morningGlass.width=448;morningGlass.height=352;
        const c=morningGlass.getContext('2d');
        c.drawImage(dawn,121/320*dawn.naturalWidth,6/180*dawn.naturalHeight,98/320*dawn.naturalWidth,88/180*dawn.naturalHeight,0,0,448,352);
        c.globalCompositeOperation='destination-in';
        const mask=c.createRadialGradient(224,173,82,224,173,194);
        mask.addColorStop(0,'#fff');mask.addColorStop(1,'transparent');c.fillStyle=mask;c.fillRect(0,0,448,352);
      }
      g.globalAlpha=.55*late*(1-morning);g.drawImage(morningGlass,121,6,98,88);
    }
    const beat=quiet?0:Math.sin(t*1.7)*.035;
    g.globalAlpha=1;
    const lamp=g.createRadialGradient(95,58,1,95,58,23);
    lamp.addColorStop(0,'rgba(255,190,99,'+((.35+beat)*(1-morning))+')');lamp.addColorStop(1,'rgba(255,173,79,0)');
    g.fillStyle=lamp;g.fillRect(72,35,46,46);
    // The window muntin splits the two strips of light on the woven rug.
    g.save();g.transform(1,0,-1.75,1,0,0);
    const floor=g.createLinearGradient(0,131,0,176);
    floor.addColorStop(0,'rgba(244,195,130,'+(.08+.20*late)*(1-morning)+')');
    floor.addColorStop(1,'rgba(222,210,178,0)');
    g.fillStyle=floor;g.fillRect(358,132,15,44);g.fillRect(378,132,12,44);g.restore();
    if(!quiet && s.phase!=='lost') {
      for(let i=0;i<7;i++){
        const drift=(t*(1.4+i*.09)+i*7)%35,alpha=Math.sin(Math.PI*drift/35);
        g.globalAlpha=alpha*(.30+.24*late);g.fillStyle=i%2?'#f6ddae':'#fff1d0';
        g.beginPath();g.arc(163+i*3.2-drift*.62+Math.sin(t*.7+i)*1.6,73+drift,.34+i%3*.09,0,Math.PI*2);g.fill();
      }
    }
    g.restore();
  }
  function effects(n) {
    if (!sessions.has(n)) sessions.set(n,{marks:new Map(),casts:new Map(),flashes:new Map()});
    return sessions.get(n);
  }
  function hit(n,source,target) {
    if (!source) return;
    const {marks,flashes}=effects(n);
    let contacts=marks.get(source);
    if (!contacts) {contacts=new Map();marks.set(source,contacts);}
    const previous=contacts.get(target);
    if (previous && n.t-previous.time<.24) return;
    contacts.set(target,{time:n.t});
    flashes.set(source,n.t);
  }
  function cast(n,p) {effects(n).casts.set(p,n.t);}
  function sprite(g,id,x,base,size) {
    const [u,v]=cells.get(id);
    g.drawImage(atlas,u,v,192,192,x-size/2,base-size,size,size);
  }
  function icon(id) {
    const c=document.createElement('canvas');
    c.width=c.height=128;c.style.imageRendering='auto';
    const draw=()=>sprite(c.getContext('2d'),id,64,126,124);
    if (atlas.naturalWidth) draw(); else ready.then(draw);
    return c;
  }
  function oval(g,x,y,w,h,color,fill) {
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);
    if (fill) {g.fillStyle=color;g.fill();} else {g.strokeStyle=color;g.stroke();}
  }
  function star(g,x,y,r,color) {
    g.beginPath();
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4, len=i%2?r*.3:r;
      const xx=x+Math.cos(a)*len,yy=y+Math.sin(a)*len;
      if(i) g.lineTo(xx,yy); else g.moveTo(xx,yy);
    }
    g.closePath();g.fillStyle=color;g.fill();
  }
  function path(g,points,color,width) {
    g.beginPath();g.moveTo(...points[0]);
    for(const pt of points.slice(1)) g.lineTo(...pt);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function bar(g,x,y,size,ratio,color) {
    g.fillStyle='#211c32';g.fillRect(x-size/2-.4,y-.4,size+.8,2);
    g.fillStyle=color;g.fillRect(x-size/2,y,size*Math.max(0,Math.min(ratio,1)),1.2);
  }
  function toy(g,id,x,y,p,t,TOYS,RM) {
    const raised=p && p.anim>0;
    const jump=raised&&!RM?(id==='nailong'?3.7:1.1):0;
    const size=id==='hatch'?14:21;
    g.save();
    if(p&&!p.alive) g.globalAlpha=.28;
    else if(p&&p.dark>0) g.globalAlpha=.42;
    castShadow(g,id,x,y,size);
    oval(g,x,y,7.4,1.5,'#3e3044b3',true);
    g.lineWidth=.45;oval(g,x,y-.15,7.6,1.55,'#ffda95bc',false);
    g.translate(x,y-jump);g.rotate(raised&&!RM?-.06:0);
    sprite(g,id,0,0,size);g.restore();
    if(!p||!p.alive) return;
    if(p.maxhp && p.hp<p.maxhp) bar(g,x,y+2,12,p.hp/p.maxhp,'#abdf97');
    if(p.life!==undefined) bar(g,x,y+2,9,p.life/TOYS.hatch.life,'#abdf97');
    if(p.dark>0) oval(g,x,y-size,2.1,1.7,'#393149',true);
    if(p.boost>0) note(g,x+6,y-15-Math.sin(t*4),2.4);
  }
  function note(g,x,y,r) {
    g.lineWidth=.65;g.strokeStyle='#53345d';g.fillStyle='#efcaff';
    g.beginPath();g.ellipse(x,y,r*.56,r*.36,-.4,0,7);g.fill();g.stroke();
    path(g,[[x+r*.46,y],[x+r*.46,y-r*1.5],[x+r*1.12,y-r*1.2]],'#ecc7ff',.85);
  }
  function enemyBase(e,LANE) {return e.air?e.y+sizes[e.type]*.43:LANE+1.6;}
  function enemy(g,e,t,LANE,RM) {
    const size=sizes[e.type],base=enemyBase(e,LANE);
    const step=e.stun>0||RM?0:Math.sin(t*(e.air?7:5)+e.seed);
    g.save();
    if(e.fade!==undefined) g.globalAlpha*=Math.max(0,1-e.fade);
    if(!e.air)castShadow(g,e.type,e.x,base,size);
    g.save();g.translate(e.x,base);
    if(!e.air) oval(g,0,-.4,size*.31,1.3,'#282345a6',true);
    g.rotate(step*(e.air?.062:.035));sprite(g,e.type,0,-Math.abs(step)*.65,size);g.restore();
    if(e.hp<e.maxhp||e.boss) bar(g,e.x,base-size-1.5,e.boss?21:9,e.hp/e.maxhp,'#c4acf5');
    if(e.stun>0) {
      const y=base-size-4;
      g.lineWidth=.45;oval(g,e.x,y,3.8,.95,'#ffedaa',false);
      star(g,e.x+3*Math.cos(t*5),y+.7*Math.sin(t*5),1.6,'#fff5b9');
    }
    if(e.glue>0||e.slowT>0) {
      g.lineWidth=.85;oval(g,e.x,base-1,size*.34,1.15,e.glue>0?'#ffb0d4':'#fb798d',false);
    }
    g.restore();
  }
  function stitch(g,x,y,r,color) {
    g.beginPath();g.moveTo(x-r,y-r*.78);g.lineTo(x+r,y+r*.78);
    g.moveTo(x+r,y-r*.78);g.lineTo(x-r,y+r*.78);
    g.lineWidth=.65;g.strokeStyle=color;g.stroke();
  }
  function button(g,slot,allowed,focus,occupied) {
    const {x,y}=slot, w=slot.high?9.3:8.1;
    if(slot.high) {
      g.fillStyle='#6d4b36';g.beginPath();g.roundRect(x-10,y-.25,20,1.65,.7);g.fill();
    }
    oval(g,x,y+.75,w+.65,3.3,'#302a3380',true);
    oval(g,x,y,w,3.05,allowed?(focus?'#b8804b':'#937545'):'#494444',true);
    g.lineWidth=focus?1.12:.8;
    oval(g,x,y,w,3.05,allowed?(focus?'#fff0ba':'#edd8a8'):'#9a9184',false);
    g.setLineDash([1.4,1.2]);g.lineWidth=.55;
    oval(g,x,y,w-1.65,1.95,allowed?'#f8e2b8':'#a2988d',false);g.setLineDash([]);
    if(!allowed){stitch(g,x,y,2.1,'#e7d8c8');return;}
    if(!occupied) {
      for(const dx of [-1.35,1.35]) oval(g,x+dx,y,.58,.48,'#433734',true);
      path(g,[[x-1.35,y],[x+1.35,y-.12]],'#ecd1a1',.45);
    }
    if(focus) {
      path(g,[[x-w-3,y-.5],[x-w-1.4,y],[x-w-3,y+.5]],'#ffe7ae',.75);
      path(g,[[x+w+3,y-.5],[x+w+1.4,y],[x+w+3,y+.5]],'#ffe7ae',.75);
    }
  }
  function rangeThread(g,plan,air) {
    const {left,right}=plan, y=air?123:165.3;
    const color=air?'#c5e7f0':'#ffe4a3', shade=air?'#395d76':'#805331';
    const bend=air?1.7:.4;
    g.beginPath();g.moveTo(left,y);g.quadraticCurveTo((left+right)/2,y+bend*2,right,y);
    g.strokeStyle=shade;g.lineWidth=2.0;g.stroke();
    g.lineWidth=1.1;g.strokeStyle=color;g.setLineDash(air?[2.4,1.4]:[3.4,.8]);g.stroke();g.setLineDash([]);
    for(const x of [left,right]) {
      oval(g,x,y,1.3,1.3,shade,true);
      oval(g,x,y,.76,.76,color,true);
    }
    // Keep short contact ranges visible underneath the target sample.
    if(right-left>15) {
      const x=left+(air?7:-1.5);
      sprite(g,air?'moth':'small',x,y-.8,air?12.5:8.5);
    }
  }
  function arrange(g,plan,slots,toys) {
    g.save();g.lineCap='round';g.lineJoin='round';
    slots.forEach((slot,i)=>button(g,slot,!plan||plan.allowed[i],plan&&plan.i===i,toys.some(toy=>toy.floor===i)));
    if(plan) {
      const {slot,radius}=plan;
      if(plan.support) {
        g.lineWidth=.75;g.setLineDash([2.1,1.3]);
        oval(g,slot.x,slot.y,radius,radius,'#e8cbe8',false);g.setLineDash([]);
        for(const ally of toys) {
          if(ally===plan.toy||ally.floor==null)continue;
          let at=slots[ally.floor];
          if(ally===plan.other&&plan.moving) {
            if(plan.toy.floor==null||!plan.swapAllowed)continue;
            at=slots[plan.toy.floor];
          }
          if(Math.hypot(at.x-slot.x,at.y-slot.y)<=radius) note(g,at.x+5,at.y-17,2.5);
        }
      } else {
        if(plan.ground) rangeThread(g,plan,false);
        if(plan.sky) rangeThread(g,plan,true);
      }
    }
    g.restore();
  }
  function actors(g,t,S,SLOTS,TOYS,RM,LANE,plan) {
    if(S.phase==='arrange') {
      if(S.rehearsal) {
        const r=S.rehearsal;
        for(const p of r.placed) toy(g,p.id,p.x,p.y,p,t,TOYS,RM);
        g.save();
        if(r.fade>0) g.globalAlpha*=Math.max(0,1-r.fade);
        for(const e of r.en) if(!e.dead) enemy(g,e,t,LANE,RM);
        g.restore();
        return;
      }
      for(const ty of S.toys) if(ty.floor!=null) {
        const slot=SLOTS[ty.floor];
        g.save();
        if(plan && plan.moving && (ty===plan.toy || ty===plan.other)) g.globalAlpha=.28;
        toy(g,ty.id,slot.x,slot.y-(S.sel===ty?1.2:0),null,t,TOYS,RM);
        g.restore();
      }
      if(plan && plan.moving) {
        g.save();g.globalAlpha=.73;
        sprite(g,plan.toy.id,plan.slot.x,plan.slot.y-.8,21);
        g.restore();
      }
      return;
    }
    const n=S.night;
    if(!n) return;
    for(const p of n.placed) toy(g,p.id,p.x,p.y,p,t,TOYS,RM);
    g.save();
    if(S.phase==='lost') g.globalAlpha=.29;
    for(const e of n.en) if(!e.dead) enemy(g,e,t,LANE,RM);
    g.restore();
  }
  function projectiles(g,n) {
    for(const pr of n.pr) {
      if(pr.kind==='lob') {
        const u=Math.min(1,pr.t/pr.dur);
        const trace=[];
        for(let i=0;i<=8;i++) {
          const k=Math.max(0,u-(8-i)*.024);
          trace.push([pr.x0+(pr.x1-pr.x0)*k,pr.y0+(pr.y1-pr.y0)*k-Math.sin(k*Math.PI)*26]);
        }
        path(g,trace,'#9b5039',1.8);path(g,trace,'#ffd398',.9);
        g.save();g.translate(pr.x,pr.y);
        g.rotate(Math.atan2(pr.y1-pr.y0-26*Math.PI*Math.cos(u*Math.PI),pr.x1-pr.x0));
        path(g,[[-2,0],[-4.1,0]],'#ffcc6b',1.6);
        g.fillStyle='#fff1c5';g.fillRect(-2,-.95,3.2,1.9);
        g.beginPath();g.moveTo(1,-1.25);g.lineTo(3,0);g.lineTo(1,1.25);g.fillStyle='#ef7861';g.fill();g.restore();
      } else {
        const angle=Math.atan2(pr.vy,pr.vx);
        const start=[pr.x-4*Math.cos(angle),pr.y-4*Math.sin(angle)];
        path(g,[start,[pr.x,pr.y]],pigment[pr.src.id],.8);
        star(g,pr.x,pr.y,2.1,pigment[pr.src.id]);
      }
    }
    for(const w of n.waves) {
      if(w.src.id==='train') {
        path(g,[[w.x,164],[Math.min(w.src.x,w.x+14),164]],'#eec7a0',.85);
        sprite(g,'train',w.x,165,13);
      } else {
        g.beginPath();g.moveTo(w.x+7,165);g.quadraticCurveTo(w.x-5,165,w.x,156);g.quadraticCurveTo(w.x-5,157,w.x-4,161);
        g.quadraticCurveTo(w.x-3,151,w.x+2,154);g.quadraticCurveTo(w.x+1,161,w.x+7,165);
        g.fillStyle='#5cbacd';g.fill();g.lineWidth=.65;g.strokeStyle='#defaff';g.stroke();
      }
    }
  }
  function contacts(g,n,TOYS,LANE) {
    const {marks,flashes}=effects(n);
    for(const [p,time] of flashes) {
      const age=n.t-time;
      if(age>.24){flashes.delete(p);continue;}
      g.globalAlpha=.85*(1-age/.24);
      star(g,p.x-4,p.y-11,2.35,pigment[p.id]);
    }
    for(const [p,targets] of marks) {
      const color=pigment[p.id], style=TOYS[p.id].style;
      for(const [e,mark] of targets) {
        const age=n.t-mark.time;
        if(age>.3){targets.delete(e);continue;}
        const x=e.x,y=enemyBase(e,LANE)-sizes[e.type]*.47;
        g.globalAlpha=(1-age/.3)*.88;
        if(style==='beam') {
          oval(g,x,y,sizes[e.type]*.42,sizes[e.type]*.34,'rgba(255,244,178,.34)',true);
        }
        if(['spray','melee','block'].includes(style)) {
          g.beginPath();g.moveTo(p.x-3,p.y-8);
          g.quadraticCurveTo((p.x+x)/2,Math.min(p.y-8,y)-(style==='spray'?5:2),x,y);
          g.lineWidth=style==='spray'?1.1:.78;g.strokeStyle=color;g.stroke();
        }
        const r=Math.min(6,sizes[e.type]*.38)+age*5;
        for(const side of [-1,1]) path(g,[[x+side*(r-.5),y-2],[x+side*(r+.5),y],[x+side*(r-.5),y+2]],color,.85);
      }
      if(!targets.size) marks.delete(p);
    }
    g.globalAlpha=1;
  }
  function casts(g,n,TOYS,BED_X) {
    const {casts}=effects(n);
    for(const [p,time] of casts) {
      const age=n.t-time;
      if(age>1.25){casts.delete(p);continue;}
      const color=pigment[p.id];
      g.globalAlpha=Math.min(1,(1.25-age)*3);
      const y=Math.max(44,p.y-23);
      g.font='bold 4.2px "PingFang SC",sans-serif';g.textAlign='center';g.textBaseline='middle';
      const label=TOYS[p.id].sp,w=g.measureText(label).width+6;
      g.beginPath();g.roundRect(p.x-w/2,y-3.1,w,6.2,2);
      g.fillStyle='#272437';g.fill();g.lineWidth=.48;g.strokeStyle=color;g.stroke();
      g.fillStyle=color;g.fillText(label,p.x,y+.2);
      g.lineWidth=.8;oval(g,p.x,p.y,8+age*3,2,color,false);
      if(p.id==='musicbox') for(const q of n.placed) if(q.alive) note(g,q.x-4,q.y-17-age*4,2);
      if(p.id==='cat') {g.fillStyle='#ff9d9d';g.font='bold 8px sans-serif';g.fillText('♥',BED_X+8,133-age*6);}
      if(p.id==='moon') {
        g.lineWidth=.8;g.beginPath();g.arc(p.x,p.y-10,4+age*11,Math.PI*.95,Math.PI*2);g.strokeStyle=color;g.stroke();
      }
    }
    g.globalAlpha=1;
  }
  function wash(g,f,bed) {
    const age=f.t;
    if(f.type==='wave') {
      const x=bed-age*220;
      g.globalAlpha=Math.max(0,1-age/.8);
      g.beginPath();g.moveTo(x+9,167);
      g.bezierCurveTo(x-4,160,x+2,134,x-5,125);
      g.bezierCurveTo(x-9,119,x-14,126,x-12,130);
      g.bezierCurveTo(x-23,112,x-5,109,x+1,123);
      g.bezierCurveTo(x+9,136,x+3,153,x+18,166);
      g.closePath();const water=g.createLinearGradient(0,117,0,168);
      water.addColorStop(0,'#e0f7e9');water.addColorStop(.29,'#82c9cbdd');water.addColorStop(.78,'#4d92a7b8');water.addColorStop(1,'#a7dad188');
      g.fillStyle=water;g.fill();g.lineWidth=.9;g.strokeStyle='#def6e8';g.stroke();
      g.beginPath();g.moveTo(x-10,125);g.bezierCurveTo(x-1,116,x-1,142,x+4,150);
      g.bezierCurveTo(x+7,161,x+9,164,x+15,165);g.strokeStyle='#e6fcdfb3';g.lineWidth=.65;g.stroke();
      for(let i=0;i<3;i++){
        const dx=x+10+i*5,yy=164+i%2;
        g.beginPath();g.moveTo(dx,yy);g.quadraticCurveTo(dx+6,yy+1.5,dx+12,yy-.5);g.strokeStyle='#a2dace';g.stroke();
      }
      for(let k=0;k<4;k++) oval(g,x-7-k*2,119+k*3+Math.sin(age*7+k)*2,1.2,.7,'#d7f8ff',true);
    } else if(f.type==='beamflash') {
      g.globalAlpha=Math.max(0,1-age/.6);
      const light=g.createLinearGradient(f.x,f.y,f.x-125,f.y);
      light.addColorStop(0,'#fff5bcdb');light.addColorStop(1,'#ffe4a633');
      g.fillStyle=light;g.beginPath();g.moveTo(f.x-5,f.y-1);g.lineTo(f.x-125,106);
      g.lineTo(f.x-125,172);g.lineTo(f.x-5,f.y+1);g.fill();
      path(g,[[f.x-125,106],[f.x-5,f.y],[f.x-125,172]],'#ffeac9',.5);
    } else if(f.type==='jam') {
      const k=age/.5;
      g.globalAlpha=Math.max(0,1-k);
      for(let j=0;j<9;j++) {
        const u=(j+1)/10, x=f.x-(f.big?74:38)*k*u;
        const y=f.y-5*Math.sin(u*Math.PI)+((j%3)-1)*3+k*k*7;
        oval(g,x,y,1+j%2,.85,'#f2849d',true);
      }
    }
  }
  function damageNumbers(g,fx) {
    const occupied=[];
    g.font='bold 4px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
    for(let i=fx.length-1;i>=0;i--) {
      const f=fx[i];
      if(f.type!=='num'||f.done) continue;
      const x=f.x+3,y=f.y-4-f.t*8;
      if(occupied.some(point=>Math.abs(x-point.x)<7&&Math.abs(y-point.y)<5)) continue;
      occupied.push({x,y});
      g.globalAlpha=1-(f.t/.75)**2;
      g.strokeStyle='#292237';g.lineWidth=1;g.strokeText(f.v,x,y);
      g.fillStyle=f.v>=8?'#ffda94':'#fff5dc';g.fillText(f.v,x,y);
    }
    g.globalAlpha=1;
  }
  function justCast(n) {
    for(const time of effects(n).casts.values()) if(n.t-time<1.15) return true;
    return false;
  }
  function crossing(g,leak,lane,bed,name) {
    const size=sizes[leak.type], base=leak.air?leak.y+size*.43:lane+1;
    const top=base-size, labelX=bed+3, labelY=top-16;
    g.save();g.lineCap='round';
    oval(g,bed,base-size*.47,size*.62,size*.56,'rgba(255,216,155,.19)',true);
    g.lineWidth=1.1;g.strokeStyle='#efb6a2';g.setLineDash([2,1.5]);
    g.beginPath();g.moveTo(bed-24,base-1);g.quadraticCurveTo(bed-12,base+(leak.air?-4:1),bed,base);g.stroke();g.setLineDash([]);
    sprite(g,leak.type,bed,base,size);stitch(g,bed+4,base,2,'#ffcfad');
    g.font='600 7px "Songti SC",serif';
    const width=g.measureText(name).width+8;
    g.strokeStyle='#dda18d';g.beginPath();g.moveTo(bed,top+1);g.quadraticCurveTo(bed+1,top-4,labelX+4,labelY+8);g.stroke();
    g.translate(labelX,labelY);g.rotate(-.045);
    g.fillStyle='#f5e5bf';g.strokeStyle='#a77a58';g.lineWidth=.65;
    g.beginPath();g.roundRect(0,0,width,11,1.5);g.fill();g.stroke();
    g.fillStyle='#513d32';g.textBaseline='middle';g.fillText(name,4,5.8);g.restore();
  }
  function bedThread(g,e,toy,lane,bed,danger) {
    const base=enemyBase(e,lane), top=base-sizes[e.type], y=e.air?base+1:lane+1;
    g.save();g.lineCap='round';g.lineJoin='round';
    if(danger) {
      g.beginPath();g.moveTo(e.x,y);g.quadraticCurveTo((e.x+bed)/2,y+1.5,bed,y);
      g.strokeStyle='#753e44';g.lineWidth=1.65;g.stroke();
      g.setLineDash([2.4,1.1]);g.strokeStyle='#ffb8a6';g.lineWidth=.85;g.stroke();g.setLineDash([]);
      stitch(g,bed,y,1.9,'#ffd1b5');
    }
    const h=top-4.5;
    g.fillStyle=danger?'#9a4952':'#96723e';g.strokeStyle='#ffdfc6';g.lineWidth=.55;
    g.beginPath();g.moveTo(e.x-2.2,h-2);g.lineTo(e.x+2.2,h-2);
    g.lineTo(e.x,h+.9);g.closePath();g.fill();g.stroke();
    if(toy) {
      const x=toy.x+6, yy=Math.max(44,toy.y-18);
      oval(g,x,yy,3.3,3.3,'#664931',true);g.lineWidth=.6;oval(g,x,yy,3.3,3.3,'#ffe2a0',false);
      star(g,x,yy,2.5,'#ffe7a1');
    }
    g.restore();
  }
  function beams(g,n,TOYS,LANE) {
    for(const p of n.placed) {
      if(!p.alive||p.dark>0||TOYS[p.id].style!=='beam'||!p.beamOn) continue;
      const R=TOYS[p.id].range*(p.high?1.18:1), lx0=p.x-5.2, ly0=p.y-10.5, lx=Math.max(38,p.x-R), rx=p.x+4;
      if(lx>=rx) continue;
      const targets=n.en.filter(e=>!e.dead&&e.x<=rx&&p.x-e.x<=R);
      const hit=p.beamHit||targets.length>0;
      g.save();
      const light=g.createLinearGradient(lx0,ly0,lx,p.high?142:ly0);
      light.addColorStop(0,hit?'rgba(255,249,196,.56)':'rgba(255,244,182,.36)');
      light.addColorStop(.55,hit?'rgba(255,238,162,.34)':'rgba(255,232,156,.20)');
      light.addColorStop(1,hit?'rgba(255,228,148,.18)':'rgba(255,226,148,.09)');
      g.fillStyle=light;
      g.beginPath();
      if(p.high) {
        g.moveTo(lx0-1.6,ly0-1);
        g.lineTo(lx,112);g.lineTo(lx,169);g.lineTo(rx,169);
        g.lineTo(rx,Math.max(ly0+6,113));g.lineTo(lx0+2.4,ly0+1.4);
      } else {
        g.moveTo(lx0+1.8,ly0-2);
        g.lineTo(rx,113);g.lineTo(lx,112);g.lineTo(lx,169);
        g.lineTo(rx,169);g.lineTo(lx0+3,ly0+2.2);
      }
      g.closePath();g.fill();
      path(g,[[lx0-1.2,ly0-.8],[lx,112]],hit?'rgba(255,246,204,.55)':'rgba(255,240,188,.28)',.6);
      path(g,p.high?[[lx0+2,ly0+1.2],[rx,Math.max(ly0+6,113)],[rx,169]]:[[lx0-1,ly0+1.6],[lx,169]],hit?'rgba(255,244,198,.46)':'rgba(255,238,184,.22)',.55);
      for(const e of targets) {
        const sz=sizes[e.type], tx=e.x, ty=enemyBase(e,LANE)-sz*.47;
        const shaft=g.createLinearGradient(lx0,ly0,tx,ty);
        shaft.addColorStop(0,'rgba(255,253,218,.62)');
        shaft.addColorStop(1,'rgba(255,236,144,.42)');
        g.fillStyle=shaft;
        const dx=tx-lx0, dy=ty-ly0, len=Math.hypot(dx,dy)||1, nx=-dy/len, ny=dx/len, hw=Math.max(3.4,sz*.28);
        g.beginPath();
        g.moveTo(lx0+nx*1.1,ly0+ny*1.1);
        g.lineTo(tx+nx*hw,ty+ny*hw);
        g.lineTo(tx-nx*hw,ty-ny*hw);
        g.lineTo(lx0-nx*1.1,ly0-ny*1.1);
        g.closePath();g.fill();
        path(g,[[lx0,ly0],[tx,ty]],'rgba(255,253,226,.78)',.95);
        oval(g,tx,ty,sz*.46,sz*.38,'rgba(255,246,176,.38)',true);
        g.lineWidth=.75;oval(g,tx,ty,sz*.48,sz*.40,'rgba(255,249,202,.82)',false);
      }
      star(g,lx0,ly0,hit?2.9:2.1,'#fff7c8');
      g.restore();
    }
  }
  function bedsideLamp(g,n,LANE,BED_X) {
    const near=n.en.filter(e=>!e.dead&&e.x>178);
    if(!near.length) return;
    const bx=BED_X+4, by=118;
    g.save();
    const aura=g.createRadialGradient(bx,by,2,bx,by,28);
    aura.addColorStop(0,'rgba(255,186,112,.38)');
    aura.addColorStop(1,'rgba(255,168,92,0)');
    g.fillStyle=aura;g.fillRect(174,94,36,76);
    g.lineWidth=.65;g.setLineDash([1.8,1.6]);g.strokeStyle='rgba(255,196,132,.52)';
    g.beginPath();g.moveTo(178,112);g.lineTo(178,167);g.stroke();g.setLineDash([]);
    for(const e of near) {
      if(!e.air) continue;
      const sz=sizes[e.type], tx=e.x, ty=enemyBase(e,LANE)-sz*.47;
      path(g,[[bx-2,by],[tx,ty]],'rgba(255,194,126,.76)',.95);
      oval(g,tx,ty,sz*.44,sz*.36,'rgba(255,182,108,.34)',true);
      g.lineWidth=.7;oval(g,tx,ty,sz*.46,sz*.38,'rgba(255,206,148,.82)',false);
    }
    star(g,bx-2,by,2.1,'#ffd29d');
    g.restore();
  }
  function overlay(g,S,TOYS,LANE,BED_X) {
    const n=S.phase==='night'?S.night:S.phase==='arrange'?S.rehearsal:null;
    if(!n) return;
    g.lineCap='round';g.lineJoin='round';
    bedsideLamp(g,n,LANE,BED_X);
    beams(g,n,TOYS,LANE);
    projectiles(g,n);contacts(g,n,TOYS,LANE);
    for(const f of S.fx) {
      wash(g,f,BED_X);
      if(f.type==='boom') {
        const k=Math.min(1,f.t/.35);
        g.globalAlpha=(1-k)*.9;g.lineWidth=1.15;
        oval(g,f.x,f.y,f.r*(.4+.6*k),3+k*5,'#ffa46b',false);
        star(g,f.x,f.y,(1-k)*4+.2,'#fff5cf');
      }
      if(f.type==='zap'&&f.pts.length>1) {
        const pts=[f.pts[0]];
        for(let i=1;i<f.pts.length;i++) {
          const [ax,ay]=pts.at(-1),[bx,by]=f.pts[i];
          pts.push([ax*.55+bx*.45,ay*.55+by*.45-1.8],[ax*.45+bx*.55,ay*.45+by*.55+1.8],[bx,by]);
        }
        g.globalAlpha=Math.max(0,1-f.t/.2);path(g,pts,'#4bbcaf',2);path(g,pts,'#e4fff3',.75);
      }
    }
    g.globalAlpha=1;damageNumbers(g,S.fx);casts(g,n,TOYS,BED_X);
  }
  return {ready,sprite,icon,actors,lightRoom,arrange,overlay,crossing,bedThread,justCast,hit,cast,get loaded(){return atlas.naturalWidth>0;}};
})();
