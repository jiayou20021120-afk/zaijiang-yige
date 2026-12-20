function sailPaperBoat({canvas, bank, fog, paused, reducedMotion, say, delivered}) {
  const {Engine, Bodies, Body, Composite, Events} = Matter;
  const engine = Engine.create({gravity:{x:0, y:0}});
  const water = {top:205, bottom:525};
  const boat = Bodies.circle(105, 439, 17, {frictionAir:.068, restitution:.38, friction:0});
  const stone = Bodies.circle(435, 366, 48, {isStatic:true});
  const dock = Bodies.circle(793, 308, 43, {isStatic:true, isSensor:true});
  const lily = {x:330, y:246};
  const walls = [
    Bodies.rectangle(450, water.top-10, 980, 20, {isStatic:true}),
    Bodies.rectangle(450, water.bottom+10, 980, 20, {isStatic:true}),
    Bodies.rectangle(-10, 360, 20, 450, {isStatic:true}),
    Bodies.rectangle(910, 360, 20, 450, {isStatic:true})
  ];
  Composite.add(engine.world, [boat, stone, dock, ...walls]);

  const g = canvas.getContext('2d');
  g.setTransform(canvas.width/900, 0, 0, canvas.height/540, 0, 0);
  let target=null, arrived=false, afloat=false, clock=0, previous=0, debt=0, frame=0;
  const ripples=[],trail=[];
  let flower=0,around=false,heading=1;
  const ripple=(x,y)=>ripples.push({x,y,born:clock});
  function steer(x,y) {
    if(arrived||paused())return;
    afloat=true;around=false;
    target={x:Math.max(22,Math.min(878,x)), y:Math.max(water.top+18,Math.min(water.bottom-18,y))};
    ripple(target.x,target.y);
    say('纸船朝着水纹转了过去。');
  }
  function contact({pairs}) {
    for(const {bodyA,bodyB} of pairs){
      const other=bodyA===boat?bodyB:bodyB===boat?bodyA:null;
      if(other===dock&&!arrived){arrived=true;target=null;Body.setStatic(boat,true);return;}
      if(other===stone&&!arrived){
        target=null;around=true;ripple(boat.position.x,boat.position.y);
        say('船尖碰到了青石。点睡莲旁边的水，绕过去。');
      }
    }
  }
  Events.on(engine,'collisionStart',contact);
  function move(){
    clock+=1/60;
    if(afloat&&!arrived){
      let fx=0,fy=0;
      if(target){
        const dx=target.x-boat.position.x,dy=target.y-boat.position.y;
        const distance=Math.hypot(dx,dy);
        if(distance<10){
          target=null;
          if(Math.hypot(boat.position.x-lily.x,boat.position.y-lily.y)<35)say('睡莲让出了一条水路。再点点邮灯下的水。');
        }else{
          const force=.00142*Math.min(1,distance/65);
          fx=force*dx/distance;fy=force*dy/distance;
        }
      }
      const current=target?(fog?.000023:.00010):0;
      Body.applyForce(boat,boat.position,{x:boat.mass*fx,y:boat.mass*(fy+Math.sin(clock*1.2)*current)});
    }
    Engine.update(engine,1000/60);
    const {x,y}=boat.position;
    flower+=(Math.max(0,1-Math.hypot(x-lily.x,y-lily.y)/150)-flower)*.09;
    if(boat.speed>.25){
      if(Math.abs(boat.velocity.x)>.2)heading=Math.sign(boat.velocity.x);
      trail.push([x,y,clock]);
    }
    while(trail.length&&clock-trail[0][2]>.85)trail.shift();
  }
  function shape(points,color,edge){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.fillStyle=color;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke();}
  }
  function oval(x,y,rx,ry,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function paintLily(x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);
    oval(1,4,29,9,'#203f4970');
    g.beginPath();g.moveTo(-2,0);g.ellipse(0,0,29,9,-.12,.44,6.12);g.closePath();
    g.fillStyle='#70988a';g.fill();g.strokeStyle='#a4b68a';g.lineWidth=1.7;g.stroke();
    g.restore();
  }
  function paint(){
    g.drawImage(bank,0,0,900,540);
    if(fog){const haze=g.createLinearGradient(0,90,0,440);haze.addColorStop(0,'#d3e4df44');haze.addColorStop(.45,'#eef1de71');haze.addColorStop(1,'#c3d9dd00');g.fillStyle=haze;g.fillRect(0,0,900,540);}
    const t=reducedMotion?0:clock;
    g.save();
    for(let i=0;i<48;i++){
      const u=1+Math.sin(i*72+t*2);
      oval(44+(153*i)%830+6*Math.cos(i+t),215+((i*64)%301),1+4*u,.38+u*.67,'#ffe9a177');
    }
    if(around){
      g.strokeStyle='#ffedad';g.lineWidth=3;g.setLineDash([2,10]);g.lineDashOffset=-t*23;
      g.beginPath();g.moveTo(boat.position.x,boat.position.y);g.quadraticCurveTo(270,262,lily.x,lily.y);
      g.quadraticCurveTo(467,191,765,294);g.stroke();
    }g.restore();
    paintLily(308,234,.72);paintLily(352,250,1);paintLily(329,265,.50);
    g.save();g.translate(355,244);
    for(let j=2;j>=0;j--){
      for(let i=-2;i<=2;i++){
        g.save();g.rotate(i*(.29+flower*.29)+Math.sign(i)*j*.14);
        const w=4+j,r=8+3*j;
        g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-w,-4,-w,-r,0,-r*1.58);g.bezierCurveTo(w,-r,w,-4,0,1);
        g.fillStyle=['#fff7d8','#ffc7ad','#eb8e95'][j];g.fill();g.restore();
      }
    }
    oval(0,0,6,3,'#fab336');g.restore();
    // The stone's visible footprint includes the collidable circle.
    oval(434,392,58,9,'#1a38597a');
    g.save();g.beginPath();g.moveTo(379,378);
    g.bezierCurveTo(385,343,405,327,424,324);g.quadraticCurveTo(446,316,470,346);
    g.quadraticCurveTo(484,360,489,382);g.quadraticCurveTo(480,394,455,397);
    g.quadraticCurveTo(406,405,382,389);g.closePath();g.clip();
    g.drawImage(bank,0,bank.height*.864,bank.width*.134,bank.height*.096,377,319,116,84);
    const shade=g.createLinearGradient(380,326,430,399);
    shade.addColorStop(0,'#e7dab015');shade.addColorStop(.72,'#83899a00');shade.addColorStop(1,'#23486465');
    g.fillStyle=shade;g.fillRect(375,317,120,90);g.restore();
    g.strokeStyle='#c5d9d3b0';g.lineWidth=2;
    g.beginPath();g.moveTo(379,392);g.quadraticCurveTo(410,413,459,401);g.stroke();
    // The hanging lamp and its reflection identify the receiving dock.
    const x=dock.position.x,y=dock.position.y;
    for(let j=0;j<6;j++)oval(x+Math.sin(t+j)*3,y+5+j*9,12-j,1.7,'#e9c46e75');
    const glow=g.createRadialGradient(x,y-57,2,x,y-57,54);glow.addColorStop(0,'#ffe999b0');glow.addColorStop(1,'#ffce5d00');
    g.fillStyle=glow;g.fillRect(x-56,y-113,112,112);
    shape([[x+31,y+5],[x+39,y+4],[x+40,y-94],[x+32,y-96]],'#5d463c');
    shape([[x-5,y-95],[x+43,y-98],[x+45,y-91],[x-5,y-88]],'#8a6552');
    g.strokeStyle='#543e39';g.lineWidth=2;g.beginPath();g.moveTo(x,y-92);g.lineTo(x,y-75);g.stroke();
    shape([[x-10,y-70],[x-6,y-75],[x+7,y-75],[x+11,y-69],[x+8,y-51],[x-7,y-51]],'#ffe79d','#754c36');
    shape([[x-11,y-69],[x,y-78],[x+12,y-69]],'#9e5e45');oval(x,y-51,8,2.6,'#9a6743');
    shape([[x-17,y+1],[x+38,y-9],[x+57,y-1],[x+1,y+11]],'#c0956b','#664d43');
    for(let i=0;i<5;i++)shape([[x-14+10*i,y+2-2*i],[x-2+10*i,y+9-2*i],[x+5+10*i,y+8-2*i],[x-7+10*i,y+1-2*i]],i%2?'#bc8657':'#eaba79','#885333');
    oval(x,y-62,4.5,9,'#ffffd9');oval(x,y-45,2,5,'#de6334');
    for(let j=0;j<17;j++){
      const a=t*.72+j*1.69;
      oval(x+Math.cos(a)*(22+j*2),y-58+Math.sin(a*.7+j)*44,1.9,1.9,'#fff3b9cc');
    }
    for(let i=ripples.length-1;i>=0;i--){
      const r=ripples[i],age=clock-r.born;if(age>1.2){ripples.splice(i,1);continue;}
      g.strokeStyle='rgba(252,235,179,'+(.9-age*.65)+')';g.lineWidth=2;
      g.beginPath();g.ellipse(r.x,r.y,7+age*29,3+age*12,0,0,Math.PI*2);g.stroke();
    }
    if(target){g.strokeStyle='#ffedbb';g.beginPath();g.ellipse(target.x,target.y,12,5,0,0,Math.PI*2);g.stroke();}
    const bx=boat.position.x,by=boat.position.y;
    g.save();
    for(let i=0;i<trail.length;i+=3){
      const [tx,ty,at]=trail[i],u=clock-at;
      g.globalAlpha=(1-u)*.76;g.strokeStyle='#d8fff3';g.lineWidth=2;
      g.beginPath();g.ellipse(tx,ty+7,11+28*u,3+14*u,0,0,2*Math.PI);g.stroke();
    }g.restore();
    g.save();g.translate(bx,by);g.rotate(Math.max(-.11,Math.min(.11,boat.velocity.y*.018))+Math.sin(t*2.5)*.02);
    g.scale(heading*1.2,1.2);oval(0,8,43,7,'#15285181');
    for(let j=0;j<6;j++)oval(3*Math.sin(t*3+j),11+j*3,21-j*2,.97,'#ffeab561');
    shape([[-26,-23],[1,-27],[4,-8],[-23,-4]],'#fff9da','#a74330');
    shape([[-26,-23],[-10,-15],[1,-27]],'#ffc990','#b74829');
    oval(-10,-15,2,2,'#c34132');
    shape([[-44,-14],[-10,-3],[0,-31],[16,-10],[44,-17],[24,7],[-19,11]],'#f4dfaa','#977f66');
    shape([[-44,-14],[-8,-6],[24,7],[-19,11]],'#dbb687');
    shape([[-8,-6],[0,-31],[9,-11]],'#fff2ca');
    shape([[0,-31],[21,-13],[9,-11]],'#c8986f');
    shape([[-6,-7],[44,-17],[24,7]],'#ffeac2','#ba9876');
    g.strokeStyle='#b69c7499';g.lineWidth=.8;g.beginPath();g.moveTo(-38,-11);g.lineTo(-19,6);g.lineTo(5,4);g.moveTo(2,-25);g.lineTo(6,-13);g.stroke();
    g.strokeStyle='#aa3c29';g.lineWidth=1.6;
    g.beginPath();g.moveTo(-40,-11);g.lineTo(-9,-3);g.lineTo(40,-14);g.stroke();
    g.setLineDash([2,3]);g.lineWidth=1;
    g.beginPath();g.moveTo(-18,8);g.lineTo(22,4);g.lineTo(34,-8);g.stroke();
    oval(12,-6,6,5.8,'#9d3829');oval(12,-7,5,4.6,'#cd3f29');
    shape([[12,-11],[13,-8],[16,-7],[13,-6],[12,-3],[11,-6],[8,-7],[11,-8]],'#ffde80');g.restore();
  }
  function tick(now){
    const elapsed=previous?Math.min(70,now-previous):0;previous=now;
    if(!paused()){
      debt+=elapsed;
      while(debt>=1000/60){move();debt-=1000/60;}
      paint();
      if(arrived){delivered();return;}
    }else debt=0;
    frame=requestAnimationFrame(tick);
  }
  canvas.onpointerup=e=>{
    const r=canvas.getBoundingClientRect();
    steer((e.clientX-r.left)*900/r.width,(e.clientY-r.top)*540/r.height);
  };
  paint();frame=requestAnimationFrame(tick);
  return {
    lily:()=>steer(lily.x,lily.y), dock:()=>steer(dock.position.x,dock.position.y),
    stop(){cancelAnimationFrame(frame);canvas.onpointerup=null;Events.off(engine,'collisionStart',contact);Composite.clear(engine.world,false);Engine.clear(engine);}
  };
}
