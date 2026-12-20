const BedtimeRoom = (() => {
  const evening = new Image(), night = new Image(), awake = new Image(), lullaby = new Image();
  evening.src = 'assets/guard/bedtime.webp';
  night.src = 'assets/guard/moonroom.webp';
  awake.src = 'assets/guard/awake.webp';
  lullaby.src = 'assets/guard/lullaby.webp';
  const ready = Promise.all([evening.decode(), night.decode(), awake.decode(), lullaby.decode(), GuardPaint.ready]);
  const shelfY = 151;
  const shelfX = slot => 134 + slot * 13;

  function ledge(g) {
    g.fillStyle='#41382d55';g.fillRect(125,152,98,2.5);
    g.fillStyle='#966743';g.beginPath();g.moveTo(123,149);g.lineTo(216,149);
    g.lineTo(224,151);g.lineTo(222,153);g.lineTo(125,153);g.closePath();g.fill();
    g.strokeStyle='#d9b780';g.lineWidth=.55;g.beginPath();g.moveTo(125,151);g.lineTo(222,151);g.stroke();
    for(const x of [130,216]){g.fillStyle='#805739';g.fillRect(x,152.4,2.8,1.7);}
  }

  function story(g,s,t){
    const opacity=s.phase==='lightsout'?s.momAlpha:1;
    g.save();g.globalAlpha=opacity;
    if(s.riverLights?.length){
      for(const i of s.riverLights){
        g.save();g.translate(150+20*i,24);g.rotate(.047*Math.sin(t*1.8+i));
        const drop=[18,29,15][i];
        g.strokeStyle='#eac289';g.lineWidth=.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,drop+10);g.stroke();
        g.translate(0,drop);
        const glow=g.createRadialGradient(0,0,2,0,0,16);
        glow.addColorStop(0,'#ffb63f8c');glow.addColorStop(1,'#feaa2f00');
        g.fillStyle=glow;g.fillRect(-16,-16,32,32);
        g.fillStyle='#ffea89';g.strokeStyle=['#dc543b','#e88f26','#db6973'][i];
        for(let j=3;j>0;j--){g.beginPath();g.ellipse(0,0,1.55*j,6,0,0,Math.PI*2);if(j===3)g.fill();g.stroke();}
        g.fillStyle='#a6442a';g.fillRect(-2,-6,4,1.35);g.fillRect(-2,5.5,4,1.35);g.fillRect(-.75,8,1.5,3);g.restore();
      }
    }
    if(s.toys.length||s.summon)ledge(g);
    for(const toy of s.toys)if(toy.onShelf)GuardPaint.sprite(g,toy.id,shelfX(toy.slot),shelfY,14);
    for(const f of s.fx)if(f.type==='fly'){
      const k=Math.min(1,f.t/f.dur),u=k*k*(3-2*k);
      const x=206+(shelfX(f.slot)-206)*u,y=130+(shelfY-130)*u-24*Math.sin(Math.PI*u);
      GuardPaint.sprite(g,f.id,x,y,22-8*u);
    }
    if(s.summon){
      const u=Math.min(1,s.summon.t/.65),y=140-10*u;
      const light=g.createRadialGradient(206,y-7,0,206,y-7,17);
      light.addColorStop(0,'#ffdc96bc');light.addColorStop(1,'#ffdc9600');
      g.fillStyle=light;g.fillRect(189,y-24,34,34);
      GuardPaint.sprite(g,s.summon.id,206,y,14+8*u);
    }
    g.restore();
  }

  function plate(canvas,key,toy){
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const scene=key==='night'?night:evening;
    const sw=Math.min(scene.width,scene.height*w/h),sh=sw*h/w;
    const focus=key==='night'?.36:toy?.49:.79;
    g.drawImage(scene,Math.max(0,Math.min(scene.width-sw,scene.width*focus-sw/2)),(scene.height-sh)/2,sw,sh,0,0,w,h);
    if(toy)GuardPaint.sprite(g,toy,w*.49,h*.87,Math.min(w*.68,h*.55));
  }
  return {evening,night,awake,lullaby,ready,story,plate};
})();
